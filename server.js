import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import dotenv from "dotenv";
import {
  classifyGgsipuSubjectType,
  resolveGgsipuSubjectCredits
} from "./src/data/ggsipuCredits.js";
dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3e3;
const GGSIPU_ORIGIN = "https://examweb.ggsipu.ac.in";
const BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36";
const SESSION_TTL_MS = 10 * 60 * 1e3;
const MAX_SESSIONS = 250;
const ipuSessions = /* @__PURE__ */ new Map();
const liveLeaderboardStore = /* @__PURE__ */ new Map();
const IPU_COLLEGES_MAP = {
  "148": { short: "MAIT", name: "Maharaja Agrasen Institute of Technology" },
  "164": { short: "USICT", name: "University School of Information, Communication & Technology" },
  "150": { short: "MSIT", name: "Maharaja Surajmal Institute of Technology" },
  "115": { short: "BVCOE", name: "Bharati Vidyapeeth's College of Engineering" },
  "104": { short: "BPIT", name: "Bhagwan Parshuram Institute of Technology" },
  "132": { short: "GTBIT", name: "Guru Tegh Bahadur Institute of Technology" },
  "208": { short: "ADGIPS", name: "Dr. Akhilesh Das Gupta Institute of Professional Studies" },
  "156": { short: "VIPS", name: "Vivekananda Institute of Professional Studies" }
};
const IPU_PROGRAMMES_MAP = {
  "027": { short: "B.Tech CSE", name: "B.Tech Computer Science & Engineering" },
  "031": { short: "B.Tech IT", name: "B.Tech Information Technology" },
  "028": { short: "B.Tech ECE", name: "B.Tech Electronics & Communication Engineering" },
  "072": { short: "B.Tech AI & DS", name: "B.Tech Artificial Intelligence & Data Science" },
  "017": { short: "BBA", name: "Bachelor of Business Administration" },
  "020": { short: "BCA", name: "Bachelor of Computer Applications" }
};
function pruneSessions() {
  const now = Date.now();
  for (const [key, value] of ipuSessions.entries()) {
    if (now - value.createdAt > SESSION_TTL_MS) {
      ipuSessions.delete(key);
    }
  }
  while (ipuSessions.size >= MAX_SESSIONS) {
    const oldestKey = ipuSessions.keys().next().value;
    if (!oldestKey) break;
    ipuSessions.delete(oldestKey);
  }
}
function extractJSessionId(headers, htmlBody) {
  const setCookies = typeof headers.getSetCookie === "function" ? headers.getSetCookie() : headers.get("set-cookie") ? [headers.get("set-cookie")] : [];
  for (const cookie of setCookies) {
    const match = cookie.match(/JSESSIONID=([^;,\s]+)/i);
    if (match?.[1]) return match[1];
  }
  if (htmlBody) {
    const urlMatch = htmlBody.match(/jsessionid=([A-Za-z0-9._-]+)/i);
    if (urlMatch?.[1]) return urlMatch[1];
  }
  return null;
}
function parseLeadingNumber(raw) {
  if (typeof raw === "number" && Number.isFinite(raw)) return Math.max(0, Math.round(raw));
  if (typeof raw !== "string") return 0;
  const trimmed = raw.trim();
  if (!trimmed || /^(ab|a|absent|-|--|na|n\/a)$/i.test(trimmed)) return 0;
  const match = trimmed.match(/\d+(?:\.\d+)?/);
  if (!match) return 0;
  const parsed = Number.parseFloat(match[0]);
  return Number.isFinite(parsed) ? Math.max(0, Math.round(parsed)) : 0;
}
function stripTags(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
}
function extractPortalSystemMessage(html) {
  const msgMatch = html.match(/<div[^>]*class="(?:[^"]*\s)?message(?:\s[^"]*)?"[^>]*>([\s\S]*?)<\/div>/i);
  const typeMatch = html.match(/<div[^>]*class="[^"]*\bmessage-type\b[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const msgText = msgMatch ? stripTags(msgMatch[1]) : "";
  const typeText = typeMatch ? stripTags(typeMatch[1]).toLowerCase() : "";
  const titleText = titleMatch ? stripTags(titleMatch[1]).toLowerCase() : "";
  if (msgText && (typeText.includes("error") || titleText.includes("system message") || titleText.includes("error message"))) {
    return { isError: true, message: msgText };
  }
  return null;
}
function resolveSameOriginUrl(rawPath) {
  try {
    const resolved = new URL(rawPath, GGSIPU_ORIGIN);
    if (resolved.origin !== GGSIPU_ORIGIN) return null;
    if (resolved.protocol !== "https:") return null;
    return resolved.toString();
  } catch {
    return null;
  }
}
function extractSelectOptionValues(html, selectId) {
  const selectRegex = new RegExp(
    `<select[^>]*id=["']${selectId}["'][^>]*>([\\s\\S]*?)<\\/select>`,
    "i"
  );
  const selectMatch = html.match(selectRegex);
  if (!selectMatch?.[1]) return [];
  const values = [];
  const optionRegex = /<option[^>]*value=["']([^"']*)["'][^>]*>/gi;
  let optMatch;
  while ((optMatch = optionRegex.exec(selectMatch[1])) !== null) {
    const val = optMatch[1].trim();
    if (val && val !== "0" && !values.includes(val)) {
      values.push(val);
    }
  }
  return values;
}
function parseTupleResultPayload(payload, defaultSemester) {
  const header = Array.isArray(payload.header) ? payload.header.map((h) => String(h ?? "").trim().toLowerCase()) : [];
  const rows = Array.isArray(payload.stresult) ? payload.stresult : [];
  const findCol = (patterns, exclude = []) => {
    for (const pat of patterns) {
      const idx = header.findIndex((h, i) => !exclude.includes(i) && pat.test(h));
      if (idx >= 0) return idx;
    }
    return -1;
  };
  const semCol = findCol([/\bsem\b/, /semester/, /\beuno\b/, /\bpart\b/], [6]);
  const codeCol = findCol([/paper\s*code/, /sub.*code/, /\bcode\b/, /paper\s*id/], [6]);
  const nameCol = findCol([/paper\s*name/, /subject/, /title/, /\bname\b/], [6]);
  const creditCol = findCol([/credit/, /\bcr\b/], [6]);
  const intCol = findCol([/internal/, /minor/, /\bint\b/], [6]);
  const extCol = findCol([/external/, /major/, /\bext\b/], [6]);
  const totalCol = findCol([/total/, /moderated/, /marks/, /score/], [6, intCol, extCol]);
  const sessionCol = findCol([/exam/, /session/, /month/, /year/, /declared/], [6]);
  const resolvedCodeCol = codeCol >= 0 ? codeCol : 1;
  const resolvedNameCol = nameCol >= 0 ? nameCol : 2;
  const subjects = [];
  for (const row of rows) {
    if (!Array.isArray(row) || row.length < 3) continue;
    const rawCode = String(row[resolvedCodeCol] ?? "").trim();
    const rawName = String(row[resolvedNameCol] ?? rawCode).trim();
    if (!rawCode && !rawName) continue;
    let semester = defaultSemester;
    if (semCol >= 0 && row[semCol] !== void 0 && row[semCol] !== null) {
      const parsedSem = parseLeadingNumber(String(row[semCol]));
      if (parsedSem >= 1 && parsedSem <= 12) {
        semester = parsedSem;
      }
    }
    let internal = intCol >= 0 ? parseLeadingNumber(row[intCol]) : 0;
    let external = extCol >= 0 ? parseLeadingNumber(row[extCol]) : 0;
    const total = totalCol >= 0 ? parseLeadingNumber(row[totalCol]) : 0;
    if (intCol < 0 && extCol < 0 && totalCol < 0) {
      const numericCells = [];
      for (let j = 3; j < row.length; j++) {
        if (j === 6) continue;
        const cellStr = String(row[j] ?? "").trim();
        if (/^\d{1,3}(?:\.\d+)?(?:\s*\(|$)/.test(cellStr)) {
          numericCells.push(parseLeadingNumber(cellStr));
        }
      }
      if (numericCells.length >= 3) {
        internal = numericCells[0];
        external = numericCells[1];
      } else if (numericCells.length === 2) {
        internal = numericCells[0];
        external = numericCells[1];
      } else if (numericCells.length === 1) {
        external = numericCells[0];
      }
    } else if (internal === 0 && external === 0 && total > 0) {
      external = total;
    } else if (total > 0 && internal + external === 0) {
      external = total;
    }
    if (internal + external > 100 && total > 0 && total <= 100) {
      internal = Math.min(internal, total);
      external = Math.max(0, total - internal);
    }
    const parenCreditMatch = rawCode.match(/\(\s*(\d{1,2})\s*\)/) || rawName.match(/\(\s*(\d{1,2})\s*\)\s*$/);
    const explicitCredit = creditCol >= 0 ? parseLeadingNumber(row[creditCol]) : parenCreditMatch ? Number.parseInt(parenCreditMatch[1], 10) : 0;
    const hasExplicitCredit = explicitCredit >= 1 && explicitCredit <= 12;
    const credits = resolveGgsipuSubjectCredits(
      rawCode,
      rawName,
      hasExplicitCredit ? explicitCredit : null
    );
    const subjectType = classifyGgsipuSubjectType(rawCode, rawName);
    const examSession = sessionCol >= 0 && row[sessionCol] ? String(row[sessionCol]).trim() : `Semester ${semester}`;
    subjects.push({
      semester,
      examSession,
      paperCode: rawCode || `SUB-${subjects.length + 1}`,
      subjectName: rawName || rawCode,
      credits,
      creditsExplicit: hasExplicitCredit,
      internal,
      external,
      type: subjectType
    });
  }
  return {
    profile: payload.stprofile,
    subjects,
    hasExplicitSemesterCol: semCol >= 0
  };
}
function buildStudentRecordFromGgsipu(profile, subjects, fallbackEnrollment) {
  const enrollmentNo = String(profile?.nrollno ?? fallbackEnrollment).replace(/\D/g, "") || fallbackEnrollment;
  const collegeCode = enrollmentNo.length >= 6 ? enrollmentNo.slice(3, 6) : "000";
  const programmeCode = enrollmentNo.length >= 9 ? enrollmentNo.slice(6, 9) : "000";
  const batchSuffix = enrollmentNo.length === 11 ? Number(enrollmentNo.slice(9, 11)) : NaN;
  const batchYear = parseLeadingNumber(profile?.byoa ?? profile?.yoa) || (Number.isFinite(batchSuffix) ? 2e3 + batchSuffix : (/* @__PURE__ */ new Date()).getFullYear());
  const collegeMeta = IPU_COLLEGES_MAP[collegeCode];
  const progMeta = IPU_PROGRAMMES_MAP[programmeCode];
  const instName = String(
    profile?.iname ?? profile?.instname ?? collegeMeta?.name ?? "Affiliated GGSIPU Institute"
  ).trim();
  const prgName = String(
    profile?.prgname ?? progMeta?.name ?? "GGSIPU Programme"
  ).trim();
  const studentName = String(
    profile?.stname ?? `Student ${enrollmentNo}`
  ).trim().toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  const semMap = /* @__PURE__ */ new Map();
  for (const sub of subjects) {
    if (!semMap.has(sub.semester)) {
      semMap.set(sub.semester, {
        semester: sub.semester,
        examSession: sub.examSession,
        subjects: []
      });
    }
    const bucket = semMap.get(sub.semester);
    const existingIdx = bucket.subjects.findIndex((s) => s.paperCode === sub.paperCode);
    const entry = {
      paperCode: sub.paperCode,
      subjectName: sub.subjectName,
      credits: sub.credits,
      creditsExplicit: sub.creditsExplicit,
      internal: sub.internal,
      external: sub.external,
      type: sub.type
    };
    if (existingIdx >= 0) {
      const prevTotal = bucket.subjects[existingIdx].internal + bucket.subjects[existingIdx].external;
      if (entry.internal + entry.external >= prevTotal) {
        bucket.subjects[existingIdx] = entry;
      }
    } else {
      bucket.subjects.push(entry);
    }
  }
  return {
    enrollmentNo,
    name: studentName,
    collegeCode,
    collegeShort: collegeMeta?.short ?? instName.split(" ").slice(0, 2).join(" "),
    collegeName: instName,
    programmeCode,
    programmeShort: progMeta?.short ?? prgName.slice(0, 24),
    programmeName: prgName,
    batchYear,
    shift: "Morning",
    isCustom: true,
    semesters: Array.from(semMap.values()).sort((a, b) => a.semester - b.semester)
  };
}
async function fetchGgsipuSearch(flag, euno, jsessionId) {
  const url = `${GGSIPU_ORIGIN}/web/student/search?flag=${encodeURIComponent(
    flag
  )}&euno=${encodeURIComponent(euno)}`;
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        "User-Agent": BROWSER_UA,
        Accept: "application/json, text/plain, */*",
        "X-Requested-With": "XMLHttpRequest",
        Referer: `${GGSIPU_ORIGIN}/web/student/studenthome`,
        Cookie: `JSESSIONID=${jsessionId}`
      },
      signal: AbortSignal.timeout(1e4)
    });
    const text = await res.text();
    if (!text.trim()) return { status: "EMPTY" };
    const data = JSON.parse(text);
    const statusUpper = String(data.status ?? "").toUpperCase();
    if (statusUpper === "ERROR") {
      const errMsg = String(data.message ?? "");
      if (errMsg.toLowerCase().includes("session expired")) {
        return { status: "EXPIRED", errorMessage: errMsg };
      }
      return { status: "ERROR", errorMessage: errMsg };
    }
    if (statusUpper === "OK" && data.message) {
      const parsed = typeof data.message === "string" ? JSON.parse(data.message) : data.message;
      if (Array.isArray(parsed.stresult) && parsed.stresult.length > 0) {
        return { status: "OK", payload: parsed };
      }
      return { status: "EMPTY", payload: parsed };
    }
    return { status: "EMPTY" };
  } catch {
    return { status: "ERROR" };
  }
}
async function createServer() {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", portal: GGSIPU_ORIGIN });
  });
  app.get("/api/ipu/captcha", async (_req, res) => {
    try {
      pruneSessions();
      const loginPageRes = await fetch(`${GGSIPU_ORIGIN}/web/login.jsp`, {
        method: "GET",
        headers: {
          "User-Agent": BROWSER_UA,
          Accept: "text/html,application/xhtml+xml"
        },
        signal: AbortSignal.timeout(1e4)
      });
      const loginHtml = await loginPageRes.text();
      let jsessionId = extractJSessionId(loginPageRes.headers, loginHtml);
      const captchaRes = await fetch(
        `${GGSIPU_ORIGIN}/web/captcha?${Date.now()}`,
        {
          method: "GET",
          headers: {
            "User-Agent": BROWSER_UA,
            Accept: "image/png,image/*;q=0.8",
            Referer: `${GGSIPU_ORIGIN}/web/login.jsp`,
            ...jsessionId ? { Cookie: `JSESSIONID=${jsessionId}` } : {}
          },
          signal: AbortSignal.timeout(1e4)
        }
      );
      if (!captchaRes.ok) {
        res.status(502).json({
          error: "GGSIPU examination portal did not return a captcha image. Please try again in a moment."
        });
        return;
      }
      const refreshedSession = extractJSessionId(captchaRes.headers);
      if (refreshedSession) {
        jsessionId = refreshedSession;
      }
      if (!jsessionId) {
        res.status(502).json({
          error: "Could not initialize a GGSIPU portal session. Please retry."
        });
        return;
      }
      const pngBuffer = Buffer.from(await captchaRes.arrayBuffer());
      const rawContentType = (captchaRes.headers.get("content-type") || "image/png").split(";")[0].trim().toLowerCase();
      const safeContentType = /^image\/(png|jpeg|jpg|gif|webp)$/.test(rawContentType) ? rawContentType : "image/png";
      const sessionId = crypto.randomBytes(24).toString("hex");
      ipuSessions.set(sessionId, {
        jsessionId,
        createdAt: Date.now()
      });
      res.json({
        sessionId,
        captchaImage: `data:${safeContentType};base64,${pngBuffer.toString("base64")}`
      });
    } catch {
      res.status(503).json({
        error: "Unable to reach examweb.ggsipu.ac.in right now. The official university server may be busy or offline."
      });
    }
  });
  app.post("/api/ipu/fetch-result", async (req, res) => {
    const body = req.body;
    const sessionId = typeof body.sessionId === "string" ? body.sessionId.trim() : "";
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const hashedPassword = typeof body.hashedPassword === "string" ? body.hashedPassword.trim() : "";
    const captcha = typeof body.captcha === "string" ? body.captcha.trim() : "";
    if (!/^[a-f0-9]{48}$/.test(sessionId)) {
      res.status(400).json({ error: "Captcha session expired. Please refresh the captcha." });
      return;
    }
    if (!/^[a-zA-Z0-9_-]{4,24}$/.test(username)) {
      res.status(400).json({ error: "Please enter a valid GGSIPU enrollment number / user ID." });
      return;
    }
    if (!/^[A-Za-z0-9+/=]{32,64}$/.test(hashedPassword)) {
      res.status(400).json({ error: "Please enter your GGSIPU portal password." });
      return;
    }
    if (!/^[a-zA-Z0-9]{2,12}$/.test(captcha)) {
      res.status(400).json({ error: "Please enter the captcha code shown in the image." });
      return;
    }
    const session = ipuSessions.get(sessionId);
    ipuSessions.delete(sessionId);
    if (!session || Date.now() - session.createdAt > SESSION_TTL_MS) {
      res.status(400).json({ error: "Captcha session expired. Please refresh and try again." });
      return;
    }
    let activeJSession = session.jsessionId;
    try {
      const formParams = new URLSearchParams();
      formParams.set("username", username);
      formParams.set("passwd", hashedPassword);
      formParams.set("captcha", captcha);
      const loginRes = await fetch(`${GGSIPU_ORIGIN}/web/login`, {
        method: "POST",
        redirect: "manual",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": BROWSER_UA,
          Origin: GGSIPU_ORIGIN,
          Referer: `${GGSIPU_ORIGIN}/web/login.jsp`,
          Cookie: `JSESSIONID=${activeJSession}`
        },
        body: formParams.toString(),
        signal: AbortSignal.timeout(12e3)
      });
      const rotatedCookie = extractJSessionId(loginRes.headers);
      if (rotatedCookie) {
        activeJSession = rotatedCookie;
      }
      const location = loginRes.headers.get("location") || "";
      const loginBody = await loginRes.text();
      const portalSysError = extractPortalSystemMessage(loginBody);
      if (portalSysError?.isError) {
        res.status(401).json({
          error: `GGSIPU Portal: ${portalSysError.message}`
        });
        return;
      }
      const lowerBody = loginBody.toLowerCase();
      const lowerLoc = location.toLowerCase();
      if (lowerLoc.includes("/login") || lowerLoc.includes("error") || lowerBody.includes('id="loginform"')) {
        res.status(401).json({
          error: "GGSIPU rejected the login credentials or captcha. Verify your Enrollment No, Password (often Father\u2019s Name in ALL CAPS), and Captcha."
        });
        return;
      }
      let homeHtml = loginBody;
      const targetHomeUrl = resolveSameOriginUrl(location || "/web/student/studenthome") ?? `${GGSIPU_ORIGIN}/web/student/studenthome`;
      if (location || !lowerBody.includes("searchform")) {
        const homeRes = await fetch(targetHomeUrl, {
          method: "GET",
          headers: {
            "User-Agent": BROWSER_UA,
            Accept: "text/html,application/xhtml+xml",
            Referer: `${GGSIPU_ORIGIN}/web/login.jsp`,
            Cookie: `JSESSIONID=${activeJSession}`
          },
          signal: AbortSignal.timeout(1e4)
        });
        const homeCookie = extractJSessionId(homeRes.headers);
        if (homeCookie) activeJSession = homeCookie;
        homeHtml = await homeRes.text();
        const homeError = extractPortalSystemMessage(homeHtml);
        if (homeError?.isError) {
          res.status(401).json({
            error: `GGSIPU Portal: ${homeError.message}`
          });
          return;
        }
      }
      const discoveredFlags = extractSelectOptionValues(homeHtml, "searchMode");
      const discoveredEunos = extractSelectOptionValues(homeHtml, "euno");
      const candidateFlags = discoveredFlags.length > 0 ? discoveredFlags : ["2", "1", "0"];
      const individualEunos = discoveredEunos.filter(
        (v) => v !== "100" && /^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 12
      );
      const hasAllSemOption = discoveredEunos.includes("100");
      let activeProfile;
      let collectedSubjects = [];
      let sawSessionExpired = false;
      const semValuesToQuery = individualEunos.length > 0 ? individualEunos : ["1", "2", "3", "4", "5", "6", "7", "8"];
      for (const flag of candidateFlags) {
        if (collectedSubjects.length > 0 || sawSessionExpired) break;
        if (hasAllSemOption) {
          const allRes = await fetchGgsipuSearch(flag, "100", activeJSession);
          if (allRes.status === "EXPIRED") {
            sawSessionExpired = true;
            break;
          }
          if (allRes.status === "OK" && allRes.payload) {
            const parsed = parseTupleResultPayload(allRes.payload, 1);
            if (parsed.profile) activeProfile = parsed.profile;
            if (parsed.subjects.length > 0 && (parsed.hasExplicitSemesterCol || individualEunos.length === 0)) {
              collectedSubjects = parsed.subjects;
              break;
            }
          }
        }
        const perSemResponses = await Promise.all(
          semValuesToQuery.map(async (eunoVal) => ({
            eunoVal,
            res: await fetchGgsipuSearch(flag, eunoVal, activeJSession)
          }))
        );
        for (const { eunoVal, res: semRes } of perSemResponses) {
          if (semRes.status === "EXPIRED") {
            sawSessionExpired = true;
            break;
          }
          if (semRes.status === "OK" && semRes.payload) {
            const parsed = parseTupleResultPayload(
              semRes.payload,
              Number(eunoVal) || 1
            );
            if (parsed.profile && !activeProfile) {
              activeProfile = parsed.profile;
            }
            collectedSubjects.push(...parsed.subjects);
          }
        }
      }
      fetch(`${GGSIPU_ORIGIN}/web/logout`, {
        method: "GET",
        headers: { Cookie: `JSESSIONID=${activeJSession}` },
        signal: AbortSignal.timeout(4e3)
      }).catch(() => void 0);
      if (sawSessionExpired) {
        res.status(401).json({
          error: "GGSIPU portal reported an expired session. Please refresh the captcha and try again."
        });
        return;
      }
      if (collectedSubjects.length === 0) {
        res.status(404).json({
          error: "Signed in to examweb.ggsipu.ac.in, but no declared semester results were found for this account yet."
        });
        return;
      }
      const student = buildStudentRecordFromGgsipu(
        activeProfile,
        collectedSubjects,
        username
      );
      liveLeaderboardStore.set(student.enrollmentNo, student);
      if (liveLeaderboardStore.size > 500) {
        const oldestKey = liveLeaderboardStore.keys().next().value;
        if (oldestKey) liveLeaderboardStore.delete(oldestKey);
      }
      res.json({
        source: "ggsipu-live",
        autoPublishedToLeaderboard: true,
        student
      });
    } catch {
      res.status(503).json({
        error: "Connection to examweb.ggsipu.ac.in timed out while fetching results. Please try again."
      });
    }
  });
  app.get("/api/leaderboard", (_req, res) => {
    res.json({
      students: Array.from(liveLeaderboardStore.values())
    });
  });
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*splat}", (_req, res) => {
      const indexHtml = path.join(distDir, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Build output not found.");
      }
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`IPU Result Finder server running on http://0.0.0.0:${PORT}`);
  });
}
createServer();
