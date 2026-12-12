/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import {
  buildRankedStudents,
  normalizeStudentCredits,
} from './data/ipuEngine';
import {
  applyThemeToDocument,
  getThemeEdition,
} from './lib/themes';
import {
  fetchCloudLeaderboardEntries,
  loadUserPreferences,
  saveUserPreferences,
  signInWithGoogle,
  signOutGoogle,
  subscribeToAuth,
  syncStudentToCloudLeaderboard,
} from './lib/firebase';
import { TopNav } from './components/layout/TopNav.jsx';
import { Footer } from './components/layout/Footer.jsx';
import { LoginView } from './components/views/LoginView.jsx';
import { ResultDashboardView } from './components/views/ResultDashboardView.jsx';
import { StudyResourcesView } from './components/views/StudyResourcesView.jsx';
import { LeaderboardView } from './components/views/LeaderboardView.jsx';
import { CommandPalette } from './components/ui/CommandPalette.jsx';
import { ErrorBoundary } from './components/ui/ErrorBoundary.jsx';

const STORAGE_STUDENTS_KEY = 'ipu_result_finder_students_v2';
const STORAGE_BOOKMARKS_KEY = 'ipu_result_finder_bookmarks_v1';
const STORAGE_RECENT_KEY = 'ipu_result_finder_recent_v1';
const STORAGE_THEME_KEY = 'ipu_result_finder_theme_v3';

function safeJsonParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function mergeStudents(existing, incomingList) {
  const map = new Map();
  for (const s of existing) {
    if (s?.enrollmentNo) map.set(s.enrollmentNo, normalizeStudentCredits(s));
  }
  for (const s of incomingList) {
    if (s?.enrollmentNo) map.set(s.enrollmentNo, normalizeStudentCredits(s));
  }
  return Array.from(map.values());
}

