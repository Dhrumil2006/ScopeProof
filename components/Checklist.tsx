"use client";

import { AlertCircle, CheckCircle2, HelpCircle } from "lucide-react";
import { CATEGORY_LABELS, FIXED_CHECKLIST_CATEGORIES } from "@/lib/templates";
import type { PointLabel, ScopeCategory, ScopePoint } from "@/types";

interface ChecklistProps {
  points: ScopePoint[];
  onSelectCategory?: (category: ScopeCategory) => void;
}

function getCategorySummaryStatus(categoryPoints: ScopePoint[]): {
  status: PointLabel;
  summary: string;
} {
  if (categoryPoints.length === 0) {
    return { status: "Missing", summary: "No details captured yet" };
  }
  const confirmed = categoryPoints.filter((p) => p.label === "Confirmed");
  const unclear = categoryPoints.filter((p) => p.label === "Unclear");

  if (confirmed.length > 0 && unclear.length === 0 && confirmed.length === categoryPoints.length) {
    return {
      status: "Confirmed",
      summary: `${confirmed.length} confirmed item${confirmed.length > 1 ? "s" : ""}`,
    };
  }
  if (confirmed.length > 0 || unclear.length > 0) {
    const parts: string[] = [];
    if (confirmed.length > 0) parts.push(`${confirmed.length} confirmed`);
    if (unclear.length > 0) parts.push(`${unclear.length} unclear`);
    const missing = categoryPoints.length - confirmed.length - unclear.length;
    if (missing > 0) parts.push(`${missing} missing`);
    return {
      status: "Unclear",
      summary: parts.join(" · "),
    };
  }
  return {
    status: "Missing",
    summary: "Not specified in message",
  };
}

export function Checklist({ points, onSelectCategory }: ChecklistProps) {
  return (
    <section
      aria-labelledby="checklist-heading"
      className="card-soft min-w-0 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 sm:p-5"
    >
      <h2
        id="checklist-heading"
        className="font-display text-lg font-bold text-[#16324F] dark:text-white"
      >
        Scope Coverage Checklist
      </h2>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        Tracks all 7 essential checklist areas before you quote or commit.
      </p>

      <ul className="mt-4 space-y-2.5">
        {FIXED_CHECKLIST_CATEGORIES.map((category) => {
          const catPoints = points.filter((p) => p.category === category);
          const { status, summary } = getCategorySummaryStatus(catPoints);

          const Icon =
            status === "Confirmed"
              ? CheckCircle2
              : status === "Unclear"
                ? HelpCircle
                : AlertCircle;

          const iconColor =
            status === "Confirmed"
              ? "text-emerald-600 dark:text-emerald-400"
              : status === "Unclear"
                ? "text-amber-600 dark:text-amber-400"
                : "text-red-600 dark:text-red-400";

          const pillColor =
            status === "Confirmed"
              ? "bg-[var(--status-confirmed-bg)] text-[var(--status-confirmed-text)] border-[var(--status-confirmed-border)]"
              : status === "Unclear"
                ? "bg-[var(--status-unclear-bg)] text-[var(--status-unclear-text)] border-[var(--status-unclear-border)]"
                : "bg-[var(--status-missing-bg)] text-[var(--status-missing-text)] border-[var(--status-missing-border)]";

          return (
            <li key={category}>
              <button
                type="button"
                onClick={() => onSelectCategory?.(category)}
                className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3.5 py-2.5 text-left transition duration-150 hover:border-[#0F766E]/45 focus-visible:outline-2 focus-visible:outline-[#0F766E]"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Icon className={`h-4 w-4 shrink-0 ${iconColor}`} aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {CATEGORY_LABELS[category]}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {summary}
                    </div>
                  </div>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${pillColor}`}
                >
                  <Icon className="h-3 w-3" aria-hidden="true" />
                  {status}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
