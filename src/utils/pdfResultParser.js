import * as pdfjsLib from "pdfjs-dist";
import {
  decodeEnrollmentNumber
} from "../data/ipuEngine";
import {
  classifyGgsipuSubjectType,
  resolveGgsipuSubjectCredits
} from "../data/ggsipuCredits";
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();
async function extractLinesFromPdf(file) {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdf = await loadingTask.promise;
  const allLines = [];
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const rowBuckets = /* @__PURE__ */ new Map();
    for (const rawItem of content.items) {
      const item = rawItem;
      const text = (item.str ?? "").trim();
      if (!text || !item.transform) continue;
      const x = item.transform[4] ?? 0;
      const y = Math.round((item.transform[5] ?? 0) / 3) * 3;
      const bucket = rowBuckets.get(y) ?? [];
      bucket.push({ x, text });
      rowBuckets.set(y, bucket);
    }
    const sortedY = Array.from(rowBuckets.keys()).sort((a, b) => b - a);
    for (const y of sortedY) {
      const rowItems = rowBuckets.get(y).sort((a, b) => a.x - b.x);
      const line = rowItems.map((i) => i.text).join(" ").replace(/\s+/g, " ").trim();
      if (line) allLines.push(line);
    }
  }
  return { lines: allLines, pagesScanned: pdf.numPages };
}
async function parseGgsipuResultPdf(file) {
  const { lines, pagesScanned } = await extractLinesFromPdf(file);
  const paperMap = /* @__PURE__ */ new Map();
  let detectedSemester = 1;
  let detectedSession = "GGSIPU PDF";
  for (const line of lines) {
    const semMatch = line.match(
      /(?:SEMESTER|SEM\.?)\s*[:\-]?\s*0?([1-8])\b/i
    );
    if (semMatch?.[1]) {
      detectedSemester = Number(semMatch[1]);
    }
    const sessionMatch = line.match(
      /\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*[\s\-/]*(20\d{2})\b/i
    );
    if (sessionMatch) {
      detectedSession = `${sessionMatch[1].slice(0, 3)} ${sessionMatch[2]}`;
    }
    const catalogMatch = line.match(
      /\b(\d{5,6})\s+([A-Z]{2,5}[-]?\d{3}[A-Z]?)\s+([A-Z][A-Z0-9\s&()\-/]{3,55}?)\s+([1-6])\b/
    );
    if (catalogMatch) {
      const [, paperId, code, name, cr] = catalogMatch;
      const entry = {
        code: code.trim(),
        name: name.trim(),
        credits: Number(cr) || 4
      };
      paperMap.set(paperId, entry);
      paperMap.set(code.trim(), entry);
    }
  }
  const studentBlocks = [];
  let currentBlock = null;
  for (const line of lines) {
    const enrMatch = line.match(/\b(\d{11})\b/);
    if (enrMatch?.[1]) {
      if (currentBlock) studentBlocks.push(currentBlock);
      currentBlock = { enrollmentNo: enrMatch[1], lines: [line] };
    } else if (currentBlock) {
      currentBlock.lines.push(line);
    }
  }
  if (currentBlock) studentBlocks.push(currentBlock);
  const parsedStudents = [];
  const seenEnrollments = /* @__PURE__ */ new Set();
  for (const block of studentBlocks) {
    if (seenEnrollments.has(block.enrollmentNo)) continue;
    const joined = block.lines.join(" | ");
    let studentName = "";
    const firstLineAfterEnr = block.lines[0].slice(block.lines[0].indexOf(block.enrollmentNo) + 11).trim();
    const nameCandidateMatch = firstLineAfterEnr.match(/^([A-Z][A-Z\s.]{2,36}?)(?:\s+(?:SID|SCHEME|CS|IT|\d{5})|$)/i) || block.lines[1]?.match(/^([A-Z][A-Z\s.]{2,36})$/);
    if (nameCandidateMatch?.[1]) {
      studentName = nameCandidateMatch[1].trim().toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
    } else {
      studentName = `Student ${block.enrollmentNo.slice(0, 3)}`;
    }
    const subjects = [];
    const markPattern = /\b([A-Z]{2,5}[-]?\d{3}[A-Z]?|\d{5,6})\s*\(\s*([1-6])\s*\)\s+(\d{1,2}|A|-)\s+(\d{1,2}|A|-)\s+(\d{1,3})/g;
    let m;
    while ((m = markPattern.exec(joined)) !== null) {
      const [, rawCode, crStr, intStr, extStr, totStr] = m;
      const meta = paperMap.get(rawCode);
      const internal = Number.parseInt(intStr, 10) || 0;
      const external = Number.parseInt(extStr, 10) || 0;
      const total = Number.parseInt(totStr, 10) || internal + external;
      const finalExt = internal + external === 0 && total > 0 ? total : external;
      const parsedCr = Number.parseInt(crStr, 10) || meta?.credits || 0;
      const code = meta?.code ?? rawCode;
      const name = meta?.name ?? `Paper ${code}`;
      const hasExplicitCr = parsedCr >= 1 && parsedCr <= 12;
      const credits = resolveGgsipuSubjectCredits(
        code,
        name,
        hasExplicitCr ? parsedCr : null
      );
      if (!subjects.some((s) => s.paperCode === code)) {
        subjects.push({
          paperCode: code,
          subjectName: name,
          credits,
          creditsExplicit: hasExplicitCr,
          internal,
          external: finalExt,
          type: classifyGgsipuSubjectType(code, name)
        });
      }
    }
    if (subjects.length === 0) {
      for (const line of block.lines) {
        const rowMatch = line.match(
          /\b([A-Z]{2,5}[-]?\d{3}[A-Z]?)\s+([A-Za-z][A-Za-z0-9\s&()\-/]{2,48}?)\s+([1-6])\s+(\d{1,2})\s+(\d{1,2})\s+(\d{1,3})\b/
        );
        if (rowMatch) {
          const [, code, name, crStr, intStr, extStr] = rowMatch;
          const parsedCr = Number(crStr) || 0;
          const hasExplicitCr = parsedCr >= 1 && parsedCr <= 12;
          const credits = resolveGgsipuSubjectCredits(
            code,
            name.trim(),
            hasExplicitCr ? parsedCr : null
          );
          subjects.push({
            paperCode: code,
            subjectName: name.trim(),
            credits,
            creditsExplicit: hasExplicitCr,
            internal: Number(intStr) || 0,
            external: Number(extStr) || 0,
            type: classifyGgsipuSubjectType(code, name.trim())
          });
        }
      }
    }
    if (subjects.length === 0) continue;
    seenEnrollments.add(block.enrollmentNo);
    const decoded = decodeEnrollmentNumber(block.enrollmentNo);
    parsedStudents.push({
      enrollmentNo: block.enrollmentNo,
      name: studentName,
      collegeCode: decoded?.collegeCode ?? block.enrollmentNo.slice(3, 6),
      collegeShort: decoded?.collegeShort ?? `Code ${block.enrollmentNo.slice(3, 6)}`,
      collegeName: decoded?.collegeName ?? "Affiliated GGSIPU Institute",
      programmeCode: decoded?.programmeCode ?? block.enrollmentNo.slice(6, 9),
      programmeShort: decoded?.programmeShort ?? `Prog ${block.enrollmentNo.slice(6, 9)}`,
      programmeName: decoded?.programmeName ?? "GGSIPU Programme",
      batchYear: decoded?.batchYear ?? 2022,
      shift: "Morning",
      isCustom: true,
      semesters: [
        {
          semester: detectedSemester,
          examSession: detectedSession,
          subjects
        }
      ]
    });
  }
  return {
    students: parsedStudents,
    pagesScanned,
    fileName: file.name
  };
}
export {
  parseGgsipuResultPdf
};