export function App() {
  const [themeId, setThemeId] = useState(() => {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    return getThemeEdition(saved).id;
  });

  const activeTheme = useMemo(() => getThemeEdition(themeId), [themeId]);

  useEffect(() => {
    applyThemeToDocument(activeTheme);
    localStorage.setItem(STORAGE_THEME_KEY, activeTheme.id);
  }, [activeTheme]);

  const [students, setStudents] = useState(() => {
    const stored = safeJsonParse(localStorage.getItem(STORAGE_STUDENTS_KEY), []);
    return Array.isArray(stored) ? stored.map(normalizeStudentCredits) : [];
  });

  const [bookmarks, setBookmarks] = useState(() => {
    const stored = safeJsonParse(localStorage.getItem(STORAGE_BOOKMARKS_KEY), []);
    return Array.isArray(stored) ? stored : [];
  });

  const [recentEnrollments, setRecentEnrollments] = useState(() => {
    const stored = safeJsonParse(localStorage.getItem(STORAGE_RECENT_KEY), []);
    return Array.isArray(stored) ? stored : [];
  });

  const [selectedEnrollment, setSelectedEnrollment] = useState(() => {
    const stored = safeJsonParse(localStorage.getItem(STORAGE_STUDENTS_KEY), []);
    return Array.isArray(stored) && stored[0]?.enrollmentNo
      ? stored[0].enrollmentNo
      : '';
  });

  const [activeTab, setActiveTab] = useState(() => {
    const stored = safeJsonParse(localStorage.getItem(STORAGE_STUDENTS_KEY), []);
    return Array.isArray(stored) && stored.length > 0 ? 'result' : 'login';
  });

  const [cloudEntries, setCloudEntries] = useState([]);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [legalModal, setLegalModal] = useState(null);
  const [resourceDeepLink, setResourceDeepLink] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_STUDENTS_KEY, JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(recentEnrollments));
  }, [recentEnrollments]);

  const refreshCloudLeaderboard = useCallback(async () => {
    try {
      const list = await fetchCloudLeaderboardEntries();
      setCloudEntries(list);
    } catch {
      // Offline or rules unavailable — continue gracefully with local records
    }
  }, []);

  useEffect(() => {
    void refreshCloudLeaderboard();
  }, [refreshCloudLeaderboard]);

  useEffect(() => {
    const unsub = subscribeToAuth((user) => {
      setFirebaseUser(user);
      if (user) {
        void loadUserPreferences(user.uid)
          .then((prefs) => {
            if (!prefs) return;
            if (prefs.bookmarks?.length) {
              setBookmarks((prev) =>
                Array.from(new Set([...prev, ...prefs.bookmarks]))
              );
            }
            if (prefs.linkedEnrollmentNo) {
              setSelectedEnrollment((prev) => prev || prefs.linkedEnrollmentNo);
            }
          })
          .catch(() => {});
      }
    });
    return () => unsub();
  }, []);

  // Sync preferences when user is signed in
  useEffect(() => {
    if (!firebaseUser) return;
    const timer = setTimeout(() => {
      void saveUserPreferences(
        firebaseUser.uid,
        bookmarks,
        selectedEnrollment
      ).catch(() => {});
    }, 600);
    return () => clearTimeout(timer);
  }, [firebaseUser, bookmarks, selectedEnrollment]);

  // Global keyboard shortcuts: Cmd/Ctrl+K or '/' opens command palette
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(
          document.activeElement?.tagName || ''
        )
      ) {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const rankedStudents = useMemo(
    () => buildRankedStudents(students),
    [students]
  );

  const currentStudent = useMemo(() => {
    return (
      students.find((s) => s.enrollmentNo === selectedEnrollment) ||
      students[0] ||
      null
    );
  }, [students, selectedEnrollment]);

  const recordRecent = useCallback((enrollmentNo) => {
    if (!enrollmentNo) return;
    setRecentEnrollments((prev) =>
      [enrollmentNo, ...prev.filter((id) => id !== enrollmentNo)].slice(0, 8)
    );
  }, []);

  const handleSelectStudent = useCallback(
    (enrollmentNo) => {
      setSelectedEnrollment(enrollmentNo);
      recordRecent(enrollmentNo);
      setActiveTab('result');
    },
    [recordRecent]
  );

  const handleStudentFetched = useCallback(
    async (rawStudent) => {
      const normalized = normalizeStudentCredits(rawStudent);
      setStudents((prev) => mergeStudents(prev, [normalized]));
      setSelectedEnrollment(normalized.enrollmentNo);
      recordRecent(normalized.enrollmentNo);
      setActiveTab('result');
      try {
        const synced = await syncStudentToCloudLeaderboard(normalized);
        if (synced) void refreshCloudLeaderboard();
      } catch {
        // Non-blocking sync
      }
    },
    [recordRecent, refreshCloudLeaderboard]
  );

  const handlePdfStudentsImported = useCallback(
    (importedList) => {
      if (!Array.isArray(importedList) || importedList.length === 0) return;
      const normalized = importedList.map(normalizeStudentCredits);
      setStudents((prev) => mergeStudents(prev, normalized));
      setSelectedEnrollment(normalized[0].enrollmentNo);
      recordRecent(normalized[0].enrollmentNo);
      setActiveTab('result');
    },
    [recordRecent]
  );

  const handleToggleBookmark = useCallback((enrollmentNo) => {
    setBookmarks((prev) =>
      prev.includes(enrollmentNo)
        ? prev.filter((id) => id !== enrollmentNo)
        : [enrollmentNo, ...prev].slice(0, 20)
    );
  }, []);

  const handleSignInGoogle = async () => {
    setAuthBusy(true);
    try {
      const user = await signInWithGoogle();
      if (user && currentStudent) {
        const synced = await syncStudentToCloudLeaderboard(currentStudent);
        if (synced) await refreshCloudLeaderboard();
      }
    } catch {
      // User dismissed popup or blocked
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOutGoogle = async () => {
    setAuthBusy(true);
    try {
      await signOutGoogle();
    } finally {
      setAuthBusy(false);
    }
  };

  const handleOpenResource = useCallback((target) => {
    setResourceDeepLink(target);
    setActiveTab('resources');
  }, []);

  const totalIndexedStudents = useMemo(() => {
    const ids = new Set(students.map((s) => s.enrollmentNo));
    for (const c of cloudEntries) ids.add(c.enrollmentNo);
    return ids.size;
  }, [students, cloudEntries]);

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen flex-col bg-[var(--t-bg)] text-[var(--t-text)]">
        <TopNav
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          activeTheme={activeTheme}
          onSelectTheme={setThemeId}
          firebaseUser={firebaseUser}
          authBusy={authBusy}
          onSignInGoogle={handleSignInGoogle}
          onSignOutGoogle={handleSignOutGoogle}
          onOpenCommandPalette={() => setCommandOpen(true)}
        />

        <main className="flex-1">
          {activeTab === 'login' && (
            <LoginView
              onLiveStudentFetched={handleStudentFetched}
              onPdfStudentsImported={handlePdfStudentsImported}
              onOpenLegal={setLegalModal}
            />
          )}

          {activeTab === 'result' && (
            <ResultDashboardView
              rankedStudents={rankedStudents}
              selectedEnrollment={selectedEnrollment}
              onSelectStudent={handleSelectStudent}
              bookmarkedEnrollments={bookmarks}
              onToggleBookmark={handleToggleBookmark}
              recentEnrollments={recentEnrollments}
              onImportStudent={handleStudentFetched}
              onOpenLogin={() => setActiveTab('login')}
              onOpenResourceForSubject={handleOpenResource}
              activeTheme={activeTheme}
            />
          )}

          {activeTab === 'resources' && (
            <StudyResourcesView
              currentStudent={currentStudent}
              deepLinkTarget={resourceDeepLink}
              onClearDeepLink={() => setResourceDeepLink(null)}
            />
          )}

          {activeTab === 'leaderboard' && (
            <LeaderboardView
              rankedStudents={rankedStudents}
              cloudEntries={cloudEntries}
              currentUserEnrollment={selectedEnrollment}
              onInspectStudent={handleSelectStudent}
              onOpenLogin={() => setActiveTab('login')}
              activeTheme={activeTheme}
            />
          )}
        </main>

        <Footer
          onOpenLegal={setLegalModal}
          onChangeTab={setActiveTab}
          totalStudents={totalIndexedStudents}
          editionName={activeTheme.name}
        />

        <CommandPalette
          open={commandOpen}
          onClose={() => setCommandOpen(false)}
          rankedStudents={rankedStudents}
          activeTheme={activeTheme}
          onSelectTab={setActiveTab}
          onSelectStudent={handleSelectStudent}
          onSelectTheme={setThemeId}
          onOpenResource={handleOpenResource}
        />

        <AnimatePresence>
          {legalModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              role="dialog"
              aria-modal="true"
              aria-label={
                legalModal === 'terms' ? 'Terms of Service' : 'Privacy Policy'
              }
              onClick={() => setLegalModal(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
            >
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.16 }}
                onClick={(e) => e.stopPropagation()}
                className="signal-corner-frame w-full max-w-lg border border-[var(--t-border-strong)] bg-[var(--t-surface)] p-6 shadow-2xl"
              >
                <div className="flex items-start justify-between gap-4 border-b border-[var(--t-border)] pb-4">
                  <div>
                    <h2 className="font-display text-[18px] font-bold text-[var(--t-masthead)]">
                      {legalModal === 'terms'
                        ? 'Terms of Service'
                        : 'Privacy Policy'}
                    </h2>
                    <p className="mt-0.5 font-mono text-[11px] text-[var(--t-text-muted)]">
                      IPU Result Finder · Independent Student Utility
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLegalModal(null)}
                    aria-label="Close dialog"
                    className="inline-flex h-8 w-8 items-center justify-center border border-[var(--t-border)] text-[var(--t-text-muted)] transition-colors hover:border-[var(--t-accent)] hover:text-[var(--t-accent)]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-4 space-y-3 text-[13px] leading-relaxed text-[var(--t-text-secondary)]">
                  {legalModal === 'terms' ? (
                    <>
                      <p>
                        IPU Result Finder is an independent academic analytics
                        tool for GGSIPU students and is not officially
                        affiliated with Guru Gobind Singh Indraprastha
                        University.
                      </p>
                      <p>
                        All marks, credits, SGPA, and CGPA values are derived
                        from your official university result sheet or live
                        portal session. Always verify official transcripts with
                        your college examination cell.
                      </p>
                    </>
                  ) : (
                    <>
                      <p>
                        Your portal password is SHA-256 hashed locally inside
                        your browser before forwarding a single session request
                        to <span className="font-mono text-[12px] text-[var(--t-text)]">examweb.ggsipu.ac.in</span>.
                        Passwords are never stored or logged.
                      </p>
                      <p>
                        Parsed semester records stay in your browser&apos;s local
                        storage. Only when you sign in with Google Cloud Sync is
                        your public summary (name, institute, CGPA, and credits)
                        synced to the cohort leaderboard.
                      </p>
                    </>
                  )}
                </div>

                <div className="mt-6 flex justify-end border-t border-[var(--t-border)] pt-4">
                  <button
                    type="button"
                    onClick={() => setLegalModal(null)}
                    className="signal-cta h-9 px-4 text-[12px] font-semibold"
                  >
                    Understood
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ErrorBoundary>
  );
}

export default App;
