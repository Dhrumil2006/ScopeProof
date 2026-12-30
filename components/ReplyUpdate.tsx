"use client";

import {
  AlertTriangle,
  ArrowRight,
  GitCompareArrows,
  Loader2,
  MessageSquarePlus,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { MAX_REPLY_CHARS } from "@/lib/prompts";
import { SAMPLE_PRESET_META } from "@/lib/sampleMeta";
import type {
  AnalysisData,
  BriefConflict,
  ContradictionFlag,
} from "@/types";

interface ReplyUpdateProps {
  analysis: AnalysisData;
  replyText: string;
  isUpdating: boolean;
  error: string | null;
  onReplyTextChange: (text: string) => void;
  onApplyReply: () => void;
  onResolveConflict: (
    conflictId: string,
    decision: "keep_user" | "accept_reply"
  ) => void;
  onHighlightContradiction: (c: ContradictionFlag) => void;
}

export function ReplyUpdate({
  analysis,
  replyText,
  isUpdating,
  error,
  onReplyTextChange,
  onApplyReply,
  onResolveConflict,
  onHighlightContradiction,
}: ReplyUpdateProps) {
  const matchingSample = analysis.isDemo
    ? SAMPLE_PRESET_META.find(
        (p) => p.sourceText.trim() === analysis.sourceText.trim()
      )
    : undefined;

  const charCount = replyText.length;
  const isTooLong = charCount > MAX_REPLY_CHARS;
  const canSubmit = replyText.trim().length >= 3 && !isTooLong && !isUpdating;

  const unresolvedConflicts: BriefConflict[] = analysis.pendingConflicts.filter(
    (c) => !c.resolved
  );
  const changedDiffs = analysis.latestBriefDiffs.filter(
    (d) => d.status !== "unchanged"
  );

  return (
    <section
      aria-labelledby="reply-update-heading"
      className="card-elevated min-w-0 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <h1
            id="reply-update-heading"
            className="font-display flex items-center gap-2 text-2xl font-bold text-[#16324F] dark:text-white"
          >
            <MessageSquarePlus
              className="h-5 w-5 shrink-0 text-[#0F766E] dark:text-[#2dd4bf]"
              aria-hidden="true"
            />
            Paste Client&apos;s Reply to Update Brief
          </h1>
          <p className="mt-1 text-base text-[var(--text-secondary)]">
            Updates confirmed facts, shows before/after changes, flags
            contradictions, and never overwrites your manual brief edits silently.
          </p>
        </div>

        {matchingSample && (
          <button
            type="button"
            onClick={() => onReplyTextChange(matchingSample.suggestedReply)}
            className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3.5 py-2 text-xs font-semibold text-[#16324F] transition duration-150 hover:border-[#0F766E]/40 sm:min-h-[38px] sm:w-auto dark:text-slate-100"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2dd4bf]" aria-hidden="true" />
            Load sample client reply
          </button>
        )}
      </div>

      <div className="mt-4">
        <label htmlFor="client-reply-textarea" className="sr-only">
          Client reply text
        </label>
        <textarea
          id="client-reply-textarea"
          rows={4}
          value={replyText}
          onChange={(e) => onReplyTextChange(e.target.value)}
          placeholder="Paste the client's follow-up email or chat reply here..."
          className="w-full scroll-mb-24 resize-y rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-3.5 text-base leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/65 focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/25 focus:outline-none"
        />

        <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <span
            className={`font-mono text-xs ${
              isTooLong
                ? "font-semibold text-red-600 dark:text-red-400"
                : "text-[var(--text-secondary)]"
            }`}
          >
            {charCount.toLocaleString()} / {MAX_REPLY_CHARS.toLocaleString()} chars
          </span>

          <button
            type="button"
            onClick={onApplyReply}
            disabled={!canSubmit}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition duration-150 hover:bg-[#0d655e] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
          >
            {isUpdating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Updating &amp; checking contradictions...
              </>
            ) : (
              <>
                <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
                Update brief from reply
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-[var(--status-missing-border)] bg-[var(--status-missing-bg)] px-4 py-3 text-sm text-[var(--status-missing-text)] sm:flex-row sm:items-center"
        >
          <div className="flex min-w-0 items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="break-words">{error}</span>
          </div>
          <button
            type="button"
            onClick={onApplyReply}
            disabled={!canSubmit}
            className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-red-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-800 sm:min-h-[36px] sm:w-auto"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {unresolvedConflicts.length > 0 && (
        <div className="mt-6 space-y-3">
          <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            Manual Edits Protected — Review Conflict ({unresolvedConflicts.length})
          </h2>
          {unresolvedConflicts.map((conflict) => (
            <div
              key={conflict.id}
              className="rounded-2xl border border-[var(--status-unclear-border)] bg-[var(--status-unclear-bg)] p-4"
            >
              <div className="text-sm font-bold text-[#16324F] dark:text-white">
                Section: {conflict.fieldLabel}
              </div>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                You edited this section manually, so ScopeProof kept your text
                instead of overwriting it silently.
              </p>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="min-w-0 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3 text-sm">
                  <div className="mb-1 text-xs font-bold text-[#16324F] dark:text-slate-200">
                    Your current edit (kept)
                  </div>
                  <p className="break-words whitespace-pre-wrap text-[var(--text-primary)]">
                    {conflict.userValue}
                  </p>
                </div>
                <div className="min-w-0 rounded-xl border border-[#0F766E]/35 bg-[var(--bg-surface)] p-3 text-sm">
                  <div className="mb-1 text-xs font-bold text-[#0F766E] dark:text-[#2dd4bf]">
                    New detail from client reply
                  </div>
                  <p className="break-words whitespace-pre-wrap text-[var(--text-primary)]">
                    {conflict.proposedValue}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => onResolveConflict(conflict.id, "keep_user")}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] sm:min-h-[38px] sm:w-auto"
                >
                  Keep my edit
                </button>
                <button
                  type="button"
                  onClick={() => onResolveConflict(conflict.id, "accept_reply")}
                  className="min-h-[44px] w-full rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0d655e] sm:min-h-[38px] sm:w-auto"
                >
                  Use client update
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {analysis.contradictions.length > 0 && (
        <div className="mt-6 space-y-2.5">
          <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-700 dark:text-red-300">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            Contradictions &amp; Shifts Flagged ({analysis.contradictions.length})
          </h2>
          {analysis.contradictions.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onHighlightContradiction(c)}
              className="w-full rounded-2xl border border-[var(--status-missing-border)] bg-[var(--status-missing-bg)] p-4 text-left transition duration-150 hover:border-red-400"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[var(--status-missing-text)]">
                  {c.topic}
                </span>
                <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-red-800 dark:bg-red-900/60 dark:text-red-100">
                  {c.severity} shift
                </span>
              </div>
              <p className="mt-1 text-sm text-[var(--status-missing-text)]">
                {c.explanation}
              </p>
              <div className="mt-2.5 grid gap-2 text-xs sm:grid-cols-2">
                <div className="min-w-0 rounded-lg bg-[var(--bg-surface)] px-3 py-2 break-words">
                  <span className="font-semibold">Before:</span>{" "}
                  {c.previousQuote ? `"${c.previousQuote}"` : c.previousStatement}
                </div>
                <div className="min-w-0 rounded-lg bg-[var(--bg-surface)] px-3 py-2 break-words">
                  <span className="font-semibold">Now:</span>{" "}
                  {c.newQuote ? `"${c.newQuote}"` : c.newStatement}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {changedDiffs.length > 0 && (
        <div className="animate-page-enter mt-6 space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Brief Before / After Changes
          </h2>
          {changedDiffs.map((diff) => (
            <div
              key={diff.field}
              className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#16324F] dark:text-white">
                  {diff.label}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                    diff.status === "conflict_preserved"
                      ? "bg-[var(--status-unclear-bg)] text-[var(--status-unclear-text)]"
                      : "bg-[var(--status-confirmed-bg)] text-[var(--status-confirmed-text)]"
                  }`}
                >
                  {diff.status === "conflict_preserved"
                    ? "Your edit kept"
                    : "Updated"}
                </span>
              </div>

              <div className="mt-2.5 grid gap-2 text-sm sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                <div className="min-w-0 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3 text-[var(--text-secondary)] line-through decoration-red-400/70">
                  <span className="block text-[10px] font-bold uppercase no-underline">
                    Before
                  </span>
                  <span className="break-words whitespace-pre-wrap">{diff.before}</span>
                </div>
                <ArrowRight
                  className="mx-auto hidden h-4 w-4 text-[#0F766E] sm:block dark:text-[#2dd4bf]"
                  aria-hidden="true"
                />
                <div className="min-w-0 rounded-xl border border-[var(--status-confirmed-border)] bg-[var(--bg-surface)] p-3 text-[var(--text-primary)]">
                  <span className="block text-[10px] font-bold uppercase text-[var(--status-confirmed-text)]">
                    After
                  </span>
                  <span className="break-words whitespace-pre-wrap">{diff.after}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
