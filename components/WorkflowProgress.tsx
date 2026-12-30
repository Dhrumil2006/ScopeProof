"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useScope } from "@/components/ScopeProvider";

export type WorkflowStepKey =
  | "analyze"
  | "review"
  | "brief"
  | "questions"
  | "reply";

const STEPS: Array<{ key: WorkflowStepKey; href: string; label: string }> = [
  { key: "analyze", href: "/analyze", label: "Analyze" },
  { key: "review", href: "/review", label: "Review" },
  { key: "brief", href: "/brief", label: "Brief" },
  { key: "questions", href: "/questions", label: "Questions" },
  { key: "reply", href: "/reply", label: "Reply" },
];

export function WorkflowProgress({
  currentStep,
}: {
  currentStep: WorkflowStepKey;
}) {
  const { state } = useScope();
  const hasAnalysis = Boolean(state.analysis);
  const currentIdx = STEPS.findIndex((s) => s.key === currentStep);

  return (
    <nav
      aria-label="Scope progress steps"
      className="card-soft rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-2.5 sm:p-3"
    >
      <ol className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {STEPS.map((step, idx) => {
          const isCurrent = step.key === currentStep;
          const isCompleted = idx < currentIdx && hasAnalysis;
          const clickable = step.key === "analyze" || hasAnalysis;

          const baseClasses = `relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1.5 text-center transition duration-200 sm:flex-row sm:gap-2 sm:px-3 ${
            isCurrent
              ? "text-white"
              : isCompleted
                ? "bg-[#0F766E]/10 text-[#0F766E] hover:bg-[#0F766E]/18 dark:text-[#2dd4bf]"
                : clickable
                  ? "bg-[var(--bg-page)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  : "bg-[var(--bg-page)]/60 text-[var(--text-secondary)] opacity-60"
          }`;

          const inner = (
            <>
              {isCurrent && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-xl bg-[#16324F] shadow-2xs transition-colors duration-200 dark:bg-[#0F766E]"
                />
              )}
              <span
                className={`relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                  isCurrent
                    ? "bg-white/20 text-white"
                    : isCompleted
                      ? "bg-[#0F766E] text-white"
                      : "bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                }`}
              >
                {isCompleted ? (
                  <Check className="h-3 w-3" aria-hidden="true" />
                ) : (
                  idx + 1
                )}
              </span>
              <span className="relative z-10 truncate text-[11px] font-semibold sm:text-xs">
                {step.label}
              </span>
            </>
          );

          return (
            <li key={step.key} className="min-w-0">
              {clickable ? (
                <Link
                  href={step.href}
                  aria-current={isCurrent ? "step" : undefined}
                  className={baseClasses}
                >
                  {inner}
                </Link>
              ) : (
                <span aria-disabled="true" className={baseClasses}>
                  {inner}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
