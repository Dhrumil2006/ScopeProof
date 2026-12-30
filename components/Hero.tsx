"use client";

import * as m from "framer-motion/m";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Quote,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MotionLazy } from "@/components/MotionLazy";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

interface HeroProps {
  onTrySample: () => void;
  hasActiveSession?: boolean;
}

const PREVIEW_ITEMS = [
  {
    id: "confirmed",
    title: "Online bakery store",
    subtitle: 'Quote verified: "online store for our bakery"',
    badge: "Confirmed",
    icon: CheckCircle2,
    cardStyle:
      "border-[var(--status-confirmed-border)] bg-[var(--status-confirmed-bg)]",
    badgeTextStyle: "text-[var(--status-confirmed-text)]",
    badgeBorderStyle: "border-[var(--status-confirmed-border)]",
  },
  {
    id: "unclear",
    title: "Checkout & timeline",
    subtitle: 'Vague words: "simple", "ASAP"',
    badge: "Unclear",
    icon: HelpCircle,
    cardStyle:
      "border-[var(--status-unclear-border)] bg-[var(--status-unclear-bg)]",
    badgeTextStyle: "text-[var(--status-unclear-text)]",
    badgeBorderStyle: "border-[var(--status-unclear-border)]",
  },
  {
    id: "missing",
    title: "Budget & product photos",
    subtitle: 'Brief marks open gaps "To be confirmed"',
    badge: "Missing",
    icon: AlertCircle,
    cardStyle:
      "border-[var(--status-missing-border)] bg-[var(--status-missing-bg)]",
    badgeTextStyle: "text-[var(--status-missing-text)]",
    badgeBorderStyle: "border-[var(--status-missing-border)]",
  },
] as const;

