/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import {
  BarChart3,
  Calculator,
  GitCompare,
  Globe,
} from 'lucide-react';
import { ResultLookupView } from '../ResultLookupView.jsx';
import { CompareView } from '../CompareView.jsx';
import { CalculatorImportView } from '../CalculatorImportView.jsx';

export function ResultDashboardView({
  rankedStudents,
  selectedEnrollment,
  onSelectStudent,
  bookmarkedEnrollments,
  onToggleBookmark,
  recentEnrollments,
  onImportStudent,
  onOpenLogin,
  onOpenResourceForSubject,
  activeTheme,
}) {
  const [subTab, setSubTab] = useState('dashboard');
  const [calcMode, setCalcMode] = useState('calculator');
  const [prefillEnrollment, setPrefillEnrollment] = useState('');
  const [compareLeft, setCompareLeft] = useState(
    selectedEnrollment || rankedStudents[0]?.student.enrollmentNo || ''
  );
  const [compareRight, setCompareRight] = useState(
    rankedStudents.find((r) => r.student.enrollmentNo !== selectedEnrollment)
      ?.student.enrollmentNo || ''
  );

  const handleStartCompare = (enrollmentNo) => {
    setCompareLeft(enrollmentNo);
    const other = rankedStudents.find(
      (r) => r.student.enrollmentNo !== enrollmentNo
    );
    if (other) setCompareRight(other.student.enrollmentNo);
    setSubTab('compare');
  };

  const handleStartCustomImport = (enrollmentNo) => {
    setPrefillEnrollment(enrollmentNo);
    setCalcMode('import');
    setSubTab('calculator');
  };

  return (
    <div className="mx-auto max-w-[1440px]">
      {/* Architectural Sub-Navigation Ribbon */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[var(--t-border)] px-5 py-3 sm:px-8 lg:px-10">
        <div className="flex flex-wrap items-center gap-6">
          <button
            type="button"
            onClick={() => setSubTab('dashboard')}
            className={`relative inline-flex items-center gap-1.5 py-1 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ${
              subTab === 'dashboard'
                ? 'font-semibold text-[var(--t-masthead)]'
                : 'text-[var(--t-text-muted)] hover:text-[var(--t-text)]'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Transcript &amp; Analytics</span>
            {subTab === 'dashboard' && (
              <motion.span
                layoutId="analytics-subtab-bar"
                transition={{ type: 'spring', stiffness: 520, damping: 40 }}
                className="absolute right-0 bottom-[-13px] left-0 h-[2px] bg-[var(--t-accent)]"
              />
            )}
          </button>

          {rankedStudents.length >= 2 && (
            <button
              type="button"
              onClick={() => {
                if (!compareLeft && rankedStudents[0]) {
                  setCompareLeft(rankedStudents[0].student.enrollmentNo);
                }
                if (!compareRight && rankedStudents[1]) {
                  setCompareRight(rankedStudents[1].student.enrollmentNo);
                }
                setSubTab('compare');
              }}
              className={`relative inline-flex items-center gap-1.5 py-1 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ${
                subTab === 'compare'
                  ? 'font-semibold text-[var(--t-masthead)]'
                  : 'text-[var(--t-text-muted)] hover:text-[var(--t-text)]'
              }`}
            >
              <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Compare Peers</span>
              {subTab === 'compare' && (
                <motion.span
                  layoutId="analytics-subtab-bar"
                  transition={{ type: 'spring', stiffness: 520, damping: 40 }}
                  className="absolute right-0 bottom-[-13px] left-0 h-[2px] bg-[var(--t-accent)]"
                />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setCalcMode('calculator');
              setSubTab('calculator');
            }}
            className={`relative inline-flex items-center gap-1.5 py-1 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ${
              subTab === 'calculator'
                ? 'font-semibold text-[var(--t-masthead)]'
                : 'text-[var(--t-text-muted)] hover:text-[var(--t-text)]'
            }`}
          >
            <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
            <span>SGPA Calculator &amp; Import</span>
            {subTab === 'calculator' && (
              <motion.span
                layoutId="analytics-subtab-bar"
                transition={{ type: 'spring', stiffness: 520, damping: 40 }}
                className="absolute right-0 bottom-[-13px] left-0 h-[2px] bg-[var(--t-accent)]"
              />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenLogin}
          className="inline-flex h-8 items-center gap-1.5 border border-[var(--t-border-strong)] bg-[var(--t-surface)] px-3 text-[12px] font-medium text-[var(--t-masthead)] whitespace-nowrap transition-colors duration-150 hover:border-[var(--t-accent)] hover:text-[var(--t-accent)]"
        >
          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Fetch Another Result</span>
        </button>
      </div>

      {subTab === 'dashboard' &&
        (rankedStudents.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className="mx-auto max-w-2xl px-5 py-20 text-center sm:px-8"
          >
            <p className="text-[12px] font-semibold text-[var(--t-accent)]">
              No Transcript Loaded
            </p>
            <h1 className="mt-3 font-display text-[32px] font-bold tracking-[-0.03em] text-[var(--t-masthead)] sm:text-[40px]">
              Fetch your result to unlock the analytics dossier.
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-[14px] leading-relaxed text-[var(--t-text-secondary)]">
              Sign in with your GGSIPU portal credentials or drop an official
              GGSIPU Result PDF to view semester progression, What-If SGPA
              simulation, grade distribution, and subject marks.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex h-10 items-center gap-2 bg-[var(--t-accent)] px-5 text-[13px] font-semibold text-[var(--t-accent-text)] transition-colors duration-150 hover:bg-[var(--t-accent-hover)]"
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
                <span>Sign in to IPU Portal</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCalcMode('calculator');
                  setSubTab('calculator');
                }}
                className="inline-flex h-10 items-center gap-2 border border-[var(--t-border-strong)] bg-[var(--t-surface)] px-5 text-[13px] font-semibold text-[var(--t-masthead)] transition-colors duration-150 hover:border-[var(--t-accent)]"
              >
                <Calculator className="h-4 w-4" aria-hidden="true" />
                <span>Open SGPA Calculator</span>
              </button>
            </div>
          </motion.div>
        ) : (
          <ResultLookupView
            rankedStudents={rankedStudents}
            selectedEnrollment={selectedEnrollment}
            onSelectStudent={onSelectStudent}
            bookmarkedEnrollments={bookmarkedEnrollments}
            onToggleBookmark={onToggleBookmark}
            recentEnrollments={recentEnrollments}
            onStartCompare={handleStartCompare}
            onStartCustomImport={handleStartCustomImport}
            onOpenLivePortal={onOpenLogin}
            onOpenResourceForSubject={onOpenResourceForSubject}
            activeTheme={activeTheme}
          />
        ))}

      {subTab === 'compare' && rankedStudents.length >= 2 && (
        <div className="px-5 py-8 sm:px-8 lg:px-10">
          <CompareView
            rankedStudents={rankedStudents}
            leftEnrollment={compareLeft || rankedStudents[0].student.enrollmentNo}
            rightEnrollment={compareRight || rankedStudents[1].student.enrollmentNo}
            onChangeLeft={setCompareLeft}
            onChangeRight={setCompareRight}
            onSwap={() => {
              setCompareLeft(compareRight);
              setCompareRight(compareLeft);
            }}
            onInspectStudent={(enr) => {
              onSelectStudent(enr);
              setSubTab('dashboard');
            }}
            activeTheme={activeTheme}
          />
        </div>
      )}

      {subTab === 'calculator' && (
        <div className="px-5 py-8 sm:px-8 lg:px-10">
          <CalculatorImportView
            key={`${calcMode}-${prefillEnrollment}`}
            initialMode={calcMode}
            prefillEnrollment={prefillEnrollment}
            onImportStudent={(student) => {
              onImportStudent(student);
              setSubTab('dashboard');
            }}
          />
        </div>
      )}
    </div>
  );
}
