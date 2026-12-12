import {
  classifyGgsipuSubjectType,
  resolveGgsipuSubjectCredits
} from "./ggsipuCredits";
const IPU_COLLEGES = {
  "148": { short: "MAIT", name: "Maharaja Agrasen Institute of Technology" },
  "164": { short: "USICT", name: "University School of Information, Communication & Technology" },
  "150": { short: "MSIT", name: "Maharaja Surajmal Institute of Technology" },
  "115": { short: "BVCOE", name: "Bharati Vidyapeeth's College of Engineering" },
  "104": { short: "BPIT", name: "Bhagwan Parshuram Institute of Technology" },
  "132": { short: "GTBIT", name: "Guru Tegh Bahadur Institute of Technology" },
  "208": { short: "ADGIPS", name: "Dr. Akhilesh Das Gupta Institute of Professional Studies" },
  "156": { short: "VIPS", name: "Vivekananda Institute of Professional Studies" }
};
const IPU_PROGRAMMES = {
  "027": { short: "B.Tech CSE", name: "B.Tech Computer Science & Engineering" },
  "031": { short: "B.Tech IT", name: "B.Tech Information Technology" },
  "028": { short: "B.Tech ECE", name: "B.Tech Electronics & Communication Engineering" },
  "072": { short: "B.Tech AI & DS", name: "B.Tech Artificial Intelligence & Data Science" },
  "017": { short: "BBA", name: "Bachelor of Business Administration" },
  "020": { short: "BCA", name: "Bachelor of Computer Applications" }
};
const GGSIPU_GRADE_TABLE = [
  { grade: "O", range: "90 \u2013 100", points: 10, status: "Outstanding" },
  { grade: "A+", range: "75 \u2013 89", points: 9, status: "Excellent" },
  { grade: "A", range: "65 \u2013 74", points: 8, status: "Very Good" },
  { grade: "B+", range: "55 \u2013 64", points: 7, status: "Good" },
  { grade: "B", range: "50 \u2013 54", points: 6, status: "Above Average" },
  { grade: "C", range: "45 \u2013 49", points: 5, status: "Average" },
  { grade: "P", range: "40 \u2013 44", points: 4, status: "Pass" },
  { grade: "F", range: "0 \u2013 39", points: 0, status: "Reappear" }
];
function getGGSIPUGrade(totalMarks) {
  const clamped = Math.max(0, Math.min(100, Math.round(totalMarks)));
  if (clamped >= 90) return { grade: "O", points: 10, passed: true, label: "Outstanding" };
  if (clamped >= 75) return { grade: "A+", points: 9, passed: true, label: "Excellent" };
  if (clamped >= 65) return { grade: "A", points: 8, passed: true, label: "Very Good" };
  if (clamped >= 55) return { grade: "B+", points: 7, passed: true, label: "Good" };
  if (clamped >= 50) return { grade: "B", points: 6, passed: true, label: "Above Average" };
  if (clamped >= 45) return { grade: "C", points: 5, passed: true, label: "Average" };
  if (clamped >= 40) return { grade: "P", points: 4, passed: true, label: "Pass" };
  return { grade: "F", points: 0, passed: false, label: "Reappear" };
}
function decodeEnrollmentNumber(raw) {
  const cleaned = raw.replace(/\D/g, "");
  if (cleaned.length < 6) return null;
  const rollNumber = cleaned.slice(0, 3);
  const collegeCode = cleaned.slice(3, 6);
  const programmeCode = cleaned.slice(6, 9);
  const batchSuffix = cleaned.slice(9, 11);
  const college = IPU_COLLEGES[collegeCode];
  const programme = IPU_PROGRAMMES[programmeCode];
  const batchYear = batchSuffix.length === 2 ? 2e3 + Number(batchSuffix) : null;
  return {
    validFormat: cleaned.length === 11,
    rollNumber,
    collegeCode,
    collegeShort: college?.short ?? (collegeCode ? `Code ${collegeCode}` : "\u2014"),
    collegeName: college?.name ?? "Affiliated GGSIPU Institute",
    programmeCode,
    programmeShort: programme?.short ?? (programmeCode ? `Prog ${programmeCode}` : "\u2014"),
    programmeName: programme?.name ?? "GGSIPU Undergraduate Programme",
    batchYear
  };
}
function normalizeStudentCredits(student) {
  return {
    ...student,
    semesters: student.semesters.map((sem) => ({
      ...sem,
      subjects: sem.subjects.map((sub) => {
        const resolvedCredits = sub.creditsExplicit ? sub.credits : resolveGgsipuSubjectCredits(sub.paperCode, sub.subjectName, null);
        const resolvedType = classifyGgsipuSubjectType(
          sub.paperCode,
          sub.subjectName
        );
        if (resolvedCredits === sub.credits && resolvedType === sub.type) {
          return sub;
        }
        return {
          ...sub,
          credits: resolvedCredits,
          type: resolvedType
        };
      })
    }))
  };
}
function computeSemesterSummary(record) {
  let totalMarks = 0;
  let maxMarks = 0;
  let weightedMarksSum = 0;
  let weightedPointsSum = 0;
  let totalCredits = 0;
  let earnedCredits = 0;
  let backlogs = 0;
  for (const subject of record.subjects) {
    const subjectTotal = subject.internal + subject.external;
    const gradeInfo = getGGSIPUGrade(subjectTotal);
    totalMarks += subjectTotal;
    maxMarks += 100;
    weightedMarksSum += subjectTotal * subject.credits;
    weightedPointsSum += gradeInfo.points * subject.credits;
    totalCredits += subject.credits;
    if (gradeInfo.passed) {
      earnedCredits += subject.credits;
    } else {
      backlogs += 1;
    }
  }
  const percentage = maxMarks > 0 ? totalMarks / maxMarks * 100 : 0;
  const creditWeightedPercentage = totalCredits > 0 ? weightedMarksSum / totalCredits : 0;
  const sgpa = totalCredits > 0 ? weightedPointsSum / totalCredits : 0;
  return {
    semester: record.semester,
    examSession: record.examSession,
    totalMarks,
    maxMarks,
    percentage,
    creditWeightedPercentage,
    sgpa,
    totalCredits,
    earnedCredits,
    backlogs,
    subjectsCount: record.subjects.length
  };
}
function computeStudentMetrics(student) {
  const semesterSummaries = student.semesters.slice().sort((a, b) => a.semester - b.semester).map(computeSemesterSummary);
  let totalMarks = 0;
  let maxMarks = 0;
  let totalCredits = 0;
  let earnedCredits = 0;
  let backlogs = 0;
  let weightedPointsSum = 0;
  let weightedMarksSum = 0;
  for (const sem of student.semesters) {
    for (const subject of sem.subjects) {
      const subjectTotal = subject.internal + subject.external;
      const gradeInfo = getGGSIPUGrade(subjectTotal);
      totalMarks += subjectTotal;
      maxMarks += 100;
      totalCredits += subject.credits;
      weightedPointsSum += gradeInfo.points * subject.credits;
      weightedMarksSum += subjectTotal * subject.credits;
      if (gradeInfo.passed) {
        earnedCredits += subject.credits;
      } else {
        backlogs += 1;
      }
    }
  }
  const cgpa = totalCredits > 0 ? weightedPointsSum / totalCredits : 0;
  const ipuPercentage = cgpa * 10;
  const aggregatePercentage = maxMarks > 0 ? totalMarks / maxMarks * 100 : 0;
  const creditWeightedPercentage = totalCredits > 0 ? weightedMarksSum / totalCredits : 0;
  return {
    cgpa,
    ipuPercentage,
    aggregatePercentage,
    creditWeightedPercentage,
    totalMarks,
    maxMarks,
    totalCredits,
    earnedCredits,
    backlogs,
    completedSemesters: semesterSummaries.length,
    semesterSummaries
  };
}
function buildRankedStudents(students) {
  const withMetrics = students.map((student) => ({
    student,
    metrics: computeStudentMetrics(student)
  }));
  withMetrics.sort((a, b) => {
    if (b.metrics.cgpa !== a.metrics.cgpa) return b.metrics.cgpa - a.metrics.cgpa;
    return b.metrics.aggregatePercentage - a.metrics.aggregatePercentage;
  });
  const collegeCounters = /* @__PURE__ */ new Map();
  const programmeCounters = /* @__PURE__ */ new Map();
  return withMetrics.map((item, idx) => {
    const cKey = `${item.student.collegeCode}-${item.student.batchYear}`;
    const pKey = `${item.student.programmeCode}-${item.student.batchYear}`;
    const cRank = (collegeCounters.get(cKey) ?? 0) + 1;
    const pRank = (programmeCounters.get(pKey) ?? 0) + 1;
    collegeCounters.set(cKey, cRank);
    programmeCounters.set(pKey, pRank);
    return {
      student: item.student,
      metrics: item.metrics,
      universityRank: idx + 1,
      collegeRank: cRank,
      programmeRank: pRank
    };
  });
}
function exportMarksheetCSV(student, selectedSemester) {
  const rows = [
    ["Enrollment No", student.enrollmentNo],
    ["Student Name", student.name],
    ["Institute", `${student.collegeName} (${student.collegeCode})`],
    ["Programme", `${student.programmeName} (${student.programmeCode})`],
    ["Batch", `${student.batchYear}-${student.batchYear + 4}`],
    [],
    ["Semester", "Paper Code", "Subject Name", "Type", "Credits", "Internal", "External", "Total", "Grade", "Grade Points", "Status"]
  ];
  const semestersToExport = selectedSemester === "all" ? student.semesters : student.semesters.filter((s) => s.semester === selectedSemester);
  for (const sem of semestersToExport) {
    for (const sub of sem.subjects) {
      const total = sub.internal + sub.external;
      const g = getGGSIPUGrade(total);
      rows.push([
        `Sem ${sem.semester}`,
        sub.paperCode,
        sub.subjectName,
        sub.type,
        String(sub.credits),
        String(sub.internal),
        String(sub.external),
        String(total),
        g.grade,
        String(g.points),
        g.passed ? "Pass" : "Reappear"
      ]);
    }
  }
  const csvContent = rows.map(
    (r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
  ).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `IPU_Result_${student.enrollmentNo}_${selectedSemester === "all" ? "All_Semesters" : `Sem_${selectedSemester}`}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
export {
  GGSIPU_GRADE_TABLE,
  IPU_COLLEGES,
  IPU_PROGRAMMES,
  buildRankedStudents,
  computeSemesterSummary,
  computeStudentMetrics,
  decodeEnrollmentNumber,
  exportMarksheetCSV,
  getGGSIPUGrade,
  normalizeStudentCredits
};
