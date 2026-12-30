"use client";

import {
  AlertTriangle,
  FileCheck2,
  Menu,
  RotateCcw,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useScope } from "@/components/ScopeProvider";
import { ThemeToggle } from "@/components/ThemeToggle";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/analyze", label: "Analyze" },
  { href: "/review", label: "Review" },
  { href: "/brief", label: "Brief" },
  { href: "/questions", label: "Questions" },
  { href: "/reply", label: "Reply" },
  { href: "/about", label: "About" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { state, startOver } = useScope();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const hasSavedWork =
    Boolean(state.analysis) ||
    state.replyText.trim().length > 0 ||
    state.inputText.trim().length > 0;

  function isCurrent(href: string): boolean {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function handleConfirmStartOver() {
    setConfirmResetOpen(false);
    setMobileOpen(false);
    startOver();
    router.push("/analyze");
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border-soft)] bg-[var(--bg-surface)]/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-2 px-3 py-2.5 sm:px-6 lg:px-8">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex min-h-[44px] min-w-0 items-center gap-2.5 rounded-xl pr-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#16324F] to-[#0F766E] text-white shadow-sm">
              <FileCheck2 className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-base font-bold tracking-tight text-[#16324F] dark:text-white">
                  ScopeProof
                </span>
                {state.analysis?.isDemo && (
                  <span className="hidden rounded-full border border-[#0F766E]/30 bg-[#0F766E]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0F766E] xl:inline-flex dark:text-[#2dd4bf]">
                    Sample
                  </span>
                )}
              </div>
              <p className="hidden text-[11px] text-[var(--text-secondary)] lg:block">
                Know what was said. Ask about the rest.
              </p>
            </div>
          </Link>

          {/* Tablet (768px–1023px compact) & Computer (>=1024px full) Top Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 md:flex lg:gap-1"
          >
            {NAV_LINKS.map((link) => {
              const active = isCurrent(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative inline-flex min-h-[40px] items-center rounded-xl px-2 py-1.5 text-xs font-semibold transition duration-150 focus-visible:outline-2 focus-visible:outline-[#0F766E] lg:px-3 lg:text-sm ${
                    active
                      ? "text-white"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[#16324F] dark:hover:text-white"
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-xl bg-[#16324F] shadow-2xs transition-colors duration-150 dark:bg-[#0F766E]"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {hasSavedWork && (
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                title="Start over and clear current session"
                className="hidden min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-2.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition duration-150 hover:border-red-300 hover:bg-red-50 hover:text-red-800 md:inline-flex lg:px-3 dark:hover:border-red-800 dark:hover:bg-red-950/40 dark:hover:text-red-200"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden lg:inline">Start over</span>
              </button>
            )}

            <ThemeToggle />

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] text-[var(--text-primary)] transition duration-150 hover:bg-[var(--bg-subtle)] md:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Phone Hamburger Drawer (< 768px) */}
        {mobileOpen && (
          <div
            id="mobile-nav-drawer"
            className="animate-page-enter overflow-hidden border-t border-[var(--border-soft)] bg-[var(--bg-surface)] md:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto grid max-w-[1200px] gap-1.5 px-4 py-3"
            >
              {NAV_LINKS.map((link) => {
                const active = isCurrent(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2.5 text-base font-semibold transition duration-150 ${
                      active
                        ? "bg-[#16324F] text-white dark:bg-[#0F766E]"
                        : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    <span>{link.label}</span>
                    {active && (
                      <span className="text-xs opacity-85">Current</span>
                    )}
                  </Link>
                );
              })}

              {hasSavedWork && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setConfirmResetOpen(true);
                  }}
                  className="mt-1 flex min-h-[44px] w-full items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-left text-base font-semibold text-red-800 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-200"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Start over
                </button>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Start Over Confirmation Modal */}
      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="start-over-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
        >
          <div className="animate-page-enter card-elevated w-full max-w-md rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="start-over-title"
                    className="font-display text-lg font-bold text-[#16324F] dark:text-white"
                  >
                    Start over and clear this session?
                  </h2>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                    This clears your pasted request, review label changes, manual
                    brief edits, and client reply history from temporary browser
                    storage (<code>sessionStorage</code>).
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(false)}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] sm:w-auto"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmStartOver}
                  className="min-h-[44px] w-full rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 sm:w-auto"
                >
                  Yes, start over
                </button>
              </div>
            </div>
          </div>
        )}
    </>
  );
}
