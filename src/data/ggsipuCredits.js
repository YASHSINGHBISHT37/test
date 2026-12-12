/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
const GGSIPU_OFFICIAL_CREDITS = {
  // ===== BCA (NEP-2020 / Revised Scheme) =====
  // Semester 1 (26 Credits)
  BCA101T: 4,
  // Programming for Problem Solving Using C
  BCA103T: 4,
  // Fundamental of Information Technology
  BCA105T: 4,
  // Web Technologies
  BCA107T: 4,
  // Mathematical Foundation for Computer Science
  BCA109T: 4,
  // Discrete Mathematics (Alt/Older Scheme)
  BCA141T: 3,
  // Writing Skills
  BCA191T: 2,
  // Understanding India
  BCA101P: 2,
  // Programming for Problem Solving Using C Lab
  BCA103P: 2,
  // Fundamental of Information Technology Lab
  BCA105P: 1,
  // Web Technologies Lab
  // Semester 2 (26 Credits)
  BCA102T: 4,
  // Database Management System (DBMS)
  BCA104T: 4,
  // Object Oriented Programming Using Java
  BCA106T: 4,
  // Data Structures and Algorithms
  BCA108T: 4,
  // Software Engineering
  BCA142T: 3,
  // Soft Skills
  BCA192T: 2,
  // Environment Studies
  BCA102P: 1,
  // DBMS Lab
  BCA104P: 2,
  // Object Oriented Programming Using Java Lab
  BCA106P: 1,
  // Data Structures and Algorithms Lab
  BCA108P: 1,
  // Software Engineering Lab
  // Semester 3 (29 Credits)
  BCA201T: 4,
  // Python Programming
  BCA203T: 4,
  // Dynamic Web Designing
  BCA205T: 4,
  // Computer Organization and Architecture
  BCA207T: 4,
  // Discrete Mathematics
  BCA221T: 3,
  // Principles of Management and Organizational Behavior
  BCA223T: 3,
  // Management / Elective AEC
  BCA225T: 3,
  // Management / Elective AEC
  BCA261: 4,
  // Vocational Course
  BCA261T: 4,
  BCA291T: 2,
  // Human Values and Ethics
  BCA201P: 2,
  // Python Programming Lab
  BCA203P: 1,
  // Dynamic Web Designing Lab
  BCA205P: 1,
  // Computer Organization and Architecture Lab
  // Semester 4 (23 Credits)
  BCA202T: 4,
  // Operating Systems
  BCA204T: 4,
  // Software Testing
  BCA206T: 4,
  // Java / Core Elective
  BCA208T: 4,
  // Core Elective
  BCA210T: 4,
  // Core Elective
  BCA212T: 4,
  // Introduction to Data Science
  BCA214T: 4,
  // Artificial Intelligence / Core Elective
  BCA216T: 4,
  // Cloud Computing / Core Elective
  BCA218T: 4,
  // Machine Learning / Core Elective
  BCA222T: 3,
  // Digital Marketing
  BCA224T: 3,
  // E-Commerce / Management Elective
  BCA232: 2,
  // Introduction to Logic and Critical Thinking
  BCA232T: 2,
  BCA234: 2,
  // Health and Wellness, Yoga Education and Sports and Fitness
  BCA234T: 2,
  BCA202P: 1,
  // Operating Systems Lab
  BCA204P: 1,
  // Software Testing Lab
  BCA212P: 2,
  // Data Science Lab
  BCA214P: 2,
  BCA216P: 2,
  BCA218P: 2,
  // Semester 5 & 6 BCA (NEP-2020 & CBCS)
  BCA301T: 4,
  BCA303T: 4,
  BCA305T: 4,
  BCA307T: 4,
  BCA309T: 4,
  BCA311T: 4,
  BCA313T: 4,
  BCA315T: 4,
  BCA301P: 2,
  BCA303P: 1,
  BCA305P: 1,
  BCA307P: 1,
  BCA351: 4,
  // Summer Training / Minor Project
  BCA361: 4,
  // Vocational / Internship
  BCA302T: 4,
  BCA304T: 4,
  BCA306T: 4,
  BCA308T: 4,
  BCA310T: 4,
  BCA352: 8,
  // Major Project
  BCA362: 4,
  // Older BCA CBCS Scheme (2021-2023)
  BCA101: 4,
  BCA103: 4,
  BCA105: 4,
  BCA107: 4,
  BCA109: 4,
  BCA131: 2,
  // Technical Communication
  BCA171: 2,
  // C Programming Lab
  BCA173: 2,
  // Web Tech Lab
  BCA175: 2,
  // FIT Lab
  BCA181: 2,
  // Bridge Course
  BCA102: 4,
  BCA104: 4,
  BCA106: 4,
  BCA108: 4,
  BCA110: 4,
  BCA172: 2,
  BCA174: 2,
  BCA176: 1,
  BCA201: 4,
  BCA203: 4,
  BCA205: 4,
  BCA207: 4,
  BCA271: 2,
  BCA273: 1,
  BCA275: 1,
  BCA202: 4,
  BCA204: 4,
  BCA206: 4,
  BCA208: 4,
  BCA272: 1,
  BCA274: 1,
  BCA276: 2
};
function normalizePaperCode(rawCode) {
  return String(rawCode ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}
function classifyGgsipuSubjectType(paperCode, subjectName) {
  const normCode = normalizePaperCode(paperCode);
  const name = String(subjectName ?? "");
  if (/[0-9]P$/.test(normCode)) return "Practical";
  if (/[0-9]T$/.test(normCode)) return "Theory";
  if (/[0-9]5\d$/.test(normCode) || /\b(lab|laboratory|practical|workshop|viva|training|project|seminar)\b/i.test(
    name
  )) {
    return "Practical";
  }
  return "Theory";
}
function resolveGgsipuSubjectCredits(paperCode, subjectName, explicitCredit) {
  if (typeof explicitCredit === "number" && Number.isFinite(explicitCredit) && explicitCredit >= 1 && explicitCredit <= 12) {
    return Math.round(explicitCredit);
  }
  const normCode = normalizePaperCode(paperCode);
  if (normCode && GGSIPU_OFFICIAL_CREDITS[normCode] !== void 0) {
    return GGSIPU_OFFICIAL_CREDITS[normCode];
  }
  if (normCode.endsWith("T")) {
    const base = normCode.slice(0, -1);
    if (GGSIPU_OFFICIAL_CREDITS[base] !== void 0) {
      return GGSIPU_OFFICIAL_CREDITS[base];
    }
  }
  const lowerName = String(subjectName ?? "").toLowerCase();
  const isPractical = classifyGgsipuSubjectType(paperCode, subjectName) === "Practical";
  if (/\b(understanding india|environment(?:al)? studies|human values|ethics|health\s*(?:&|and)\s*wellness|yoga|logic\s*(?:&|and)\s*critical thinking|critical thinking|indian knowledge|nss|ncc)\b/i.test(
    lowerName
  )) {
    return 2;
  }
  if (/\b(writing skills|soft skills|communication skills|principles of management|organizational behavior|digital marketing|entrepreneurship|indian constitution|personality development)\b/i.test(
    lowerName
  )) {
    return 3;
  }
  if (/\b(vocational course|summer training|minor project)\b/i.test(lowerName)) {
    return 4;
  }
  if (/\b(major project|dissertation)\b/i.test(lowerName)) {
    return 8;
  }
  if (isPractical) {
    if (/\b(using c|information technology|using java|python|data science)\b/i.test(
      lowerName
    )) {
      return 2;
    }
    return 1;
  }
  if (/^BCA\d[42]\dT?$/.test(normCode)) return 3;
  if (/^BCA\d[93]\dT?$/.test(normCode)) return 2;
  return 4;
}
export {
  GGSIPU_OFFICIAL_CREDITS,
  classifyGgsipuSubjectType,
  normalizePaperCode,
  resolveGgsipuSubjectCredits
};
