/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeftRight,
  ArrowUpRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Globe,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function getInitials(name) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function LeaderboardView({
  rankedStudents,
  cloudEntries,
  currentUserEnrollment,
  onInspectStudent,
  onOpenLogin,
  activeTheme,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [metricMode, setMetricMode] = useState('cgpa');
  const [selectedInstitute, setSelectedInstitute] = useState('ALL');
  const [activeProfileId, setActiveProfileId] = useState(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareLeftId, setCompareLeftId] = useState('');
  const [compareRightId, setCompareRightId] = useState('');

  const entries = useMemo(() => {
    const map = new Map();

    for (const c of cloudEntries) {
      map.set(c.enrollmentNo, {
        enrollmentNo: c.enrollmentNo,
        name: c.displayName,
        instituteShort: c.instituteShort,
        instituteCode: c.instituteCode,
        programName: c.programName,
        programCode: c.programCode,
        batch: c.batch,
        cgpa: c.cgpa,
        latestSgpa: c.latestSgpa,
        percentage: c.percentage,
        totalCredits: c.totalCredits,
        semesterCount: c.semesterCount,
        source: 'cloud-summary',
      });
    }

    for (const r of rankedStudents) {
      const s = r.student;
      const latestSgpa =
        r.metrics.semesterSummaries[r.metrics.semesterSummaries.length - 1]
          ?.sgpa ?? r.metrics.cgpa;
      map.set(s.enrollmentNo, {
        enrollmentNo: s.enrollmentNo,
        name: s.name,
        instituteShort: s.collegeShort,
        instituteCode: s.collegeCode,
        programName: s.programmeShort || s.programmeName,
        programCode: s.programmeCode,
        batch: String(s.batchYear),
        cgpa: r.metrics.cgpa,
        latestSgpa,
        percentage: r.metrics.ipuPercentage,
        totalCredits: r.metrics.earnedCredits,
        semesterCount: s.semesters.length,
        source: 'local-full',
        fullRanked: r,
      });
    }

    return Array.from(map.values()).sort((a, b) => {
      const primaryA = metricMode === 'cgpa' ? a.cgpa : a.latestSgpa;
      const primaryB = metricMode === 'cgpa' ? b.cgpa : b.latestSgpa;
      if (primaryB !== primaryA) return primaryB - primaryA;
      return b.percentage - a.percentage;
    });
  }, [rankedStudents, cloudEntries, metricMode]);

  const institutes = useMemo(() => {
    const set = new Set();
    entries.forEach((e) => set.add(e.instituteShort));
    return ['ALL', ...Array.from(set).sort()];
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (
        selectedInstitute !== 'ALL' &&
        entry.instituteShort !== selectedInstitute
      ) {
        return false;
      }
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.enrollmentNo.includes(q) ||
        entry.instituteShort.toLowerCase().includes(q) ||
        entry.programName.toLowerCase().includes(q)
      );
    });
  }, [entries, searchQuery, selectedInstitute]);

  const podium = useMemo(() => {
    if (searchQuery.trim() || selectedInstitute !== 'ALL' || entries.length < 3) {
      return [];
    }
    return entries.slice(0, 3);
  }, [entries, searchQuery, selectedInstitute]);

  const activeProfile = useMemo(() => {
    if (!activeProfileId) return null;
    const idx = entries.findIndex((e) => e.enrollmentNo === activeProfileId);
    if (idx === -1) return null;
    const filteredIdx = filteredEntries.findIndex(
      (e) => e.enrollmentNo === activeProfileId
    );
    const entry = entries[idx];
    let topSubjects = [];
    if (entry.fullRanked) {
      const allSubs = [];
      for (const sem of entry.fullRanked.student.semesters) {
        for (const sub of sem.subjects) {
          allSubs.push({
            ...sub,
            semester: sem.semester,
            total: sub.internal + sub.external,
          });
        }
      }
      topSubjects = allSubs.sort((a, b) => b.total - a.total).slice(0, 3);
    }
    return {
      entry,
      rank: idx + 1,
      filteredIdx,
      topSubjects,
    };
  }, [activeProfileId, entries, filteredEntries]);

  const navigatePeer = (dir) => {
    if (!activeProfile || filteredEntries.length <= 1) return;
    const cur =
      activeProfile.filteredIdx >= 0 ? activeProfile.filteredIdx : 0;
    const nextIdx =
      (cur + dir + filteredEntries.length) % filteredEntries.length;
    setActiveProfileId(filteredEntries[nextIdx].enrollmentNo);
  };

  useEffect(() => {
    if (!activeProfileId && !compareOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setActiveProfileId(null);
        setCompareOpen(false);
      } else if (activeProfileId && !compareOpen) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          navigatePeer(1);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          navigatePeer(-1);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeProfileId, compareOpen, activeProfile, filteredEntries]);

  const handleOpenCompareFor = (enrollmentNo, secondId = null) => {
    setCompareLeftId(enrollmentNo);
    const preferred =
      secondId && secondId !== enrollmentNo
        ? entries.find((e) => e.enrollmentNo === secondId)
        : currentUserEnrollment && currentUserEnrollment !== enrollmentNo
          ? entries.find((e) => e.enrollmentNo === currentUserEnrollment)
          : null;
    const other =
      preferred ?? entries.find((e) => e.enrollmentNo !== enrollmentNo);
    setCompareRightId(other?.enrollmentNo ?? '');
    setActiveProfileId(null);
    setCompareOpen(true);
  };

  const compareLeft =
    entries.find((e) => e.enrollmentNo === compareLeftId) ?? entries[0];
  const compareRight =
    entries.find((e) => e.enrollmentNo === compareRightId) ??
    entries.find((e) => e.enrollmentNo !== compareLeft?.enrollmentNo);

  const compareCurveData = useMemo(() => {
    if (!compareLeft?.fullRanked || !compareRight?.fullRanked) return [];
    const semSet = new Set();
    compareLeft.fullRanked.metrics.semesterSummaries.forEach((s) =>
      semSet.add(s.semester)
    );
    compareRight.fullRanked.metrics.semesterSummaries.forEach((s) =>
      semSet.add(s.semester)
    );
    return Array.from(semSet)
      .sort((a, b) => a - b)
      .map((sem) => ({
        sem: `Sem ${sem}`,
        left:
          compareLeft.fullRanked?.metrics.semesterSummaries.find(
            (s) => s.semester === sem
          )?.sgpa ?? null,
        right:
          compareRight.fullRanked?.metrics.semesterSummaries.find(
            (s) => s.semester === sem
          )?.sgpa ?? null,
      }));
  }, [compareLeft, compareRight]);

  const tooltipStyle = {
    backgroundColor: activeTheme.chart.tooltipBg,
    borderColor: activeTheme.chart.tooltipBorder,
    borderRadius: '2px',
    fontSize: '12px',
    color: activeTheme.chart.tooltipText,
  };

  return (
    <div className="mx-auto max-w-[1440px]">
      {/* Architectural Masthead Banner */}
      <section className="flex flex-col justify-between gap-5 border-b border-[var(--t-border)] px-5 py-8 sm:flex-row sm:items-end sm:px-8 lg:px-10 lg:py-10">
        <div>
          <p className="text-[12px] font-semibold text-[var(--t-accent)]">
            Live Cohort Standings
          </p>
          <h1 className="mt-2 font-display text-[34px] leading-[1.08] font-bold tracking-[-0.03em] text-[var(--t-masthead)] sm:text-[46px]">
            Leaderboard
          </h1>
          <p className="mt-2 max-w-xl text-[14px] text-[var(--t-text-secondary)]">
            Automatically updated as students verify transcripts from the GGSIPU portal. Click any row to peek or compare head-to-head.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex border border-[var(--t-border-strong)] bg-[var(--t-surface)] p-0.5">
            <button
              type="button"
              onClick={() => setMetricMode('cgpa')}
              className={`relative px-3.5 py-1.5 text-[12px] font-semibold whitespace-nowrap transition-colors duration-150 ${
                metricMode === 'cgpa'
                  ? 'text-[var(--t-bg)]'
                  : 'text-[var(--t-text-muted)] hover:text-[var(--t-text)]'
              }`}
            >
              {metricMode === 'cgpa' && (
                <motion.span
                  layoutId="leaderboard-metric-pill"
                  transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                  className="absolute inset-0 bg-[var(--t-masthead)]"
                />
              )}
              <span className="relative z-10">CGPA</span>
            </button>
            <button
              type="button"
              onClick={() => setMetricMode('latestSgpa')}
              className={`relative px-3.5 py-1.5 text-[12px] font-semibold whitespace-nowrap transition-colors duration-150 ${
                metricMode === 'latestSgpa'
                  ? 'text-[var(--t-bg)]'
                  : 'text-[var(--t-text-muted)] hover:text-[var(--t-text)]'
              }`}
            >
              {metricMode === 'latestSgpa' && (
                <motion.span
                  layoutId="leaderboard-metric-pill"
                  transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                  className="absolute inset-0 bg-[var(--t-masthead)]"
                />
              )}
              <span className="relative z-10">Latest SGPA</span>
            </button>
          </div>

          {entries.length >= 2 && (
            <button
              type="button"
              onClick={() => handleOpenCompareFor(entries[0].enrollmentNo)}
              className="inline-flex h-9 items-center gap-1.5 border border-[var(--t-border-strong)] bg-[var(--t-surface)] px-3.5 text-[12px] font-semibold text-[var(--t-masthead)] whitespace-nowrap transition-colors duration-150 hover:border-[var(--t-accent)] hover:text-[var(--t-accent)]"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Head-to-Head Compare</span>
            </button>
          )}
        </div>
      </section>

      {/* Architectural Top-3 Podium Strip (Unboxed Hairline Band) */}
      {podium.length === 3 && (
        <section className="grid grid-cols-1 divide-y divide-[var(--t-border)] border-b border-[var(--t-border)] bg-[var(--t-surface)] md:grid-cols-3 md:divide-x md:divide-y-0">
          {podium.map((entry, idx) => {
            const score = metricMode === 'cgpa' ? entry.cgpa : entry.latestSgpa;
            const isLeader = idx === 0;
            return (
              <button
                key={entry.enrollmentNo}
                type="button"
                onClick={() => setActiveProfileId(entry.enrollmentNo)}
                className="group flex flex-col justify-between px-5 py-6 text-left transition-colors duration-150 hover:bg-[var(--t-surface-alt)] sm:px-8"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[12px] font-bold tabular-nums ${
                      isLeader ? 'text-[var(--t-accent)]' : 'text-[var(--t-text-muted)]'
                    }`}
                  >
                    RANK 0{idx + 1}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
                    {entry.instituteShort} · {entry.programName}
                  </span>
                </div>

                <div className="mt-5 flex items-baseline justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-[19px] font-bold text-[var(--t-masthead)] transition-colors group-hover:text-[var(--t-accent)]">
                      {entry.name}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
                      {entry.enrollmentNo} · {entry.percentage.toFixed(1)}%
                    </p>
                  </div>
                  <span className="shrink-0 font-display text-[32px] leading-none font-bold tracking-[-0.03em] text-[var(--t-masthead)] tabular-nums">
                    {score.toFixed(2)}
                  </span>
                </div>
              </button>
            );
          })}
        </section>
      )}

      {/* Search & Filter Control Ribbon */}
      <div className="flex flex-col justify-between gap-3 border-b border-[var(--t-border)] px-5 py-4 sm:flex-row sm:items-center sm:px-8 lg:px-10">
        <div className="relative w-full max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--t-text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by student name, enrollment number, or institute…"
            aria-label="Search leaderboard"
            className="h-9 w-full border border-[var(--t-border-strong)] bg-[var(--t-surface)] pr-3 pl-9 text-[13px] text-[var(--t-text)] placeholder-[var(--t-text-muted)] transition-colors duration-150 focus:border-[var(--t-accent)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--t-text-muted)]">
          {institutes.length > 2 &&
            institutes.map((inst) => {
              const active = selectedInstitute === inst;
              return (
                <button
                  key={inst}
                  type="button"
                  onClick={() => setSelectedInstitute(inst)}
                  className={`px-2.5 py-1 text-[11px] font-semibold transition-colors duration-150 ${
                    active
                      ? 'bg-[var(--t-masthead)] text-[var(--t-bg)]'
                      : 'border border-[var(--t-border)] bg-[var(--t-surface)] text-[var(--t-text-secondary)] hover:text-[var(--t-text)]'
                  }`}
                >
                  {inst}
                </button>
              );
            })}
          <span className="font-mono text-[11px] tabular-nums">
            {filteredEntries.length} {filteredEntries.length === 1 ? 'student' : 'students'}
          </span>
        </div>
      </div>

      {/* Main Full-Width Hairline Directory */}
      {entries.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
          className="mx-auto max-w-xl px-5 py-20 text-center"
        >
          <Trophy className="mx-auto h-7 w-7 text-[var(--t-accent)]" aria-hidden="true" />
          <h2 className="mt-4 font-display text-[26px] font-bold tracking-[-0.025em] text-[var(--t-masthead)]">
            No students ranked yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-[14px] text-[var(--t-text-secondary)]">
            Sign in through the IPU Portal or import an official GGSIPU Result PDF to publish the first verified score on this leaderboard.
          </p>
          <button
            type="button"
            onClick={onOpenLogin}
            className="mt-6 inline-flex h-10 items-center gap-2 bg-[var(--t-accent)] px-5 text-[13px] font-semibold text-[var(--t-accent-text)] transition-colors duration-150 hover:bg-[var(--t-accent-hover)]"
          >
            <Globe className="h-4 w-4" aria-hidden="true" />
            <span>Sign in to IPU Portal</span>
          </button>
        </motion.div>
      ) : filteredEntries.length === 0 ? (
        <div className="px-5 py-16 text-center">
          <p className="text-[14px] font-medium text-[var(--t-text)]">
            No students match “{searchQuery}”.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedInstitute('ALL');
            }}
            className="mt-2 text-[12px] font-semibold text-[var(--t-accent)] hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[var(--t-border)]">
          {filteredEntries.map((entry, idx) => {
            const globalRank =
              entries.findIndex((e) => e.enrollmentNo === entry.enrollmentNo) + 1;
            const isCurrentUser = currentUserEnrollment === entry.enrollmentNo;
            const score = metricMode === 'cgpa' ? entry.cgpa : entry.latestSgpa;
            const barWidth = Math.max(8, Math.min(100, (score / 10) * 100));

            return (
              <motion.div
                key={entry.enrollmentNo}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.14, delay: Math.min(idx * 0.015, 0.14) }}
                onClick={() => setActiveProfileId(entry.enrollmentNo)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveProfileId(entry.enrollmentNo);
                  }
                }}
                className={`group flex cursor-pointer items-center justify-between gap-4 px-5 py-4 transition-colors duration-100 hover:bg-[var(--t-surface)] sm:px-8 lg:px-10 ${
                  isCurrentUser ? 'bg-[var(--t-accent-soft)]/50' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-4">
                  <span
                    className={`w-10 shrink-0 font-mono text-[13px] font-bold tabular-nums ${
                      globalRank <= 3
                        ? 'text-[var(--t-accent)]'
                        : 'text-[var(--t-text-muted)]'
                    }`}
                  >
                    #{String(globalRank).padStart(2, '0')}
                  </span>

                  <span
                    aria-hidden="true"
                    className="hidden h-9 w-9 shrink-0 items-center justify-center border border-[var(--t-border)] bg-[var(--t-surface)] font-mono text-[11px] font-semibold text-[var(--t-masthead)] sm:flex"
                  >
                    {getInitials(entry.name)}
                  </span>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-display text-[15px] font-semibold text-[var(--t-masthead)] transition-colors group-hover:text-[var(--t-accent)]">
                        {entry.name}
                      </p>
                      {isCurrentUser && (
                        <span className="font-mono text-[10px] font-bold text-[var(--t-accent)] uppercase">
                          You
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-[12px] text-[var(--t-text-muted)]">
                      {entry.instituteShort} · {entry.programName}
                      <span className="hidden sm:inline">
                        {' '}
                        · <span className="font-mono tabular-nums">{entry.enrollmentNo}</span>
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-5">
                  {/* Inline relative score bar on desktop */}
                  <div className="hidden w-28 md:block">
                    <div className="h-1.5 w-full overflow-hidden bg-[var(--t-surface-alt)]">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${barWidth}%`,
                          backgroundColor:
                            globalRank === 1
                              ? activeTheme.vars.accent
                              : activeTheme.chart.primary,
                        }}
                      />
                    </div>
                  </div>

                  {entries.length >= 2 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenCompareFor(entry.enrollmentNo);
                      }}
                      className="hidden h-8 items-center gap-1.5 border border-[var(--t-border)] bg-[var(--t-surface)] px-2.5 text-[11px] font-semibold text-[var(--t-text-secondary)] transition-colors duration-150 hover:border-[var(--t-accent)] hover:text-[var(--t-accent)] sm:inline-flex"
                    >
                      <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                      <span>Compare</span>
                    </button>
                  )}

                  <div className="w-20 text-right">
                    <p className="font-display text-[20px] leading-none font-bold text-[var(--t-masthead)] tabular-nums">
                      {score.toFixed(2)}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-[var(--t-text-muted)] tabular-nums">
                      {entry.percentage.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Right Slide-Over Profile Peek Drawer */}
      <AnimatePresence>
        {activeProfile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeProfile.entry.name} academic profile`}
            onClick={() => setActiveProfileId(null)}
            className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-lg flex-col border-l border-[var(--t-border-strong)] bg-[var(--t-surface)] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[var(--t-border)] px-5 py-3.5">
                <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
                  <span className="font-semibold text-[var(--t-accent)]">
                    Rank #{activeProfile.rank} of {entries.length}
                  </span>
                  {entries.length > 1 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        Top{' '}
                        {Math.max(
                          1,
                          Math.round((activeProfile.rank / entries.length) * 100)
                        )}
                        %
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {filteredEntries.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => navigatePeer(-1)}
                        aria-label="Previous student"
                        className="inline-flex h-7 w-7 items-center justify-center border border-[var(--t-border)] bg-[var(--t-bg)] text-[var(--t-text-secondary)] hover:border-[var(--t-accent)] hover:text-[var(--t-accent)]"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigatePeer(1)}
                        aria-label="Next student"
                        className="inline-flex h-7 w-7 items-center justify-center border border-[var(--t-border)] bg-[var(--t-bg)] text-[var(--t-text-secondary)] hover:border-[var(--t-accent)] hover:text-[var(--t-accent)]"
                      >
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveProfileId(null)}
                    aria-label="Close profile drawer"
                    className="ml-1 inline-flex h-7 w-7 items-center justify-center text-[var(--t-text-muted)] hover:bg-[var(--t-surface-alt)] hover:text-[var(--t-text)]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[var(--t-border-strong)] bg-[var(--t-bg)] font-mono text-[15px] font-bold text-[var(--t-masthead)]">
                    {getInitials(activeProfile.entry.name)}
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-[22px] font-bold tracking-[-0.025em] text-[var(--t-masthead)]">
                      {activeProfile.entry.name}
                    </h2>
                    <p className="mt-0.5 text-[12px] text-[var(--t-text-secondary)]">
                      {activeProfile.entry.instituteShort} ·{' '}
                      {activeProfile.entry.programName} · Batch{' '}
                      {activeProfile.entry.batch}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
                      {activeProfile.entry.enrollmentNo}
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 divide-x divide-y divide-[var(--t-border)] border border-[var(--t-border)] bg-[var(--t-bg)]">
                  {[
                    { label: 'CGPA', value: activeProfile.entry.cgpa.toFixed(2), highlight: true },
                    { label: 'Latest SGPA', value: activeProfile.entry.latestSgpa.toFixed(2), highlight: false },
                    { label: 'CBCS %', value: `${activeProfile.entry.percentage.toFixed(1)}%`, highlight: false },
                    { label: 'Credits', value: `${activeProfile.entry.totalCredits}`, highlight: false },
                  ].map((kpi) => (
                    <div key={kpi.label} className="p-4">
                      <p className="text-[11px] font-medium text-[var(--t-text-muted)]">
                        {kpi.label}
                      </p>
                      <p
                        className={`mt-1 font-display text-[24px] font-bold tabular-nums ${
                          kpi.highlight
                            ? 'text-[var(--t-accent)]'
                            : 'text-[var(--t-masthead)]'
                        }`}
                      >
                        {kpi.value}
                      </p>
                    </div>
                  ))}
                </div>

                {activeProfile.entry.fullRanked &&
                  activeProfile.entry.fullRanked.metrics.semesterSummaries.length >
                    0 && (
                    <div className="mt-6 border border-[var(--t-border)] bg-[var(--t-bg)] p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-[13px] font-semibold text-[var(--t-masthead)]">
                          Semester SGPA Trajectory
                        </p>
                        <span className="font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
                          {activeProfile.entry.semesterCount} semesters
                        </span>
                      </div>
                      <div className="mt-3 h-[170px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={activeProfile.entry.fullRanked.metrics.semesterSummaries.map(
                              (s) => ({
                                sem: `Sem ${s.semester}`,
                                sgpa: s.sgpa,
                              })
                            )}
                            margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                          >
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke={activeTheme.chart.grid}
                            />
                            <XAxis
                              dataKey="sem"
                              tick={{ fill: activeTheme.chart.tick, fontSize: 11 }}
                              axisLine={{ stroke: activeTheme.chart.grid }}
                              tickLine={false}
                            />
                            <YAxis
                              domain={[0, 10]}
                              tick={{ fill: activeTheme.chart.tick, fontSize: 11 }}
                              axisLine={false}
                              tickLine={false}
                            />
                            <Tooltip contentStyle={tooltipStyle} />
                            <Line
                              type="monotone"
                              dataKey="sgpa"
                              name="SGPA"
                              stroke={activeTheme.chart.primary}
                              strokeWidth={2.5}
                              dot={{ r: 3.5, fill: activeTheme.chart.secondary }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  )}

                {activeProfile.topSubjects.length > 0 && (
                  <div className="mt-6">
                    <p className="text-[12px] font-semibold text-[var(--t-masthead)]">
                      Strongest Papers
                    </p>
                    <div className="mt-2 divide-y divide-[var(--t-border)] border border-[var(--t-border)] bg-[var(--t-bg)]">
                      {activeProfile.topSubjects.map((sub) => (
                        <div
                          key={`${sub.semester}-${sub.paperCode}`}
                          className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-[12px]"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-[var(--t-text)]">
                              {sub.subjectName}
                            </p>
                            <p className="font-mono text-[10px] text-[var(--t-text-muted)] tabular-nums">
                              {sub.paperCode} · Sem {sub.semester} · {sub.credits} cr
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-[13px] font-bold text-[var(--t-accent)] tabular-nums">
                            {sub.total}/100
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--t-border)] bg-[var(--t-bg)] px-6 py-4">
                {entries.length >= 2 && (
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenCompareFor(activeProfile.entry.enrollmentNo)
                    }
                    className="inline-flex h-9 items-center gap-1.5 border border-[var(--t-border-strong)] bg-[var(--t-surface)] px-3.5 text-[12px] font-semibold text-[var(--t-masthead)] whitespace-nowrap hover:border-[var(--t-accent)]"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {currentUserEnrollment &&
                      currentUserEnrollment !== activeProfile.entry.enrollmentNo
                        ? 'Compare with Me'
                        : 'Compare Side-by-Side'}
                    </span>
                  </button>
                )}

                {activeProfile.entry.fullRanked && (
                  <button
                    type="button"
                    onClick={() => {
                      onInspectStudent(activeProfile.entry.enrollmentNo);
                      setActiveProfileId(null);
                    }}
                    className="ml-auto inline-flex h-9 items-center gap-1.5 bg-[var(--t-accent)] px-4 text-[12px] font-semibold text-[var(--t-accent-text)] whitespace-nowrap hover:bg-[var(--t-accent-hover)]"
                  >
                    <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Full Analytics</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Head-to-Head Compare Dialog */}
      <AnimatePresence>
        {compareOpen && compareLeft && compareRight && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Compare two students"
            onClick={() => setCompareOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 8 }}
              transition={{ duration: 0.16 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto border border-[var(--t-border-strong)] bg-[var(--t-surface)] p-6 shadow-2xl sm:p-7"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[var(--t-border)] pb-4">
                <div>
                  <p className="text-[11px] font-semibold text-[var(--t-accent)]">
                    Head-to-Head Comparison
                  </p>
                  <h2 className="mt-1 font-display text-[22px] font-bold tracking-[-0.025em] text-[var(--t-masthead)]">
                    Compare Students
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCompareOpen(false)}
                  aria-label="Close compare modal"
                  className="inline-flex h-8 w-8 items-center justify-center text-[var(--t-text-muted)] hover:bg-[var(--t-surface-alt)] hover:text-[var(--t-text)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--t-accent)]">
                    Student A
                  </label>
                  <select
                    value={compareLeft.enrollmentNo}
                    onChange={(e) => setCompareLeftId(e.target.value)}
                    className="mt-1 h-9 w-full border border-[var(--t-border-strong)] bg-[var(--t-bg)] px-3 text-[12px] font-medium text-[var(--t-text)]"
                  >
                    {entries.map((e) => (
                      <option key={e.enrollmentNo} value={e.enrollmentNo}>
                        {e.name} ({e.cgpa.toFixed(2)} CGPA)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--t-secondary)]">
                    Student B
                  </label>
                  <select
                    value={compareRight.enrollmentNo}
                    onChange={(e) => setCompareRightId(e.target.value)}
                    className="mt-1 h-9 w-full border border-[var(--t-border-strong)] bg-[var(--t-bg)] px-3 text-[12px] font-medium text-[var(--t-text)]"
                  >
                    {entries.map((e) => (
                      <option key={e.enrollmentNo} value={e.enrollmentNo}>
                        {e.name} ({e.cgpa.toFixed(2)} CGPA)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-5 divide-y divide-[var(--t-border)] border border-[var(--t-border)] bg-[var(--t-bg)]">
                {[
                  {
                    label: 'Cumulative CGPA',
                    leftVal: compareLeft.cgpa,
                    rightVal: compareRight.cgpa,
                    format: (v) => v.toFixed(2),
                    max: 10,
                  },
                  {
                    label: 'Latest SGPA',
                    leftVal: compareLeft.latestSgpa,
                    rightVal: compareRight.latestSgpa,
                    format: (v) => v.toFixed(2),
                    max: 10,
                  },
                  {
                    label: 'Equivalent %',
                    leftVal: compareLeft.percentage,
                    rightVal: compareRight.percentage,
                    format: (v) => `${v.toFixed(1)}%`,
                    max: 100,
                  },
                ].map((row) => (
                  <div key={row.label} className="p-4">
                    <div className="flex items-center justify-between text-[12px] font-semibold">
                      <span
                        className="font-mono tabular-nums"
                        style={{ color: activeTheme.chart.primary }}
                      >
                        {row.format(row.leftVal)}
                      </span>
                      <span className="text-[var(--t-text-muted)]">{row.label}</span>
                      <span
                        className="font-mono tabular-nums"
                        style={{ color: activeTheme.chart.secondary }}
                      >
                        {row.format(row.rightVal)}
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <div className="h-2 overflow-hidden bg-[var(--t-surface-alt)]">
                        <div
                          className="ml-auto h-full"
                          style={{
                            width: `${Math.min(100, (row.leftVal / row.max) * 100)}%`,
                            backgroundColor: activeTheme.chart.primary,
                          }}
                        />
                      </div>
                      <div className="h-2 overflow-hidden bg-[var(--t-surface-alt)]">
                        <div
                          className="h-full"
                          style={{
                            width: `${Math.min(100, (row.rightVal / row.max) * 100)}%`,
                            backgroundColor: activeTheme.chart.secondary,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {compareCurveData.length > 0 && (
                <div className="mt-5 border border-[var(--t-border)] bg-[var(--t-bg)] p-4">
                  <p className="text-[13px] font-semibold text-[var(--t-masthead)]">
                    Semester SGPA Comparison
                  </p>
                  <div className="mt-3 h-[200px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={compareCurveData}
                        margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={activeTheme.chart.grid}
                        />
                        <XAxis
                          dataKey="sem"
                          tick={{ fill: activeTheme.chart.tick, fontSize: 11 }}
                          axisLine={{ stroke: activeTheme.chart.grid }}
                          tickLine={false}
                        />
                        <YAxis
                          domain={[0, 10]}
                          tick={{ fill: activeTheme.chart.tick, fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Line
                          type="monotone"
                          dataKey="left"
                          name={compareLeft.name}
                          stroke={activeTheme.chart.primary}
                          strokeWidth={2.5}
                          dot={{ r: 3.5 }}
                          connectNulls
                        />
                        <Line
                          type="monotone"
                          dataKey="right"
                          name={compareRight.name}
                          stroke={activeTheme.chart.secondary}
                          strokeWidth={2.5}
                          dot={{ r: 3.5 }}
                          connectNulls
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
