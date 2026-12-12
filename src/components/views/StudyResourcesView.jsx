/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  FileQuestion,
  FlaskConical,
  Search,
  Wrench,
} from 'lucide-react';
import { STUDY_PROGRAMS } from '../../data/studyResources';

const RESOURCE_TABS = [
  { id: 'theory', label: 'Theory' },
  { id: 'lab', label: 'Lab' },
  { id: 'notes', label: 'Notes' },
  { id: 'pyqs', label: 'PYQs' },
  { id: 'practicals', label: 'Practicals' },
];

function findProgramForStudent(student) {
  if (!student) return null;
  const rawShort = (student.programmeShort || '').toUpperCase().replace(/[^A-Z]/g, '');
  const rawName = (student.programmeName || '').toLowerCase();
  return (
    STUDY_PROGRAMS.find(
      (p) => p.code.toUpperCase().replace(/[^A-Z]/g, '') === rawShort
    ) ||
    STUDY_PROGRAMS.find(
      (p) =>
        rawShort &&
        rawShort.includes(p.code.toUpperCase().replace(/[^A-Z]/g, ''))
    ) ||
    STUDY_PROGRAMS.find(
      (p) => rawName && p.fullName.toLowerCase().includes(rawName)
    ) ||
    null
  );
}

export function StudyResourcesView({
  currentStudent = null,
  deepLinkTarget = null,
  onClearDeepLink = null,
}) {
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [programQuery, setProgramQuery] = useState('');
  const [subjectQuery, setSubjectQuery] = useState('');
  const [selectedSem, setSelectedSem] = useState('ALL');

  const [activeSubject, setActiveSubject] = useState(null);
  const [activeResourceTab, setActiveResourceTab] = useState('theory');
  const [expandedUnit, setExpandedUnit] = useState('UNIT 1');

  useEffect(() => {
    if (!deepLinkTarget) return;

    let matchedProg = null;
    if (deepLinkTarget.programId) {
      matchedProg =
        STUDY_PROGRAMS.find((p) => p.id === deepLinkTarget.programId) ?? null;
    } else if (deepLinkTarget.programmeShort) {
      const clean = deepLinkTarget.programmeShort
        .toUpperCase()
        .replace(/[^A-Z]/g, '');
      matchedProg =
        STUDY_PROGRAMS.find(
          (p) => p.code.toUpperCase().replace(/[^A-Z]/g, '') === clean
        ) ?? null;
    }

    let matchedSub = null;
    const targetCode = (deepLinkTarget.subjectCode || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
    const targetName = (deepLinkTarget.subjectName || '').toLowerCase().trim();

    const searchProgs = matchedProg
      ? [matchedProg, ...STUDY_PROGRAMS]
      : STUDY_PROGRAMS;
    if (targetCode || targetName) {
      for (const prog of searchProgs) {
        const sub = prog.subjects.find((s) => {
          const sCode = s.code.toUpperCase().replace(/[^A-Z0-9]/g, '');
          const sName = s.name.toLowerCase();
          if (targetCode && sCode === targetCode) return true;
          if (
            targetName &&
            (sName.includes(targetName) || targetName.includes(sName))
          ) {
            return true;
          }
          return false;
        });
        if (sub) {
          matchedProg = prog;
          matchedSub = sub;
          break;
        }
      }
    }

    if (matchedProg) {
      setSelectedProgram(matchedProg);
      setSelectedSem(deepLinkTarget.semester || 'ALL');
      setSubjectQuery(
        !matchedSub && deepLinkTarget.subjectName ? deepLinkTarget.subjectName : ''
      );
      const fallbackSub = matchedSub || matchedProg.subjects[0] || null;
      setActiveSubject(fallbackSub);
      setActiveResourceTab('theory');
      setExpandedUnit(fallbackSub?.units[0]?.unit ?? null);
    }

    if (onClearDeepLink) onClearDeepLink();
  }, [deepLinkTarget, onClearDeepLink]);

  const studentContext = useMemo(() => {
    const program = findProgramForStudent(currentStudent);
    if (!program || !currentStudent) return null;
    const declaredSems = currentStudent.semesters.map((s) => s.semester);
    const highestSem = declaredSems.length ? Math.max(...declaredSems) : 1;
    const nextSem = Math.min(program.durationSemesters, highestSem + 1);
    const targetSem = program.subjects.some((s) => s.semester === nextSem)
      ? nextSem
      : highestSem;
    const subjects = program.subjects
      .filter((s) => s.semester === targetSem)
      .slice(0, 4);
    return { program, targetSem, highestSem, subjects };
  }, [currentStudent]);

  const filteredPrograms = useMemo(() => {
    const q = programQuery.trim().toLowerCase();
    if (!q) return STUDY_PROGRAMS;
    return STUDY_PROGRAMS.filter(
      (p) =>
        p.code.toLowerCase().includes(q) ||
        p.fullName.toLowerCase().includes(q) ||
        p.subjects.some(
          (s) =>
            s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)
        )
    );
  }, [programQuery]);

  const availableSemesters = useMemo(() => {
    if (!selectedProgram) return [];
    const set = new Set();
    selectedProgram.subjects.forEach((s) => set.add(s.semester));
    return Array.from(set).sort((a, b) => a - b);
  }, [selectedProgram]);

  const filteredSubjects = useMemo(() => {
    if (!selectedProgram) return [];
    const q = subjectQuery.trim().toLowerCase();
    return selectedProgram.subjects.filter((s) => {
      if (selectedSem !== 'ALL' && s.semester !== selectedSem) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)
      );
    });
  }, [selectedProgram, selectedSem, subjectQuery]);

  // Keep a valid active subject selected inside the split-pane reader
  const displayedSubject = useMemo(() => {
    if (!selectedProgram) return null;
    if (
      activeSubject &&
      filteredSubjects.some(
        (s) => s.code === activeSubject.code && s.name === activeSubject.name
      )
    ) {
      return activeSubject;
    }
    return filteredSubjects[0] ?? null;
  }, [selectedProgram, activeSubject, filteredSubjects]);

  const handleOpenProgram = (program, initialSem = 'ALL', initialSubject = null) => {
    setSelectedProgram(program);
    setSelectedSem(initialSem);
    setSubjectQuery('');
    const first =
      initialSubject ||
      (initialSem === 'ALL'
        ? program.subjects[0]
        : program.subjects.find((s) => s.semester === initialSem) ||
          program.subjects[0]);
    setActiveSubject(first || null);
    setActiveResourceTab('theory');
    setExpandedUnit(first?.units[0]?.unit ?? null);
  };

  const handleSelectSubject = (subject) => {
    setActiveSubject(subject);
    setActiveResourceTab('theory');
    setExpandedUnit(subject.units[0]?.unit ?? null);
  };

  return (
    <div className="mx-auto max-w-[1440px]">
      <AnimatePresence mode="wait">
        {!selectedProgram ? (
          <motion.div
            key="programs-directory"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
          >
            {/* Masthead Header */}
            <section className="flex flex-col justify-between gap-5 border-b border-[var(--t-border)] px-5 py-8 sm:flex-row sm:items-end sm:px-8 lg:px-10 lg:py-10">
              <div>
                <p className="text-[12px] font-semibold text-[var(--t-accent)]">
                  Guru Gobind Singh Indraprastha University
                </p>
                <h1 className="mt-2 font-display text-[34px] leading-[1.08] font-bold tracking-[-0.03em] text-[var(--t-masthead)] sm:text-[46px]">
                  Study Resources
                </h1>
                <p className="mt-2 max-w-xl text-[14px] text-[var(--t-text-secondary)]">
                  Select a programme to open the split-pane syllabus, lab manuals, revision notes, and previous year papers.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative w-full sm:w-[300px]">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--t-text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={programQuery}
                    onChange={(e) => setProgramQuery(e.target.value)}
                    placeholder="Search programmes or subjects…"
                    aria-label="Search programmes or subjects"
                    className="h-10 w-full border border-[var(--t-border-strong)] bg-[var(--t-surface)] pr-3 pl-9 text-[13px] text-[var(--t-text)] placeholder-[var(--t-text-muted)] focus:border-[var(--t-accent)] focus:outline-none"
                  />
                </div>
                <span className="font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
                  {filteredPrograms.length} programmes
                </span>
              </div>
            </section>

            {/* Context-Aware Pinned Course Strip */}
            {studentContext && !programQuery && (
              <section className="border-b border-[var(--t-border)] bg-[var(--t-surface)] px-5 py-6 sm:px-8 lg:px-10">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold text-[var(--t-accent)]">
                      Pinned for your programme · {studentContext.program.code}
                    </p>
                    <h2 className="mt-0.5 font-display text-[19px] font-bold text-[var(--t-masthead)]">
                      {studentContext.targetSem > studentContext.highestSem
                        ? `Up Next: Semester ${studentContext.targetSem}`
                        : `Semester ${studentContext.targetSem} Syllabus & PYQs`}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenProgram(studentContext.program, studentContext.targetSem)
                    }
                    className="inline-flex h-9 items-center gap-1.5 border border-[var(--t-border-strong)] bg-[var(--t-bg)] px-3.5 text-[12px] font-semibold text-[var(--t-masthead)] whitespace-nowrap transition-colors hover:border-[var(--t-accent)] hover:text-[var(--t-accent)]"
                  >
                    <span>Open {studentContext.program.code} Workspace</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                {studentContext.subjects.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 divide-y divide-[var(--t-border)] border border-[var(--t-border)] bg-[var(--t-bg)] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
                    {studentContext.subjects.map((sub) => (
                      <button
                        key={`${sub.code}-${sub.name}`}
                        type="button"
                        onClick={() =>
                          handleOpenProgram(studentContext.program, sub.semester, sub)
                        }
                        className="group flex flex-col justify-between p-4 text-left transition-colors duration-150 hover:bg-[var(--t-surface-alt)]"
                      >
                        <span className="font-mono text-[10px] text-[var(--t-text-muted)] tabular-nums">
                          Sem {sub.semester} · {sub.code} · {sub.credits} cr
                        </span>
                        <span className="mt-2 line-clamp-2 text-[13px] font-semibold text-[var(--t-masthead)] group-hover:text-[var(--t-accent)]">
                          {sub.name}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Architectural Hairline Matrix Programme Grid */}
            <section className="grid grid-cols-1 border-b border-[var(--t-border)] sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
              {filteredPrograms.map((program) => (
                <button
                  key={program.id}
                  type="button"
                  onClick={() => handleOpenProgram(program)}
                  className="group flex min-h-[126px] flex-col justify-between border-r border-b border-[var(--t-border)] bg-[var(--t-bg)] p-5 text-left transition-colors duration-150 hover:bg-[var(--t-surface)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[17px] font-bold tracking-tight text-[var(--t-masthead)] transition-colors duration-150 group-hover:text-[var(--t-accent)]">
                      {program.code}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--t-text-muted)] tabular-nums">
                      {program.durationSemesters} sem
                    </span>
                  </div>
                  <span className="mt-4 line-clamp-2 text-[12px] leading-snug text-[var(--t-text-secondary)]">
                    {program.fullName}
                  </span>
                </button>
              ))}
            </section>
          </motion.div>
        ) : (
          /* MASTER-DETAIL SPLIT-PANE SYLLABUS WORKSPACE */
          <motion.div
            key={selectedProgram.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
          >
            {/* Programme Breadcrumb Header */}
            <div className="flex flex-col justify-between gap-4 border-b border-[var(--t-border)] px-5 py-6 sm:px-8 lg:flex-row lg:items-end lg:px-10">
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProgram(null);
                    setActiveSubject(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--t-accent)] hover:underline"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>All Programmes</span>
                </button>
                <h1 className="mt-2 font-display text-[26px] leading-[1.12] font-bold tracking-[-0.025em] text-[var(--t-masthead)] sm:text-[34px]">
                  {selectedProgram.code} — {selectedProgram.fullName}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedSem('ALL')}
                  className={`px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                    selectedSem === 'ALL'
                      ? 'bg-[var(--t-masthead)] text-[var(--t-bg)]'
                      : 'border border-[var(--t-border)] bg-[var(--t-surface)] text-[var(--t-text-secondary)] hover:text-[var(--t-text)]'
                  }`}
                >
                  All
                </button>
                {availableSemesters.map((sem) => (
                  <button
                    key={sem}
                    type="button"
                    onClick={() => setSelectedSem(sem)}
                    className={`px-3 py-1.5 font-mono text-[12px] font-semibold transition-colors tabular-nums ${
                      selectedSem === sem
                        ? 'bg-[var(--t-accent)] text-[var(--t-accent-text)]'
                        : 'border border-[var(--t-border)] bg-[var(--t-surface)] text-[var(--t-text-secondary)] hover:text-[var(--t-text)]'
                    }`}
                  >
                    Sem {sem}
                  </button>
                ))}
              </div>
            </div>

            {/* Split-Pane Master (Left 4 cols) + Detail Reader (Right 8 cols) */}
            <div className="grid min-h-[calc(100vh-220px)] grid-cols-1 lg:grid-cols-12 lg:divide-x lg:divide-[var(--t-border)]">
              {/* Left Subject Index Rail */}
              <aside className="border-b border-[var(--t-border)] bg-[var(--t-surface)] lg:col-span-4 lg:border-b-0">
                <div className="border-b border-[var(--t-border)] p-4">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--t-text-muted)]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={subjectQuery}
                      onChange={(e) => setSubjectQuery(e.target.value)}
                      placeholder="Filter subjects in this course…"
                      aria-label="Filter subjects"
                      className="h-9 w-full border border-[var(--t-border-strong)] bg-[var(--t-bg)] pr-3 pl-9 text-[12px] text-[var(--t-text)] placeholder-[var(--t-text-muted)] focus:border-[var(--t-accent)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="max-h-[42vh] divide-y divide-[var(--t-border)] overflow-y-auto lg:max-h-[calc(100vh-260px)]">
                  {filteredSubjects.length === 0 ? (
                    <p className="p-6 text-center text-[13px] text-[var(--t-text-muted)]">
                      No subjects match your filter.
                    </p>
                  ) : (
                    filteredSubjects.map((subject) => {
                      const isSelected =
                        displayedSubject &&
                        displayedSubject.code === subject.code &&
                        displayedSubject.name === subject.name;
                      return (
                        <button
                          key={`${subject.code}-${subject.name}`}
                          type="button"
                          onClick={() => handleSelectSubject(subject)}
                          className={`flex w-full flex-col gap-1 px-5 py-3.5 text-left transition-colors duration-100 ${
                            isSelected
                              ? 'bg-[var(--t-accent-soft)]'
                              : 'hover:bg-[var(--t-surface-alt)]/55'
                          }`}
                        >
                          <span className="font-mono text-[10px] font-medium text-[var(--t-text-muted)] tabular-nums">
                            Sem {subject.semester} · {subject.code} · {subject.credits} cr
                          </span>
                          <span
                            className={`text-[13px] leading-snug font-semibold ${
                              isSelected
                                ? 'text-[var(--t-accent)]'
                                : 'text-[var(--t-masthead)]'
                            }`}
                          >
                            {subject.name}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </aside>

              {/* Right Live Subject Reader Stage */}
              <section className="px-5 py-7 sm:px-8 lg:col-span-8 lg:px-10 lg:py-8">
                {displayedSubject ? (
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-[var(--t-accent)] tabular-nums">
                      Semester {displayedSubject.semester} · {displayedSubject.code} ·{' '}
                      {displayedSubject.credits} Credits
                    </p>
                    <h2 className="mt-1.5 font-display text-[26px] leading-tight font-bold tracking-[-0.025em] text-[var(--t-masthead)] sm:text-[32px]">
                      {displayedSubject.name}
                    </h2>

                    {/* Flush Bottom Underline Resource Tabs */}
                    <div className="mt-6 flex flex-wrap items-center gap-6 border-b border-[var(--t-border)]">
                      {RESOURCE_TABS.map((tab) => {
                        const active = activeResourceTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveResourceTab(tab.id)}
                            className={`relative pb-3 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ${
                              active
                                ? 'font-semibold text-[var(--t-masthead)]'
                                : 'text-[var(--t-text-muted)] hover:text-[var(--t-text)]'
                            }`}
                          >
                            <span>{tab.label}</span>
                            {active && (
                              <motion.span
                                layoutId="resource-reader-tab-bar"
                                transition={{ type: 'spring', stiffness: 520, damping: 40 }}
                                className="absolute right-0 bottom-[-1px] left-0 h-[2px] bg-[var(--t-accent)]"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-6 space-y-3">
                      {activeResourceTab === 'theory' &&
                        displayedSubject.units.map((unit) => {
                          const isOpen = expandedUnit === unit.unit;
                          return (
                            <div
                              key={unit.unit}
                              className="border border-[var(--t-border)] bg-[var(--t-surface)]"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedUnit((prev) =>
                                    prev === unit.unit ? null : unit.unit
                                  )
                                }
                                aria-expanded={isOpen}
                                className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-[var(--t-surface-alt)]/50"
                              >
                                <div>
                                  <span className="font-mono text-[11px] font-semibold text-[var(--t-accent)]">
                                    {unit.unit}
                                  </span>
                                  <p className="mt-0.5 text-[14px] font-semibold text-[var(--t-masthead)]">
                                    {unit.title}
                                  </p>
                                </div>
                                <ChevronDown
                                  className={`h-4 w-4 shrink-0 text-[var(--t-text-muted)] transition-transform duration-150 ${
                                    isOpen ? 'rotate-180 text-[var(--t-accent)]' : ''
                                  }`}
                                  aria-hidden="true"
                                />
                              </button>

                              {isOpen && (
                                <div className="border-t border-[var(--t-border)] bg-[var(--t-bg)] px-5 py-4">
                                  <ul className="space-y-2 text-[13px] leading-relaxed text-[var(--t-text-secondary)]">
                                    {unit.topics.map((topic, i) => (
                                      <li key={i} className="flex items-start gap-2.5">
                                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--t-accent)]" />
                                        <span>{topic}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          );
                        })}

                      {activeResourceTab === 'lab' &&
                        displayedSubject.labs.map((lab, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-3.5 border border-[var(--t-border)] bg-[var(--t-surface)] p-4"
                          >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[var(--t-accent-soft)] text-[var(--t-accent)]">
                              <FlaskConical className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div>
                              <p className="font-mono text-[11px] font-semibold text-[var(--t-text-muted)]">
                                Experiment {idx + 1}
                              </p>
                              <p className="mt-0.5 text-[13px] text-[var(--t-text)]">
                                {lab}
                              </p>
                            </div>
                          </div>
                        ))}

                      {activeResourceTab === 'notes' &&
                        displayedSubject.notes.map((note, idx) => (
                          <div
                            key={idx}
                            className="border border-[var(--t-border)] bg-[var(--t-surface)] p-5"
                          >
                            <div className="flex items-center gap-2 text-[var(--t-accent)]">
                              <BookOpen className="h-4 w-4" aria-hidden="true" />
                              <h3 className="font-display text-[15px] font-bold text-[var(--t-masthead)]">
                                {note.title}
                              </h3>
                            </div>
                            <p className="mt-2 text-[13px] leading-relaxed text-[var(--t-text-secondary)]">
                              {note.summary}
                            </p>
                            <ul className="mt-3 space-y-1.5 text-[12px] text-[var(--t-text-secondary)]">
                              {note.keyPoints.map((pt, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--t-accent)]" />
                                  <span>{pt}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}

                      {activeResourceTab === 'pyqs' &&
                        displayedSubject.pyqs.map((pyq, idx) => (
                          <div
                            key={idx}
                            className="border border-[var(--t-border)] bg-[var(--t-surface)] p-5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[var(--t-accent)]">
                                <FileQuestion className="h-3.5 w-3.5" aria-hidden="true" />
                                {pyq.year}
                              </span>
                              <span className="font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
                                {pyq.marks} Marks
                              </span>
                            </div>
                            <p className="mt-2 text-[13px] leading-relaxed text-[var(--t-text)]">
                              {pyq.question}
                            </p>
                          </div>
                        ))}

                      {activeResourceTab === 'practicals' &&
                        displayedSubject.practicals.map((prac, idx) => (
                          <div
                            key={idx}
                            className="border border-[var(--t-border)] bg-[var(--t-surface)] p-5"
                          >
                            <div className="flex items-center gap-2 text-[var(--t-accent)]">
                              <Wrench className="h-4 w-4" aria-hidden="true" />
                              <h3 className="font-display text-[15px] font-bold text-[var(--t-masthead)]">
                                {prac.title}
                              </h3>
                            </div>
                            <p className="mt-2 text-[13px] text-[var(--t-text-secondary)]">
                              <span className="font-semibold text-[var(--t-masthead)]">
                                Objective:
                              </span>{' '}
                              {prac.objective}
                            </p>
                            <p className="mt-3 border border-[var(--t-border)] bg-[var(--t-bg)] px-3.5 py-2.5 text-[12px] text-[var(--t-text-secondary)]">
                              <span className="font-semibold text-[var(--t-accent)]">
                                Viva Prep:
                              </span>{' '}
                              {prac.vivaQuestion}
                            </p>
                          </div>
                        ))}
                    </div>
                  </div>
                ) : (
                  <p className="py-12 text-center text-[13px] text-[var(--t-text-muted)]">
                    Select a subject on the left to read its syllabus and study materials.
                  </p>
                )}
              </section>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