export function Hero({ onTrySample, hasActiveSession = false }: HeroProps) {
  const shouldReduceMotion = usePrefersReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PREVIEW_ITEMS.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [shouldReduceMotion]);

  const activeId = PREVIEW_ITEMS[activeIndex].id;

  return (
    <MotionLazy>
    <section className="relative overflow-hidden border-b border-[var(--border-soft)] bg-gradient-to-br from-[#0F766E]/10 via-[var(--bg-page)] to-[#16324F]/10 dark:from-[#0F766E]/15 dark:via-[#0b1420] dark:to-[#16324F]/35">
      <div className="bg-blueprint pointer-events-none absolute inset-0 opacity-55" />

      {/* Subtle ambient light orbs */}
      {!shouldReduceMotion && (
        <>
          <m.div
            aria-hidden="true"
            animate={{ x: [0, 18, 0], y: [0, -12, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -top-24 -left-16 h-72 w-72 rounded-full bg-[#0F766E]/14 blur-3xl dark:bg-[#2dd4bf]/12"
          />
          <m.div
            aria-hidden="true"
            animate={{ x: [0, -16, 0], y: [0, 14, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -right-16 -bottom-24 h-80 w-80 rounded-full bg-[#16324F]/12 blur-3xl dark:bg-sky-400/10"
          />
        </>
      )}

      <div className="relative mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[1.12fr_0.95fr] lg:items-center">
          <m.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#0F766E]/25 bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[#0F766E] shadow-2xs dark:text-[#2dd4bf]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Golden rule: never present a guess as a fact</span>
            </div>

            <h1 className="font-display mt-5 text-3xl font-bold tracking-tight text-[#16324F] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1] dark:text-white">
              Know what was said.{" "}
              <span className="relative inline-block text-[#0F766E] dark:text-[#2dd4bf]">
                Ask about the rest.
                <m.span
                  aria-hidden="true"
                  initial={false}
                  animate={shouldReduceMotion ? undefined : { scaleX: [0.92, 1] }}
                  transition={{ duration: 0.25 }}
                  className="absolute right-0 -bottom-1 left-0 h-2 origin-left rounded-full bg-[#0F766E]/18 dark:bg-[#2dd4bf]/22"
                />
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
              Turn messy client messages into a quote-verified project brief.
              Spotlight exact proof, catch risky vague words early, and ask only
              the questions that protect your budget and deadline.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <m.div whileTap={{ scale: 0.98 }} className="w-full sm:w-auto">
                <Link
                  href="/analyze"
                  className="group inline-flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#16324F] to-[#0F766E] px-6 py-3 text-base font-semibold text-white shadow-md transition duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] sm:w-auto sm:text-sm"
                >
                  Start
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </m.div>

              <m.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={onTrySample}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-5 py-3 text-base font-semibold text-[var(--text-primary)] shadow-2xs transition duration-200 hover:-translate-y-0.5 hover:border-[#0F766E]/45 hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] sm:w-auto sm:text-sm"
              >
                <Sparkles
                  className="h-4 w-4 text-[#0F766E] dark:text-[#2dd4bf]"
                  aria-hidden="true"
                />
                Try a sample
              </m.button>

              {hasActiveSession && (
                <Link
                  href="/review"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-[#0F766E] underline-offset-4 hover:underline dark:text-[#2dd4bf]"
                >
                  Resume active review
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
          </m.div>

          {/* Interactive Animated Sample Preview Card */}
          <m.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="card-elevated min-w-0 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)]/95 p-5 backdrop-blur-sm sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-soft)] pb-3">
              <div className="flex items-center gap-2">
                {!shouldReduceMotion && (
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#0F766E] opacity-60 dark:bg-[#2dd4bf]" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#0F766E] dark:bg-[#2dd4bf]" />
                  </span>
                )}
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Scope Check Preview
                </span>
              </div>
              <span className="rounded-full border border-[#0F766E]/30 bg-[#0F766E]/10 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#2dd4bf]">
                Sample
              </span>
            </div>

            <div className="mt-4 rounded-xl border border-[var(--border-soft)] border-l-4 border-l-[#0F766E] bg-[var(--bg-subtle)]/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                <Quote
                  className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2dd4bf]"
                  aria-hidden="true"
                />
                Client message (tap a card below to spotlight)
              </div>
              <p className="mt-1.5 text-base font-medium leading-relaxed text-[var(--text-primary)]">
                &ldquo;We need a{" "}
                <mark
                  className={`rounded px-1 transition-all duration-200 ${
                    activeId === "unclear"
                      ? "bg-amber-300/90 text-[#0f172a] ring-2 ring-amber-500 dark:bg-amber-400/40 dark:text-white"
                      : "bg-amber-200/50 text-[#0f172a] dark:bg-amber-400/20 dark:text-amber-100"
                  }`}
                >
                  simple
                </mark>{" "}
                <mark
                  className={`rounded px-1 transition-all duration-200 ${
                    activeId === "confirmed"
                      ? "bg-emerald-300/90 text-[#0f172a] ring-2 ring-emerald-600 dark:bg-emerald-400/40 dark:text-white"
                      : "bg-emerald-200/50 text-[#0f172a] dark:bg-emerald-400/20 dark:text-emerald-100"
                  }`}
                >
                  online store for our bakery
                </mark>{" "}
                <mark
                  className={`rounded px-1 transition-all duration-200 ${
                    activeId === "unclear"
                      ? "bg-amber-300/90 text-[#0f172a] ring-2 ring-amber-500 dark:bg-amber-400/40 dark:text-white"
                      : "bg-amber-200/50 text-[#0f172a] dark:bg-amber-400/20 dark:text-amber-100"
                  }`}
                >
                  ASAP
                </mark>
                .&rdquo;
              </p>
            </div>

            <div className="mt-4 space-y-2.5">
              {PREVIEW_ITEMS.map((item, idx) => {
                const Icon = item.icon;
                const isActive = idx === activeIndex;
                return (
                  <m.button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    whileTap={{ scale: 0.99 }}
                    animate={{
                      scale: isActive ? 1.01 : 1,
                      opacity: isActive ? 1 : 0.78,
                    }}
                    transition={{ duration: 0.2 }}
                    className={`relative flex w-full items-start justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition ${item.cardStyle} ${
                      isActive ? "shadow-sm ring-1 ring-[#0F766E]/35" : ""
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#16324F] dark:text-white">
                        {item.title}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        {item.subtitle}
                      </div>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full border bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-semibold ${item.badgeBorderStyle} ${item.badgeTextStyle}`}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {item.badge}
                    </span>
                  </m.button>
                );
              })}
            </div>
          </m.div>
        </div>
      </div>
    </section>
    </MotionLazy>
  );
}
