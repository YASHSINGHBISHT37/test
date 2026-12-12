/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export function Footer({
  onOpenLegal,
  onChangeTab,
  totalStudents,
  editionName,
}) {
  return (
    <footer className="no-print border-t border-[var(--t-border)] bg-[var(--t-bg)] transition-colors duration-150">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-3 px-5 py-6 text-[12px] text-[var(--t-text-muted)] sm:flex-row sm:items-center sm:px-8 lg:px-10">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="font-display text-[13px] font-bold text-[var(--t-masthead)]">
            IPU Result
          </span>
          <span aria-hidden="true">·</span>
          <span>{editionName}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-[11px] tabular-nums">
            {totalStudents} {totalStudents === 1 ? 'student' : 'students'} indexed
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <button
            type="button"
            onClick={() => onChangeTab('resources')}
            className="transition-colors duration-150 hover:text-[var(--t-text)]"
          >
            Resources
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal('terms')}
            className="transition-colors duration-150 hover:text-[var(--t-text)]"
          >
            Terms of Service
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal('privacy')}
            className="transition-colors duration-150 hover:text-[var(--t-text)]"
          >
            Privacy Policy
          </button>
        </div>
      </div>
    </footer>
  );
}
