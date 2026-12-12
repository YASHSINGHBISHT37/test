/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function formatDelta(value, decimals = 2, suffix = '') {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}${suffix}`;
}

export function CompareView({
  rankedStudents,
  leftEnrollment,
  rightEnrollment,
  onChangeLeft,
  onChangeRight,
  onSwap,
  onInspectStudent,
  activeTheme,
}) {
  const left = useMemo(
    () =>
      rankedStudents.find((r) => r.student.enrollmentNo === leftEnrollment) ??
      rankedStudents[0],
    [rankedStudents, leftEnrollment]
  );

  const right = useMemo(
    () =>
      rankedStudents.find((r) => r.student.enrollmentNo === rightEnrollment) ??
      rankedStudents[1] ??
      rankedStudents[0],
    [rankedStudents, rightEnrollment]
  );

  const semesterChartData = useMemo(() => {
    if (!left || !right) return [];
    const maxSem = Math.max(
      left.metrics.completedSemesters,
      right.metrics.completedSemesters
    );
    const items = [];
    for (let sem = 1; sem <= maxSem; sem++) {
      const lSem = left.metrics.semesterSummaries.find((s) => s.semester === sem);
      const rSem = right.metrics.semesterSummaries.find((s) => s.semester === sem);
      if (lSem || rSem) {
        items.push({
          label: `Sem ${sem}`,
          leftSgpa: lSem ? Number(lSem.sgpa.toFixed(2)) : null,
          rightSgpa: rSem ? Number(rSem.sgpa.toFixed(2)) : null,
        });
      }
    }
    return items;
  }, [left, right]);

  if (!left || !right) return null;

  const tooltipStyle = {
    backgroundColor: activeTheme.chart.tooltipBg,
    borderColor: activeTheme.chart.tooltipBorder,
    borderRadius: '6px',
    fontSize: '12px',
    color: activeTheme.chart.tooltipText,
  };

  const cgpaDiff = left.metrics.cgpa - right.metrics.cgpa;

  return (
    <div className="space-y-6">
      <section className="linear-panel rounded-lg p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="flex-1">
            <label
              className="block font-mono text-[11px] font-semibold uppercase"
              style={{ color: activeTheme.chart.primary }}
            >
              Student A
            </label>
            <select
              value={left.student.enrollmentNo}
              onChange={(e) => onChangeLeft(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-[var(--t-border)] bg-[var(--t-bg)] px-3 text-xs font-medium text-[var(--t-text)]"
            >
              {rankedStudents.map((r) => (
                <option key={r.student.enrollmentNo} value={r.student.enrollmentNo}>
                  {r.student.name} · {r.student.collegeShort} ({r.metrics.cgpa.toFixed(2)})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onSwap}
            aria-label="Swap students"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center self-center rounded-lg border border-[var(--t-border)] bg-[var(--t-bg)] text-[var(--t-text)] hover:border-[var(--t-accent)] hover:text-[var(--t-accent)]"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex-1">
            <label
              className="block font-mono text-[11px] font-semibold uppercase"
              style={{ color: activeTheme.chart.secondary }}
            >
              Student B
            </label>
            <select
              value={right.student.enrollmentNo}
              onChange={(e) => onChangeRight(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-[var(--t-border)] bg-[var(--t-bg)] px-3 text-xs font-medium text-[var(--t-text)]"
            >
              {rankedStudents.map((r) => (
                <option key={r.student.enrollmentNo} value={r.student.enrollmentNo}>
                  {r.student.name} · {r.student.collegeShort} ({r.metrics.cgpa.toFixed(2)})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--t-border)] bg-[var(--t-bg)] p-4">
            <button
              type="button"
              onClick={() => onInspectStudent(left.student.enrollmentNo)}
              className="text-left text-xs font-semibold text-[var(--t-text)] hover:text-[var(--t-accent)]"
            >
              {left.student.name}
            </button>
            <p
              className="mt-1 font-mono text-2xl font-semibold tabular-nums"
              style={{ color: activeTheme.chart.primary }}
            >
              {left.metrics.cgpa.toFixed(2)} CGPA
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--t-text-muted)]">
              {left.metrics.ipuPercentage.toFixed(1)}% · {left.metrics.earnedCredits} cr
            </p>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--t-border)] bg-[var(--t-bg)] p-4 text-center">
            <span className="text-[11px] text-[var(--t-text-muted)]">CGPA Spread</span>
            <span className="mt-1 font-mono text-2xl font-semibold text-[var(--t-masthead)] tabular-nums">
              {formatDelta(cgpaDiff, 2)}
            </span>
          </div>

          <div className="rounded-xl border border-[var(--t-border)] bg-[var(--t-bg)] p-4 text-right">
            <button
              type="button"
              onClick={() => onInspectStudent(right.student.enrollmentNo)}
              className="text-right text-xs font-semibold text-[var(--t-text)] hover:text-[var(--t-accent)]"
            >
              {right.student.name}
            </button>
            <p
              className="mt-1 font-mono text-2xl font-semibold tabular-nums"
              style={{ color: activeTheme.chart.secondary }}
            >
              {right.metrics.cgpa.toFixed(2)} CGPA
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--t-text-muted)]">
              {right.metrics.ipuPercentage.toFixed(1)}% · {right.metrics.earnedCredits} cr
            </p>
          </div>
        </div>
      </section>

      <section className="linear-panel rounded-lg p-5 sm:p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--t-masthead)]">
          Semester-by-Semester SGPA Curve
        </h2>
        <div className="mt-4 h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={semesterChartData}
              margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={activeTheme.chart.grid} />
              <XAxis
                dataKey="label"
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
                dataKey="leftSgpa"
                name={left.student.name}
                stroke={activeTheme.chart.primary}
                strokeWidth={2.5}
                dot={{ r: 4 }}
                connectNulls
              />
              <Line
                type="monotone"
                dataKey="rightSgpa"
                name={right.student.name}
                stroke={activeTheme.chart.secondary}
                strokeWidth={2.5}
                dot={{ r: 4 }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
