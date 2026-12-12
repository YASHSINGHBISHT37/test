/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Fragment, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDownRight,
  ArrowUpDown,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  ChevronDown,
  Download,
  GitCompare,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Share2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  computeStudentMetrics,
  exportMarksheetCSV,
  getGGSIPUGrade,
} from '../data/ipuEngine';
import { AnimatedNumber } from './ui/AnimatedNumber.jsx';
import { ShareCardModal } from './ui/ShareCardModal.jsx';

const NEXT_GRADE_THRESHOLDS = [
  { min: 90, grade: 'O' },
  { min: 75, grade: 'A+' },
  { min: 65, grade: 'A' },
  { min: 55, grade: 'B+' },
  { min: 50, grade: 'B' },
  { min: 45, grade: 'C' },
  { min: 40, grade: 'P' },
];

const SUBJECT_TYPE_FILTERS = ['All', 'Theory', 'Practical', 'Reappear'];

function getNextGradeGap(total) {
  if (total >= 90) return null;
  for (let i = NEXT_GRADE_THRESHOLDS.length - 1; i >= 0; i--) {
    if (NEXT_GRADE_THRESHOLDS[i].min > total) {
      return {
        targetGrade: NEXT_GRADE_THRESHOLDS[i].grade,
        gap: NEXT_GRADE_THRESHOLDS[i].min - total,
      };
    }
  }
  return null;
}

