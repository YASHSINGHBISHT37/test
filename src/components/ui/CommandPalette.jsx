/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CornerDownLeft,
  Globe,
  Palette,
  Search,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { THEME_EDITIONS } from '../../lib/themes';
import { STUDY_PROGRAMS } from '../../data/studyResources';

export function CommandPalette({
  open,
  onClose,
  rankedStudents,
  activeTheme,
  onSelectTab,
  onSelectStudent,
  onSelectTheme,
  onOpenResource,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [];

    const navActions = [
      {
        id: 'nav-login',
        group: 'Navigate',
        label: 'IPU Portal Sign In & PDF Import',
        hint: 'Fetch live results',
        icon: Globe,
        action: () => onSelectTab('login'),
      },
      {
        id: 'nav-result',
        group: 'Navigate',
        label: 'Result Analytics Dashboard',
        hint: 'SGPA, grades & simulator',
        icon: BarChart3,
        action: () => onSelectTab('result'),
      },
      {
        id: 'nav-resources',
        group: 'Navigate',
        label: 'Study Resources & Syllabus',
        hint: `${STUDY_PROGRAMS.length} IPU programmes`,
        icon: BookOpen,
        action: () => onSelectTab('resources'),
      },
      {
        id: 'nav-leaderboard',
        group: 'Navigate',
        label: 'Cohort Leaderboard',
        hint: 'Ranks & peer compare',
        icon: Trophy,
        action: () => onSelectTab('leaderboard'),
      },
    ];

    for (const nav of navActions) {
      if (
        !q ||
        nav.label.toLowerCase().includes(q) ||
        nav.hint.toLowerCase().includes(q)
      ) {
        list.push(nav);
      }
    }

    // Students
    const matchingStudents = rankedStudents
      .filter((r) => {
        if (!q) return true;
        return (
          r.student.name.toLowerCase().includes(q) ||
          r.student.enrollmentNo.includes(q) ||
          r.student.collegeShort.toLowerCase().includes(q) ||
          r.student.programmeShort.toLowerCase().includes(q)
        );
      })
      .slice(0, q ? 6 : 3);

    for (const r of matchingStudents) {
      list.push({
        id: `student-${r.student.enrollmentNo}`,
        group: 'Students',
        label: r.student.name,
        hint: `#${r.universityRank} · ${r.metrics.cgpa.toFixed(2)} CGPA · ${r.student.enrollmentNo}`,
        icon: User,
        action: () => onSelectStudent(r.student.enrollmentNo),
      });
    }

    // Study subjects (when typing a query) or featured programmes
    if (q.length >= 2) {
      let subjectCount = 0;
      for (const prog of STUDY_PROGRAMS) {
        if (subjectCount >= 6) break;
        if (
          prog.code.toLowerCase().includes(q) ||
          prog.fullName.toLowerCase().includes(q)
        ) {
          list.push({
            id: `prog-${prog.id}`,
            group: 'Study Resources',
            label: `${prog.code} — ${prog.fullName}`,
            hint: `${prog.durationSemesters} semesters`,
            icon: BookOpen,
            action: () => onOpenResource({ programId: prog.id }),
          });
          subjectCount++;
        }
        for (const sub of prog.subjects) {
          if (subjectCount >= 8) break;
          if (
            sub.code.toLowerCase().includes(q) ||
            sub.name.toLowerCase().includes(q)
          ) {
            list.push({
              id: `sub-${prog.id}-${sub.code}-${sub.name}`,
              group: 'Study Resources',
              label: sub.name,
              hint: `${prog.code} · Sem ${sub.semester} · ${sub.code}`,
              icon: BookOpen,
              action: () =>
                onOpenResource({
                  programId: prog.id,
                  subjectCode: sub.code,
                  subjectName: sub.name,
                }),
            });
            subjectCount++;
          }
        }
      }
    }

    // Themes
    const matchingThemes = THEME_EDITIONS.filter(
      (t) =>
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        'theme'.includes(q) ||
        'colour'.includes(q) ||
        'color'.includes(q)
    ).slice(0, q ? 8 : 4);

    for (const edition of matchingThemes) {
      list.push({
        id: `theme-${edition.id}`,
        group: 'Colour Theme',
        label: edition.name,
        hint: edition.id === activeTheme.id ? 'Active theme' : edition.description,
        icon: Palette,
        swatches: edition.swatches,
        action: () => onSelectTheme(edition.id),
      });
    }

    return list;
  }, [
    query,
    rankedStudents,
    activeTheme.id,
    onSelectTab,
    onSelectStudent,
    onSelectTheme,
    onOpenResource,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          items.length ? (prev - 1 + items.length) % items.length : 0
        );
      } else if (e.key === 'Enter' && items[activeIndex]) {
        e.preventDefault();
        items[activeIndex].action();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, items, activeIndex, onClose]);

  useEffect(() => {
    const activeEl = listRef.current?.querySelector(
      `[data-cmd-index="${activeIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  // Group items while preserving flat index
  const grouped = useMemo(() => {
    const groups = [];
    const seen = new Map();
    items.forEach((item, flatIndex) => {
      let bucket = seen.get(item.group);
      if (!bucket) {
        bucket = { name: item.group, entries: [] };
        seen.set(item.group, bucket);
        groups.push(bucket);
      }
      bucket.entries.push({ ...item, flatIndex });
    });
    return groups;
  }, [items]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          role="dialog"
          aria-modal="true"
          aria-label="Quick command palette"
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-[12vh] backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -6 }}
            transition={{ duration: 0.15, ease: [0.25, 0.46, 0.45, 0.94] }}
            onClick={(e) => e.stopPropagation()}
            className="linear-panel w-full max-w-xl overflow-hidden rounded-lg"
          >
            <div className="flex items-center gap-3 border-b border-[var(--t-border)] px-4 py-3">
              <Search
                className="h-4 w-4 shrink-0 text-[var(--t-text-muted)]"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to student, subject code (e.g. BCA-202T), view, or theme…"
                aria-label="Search commands"
                className="w-full bg-transparent text-[14px] text-[var(--t-text)] placeholder-[var(--t-text-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-[var(--t-text-muted)] hover:bg-[var(--t-surface-alt)] hover:text-[var(--t-text)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div
              ref={listRef}
              className="max-h-[56vh] overflow-y-auto p-1.5"
              role="listbox"
            >
              {grouped.length === 0 ? (
                <p className="px-4 py-8 text-center text-[13px] text-[var(--t-text-muted)]">
                  No matches for “{query}”. Try a student name, subject code, or theme.
                </p>
              ) : (
                grouped.map((group) => (
                  <div key={group.name} className="mb-1.5 last:mb-0">
                    <p className="px-2.5 py-1.5 font-mono text-[10px] font-medium tracking-wider text-[var(--t-text-muted)] uppercase">
                      {group.name}
                    </p>
                    {group.entries.map((entry) => {
                      const Icon = entry.icon;
                      const isActive = entry.flatIndex === activeIndex;
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          data-cmd-index={entry.flatIndex}
                          onMouseEnter={() => setActiveIndex(entry.flatIndex)}
                          onClick={() => {
                            entry.action();
                            onClose();
                          }}
                          className={`flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left transition-colors duration-75 ${
                            isActive
                              ? 'bg-[var(--t-surface-alt)] text-[var(--t-masthead)]'
                              : 'text-[var(--t-text-secondary)]'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <Icon
                              className={`h-3.5 w-3.5 shrink-0 ${
                                isActive
                                  ? 'text-[var(--t-accent)]'
                                  : 'text-[var(--t-text-muted)]'
                              }`}
                              aria-hidden="true"
                            />
                            <span className="truncate text-[13px] font-medium">
                              {entry.label}
                            </span>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            {entry.swatches ? (
                              <span
                                className="flex overflow-hidden rounded border border-[var(--t-border)]"
                                aria-hidden="true"
                              >
                                {entry.swatches.map((hex, i) => (
                                  <span
                                    key={i}
                                    className="h-3 w-2.5"
                                    style={{ backgroundColor: hex }}
                                  />
                                ))}
                              </span>
                            ) : (
                              <span className="hidden max-w-[200px] truncate font-mono text-[11px] text-[var(--t-text-muted)] sm:inline">
                                {entry.hint}
                              </span>
                            )}
                            {isActive && (
                              <ArrowRight
                                className="h-3 w-3 text-[var(--t-accent)]"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--t-border)] bg-[var(--t-bg)] px-4 py-2 text-[11px] text-[var(--t-text-muted)]">
              <div className="flex items-center gap-3 font-mono">
                <span>↑↓ Navigate</span>
                <span className="inline-flex items-center gap-1">
                  <CornerDownLeft className="h-3 w-3" aria-hidden="true" /> Open
                </span>
                <span>Esc Close</span>
              </div>
              <span className="font-mono">⌘K / /</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
