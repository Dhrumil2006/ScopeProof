"use client";

import { Check, Copy, MessageSquare } from "lucide-react";
import { useState } from "react";
import { formatQuestionsMessage, formatQuestionText } from "@/lib/templates";
import type {
  ClientQuestion,
  QuestionChannel,
  QuestionTone,
  RequestLanguage,
} from "@/types";

interface QuestionListProps {
  questions: ClientQuestion[];
  language: RequestLanguage;
  tone: QuestionTone;
  channel: QuestionChannel;
  onToneChange?: (tone: QuestionTone) => void;
  onChannelChange?: (channel: QuestionChannel) => void;
  showToneControls?: boolean;
  onCopySuccess?: (message: string) => void;
}

export function QuestionList({
  questions,
  language,
  tone,
  channel,
  onToneChange,
  onChannelChange,
  showToneControls = false,
  onCopySuccess,
}: QuestionListProps) {
  const [copied, setCopied] = useState(false);

  const formattedMessage = formatQuestionsMessage(
    questions,
    tone,
    channel,
    language
  );

  async function handleCopyQuestions() {
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopied(true);
      onCopySuccess?.("Client questions copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onCopySuccess?.("Clipboard permission blocked — select and copy manually");
    }
  }

  return (
    <section
      aria-labelledby="questions-heading"
      className="card-elevated min-w-0 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <h1
            id="questions-heading"
            className="font-display text-2xl font-bold text-[#16324F] dark:text-white"
          >
            Top Client Questions ({questions.length}/5)
          </h1>
          <p className="mt-1 text-base text-[var(--text-secondary)]">
            Ranked by impact on cost and timeline so you never overwhelm the
            client.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyQuestions}
          disabled={questions.length === 0}
          className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2 text-sm font-semibold text-white shadow-sm transition duration-150 hover:bg-[#0d655e] disabled:opacity-40 sm:min-h-[40px] sm:w-auto"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copy questions
            </>
          )}
        </button>
      </div>

      {showToneControls && onToneChange && onChannelChange && (
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-3 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="flex items-center gap-1.5">
            <span className="px-1 text-xs font-semibold text-[var(--text-secondary)]">
              Tone:
            </span>
            <div className="grid flex-1 grid-cols-2 gap-1 sm:flex">
              {(["friendly", "formal"] as QuestionTone[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onToneChange(t)}
                  className={`min-h-[44px] rounded-xl px-3 py-1.5 text-sm font-semibold capitalize transition duration-150 sm:min-h-[34px] sm:text-xs ${
                    tone === t
                      ? "bg-[#16324F] text-white dark:bg-[#0F766E]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="hidden h-4 w-px bg-[var(--border-soft)] sm:block" />

          <div className="flex items-center gap-1.5">
            <span className="px-1 text-xs font-semibold text-[var(--text-secondary)]">
              Format:
            </span>
            <div className="grid flex-1 grid-cols-2 gap-1 sm:flex">
              {(["email", "chat"] as QuestionChannel[]).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => onChannelChange(ch)}
                  className={`min-h-[44px] rounded-xl px-3 py-1.5 text-sm font-semibold capitalize transition duration-150 sm:min-h-[34px] sm:text-xs ${
                    channel === ch
                      ? "bg-[#16324F] text-white dark:bg-[#0F766E]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {questions.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-[var(--border-soft)] bg-[var(--bg-page)] p-5 text-center text-base text-[var(--text-secondary)]">
          No open questions — all critical items have verified confirmation.
        </div>
      ) : (
        <ol className="mt-5 space-y-3">
          {questions.map((q) => (
            <li
              key={q.id}
              className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[#0F766E] dark:text-[#2dd4bf]">
                  #{q.rank}
                </span>
                <span className="rounded-full border border-[#16324F]/20 bg-[#16324F]/8 px-2.5 py-0.5 text-xs font-semibold text-[#16324F] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">
                  Impact: {q.impactArea}
                </span>
              </div>
              <p className="mt-2 text-base font-medium break-words text-[var(--text-primary)]">
                {formatQuestionText(q, tone, channel, language)}
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)] break-words">
                Why ask: {q.impactReason}
              </p>
            </li>
          ))}
        </ol>
      )}

      {questions.length > 0 && (
        <div className="mt-5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-4">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            Ready-to-send {channel} preview
          </div>
          <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-[var(--text-secondary)]">
            {formattedMessage}
          </pre>
        </div>
      )}
    </section>
  );
}