export function ResultLookupView({
  rankedStudents,
  selectedEnrollment,
  onSelectStudent,
  bookmarkedEnrollments,
  onToggleBookmark,
  onStartCompare,
  onOpenResourceForSubject,
  activeTheme,
}) {
  const [selectedSemester, setSelectedSemester] = useState('all');
  const [selectedGradeFilter, setSelectedGradeFilter] = useState(null);
  const [trajectoryMetric, setTrajectoryMetric] = useState('sgpa');
  const [subjectQuery, setSubjectQuery] = useState('');
  const [subjectTypeFilter, setSubjectTypeFilter] = useState('All');
  const [sortField, setSortField] = useState('code');
  const [sortAsc, setSortAsc] = useState(true);

  const [simulateMode, setSimulateMode] = useState(false);
  const [simulatedTotals, setSimulatedTotals] = useState({});
  const [expandedRowKey, setExpandedRowKey] = useState(null);
  const [shareOpen, setShareOpen] = useState(false);

  const activeRanked = useMemo(
    () =>
      rankedStudents.find(
        (item) => item.student.enrollmentNo === selectedEnrollment
      ) ?? rankedStudents[0],
    [rankedStudents, selectedEnrollment]
  );

  useEffect(() => {
    setSimulatedTotals({});
    setSimulateMode(false);
    setExpandedRowKey(null);
  }, [activeRanked?.student.enrollmentNo]);

  const overrideCount = Object.keys(simulatedTotals).length;

  const effectiveStudent = useMemo(() => {
    if (!activeRanked) return null;
    if (overrideCount === 0) return activeRanked.student;
    return {
      ...activeRanked.student,
      semesters: activeRanked.student.semesters.map((sem) => ({
        ...sem,
        subjects: sem.subjects.map((sub) => {
          const key = `${sem.semester}-${sub.paperCode}`;
          if (!(key in simulatedTotals)) return sub;
          const targetTotal = Math.max(0, Math.min(100, simulatedTotals[key]));
          const nextExternal = Math.max(0, targetTotal - sub.internal);
          const nextInternal =
            targetTotal < sub.internal ? targetTotal : sub.internal;
          return {
            ...sub,
            internal: nextInternal,
            external: nextExternal,
          };
        }),
      })),
    };
  }, [activeRanked, simulatedTotals, overrideCount]);

  const effectiveMetrics = useMemo(() => {
    if (!activeRanked || !effectiveStudent) return null;
    if (overrideCount === 0) return activeRanked.metrics;
    return computeStudentMetrics(effectiveStudent);
  }, [activeRanked, effectiveStudent, overrideCount]);

  const projectedRank = useMemo(() => {
    if (!activeRanked || !effectiveMetrics) return 1;
    if (overrideCount === 0) return activeRanked.universityRank;
    const betterCount = rankedStudents.filter(
      (r) =>
        r.student.enrollmentNo !== activeRanked.student.enrollmentNo &&
        (r.metrics.cgpa > effectiveMetrics.cgpa ||
          (r.metrics.cgpa === effectiveMetrics.cgpa &&
            r.metrics.aggregatePercentage > effectiveMetrics.aggregatePercentage))
    ).length;
    return betterCount + 1;
  }, [activeRanked, effectiveMetrics, rankedStudents, overrideCount]);

  const cohortBenchmarks = useMemo(() => {
    if (rankedStudents.length === 0) {
      return { avgCgpa: 0, avgPct: 0, semAvgMap: new Map() };
    }
    const avgCgpa =
      rankedStudents.reduce((acc, r) => acc + r.metrics.cgpa, 0) /
      rankedStudents.length;
    const avgPct =
      rankedStudents.reduce((acc, r) => acc + r.metrics.aggregatePercentage, 0) /
      rankedStudents.length;

    const semBuckets = new Map();
    for (const r of rankedStudents) {
      for (const s of r.metrics.semesterSummaries) {
        const cur = semBuckets.get(s.semester) ?? { sgpaSum: 0, pctSum: 0, count: 0 };
        cur.sgpaSum += s.sgpa;
        cur.pctSum += s.percentage;
        cur.count += 1;
        semBuckets.set(s.semester, cur);
      }
    }
    const semAvgMap = new Map();
    for (const [sem, bucket] of semBuckets.entries()) {
      semAvgMap.set(sem, {
        sgpa: Number((bucket.sgpaSum / bucket.count).toFixed(2)),
        pct: Number((bucket.pctSum / bucket.count).toFixed(1)),
      });
    }
    return { avgCgpa, avgPct, semAvgMap };
  }, [rankedStudents]);

  const scopeRows = useMemo(() => {
    if (!effectiveStudent || !activeRanked) return [];
    const origMap = new Map();
    for (const sem of activeRanked.student.semesters) {
      for (const sub of sem.subjects) {
        origMap.set(`${sem.semester}-${sub.paperCode}`, sub.internal + sub.external);
      }
    }
    const rows = [];
    for (const sem of effectiveStudent.semesters) {
      if (selectedSemester !== 'all' && sem.semester !== selectedSemester) {
        continue;
      }
      for (const sub of sem.subjects) {
        const key = `${sem.semester}-${sub.paperCode}`;
        const total = sub.internal + sub.external;
        const originalTotal = origMap.get(key) ?? total;
        const g = getGGSIPUGrade(total);
        rows.push({
          ...sub,
          rowKey: key,
          semester: sem.semester,
          examSession: sem.examSession,
          total,
          originalTotal,
          isModified: total !== originalTotal,
          grade: g.grade,
          gradePoints: g.points,
          passed: g.passed,
        });
      }
    }
    return rows;
  }, [effectiveStudent, activeRanked, selectedSemester]);

  const filteredRows = useMemo(() => {
    const q = subjectQuery.trim().toLowerCase();
    return [...scopeRows]
      .filter((row) => {
        if (selectedGradeFilter && row.grade !== selectedGradeFilter) return false;
        if (subjectTypeFilter === 'Theory' && row.type !== 'Theory') return false;
        if (subjectTypeFilter === 'Practical' && row.type !== 'Practical') return false;
        if (subjectTypeFilter === 'Reappear' && row.passed) return false;
        if (!q) return true;
        return (
          row.paperCode.toLowerCase().includes(q) ||
          row.subjectName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const dir = sortAsc ? 1 : -1;
        if (sortField === 'code') return a.paperCode.localeCompare(b.paperCode) * dir;
        if (sortField === 'credits') return (a.credits - b.credits) * dir;
        if (sortField === 'internal') return (a.internal - b.internal) * dir;
        if (sortField === 'external') return (a.external - b.external) * dir;
        return (a.total - b.total) * dir;
      });
  }, [scopeRows, selectedGradeFilter, subjectTypeFilter, subjectQuery, sortField, sortAsc]);

  const trajectoryData = useMemo(() => {
    if (!effectiveMetrics) return [];
    return effectiveMetrics.semesterSummaries.map((s) => {
      const bench = cohortBenchmarks.semAvgMap.get(s.semester);
      return {
        semester: s.semester,
        label: `Sem ${s.semester}`,
        sgpa: Number(s.sgpa.toFixed(2)),
        cohortSgpa: bench?.sgpa ?? Number(s.sgpa.toFixed(2)),
        percentage: Number(s.percentage.toFixed(1)),
        cohortPercentage: bench?.pct ?? Number(s.percentage.toFixed(1)),
      };
    });
  }, [effectiveMetrics, cohortBenchmarks]);

  const gradeDistributionData = useMemo(() => {
    const counts = new Map();
    for (const row of scopeRows) {
      counts.set(row.grade, (counts.get(row.grade) ?? 0) + 1);
    }
    const order = ['O', 'A+', 'A', 'B+', 'B', 'C', 'P', 'F'];
    return order
      .filter((g) => (counts.get(g) ?? 0) > 0)
      .map((grade) => ({
        grade,
        count: counts.get(grade) ?? 0,
        color: activeTheme.chart.grades[grade] ?? activeTheme.chart.primary,
      }));
  }, [scopeRows, activeTheme]);

  const subjectBarsData = useMemo(() => {
    return [...scopeRows]
      .sort((a, b) => b.total - a.total)
      .slice(0, 12)
      .map((r) => ({
        code: r.paperCode,
        name: r.subjectName,
        internal: r.internal,
        external: r.external,
        total: r.total,
      }));
  }, [scopeRows]);

  const performanceSignals = useMemo(() => {
    const theoryRows = scopeRows.filter((r) => r.type === 'Theory');
    const practicalRows = scopeRows.filter((r) => r.type === 'Practical');
    const avg = (arr) =>
      arr.length === 0
        ? 0
        : arr.reduce((acc, r) => acc + r.total, 0) / arr.length;

    const closestUpgrade = scopeRows
      .map((r) => ({ row: r, gap: getNextGradeGap(r.total) }))
      .filter((x) => Boolean(x.gap))
      .sort((a, b) => a.gap.gap - b.gap.gap)
      .slice(0, 3);

    return {
      theoryAvg: avg(theoryRows),
      practicalAvg: avg(practicalRows),
      closestUpgrade,
    };
  }, [scopeRows]);

  if (!activeRanked || !effectiveStudent || !effectiveMetrics) return null;

  const { student, metrics: baseMetrics, universityRank } = activeRanked;
  const metrics = effectiveMetrics;
  const isBookmarked = bookmarkedEnrollments.includes(student.enrollmentNo);

  const activeSemSummary =
    selectedSemester === 'all'
      ? null
      : metrics.semesterSummaries.find((s) => s.semester === selectedSemester) ??
        null;

  const scopedGpa = activeSemSummary ? activeSemSummary.sgpa : metrics.cgpa;
  const scopedCbcsPct = scopedGpa * 10;
  const scopedPct = activeSemSummary
    ? activeSemSummary.percentage
    : metrics.aggregatePercentage;
  const scopedTotalMarks = activeSemSummary
    ? activeSemSummary.totalMarks
    : metrics.totalMarks;
  const scopedMaxMarks = activeSemSummary
    ? activeSemSummary.maxMarks
    : metrics.maxMarks;
  const scopedEarnedCredits = activeSemSummary
    ? activeSemSummary.earnedCredits
    : metrics.earnedCredits;
  const scopedTotalCredits = activeSemSummary
    ? activeSemSummary.totalCredits
    : metrics.totalCredits;
  const scopedBacklogs = activeSemSummary
    ? activeSemSummary.backlogs
    : metrics.backlogs;

  const activeBench = activeSemSummary
    ? cohortBenchmarks.semAvgMap.get(activeSemSummary.semester)
    : null;
  const cgpaDelta = activeBench
    ? scopedGpa - activeBench.sgpa
    : scopedGpa - cohortBenchmarks.avgCgpa;
  const pctDelta = activeBench
    ? scopedPct - activeBench.pct
    : scopedPct - cohortBenchmarks.avgPct;

  const simCgpaDiff = metrics.cgpa - baseMetrics.cgpa;
  const rankDiff = universityRank - projectedRank;

  const tooltipStyle = {
    backgroundColor: activeTheme.chart.tooltipBg,
    borderColor: activeTheme.chart.tooltipBorder,
    borderRadius: '2px',
    fontSize: '12px',
    color: activeTheme.chart.tooltipText,
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(field === 'code');
    }
  };

  const updateSimulatedMark = (rowKey, originalTotal, nextVal) => {
    const clamped = Math.max(0, Math.min(100, Math.round(nextVal)));
    setSimulatedTotals((prev) => {
      const next = { ...prev };
      if (clamped === originalTotal) {
        delete next[rowKey];
      } else {
        next[rowKey] = clamped;
      }
      return next;
    });
  };

  const applyQuickBoost = (row, gap) => {
    setSimulateMode(true);
    updateSimulatedMark(row.rowKey, row.originalTotal, row.total + gap.gap);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12">
      {/* LEFT STICKY STUDENT DOSSIER RAIL (3 Columns) */}
      <aside className="border-b border-[var(--t-border)] bg-[var(--t-surface)] px-5 py-7 sm:px-8 lg:sticky lg:top-[68px] lg:col-span-3 lg:h-[calc(100vh-68px)] lg:overflow-y-auto lg:border-r lg:border-b-0 lg:px-7 lg:py-8">
        <div>
          <p className="font-mono text-[11px] font-medium text-[var(--t-accent)] tabular-nums">
            {student.enrollmentNo} · Rank #{overrideCount > 0 ? projectedRank : universityRank}
          </p>
          <h1 className="mt-1.5 font-display text-[24px] leading-[1.15] font-bold tracking-[-0.03em] text-[var(--t-masthead)]">
            {student.name}
          </h1>
          <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--t-text-secondary)]">
            {student.collegeShort} · {student.programmeName} · Batch {student.batchYear}
          </p>

          {rankedStudents.length > 1 && (
            <div className="no-print mt-4">
              <select
                aria-label="Switch student transcript"
                value={student.enrollmentNo}
                onChange={(e) => {
                  onSelectStudent(e.target.value);
                  setSelectedSemester('all');
                  setSelectedGradeFilter(null);
                }}
                className="h-9 w-full border border-[var(--t-border-strong)] bg-[var(--t-bg)] px-2.5 text-[12px] font-medium text-[var(--t-text)] focus:border-[var(--t-accent)] focus:outline-none"
              >
                {rankedStudents.map((r) => (
                  <option key={r.student.enrollmentNo} value={r.student.enrollmentNo}>
                    {r.student.name} ({r.metrics.cgpa.toFixed(2)})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Vertical Semester Ledger Index with Live SGPA Preview */}
        <div className="no-print mt-7 border-t border-[var(--t-border)] pt-5">
          <p className="text-[11px] font-semibold text-[var(--t-text-muted)]">
            Semester Index
          </p>

          <div className="mt-2.5 flex flex-row gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
            <button
              type="button"
              onClick={() => setSelectedSemester('all')}
              className={`flex shrink-0 items-center justify-between gap-3 px-3 py-2 text-left text-[12px] font-medium whitespace-nowrap transition-colors duration-150 lg:w-full ${
                selectedSemester === 'all'
                  ? 'bg-[var(--t-masthead)] text-[var(--t-bg)] font-semibold'
                  : 'text-[var(--t-text-secondary)] hover:bg-[var(--t-surface-alt)] hover:text-[var(--t-text)]'
              }`}
            >
              <span>All Semesters ({student.semesters.length})</span>
              <span className="font-mono text-[11px] tabular-nums">
                {metrics.cgpa.toFixed(2)}
              </span>
            </button>

            {metrics.semesterSummaries.map((sem) => {
              const active = selectedSemester === sem.semester;
              return (
                <button
                  key={sem.semester}
                  type="button"
                  onClick={() =>
                    setSelectedSemester((prev) =>
                      prev === sem.semester ? 'all' : sem.semester
                    )
                  }
                  className={`flex shrink-0 items-center justify-between gap-3 px-3 py-2 text-left text-[12px] font-medium whitespace-nowrap transition-colors duration-150 lg:w-full ${
                    active
                      ? 'bg-[var(--t-accent)] text-[var(--t-accent-text)] font-semibold'
                      : 'text-[var(--t-text-secondary)] hover:bg-[var(--t-surface-alt)] hover:text-[var(--t-text)]'
                  }`}
                >
                  <span>Semester {sem.semester}</span>
                  <span className="font-mono text-[11px] tabular-nums">
                    {sem.sgpa.toFixed(2)} · {sem.totalCredits}cr
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Tool Rail */}
        <div className="no-print mt-6 space-y-2 border-t border-[var(--t-border)] pt-5">
          <button
            type="button"
            onClick={() => setSimulateMode((prev) => !prev)}
            className={`flex h-9 w-full items-center justify-center gap-2 border px-3 text-[12px] font-semibold whitespace-nowrap transition-colors duration-150 ${
              simulateMode || overrideCount > 0
                ? 'border-[var(--t-accent)] bg-[var(--t-accent-soft)] text-[var(--t-accent)]'
                : 'border-[var(--t-border-strong)] bg-[var(--t-bg)] text-[var(--t-masthead)] hover:border-[var(--t-accent)]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {simulateMode
                ? 'Exit What-If Simulator'
                : overrideCount > 0
                  ? `What-If Active (${overrideCount})`
                  : 'Simulate What-If'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="flex h-9 w-full items-center justify-center gap-2 bg-[var(--t-accent)] px-3 text-[12px] font-semibold text-[var(--t-accent-text)] whitespace-nowrap transition-colors duration-150 hover:bg-[var(--t-accent-hover)]"
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export Share Card</span>
          </button>

          <div className="grid grid-cols-2 gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => onToggleBookmark(student.enrollmentNo)}
              className={`flex h-8 items-center justify-center gap-1.5 border text-[11px] font-medium whitespace-nowrap transition-colors ${
                isBookmarked
                  ? 'border-[var(--t-accent)] bg-[var(--t-accent-soft)] text-[var(--t-accent)]'
                  : 'border-[var(--t-border)] bg-[var(--t-bg)] text-[var(--t-text-secondary)] hover:text-[var(--t-text)]'
              }`}
            >
              <Bookmark className="h-3 w-3" aria-hidden="true" />
              <span>{isBookmarked ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={() => exportMarksheetCSV(effectiveStudent, selectedSemester)}
              className="flex h-8 items-center justify-center gap-1.5 border border-[var(--t-border)] bg-[var(--t-bg)] text-[11px] font-medium text-[var(--t-text-secondary)] whitespace-nowrap transition-colors hover:text-[var(--t-text)]"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="flex h-8 items-center justify-center gap-1.5 border border-[var(--t-border)] bg-[var(--t-bg)] text-[11px] font-medium text-[var(--t-text-secondary)] whitespace-nowrap transition-colors hover:text-[var(--t-text)]"
            >
              <Printer className="h-3 w-3" aria-hidden="true" />
              <span>Print</span>
            </button>

            {rankedStudents.length >= 2 && (
              <button
                type="button"
                onClick={() => onStartCompare(student.enrollmentNo)}
                className="flex h-8 items-center justify-center gap-1.5 border border-[var(--t-border)] bg-[var(--t-bg)] text-[11px] font-medium text-[var(--t-text-secondary)] whitespace-nowrap transition-colors hover:text-[var(--t-text)]"
              >
                <GitCompare className="h-3 w-3" aria-hidden="true" />
                <span>Compare</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* RIGHT OPEN EDITORIAL ANALYTICS STAGE (9 Columns) */}
      <div className="min-w-0 lg:col-span-9">
        {/* Live What-If Simulation Delta Ribbon */}
        <AnimatePresence>
          {(simulateMode || overrideCount > 0) && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[var(--t-accent)]/35 bg-[var(--t-accent-soft)] px-5 py-3 sm:px-8"
            >
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px]">
                <span className="font-semibold text-[var(--t-accent)]">
                  What-If Simulator
                </span>
                {overrideCount === 0 ? (
                  <span className="text-[var(--t-text-secondary)]">
                    Slide any subject score in the ledger below or click a grade upgrade target to preview its live impact.
                  </span>
                ) : (
                  <span className="font-mono text-[var(--t-text)] tabular-nums">
                    CGPA {baseMetrics.cgpa.toFixed(2)} →{' '}
                    <strong className="text-[var(--t-masthead)]">
                      {metrics.cgpa.toFixed(2)}
                    </strong>{' '}
                    <span
                      style={{
                        color:
                          simCgpaDiff >= 0 ? 'var(--t-success)' : 'var(--t-danger)',
                      }}
                    >
                      ({simCgpaDiff >= 0 ? '+' : ''}
                      {simCgpaDiff.toFixed(2)})
                    </span>
                    {rankedStudents.length > 1 && (
                      <>
                        {' '}
                        · Rank #{universityRank} → #{projectedRank}
                        {rankDiff !== 0 && (
                          <span
                            className="ml-1"
                            style={{
                              color:
                                rankDiff > 0 ? 'var(--t-success)' : 'var(--t-danger)',
                            }}
                          >
                            ({rankDiff > 0 ? `▲${rankDiff}` : `▼${Math.abs(rankDiff)}`})
                          </span>
                        )}
                      </>
                    )}
                  </span>
                )}
              </div>

              {overrideCount > 0 && (
                <button
                  type="button"
                  onClick={() => setSimulatedTotals({})}
                  className="inline-flex items-center gap-1.5 border border-[var(--t-border-strong)] bg-[var(--t-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--t-text)] hover:border-[var(--t-accent)]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset ({overrideCount})</span>
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* BAND 1 — Unboxed 4-Column Hairline-Divided Oversized KPI Strip */}
        <section className="grid grid-cols-2 divide-x divide-y divide-[var(--t-border)] border-b border-[var(--t-border)] sm:grid-cols-4 sm:divide-y-0">
          <div className="px-5 py-6 sm:px-7">
            <p className="text-[11px] font-medium text-[var(--t-text-muted)]">
              {activeSemSummary
                ? `Semester ${activeSemSummary.semester} SGPA`
                : 'Cumulative CGPA'}
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <AnimatedNumber
                value={scopedGpa}
                decimals={2}
                className="font-display text-[36px] leading-none font-bold tracking-[-0.03em] text-[var(--t-masthead)]"
              />
              {rankedStudents.length > 1 && (
                <span
                  className="inline-flex items-center font-mono text-[11px] font-semibold tabular-nums"
                  style={{
                    color: cgpaDelta >= 0 ? 'var(--t-success)' : 'var(--t-danger)',
                  }}
                >
                  {cgpaDelta >= 0 ? (
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
                  )}
                  {cgpaDelta >= 0 ? '+' : ''}
                  {cgpaDelta.toFixed(2)}
                </span>
              )}
            </div>
            <p className="mt-2 text-[11px] text-[var(--t-text-muted)] tabular-nums">
              CBCS Equiv. <AnimatedNumber value={scopedCbcsPct} decimals={1} suffix="%" />
            </p>
          </div>

          <div className="px-5 py-6 sm:px-7">
            <p className="text-[11px] font-medium text-[var(--t-text-muted)]">
              {activeSemSummary
                ? `Sem ${activeSemSummary.semester} Marks`
                : 'Aggregate Marks'}
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <AnimatedNumber
                value={scopedPct}
                decimals={1}
                suffix="%"
                className="font-display text-[36px] leading-none font-bold tracking-[-0.03em] text-[var(--t-text)]"
              />
              {rankedStudents.length > 1 && (
                <span
                  className="font-mono text-[11px] font-semibold tabular-nums"
                  style={{
                    color: pctDelta >= 0 ? 'var(--t-success)' : 'var(--t-danger)',
                  }}
                >
                  {pctDelta >= 0 ? '+' : ''}
                  {pctDelta.toFixed(1)}%
                </span>
              )}
            </div>
            <p className="mt-2 font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
              <AnimatedNumber value={scopedTotalMarks} decimals={0} /> / {scopedMaxMarks}
            </p>
          </div>

          <div className="px-5 py-6 sm:px-7">
            <p className="text-[11px] font-medium text-[var(--t-text-muted)]">
              {activeSemSummary
                ? `Sem ${activeSemSummary.semester} Credits`
                : 'Credits Earned'}
            </p>
            <div className="mt-2 flex items-baseline gap-1.5">
              <AnimatedNumber
                value={scopedEarnedCredits}
                decimals={0}
                className="font-display text-[36px] leading-none font-bold tracking-[-0.03em] text-[var(--t-text)]"
              />
              <span className="font-mono text-[13px] text-[var(--t-text-muted)] tabular-nums">
                / {scopedTotalCredits}
              </span>
            </div>
            <p className="mt-2 text-[11px] text-[var(--t-text-muted)]">
              {activeSemSummary
                ? `${activeSemSummary.subjectsCount} papers`
                : `${metrics.completedSemesters} semesters`}
            </p>
          </div>

          <div className="px-5 py-6 sm:px-7">
            <p className="text-[11px] font-medium text-[var(--t-text-muted)]">
              Academic Standing
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-[36px] leading-none font-bold tracking-[-0.03em] text-[var(--t-accent)]">
                {scopedBacklogs === 0 ? 'Clear' : `${scopedBacklogs} F`}
              </span>
            </div>
            <p className="mt-2 text-[11px] text-[var(--t-text-muted)]">
              {scopedBacklogs === 0
                ? `${scopeRows.length} papers passed`
                : `${scopedBacklogs} below 40 marks`}
            </p>
          </div>
        </section>

        {/* BAND 2 — Hairline-Divided 2-Up Visual Analytics */}
        <section className="grid grid-cols-1 divide-y divide-[var(--t-border)] border-b border-[var(--t-border)] xl:grid-cols-12 xl:divide-x xl:divide-y-0">
          {/* Trajectory Chart */}
          <div className="px-5 py-6 sm:px-8 xl:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-[17px] font-bold text-[var(--t-masthead)]">
                  Semester Progression
                </h2>
                <p className="mt-0.5 text-[12px] text-[var(--t-text-muted)]">
                  Performance curve across declared terms
                  {rankedStudents.length > 1 ? ' vs. cohort average' : ''}.
                </p>
              </div>
              <div className="inline-flex border border-[var(--t-border)] bg-[var(--t-surface)] p-0.5">
                <button
                  type="button"
                  onClick={() => setTrajectoryMetric('sgpa')}
                  className={`px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    trajectoryMetric === 'sgpa'
                      ? 'bg-[var(--t-masthead)] text-[var(--t-bg)]'
                      : 'text-[var(--t-text-secondary)]'
                  }`}
                >
                  SGPA
                </button>
                <button
                  type="button"
                  onClick={() => setTrajectoryMetric('percentage')}
                  className={`px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    trajectoryMetric === 'percentage'
                      ? 'bg-[var(--t-masthead)] text-[var(--t-bg)]'
                      : 'text-[var(--t-text-secondary)]'
                  }`}
                >
                  Percentage
                </button>
              </div>
            </div>

            <div className="mt-5 h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={trajectoryData}
                  margin={{ top: 10, right: 16, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="editorialAreaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor={activeTheme.chart.primary}
                        stopOpacity={0.22}
                      />
                      <stop
                        offset="95%"
                        stopColor={activeTheme.chart.primary}
                        stopOpacity={0.01}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={activeTheme.chart.grid}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: activeTheme.chart.tick, fontSize: 11 }}
                    axisLine={{ stroke: activeTheme.chart.grid }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={trajectoryMetric === 'sgpa' ? [0, 10] : [0, 100]}
                    tick={{ fill: activeTheme.chart.tick, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area
                    type="monotone"
                    dataKey={trajectoryMetric}
                    name={trajectoryMetric === 'sgpa' ? 'Your SGPA' : 'Your %'}
                    stroke={activeTheme.chart.primary}
                    strokeWidth={2.5}
                    fill="url(#editorialAreaFill)"
                    dot={{ r: 4, fill: activeTheme.chart.primary }}
                  />
                  {rankedStudents.length > 1 && (
                    <Line
                      type="monotone"
                      dataKey={
                        trajectoryMetric === 'sgpa'
                          ? 'cohortSgpa'
                          : 'cohortPercentage'
                      }
                      name="Cohort Average"
                      stroke={activeTheme.chart.secondary}
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={false}
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Grade Distribution + Closest Upgrades */}
          <div className="flex flex-col justify-between px-5 py-6 sm:px-8 xl:col-span-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-[17px] font-bold text-[var(--t-masthead)]">
                  Grade Spread
                </h2>
                <p className="mt-0.5 text-[12px] text-[var(--t-text-muted)]">
                  Click any grade slice to cross-filter the marks ledger.
                </p>
              </div>
              {selectedGradeFilter && (
                <button
                  type="button"
                  onClick={() => setSelectedGradeFilter(null)}
                  className="text-[11px] font-semibold text-[var(--t-accent)] hover:underline"
                >
                  Clear ({selectedGradeFilter})
                </button>
              )}
            </div>

            <div className="mt-3 flex items-center gap-4">
              <div className="relative h-[160px] w-[160px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={gradeDistributionData}
                      dataKey="count"
                      nameKey="grade"
                      cx="50%"
                      cy="50%"
                      innerRadius={46}
                      outerRadius={72}
                      paddingAngle={2}
                      onClick={(_entry, index) => {
                        const grade = gradeDistributionData[index]?.grade;
                        if (grade) {
                          setSelectedGradeFilter((prev) =>
                            prev === grade ? null : grade
                          );
                        }
                      }}
                    >
                      {gradeDistributionData.map((entry) => (
                        <Cell
                          key={entry.grade}
                          fill={entry.color}
                          cursor="pointer"
                          opacity={
                            !selectedGradeFilter || selectedGradeFilter === entry.grade
                              ? 1
                              : 0.25
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value, name) => [`${value} papers`, `Grade ${name}`]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-[20px] font-bold text-[var(--t-masthead)] tabular-nums">
                    {scopeRows.length}
                  </span>
                  <span className="text-[10px] text-[var(--t-text-muted)]">papers</span>
                </div>
              </div>

              <div className="flex flex-1 flex-wrap gap-1.5">
                {gradeDistributionData.map((item) => (
                  <button
                    key={item.grade}
                    type="button"
                    onClick={() =>
                      setSelectedGradeFilter((prev) =>
                        prev === item.grade ? null : item.grade
                      )
                    }
                    className={`inline-flex items-center gap-1.5 border px-2 py-1 text-[11px] font-semibold transition-colors ${
                      selectedGradeFilter === item.grade
                        ? 'border-[var(--t-accent)] bg-[var(--t-accent-soft)] text-[var(--t-masthead)]'
                        : 'border-[var(--t-border)] bg-[var(--t-surface)] text-[var(--t-text-secondary)] hover:border-[var(--t-border-strong)]'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-mono">{item.grade}</span>
                    <span className="font-mono text-[var(--t-text-muted)] tabular-nums">
                      {item.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {performanceSignals.closestUpgrade.length > 0 && (
              <div className="mt-4 border-t border-[var(--t-border)] pt-3.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[var(--t-masthead)]">
                    Closest Grade Upgrades
                  </span>
                  <span className="text-[var(--t-text-muted)]">Click to simulate</span>
                </div>
                <div className="mt-2 divide-y divide-[var(--t-border)]">
                  {performanceSignals.closestUpgrade.map(({ row, gap }) => (
                    <button
                      key={row.rowKey}
                      type="button"
                      onClick={() => applyQuickBoost(row, gap)}
                      className="flex w-full items-center justify-between gap-2 py-1.5 text-left text-[12px] transition-colors hover:text-[var(--t-accent)]"
                    >
                      <span className="truncate font-medium text-[var(--t-text)]">
                        {row.subjectName}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--t-accent)] tabular-nums">
                        +{gap.gap} → {gap.targetGrade}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* BAND 3 — Internal vs External Composition Band */}
        <section className="border-b border-[var(--t-border)] px-5 py-6 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-[17px] font-bold text-[var(--t-masthead)]">
                Internal vs. External Composition
              </h2>
              <p className="mt-0.5 text-[12px] text-[var(--t-text-muted)]">
                Top papers in active scope · Dashed rule marks 40-mark pass threshold.
              </p>
            </div>
            <div className="flex items-center gap-6 text-[12px]">
              <div>
                <span className="text-[var(--t-text-muted)]">Theory Avg </span>
                <AnimatedNumber
                  value={performanceSignals.theoryAvg}
                  decimals={1}
                  className="font-mono font-semibold text-[var(--t-masthead)]"
                />
              </div>
              <div>
                <span className="text-[var(--t-text-muted)]">Practical Avg </span>
                <AnimatedNumber
                  value={performanceSignals.practicalAvg}
                  decimals={1}
                  className="font-mono font-semibold text-[var(--t-masthead)]"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={subjectBarsData}
                margin={{ top: 8, right: 10, left: -18, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={activeTheme.chart.grid}
                />
                <XAxis
                  dataKey="code"
                  tick={{ fill: activeTheme.chart.tick, fontSize: 10 }}
                  axisLine={{ stroke: activeTheme.chart.grid }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: activeTheme.chart.tick, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <ReferenceLine
                  y={40}
                  stroke={activeTheme.vars.danger}
                  strokeDasharray="4 4"
                />
                <Bar
                  dataKey="internal"
                  stackId="marks"
                  name="Internal"
                  fill={activeTheme.chart.secondary}
                />
                <Bar
                  dataKey="external"
                  stackId="marks"
                  name="External"
                  fill={activeTheme.chart.primary}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* BAND 4 — Full-Bleed Interactive Subject Marks Ledger */}
        <section>
          <div className="flex flex-col justify-between gap-3 border-b border-[var(--t-border)] px-5 py-5 sm:flex-row sm:items-center sm:px-8">
            <div>
              <h2 className="font-display text-[17px] font-bold text-[var(--t-masthead)]">
                Subject Marks Ledger
              </h2>
              <p className="mt-0.5 text-[12px] text-[var(--t-text-muted)]">
                {filteredRows.length} of {scopeRows.length} papers
                {selectedGradeFilter ? ` · Grade ${selectedGradeFilter}` : ''} · Click any row to inspect &amp; jump to syllabus
              </p>
            </div>

            <div className="no-print flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--t-text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={subjectQuery}
                  onChange={(e) => setSubjectQuery(e.target.value)}
                  placeholder="Filter papers…"
                  aria-label="Filter subjects in ledger"
                  className="h-8 w-44 border border-[var(--t-border-strong)] bg-[var(--t-surface)] pr-2.5 pl-8 text-[12px] text-[var(--t-text)] placeholder-[var(--t-text-muted)] focus:border-[var(--t-accent)] focus:outline-none"
                />
              </div>

              <div className="inline-flex border border-[var(--t-border)] bg-[var(--t-surface)] p-0.5">
                {SUBJECT_TYPE_FILTERS.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSubjectTypeFilter(type)}
                    className={`px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                      subjectTypeFilter === type
                        ? 'bg-[var(--t-masthead)] text-[var(--t-bg)]'
                        : 'text-[var(--t-text-secondary)] hover:text-[var(--t-text)]'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              {(selectedGradeFilter || subjectQuery || subjectTypeFilter !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedGradeFilter(null);
                    setSubjectQuery('');
                    setSubjectTypeFilter('All');
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--t-accent)] hover:underline"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] border-collapse text-left text-[12px]">
              <thead>
                <tr className="border-b border-[var(--t-border)] bg-[var(--t-surface)] text-[11px] font-semibold text-[var(--t-text-muted)]">
                  <th className="px-5 py-3 sm:px-8">
                    <button
                      type="button"
                      onClick={() => handleSort('code')}
                      className="inline-flex items-center gap-1 hover:text-[var(--t-text)]"
                    >
                      <span>Paper</span>
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('credits')}
                      className="inline-flex items-center gap-1 hover:text-[var(--t-text)]"
                    >
                      <span>Cr</span>
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('internal')}
                      className="inline-flex items-center gap-1 hover:text-[var(--t-text)]"
                    >
                      <span>Int</span>
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('external')}
                      className="inline-flex items-center gap-1 hover:text-[var(--t-text)]"
                    >
                      <span>Ext</span>
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('total')}
                      className="inline-flex items-center gap-1 hover:text-[var(--t-text)]"
                    >
                      <span>{simulateMode ? 'Simulate' : 'Total'}</span>
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-5 py-3 text-right sm:px-8">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--t-border)]">
                {filteredRows.map((row) => {
                  const isExpanded = expandedRowKey === row.rowKey;
                  const nextGap = getNextGradeGap(row.total);
                  const internalPct = Math.min(100, row.internal);
                  const externalPct = Math.min(100 - internalPct, row.external);

                  return (
                    <Fragment key={row.rowKey}>
                      <tr
                        onClick={() =>
                          setExpandedRowKey((prev) =>
                            prev === row.rowKey ? null : row.rowKey
                          )
                        }
                        className={`cursor-pointer transition-colors duration-100 ${
                          row.isModified
                            ? 'bg-[var(--t-accent-soft)]/50 hover:bg-[var(--t-accent-soft)]/75'
                            : isExpanded
                              ? 'bg-[var(--t-surface)]'
                              : 'hover:bg-[var(--t-surface)]'
                        }`}
                      >
                        <td className="px-5 py-3.5 font-mono font-medium text-[var(--t-text)] tabular-nums sm:px-8">
                          <span className="inline-flex items-center gap-1.5">
                            <ChevronDown
                              className={`h-3 w-3 text-[var(--t-text-muted)] transition-transform duration-150 ${
                                isExpanded ? 'rotate-180 text-[var(--t-accent)]' : ''
                              }`}
                              aria-hidden="true"
                            />
                            <span>{row.paperCode}</span>
                            <span className="text-[10px] text-[var(--t-text-muted)]">
                              S{row.semester}
                            </span>
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-medium text-[var(--t-text)]">
                          <span>{row.subjectName}</span>
                          {row.isModified && (
                            <span className="ml-2 font-mono text-[10px] text-[var(--t-accent)]">
                              (was {row.originalTotal})
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-[var(--t-text-secondary)] tabular-nums">
                          {row.credits}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-[var(--t-text-secondary)] tabular-nums">
                          {row.internal}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-[var(--t-text-secondary)] tabular-nums">
                          {row.external}
                        </td>
                        <td
                          className="px-4 py-3.5 text-right font-mono font-semibold text-[var(--t-masthead)] tabular-nums"
                          onClick={(e) => {
                            if (simulateMode) e.stopPropagation();
                          }}
                        >
                          {simulateMode ? (
                            <div className="inline-flex items-center justify-end gap-2">
                              <button
                                type="button"
                                aria-label={`Decrease marks for ${row.subjectName}`}
                                onClick={() =>
                                  updateSimulatedMark(
                                    row.rowKey,
                                    row.originalTotal,
                                    row.total - 1
                                  )
                                }
                                className="inline-flex h-6 w-6 items-center justify-center border border-[var(--t-border-strong)] bg-[var(--t-surface)] text-[var(--t-text-secondary)] hover:border-[var(--t-accent)] hover:text-[var(--t-text)]"
                              >
                                <Minus className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <input
                                type="range"
                                min={0}
                                max={100}
                                value={row.total}
                                aria-label={`Simulate total marks for ${row.subjectName}`}
                                onChange={(e) =>
                                  updateSimulatedMark(
                                    row.rowKey,
                                    row.originalTotal,
                                    Number(e.target.value)
                                  )
                                }
                                className="sim-slider w-20"
                              />
                              <button
                                type="button"
                                aria-label={`Increase marks for ${row.subjectName}`}
                                onClick={() =>
                                  updateSimulatedMark(
                                    row.rowKey,
                                    row.originalTotal,
                                    row.total + 1
                                  )
                                }
                                className="inline-flex h-6 w-6 items-center justify-center border border-[var(--t-border-strong)] bg-[var(--t-surface)] text-[var(--t-text-secondary)] hover:border-[var(--t-accent)] hover:text-[var(--t-text)]"
                              >
                                <Plus className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <span className="w-7 text-right">{row.total}</span>
                            </div>
                          ) : (
                            row.total
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono font-bold tabular-nums sm:px-8">
                          <span
                            style={{
                              color:
                                activeTheme.chart.grades[row.grade] ??
                                activeTheme.vars.text,
                            }}
                          >
                            {row.grade}
                          </span>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="bg-[var(--t-surface-alt)]/45">
                          <td colSpan={7} className="px-5 py-4 sm:px-8">
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                              <div className="flex-1 space-y-2">
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--t-text-muted)]">
                                  <span>
                                    Type:{' '}
                                    <strong className="font-semibold text-[var(--t-text)]">
                                      {row.type}
                                    </strong>
                                  </span>
                                  <span>·</span>
                                  <span className="font-mono tabular-nums">
                                    Weighted Points:{' '}
                                    <strong className="text-[var(--t-text)]">
                                      {row.credits} × {row.gradePoints} ={' '}
                                      {row.credits * row.gradePoints}
                                    </strong>
                                  </span>
                                  {nextGap && (
                                    <>
                                      <span>·</span>
                                      <span className="font-mono font-semibold text-[var(--t-accent)] tabular-nums">
                                        +{nextGap.gap} marks to {nextGap.targetGrade}
                                      </span>
                                    </>
                                  )}
                                </div>

                                <div className="relative h-2 w-full max-w-md overflow-hidden bg-[var(--t-surface-alt)]">
                                  <div className="flex h-full w-full">
                                    <div
                                      style={{
                                        width: `${internalPct}%`,
                                        backgroundColor: activeTheme.chart.secondary,
                                      }}
                                    />
                                    <div
                                      style={{
                                        width: `${externalPct}%`,
                                        backgroundColor: activeTheme.chart.primary,
                                      }}
                                    />
                                  </div>
                                  <span
                                    aria-hidden="true"
                                    className="absolute top-0 bottom-0 left-[40%] w-px bg-[var(--t-danger)]"
                                  />
                                </div>

                                <div className="flex items-center gap-4 font-mono text-[10px] text-[var(--t-text-muted)] tabular-nums">
                                  <span>Internal {row.internal}</span>
                                  <span>External {row.external}</span>
                                  <span>Total {row.total}/100</span>
                                </div>
                              </div>

                              <div className="no-print flex shrink-0 flex-wrap items-center gap-2">
                                {nextGap && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      applyQuickBoost(row, nextGap);
                                    }}
                                    className="inline-flex h-8 items-center gap-1.5 border border-[var(--t-border-strong)] bg-[var(--t-surface)] px-3 text-[11px] font-semibold text-[var(--t-masthead)] hover:border-[var(--t-accent)]"
                                  >
                                    <SlidersHorizontal className="h-3 w-3 text-[var(--t-accent)]" aria-hidden="true" />
                                    <span>Simulate {nextGap.targetGrade}</span>
                                  </button>
                                )}

                                {onOpenResourceForSubject && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onOpenResourceForSubject({
                                        subjectCode: row.paperCode,
                                        subjectName: row.subjectName,
                                        programmeShort: student.programmeShort,
                                        semester: row.semester,
                                      });
                                    }}
                                    className="inline-flex h-8 items-center gap-1.5 bg-[var(--t-accent)] px-3 text-[11px] font-semibold text-[var(--t-accent-text)] hover:bg-[var(--t-accent-hover)]"
                                  >
                                    <BookOpen className="h-3 w-3" aria-hidden="true" />
                                    <span>Open Syllabus</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <ShareCardModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        rankedItem={{
          ...activeRanked,
          student: effectiveStudent,
          metrics: effectiveMetrics,
          universityRank: overrideCount > 0 ? projectedRank : universityRank,
        }}
        activeTheme={activeTheme}
        totalRanked={rankedStudents.length}
      />
    </div>
  );
}
