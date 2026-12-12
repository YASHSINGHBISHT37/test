/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Cloud, LogOut, Menu, Palette, Search, X } from 'lucide-react';
import { THEME_EDITIONS } from '../../lib/themes';

const NAV_LINKS = [
  { id: 'login', label: 'Portal' },
  { id: 'result', label: 'Analytics' },
  { id: 'resources', label: 'Resources' },
  { id: 'leaderboard', label: 'Leaderboard' },
];

export function TopNav({
  activeTab,
  onChangeTab,
  activeTheme,
  onSelectTheme,
  firebaseUser,
  authBusy,
  onSignInGoogle,
  onSignOutGoogle,
  onOpenCommandPalette,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const themeMenuRef = useRef(null);

  useEffect(() => {
    if (!themeMenuOpen) return;
    const handleClickOutside = (e) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target)) {
        setThemeMenuOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setThemeMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [themeMenuOpen]);

  return (
    <header
      className="no-print sticky top-0 z-40 border-b border-[var(--t-border)] backdrop-blur-md transition-colors duration-150"
      style={{ background: 'var(--t-header-bg)' }}
    >
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-10">
        {/* Zone 1: Editorial Wordmark */}
        <button
          type="button"
          onClick={() => {
            onChangeTab('login');
            setMobileOpen(false);
          }}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 text-left"
          aria-label="IPU Result Home"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center border border-[var(--t-accent)] bg-[var(--t-accent-soft)] font-mono text-[11px] font-bold tracking-tight text-[var(--t-accent)]"
          >
            IR
          </span>
          <span className="font-display text-[16px] font-bold tracking-[-0.03em] text-[var(--t-masthead)]">
            IPU Result
          </span>
        </button>

        {/* Zone 2: Typographic Nav Links with Flush Bottom Underline */}
        <nav
          aria-label="Primary navigation"
          className="hidden h-full items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex h-full items-center text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'text-[var(--t-masthead)] font-semibold'
                    : 'text-[var(--t-text-muted)] hover:text-[var(--t-text)]'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="topnav-active-underline"
                    transition={{ type: 'spring', stiffness: 520, damping: 40 }}
                    className="absolute right-0 bottom-[-1px] left-0 h-[2px] bg-[var(--t-accent)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Minimal Utility Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              aria-label="Open quick command palette"
              title="Quick search & commands (⌘K or /)"
              className="inline-flex h-9 items-center gap-2 border border-[var(--t-border)] bg-[var(--t-surface)] px-2.5 text-[12px] font-medium text-[var(--t-text-muted)] whitespace-nowrap transition-colors duration-150 hover:border-[var(--t-border-strong)] hover:text-[var(--t-text)]"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden font-mono text-[10px] lg:inline">⌘K</span>
            </button>
          )}

          <div ref={themeMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setThemeMenuOpen((prev) => !prev)}
              aria-expanded={themeMenuOpen}
              aria-haspopup="menu"
              className="inline-flex h-9 items-center gap-2 border border-[var(--t-border)] bg-[var(--t-surface)] px-3 text-[12px] font-medium text-[var(--t-text)] whitespace-nowrap transition-colors duration-150 hover:border-[var(--t-border-strong)]"
            >
              <span className="flex items-center -space-x-1" aria-hidden="true">
                {activeTheme.swatches.map((hex, i) => (
                  <span
                    key={i}
                    className="h-2.5 w-2.5 rounded-full border border-[var(--t-surface)]"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </span>
              <span className="hidden sm:inline">{activeTheme.name}</span>
              <Palette
                className="h-3.5 w-3.5 text-[var(--t-text-muted)] sm:hidden"
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {themeMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.14 }}
                  role="menu"
                  aria-label="Colour theme editions"
                  className="absolute right-0 mt-2 w-[340px] max-w-[calc(100vw-2rem)] border border-[var(--t-border-strong)] bg-[var(--t-surface)] shadow-xl"
                >
                  <div className="border-b border-[var(--t-border)] px-4 py-3">
                    <p className="text-[12px] font-semibold text-[var(--t-masthead)]">
                      Colour theme
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-[var(--t-text-muted)]">
                      Recolours every page, chart and control. Layout stays the same.
                    </p>
                  </div>

                  <div className="max-h-[68vh] divide-y divide-[var(--t-border)] overflow-y-auto">
                    {THEME_EDITIONS.map((edition) => {
                      const selected = edition.id === activeTheme.id;
                      return (
                        <button
                          key={edition.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={selected}
                          onClick={() => {
                            onSelectTheme(edition.id);
                            setThemeMenuOpen(false);
                          }}
                          className={`flex w-full items-start justify-between gap-3 px-4 py-2.5 text-left transition-colors duration-100 ${
                            selected
                              ? 'bg-[var(--t-surface-alt)]'
                              : 'hover:bg-[var(--t-surface-alt)]/55'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[12px] font-semibold text-[var(--t-text)]">
                                {edition.name}
                              </span>
                              {selected && (
                                <Check
                                  className="h-3.5 w-3.5 shrink-0 text-[var(--t-accent)]"
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                            <p className="mt-0.5 text-[11px] leading-snug text-[var(--t-text-muted)]">
                              {edition.description}
                            </p>
                          </div>

                          <div
                            className="mt-0.5 flex shrink-0 overflow-hidden border border-[var(--t-border)]"
                            aria-hidden="true"
                          >
                            {edition.swatches.map((hex, i) => (
                              <span
                                key={i}
                                className="h-4 w-3"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {firebaseUser ? (
            <button
              type="button"
              onClick={onSignOutGoogle}
              disabled={authBusy}
              title={`Synced as ${firebaseUser.displayName || firebaseUser.email} — Click to sign out`}
              className="hidden h-9 items-center gap-1.5 border border-[var(--t-border)] bg-[var(--t-surface)] px-3 text-[12px] font-medium text-[var(--t-text)] whitespace-nowrap transition-colors duration-150 hover:border-[var(--t-border-strong)] sm:inline-flex"
            >
              <span className="max-w-[84px] truncate">
                {firebaseUser.displayName?.split(' ')[0] || 'Synced'}
              </span>
              <LogOut
                className="h-3.5 w-3.5 shrink-0 text-[var(--t-text-muted)]"
                aria-hidden="true"
              />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignInGoogle}
              disabled={authBusy}
              title="Sign in with Google to sync your leaderboard rank & bookmarks across devices"
              className="signal-cta hidden h-9 items-center gap-1.5 px-3.5 text-[12px] font-semibold whitespace-nowrap sm:inline-flex"
            >
              <Cloud className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{authBusy ? 'Syncing…' : 'Cloud Sync'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center border border-[var(--t-border)] bg-[var(--t-surface)] text-[var(--t-text)] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--t-border)] bg-[var(--t-surface)] px-5 py-3 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[var(--t-border)]">
            {NAV_LINKS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onChangeTab(item.id);
                    setMobileOpen(false);
                  }}
                  className={`flex min-h-[44px] items-center justify-between py-2 text-left text-[14px] font-medium transition-colors duration-150 ${
                    isActive
                      ? 'font-semibold text-[var(--t-accent)]'
                      : 'text-[var(--t-text-secondary)]'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
            <div className="pt-3">
              {firebaseUser ? (
                <button
                  type="button"
                  onClick={() => {
                    onSignOutGoogle();
                    setMobileOpen(false);
                  }}
                  className="flex min-h-[40px] w-full items-center justify-between text-xs font-medium text-[var(--t-text-secondary)]"
                >
                  <span>Synced: {firebaseUser.email}</span>
                  <span className="text-[var(--t-accent)]">Sign out</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onSignInGoogle();
                    setMobileOpen(false);
                  }}
                  className="flex min-h-[40px] w-full items-center gap-2 text-xs font-semibold text-[var(--t-masthead)]"
                >
                  <Cloud className="h-3.5 w-3.5 text-[var(--t-accent)]" aria-hidden="true" />
                  <span>Sign in with Google for Cloud Sync</span>
                </button>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
