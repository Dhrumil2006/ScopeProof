"use client";

import * as m from "framer-motion/m";
import { AlertTriangle, CheckCircle2, HelpCircle, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { MotionLazy } from "@/components/MotionLazy";
import { calculateReadiness } from "@/lib/readiness";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import type { AnalysisData } from "@/types";

interface ReadinessRingProps {
  analysis: AnalysisData;
}

export function ReadinessRing({ analysis }: ReadinessRingProps) {
  const shouldReduceMotion = usePrefersReducedMotion();
  const readiness = calculateReadiness(
    analysis.points,
    analysis.vagueWords,
    analysis.contradictions
  );

  const [displayScore, setDisplayScore] = useState(
    shouldReduceMotion ? readiness.score : 0
  );

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayScore(readiness.score);
      return;
    }
    const startVal = displayScore;
    const delta = readiness.score - startVal;
    if (delta === 0) return;
    let rafId = 0;
    const startTime = performance.now();
    const duration = 240;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayScore(Math.round(startVal + delta * eased));
      if (t < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readiness.score, shouldReduceMotion]);

  const size = 100;
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (readiness.score / 100) * circumference;

  const ringColor =
    readiness.score >= 70
      ? "#2DD4BF"
      : readiness.score >= 35
        ? "#FBBF24"
        : "#F87171";

  return (
    <section
      aria-labelledby="readiness-heading"
      className="card-elevated relative overflow-hidden rounded-3xl border border-[#16324F]/20 bg-gradient-to-br from-[#16324F] via-[#19395a] to-[#0f3d47] p-6 text-white dark:border-[#243953]"
    >
      <div className="pointer-events-none absolute -top-12 -right-12 h-48 w-48 rounded-full bg-[#2dd4bf]/15 blur-3xl" />

      <div className="relative flex flex-wrap items-center gap-6">
        <div className="relative flex h-[100px] w-[100px] shrink-0 items-center justify-center">
          <MotionLazy>
            <svg
              width={size}
              height={size}
              viewBox={`0 0 ${size} ${size}`}
              className="-rotate-90 drop-shadow-sm"
              role="img"
              aria-label={`Scope readiness ${readiness.score} percent`}
            >
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth={strokeWidth}
              />
              <m.circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={ringColor}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: 0.24, ease: "easeOut" }}
              />
            </svg>
          </MotionLazy>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-2xl font-bold tracking-tight text-white">
              {displayScore}%
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#2dd4bf]" aria-hidden="true" />
            <h2
              id="readiness-heading"
              className="text-xs font-bold uppercase tracking-wider text-teal-200/90"
            >
              Scope Readiness Score
            </h2>
          </div>
          <p className="font-display mt-1 text-2xl font-bold text-white">
            {readiness.statusText}
          </p>
          <p className="mt-1 text-sm text-slate-300">
            Computed deterministically in code from verified confirmed details vs.
            open gaps and flagged contradictions.
          </p>

          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-3 py-1 text-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {readiness.confirmedCount} Confirmed
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/15 px-3 py-1 text-amber-200">
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              {readiness.unclearCount} Unclear
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-400/35 bg-red-400/15 px-3 py-1 text-red-200">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              {readiness.missingCount} Missing
            </span>
            {readiness.contradictionCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-300/45 bg-rose-500/25 px-3 py-1 text-rose-100">
                {readiness.contradictionCount} Contradiction
                {readiness.contradictionCount > 1 ? "s" : ""}
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
