"use client";

import {
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  MousePointerClick,
  Quote,
  ShieldAlert,
} from "lucide-react";
import { CATEGORY_LABELS } from "@/lib/templates";
import type { PointLabel, ScopePoint } from "@/types";

interface PointCardProps {
  point: ScopePoint;
  isSelected: boolean;
  onSelect: (point: ScopePoint) => void;
  onLabelChange: (pointId: string, nextLabel: PointLabel) => void;
  labelWarning?: string | null;
}

const LABEL_STYLES: Record<
  PointLabel,
  {
    badge: string;
    accentBorder: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  Confirmed: {
    badge:
      "border-[var(--status-confirmed-border)] bg-[var(--status-confirmed-bg)] text-[var(--status-confirmed-text)]",
    accentBorder: "border-l-4 border-l-emerald-600 dark:border-l-emerald-400",
    icon: CheckCircle2,
  },
  Unclear: {
    badge:
      "border-[var(--status-unclear-border)] bg-[var(--status-unclear-bg)] text-[var(--status-unclear-text)]",
    accentBorder: "border-l-4 border-l-amber-500 dark:border-l-amber-400",
    icon: HelpCircle,
  },
  Missing: {
    badge:
      "border-[var(--status-missing-border)] bg-[var(--status-missing-bg)] text-[var(--status-missing-text)]",
    accentBorder: "border-l-4 border-l-red-500 dark:border-l-red-400",
    icon: AlertCircle,
  },
};

const LABELS: PointLabel[] = ["Confirmed", "Unclear", "Missing"];

export function PointCard({
  point,
  isSelected,
  onSelect,
  onLabelChange,
  labelWarning,
}: PointCardProps) {
  const style = LABEL_STYLES[point.label];
  const BadgeIcon = style.icon;

  return (
    <article
      onClick={() => onSelect(point)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(point);
        }
      }}
      tabIndex={0}
      role="button"
      aria-pressed={isSelected}
      className={`animate-page-enter card-soft min-w-0 cursor-pointer rounded-2xl border p-4 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] sm:p-5 ${
        style.accentBorder
      } ${
        isSelected
          ? "border-[#0F766E] bg-[#0F766E]/6 ring-2 ring-[#0F766E]/25 dark:bg-[#2dd4bf]/8"
          : "border-[var(--border-soft)] bg-[var(--bg-surface)] hover:border-[#0F766E]/45"
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
            {CATEGORY_LABELS[point.category]}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${style.badge}`}
          >
            <BadgeIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {point.label}
          </span>
        </div>

        <div
          className="grid grid-cols-3 gap-1 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-1 sm:flex sm:items-center"
          onClick={(e) => e.stopPropagation()}
        >
          {LABELS.map((lbl) => {
            const active = point.label === lbl;
            const disabled = lbl === "Confirmed" && !point.quoteVerified;
            return (
              <button
                key={lbl}
                type="button"
                disabled={disabled}
                title={
                  disabled
                    ? "Confirmed requires an exact verified quote from the message"
                    : `Change label to ${lbl}`
                }
                onClick={() => onLabelChange(point.id, lbl)}
                className={`relative min-h-[44px] rounded-lg px-2.5 py-1.5 text-xs font-semibold transition duration-150 focus-visible:outline-2 focus-visible:outline-[#0F766E] sm:min-h-[32px] ${
                  active
                    ? "text-white"
                    : disabled
                      ? "cursor-not-allowed text-[var(--text-secondary)]/35"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg bg-[#16324F] shadow-2xs transition-colors duration-150 dark:bg-[#0F766E]"
                  />
                )}
                <span className="relative z-10">{lbl}</span>
              </button>
            );
          })}
        </div>
      </div>

      <h3 className="mt-3 text-base font-bold text-[#16324F] break-words dark:text-white">
        {point.title}
      </h3>
      <p className="mt-1 text-base leading-relaxed text-[var(--text-secondary)] break-words">
        {point.detail}
      </p>

      {point.quote ? (
        <div
          className={`mt-3.5 flex items-start gap-2.5 rounded-xl border border-l-2 px-3.5 py-2.5 text-sm transition ${
            isSelected
              ? "border-[#0F766E]/45 border-l-[#0F766E] bg-[#0F766E]/8"
              : "border-[var(--border-soft)] border-l-[#0F766E]/60 bg-[var(--bg-page)]"
          }`}
        >
          <Quote
            className={`mt-1 h-3.5 w-3.5 shrink-0 ${
              point.quoteVerified
                ? "text-[#0F766E] dark:text-[#2dd4bf]"
                : "text-red-500"
            }`}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <p className="font-medium italic break-words text-[var(--text-primary)]">
              &ldquo;{point.quote}&rdquo;
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs text-[var(--text-secondary)]">
              {point.quoteVerified ? (
                <>
                  <MousePointerClick
                    className="h-3.5 w-3.5 shrink-0 text-[#0F766E] dark:text-[#2dd4bf]"
                    aria-hidden="true"
                  />
                  <span>
                    Verified in{" "}
                    {point.sourceKind === "reply" ? "client reply" : "original request"}{" "}
                    — tap to spotlight proof
                  </span>
                </>
              ) : (
                <span className="text-red-600 dark:text-red-400">
                  Quote could not be verified verbatim
                </span>
              )}
            </p>
          </div>
        </div>
      ) : (
        <p className="mt-2.5 text-xs font-medium text-[var(--text-secondary)]">
          No quote in message — tracked as an open gap to ask the client.
        </p>
      )}

      {point.wasDemoted && point.verificationNote && (
        <div className="mt-2.5 flex items-center gap-1.5 rounded-xl border border-[var(--status-unclear-border)] bg-[var(--status-unclear-bg)] px-3 py-2 text-xs text-[var(--status-unclear-text)]">
          <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{point.verificationNote}</span>
        </div>
      )}

      {labelWarning && (
        <p className="mt-2 text-xs font-medium text-amber-700 dark:text-amber-300">
          {labelWarning}
        </p>
      )}
    </article>
  );
}
