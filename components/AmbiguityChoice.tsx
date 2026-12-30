"use client";

import { CheckCircle2, HelpCircle, Lock, MousePointerClick, Sparkles } from "lucide-react";
import type { VagueWordItem } from "@/types";

interface AmbiguityChoiceProps {
  vagueWords: VagueWordItem[];
  selectedHighlightStart?: number | null;
  onHighlightWord: (item: VagueWordItem) => void;
  onSelectOption: (id: string, optionIndex: 0 | 1 | null) => void;
  onCustomChange: (id: string, value: string) => void;
}

export function AmbiguityChoice({
  vagueWords,
  selectedHighlightStart,
  onHighlightWord,
  onSelectOption,
  onCustomChange,
}: AmbiguityChoiceProps) {
  if (vagueWords.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="vague-words-heading"
      className="card-soft min-w-0 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3
            id="vague-words-heading"
            className="font-display flex items-center gap-2 text-lg font-bold text-[#16324F] dark:text-white"
          >
            <HelpCircle className="h-4.5 w-4.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            Vague Words Detected ({vagueWords.length})
          </h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Pick a likely meaning or write your own to guide your client question.{" "}
            <strong className="font-semibold">
              Items stay Unclear until the client confirms in a reply.
            </strong>
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {vagueWords.map((item) => {
          const isHighlighted =
            selectedHighlightStart !== null &&
            selectedHighlightStart !== undefined &&
            item.matchStart === selectedHighlightStart;

          return (
            <div
              key={item.id}
              className={`min-w-0 rounded-2xl border p-4 transition ${
                item.resolvedByClient
                  ? "border-[var(--status-confirmed-border)] bg-[var(--status-confirmed-bg)]"
                  : isHighlighted
                    ? "border-[#0F766E] bg-[#0F766E]/6 ring-1 ring-[#0F766E]/30"
                    : "border-[var(--status-unclear-border)] bg-[var(--bg-page)]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onHighlightWord(item)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-amber-100 px-3 py-1.5 text-sm font-bold text-amber-950 transition duration-150 hover:bg-amber-200 sm:min-h-[36px] dark:bg-amber-900/50 dark:text-amber-100"
                >
                  <MousePointerClick className="h-4 w-4 shrink-0" aria-hidden="true" />
                  &ldquo;{item.phrase}&rdquo;
                </button>

                {item.resolvedByClient ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--status-confirmed-border)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold text-[var(--status-confirmed-text)]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Confirmed by client reply
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--status-unclear-border)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold text-[var(--status-unclear-text)]">
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    Stays Unclear until client answers
                  </span>
                )}
              </div>

              {item.resolvedByClient && item.confirmedMeaning ? (
                <div className="mt-3 rounded-xl border border-[var(--status-confirmed-border)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]">
                  <span className="font-semibold text-[var(--status-confirmed-text)]">
                    Client confirmed:
                  </span>{" "}
                  {item.confirmedMeaning}
                </div>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {([0, 1] as const).map((optIdx) => {
                    const checked =
                      item.selectedOptionIndex === optIdx &&
                      item.customMeaning.trim() === "";
                    return (
                      <label
                        key={optIdx}
                        className={`flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${
                          checked
                            ? "border-[#0F766E] bg-[#0F766E]/8 text-[var(--text-primary)]"
                            : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#0F766E]/40"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`vague-${item.id}`}
                          checked={checked}
                          onChange={() => {
                            onCustomChange(item.id, "");
                            onSelectOption(item.id, optIdx);
                          }}
                          className="mt-0.5 h-4 w-4 shrink-0 accent-[#0F766E]"
                        />
                        <span className="min-w-0 break-words">
                          <strong className="font-semibold text-[var(--text-primary)]">
                            Option {optIdx === 0 ? "A" : "B"}:
                          </strong>{" "}
                          {item.options[optIdx]}
                        </span>
                      </label>
                    );
                  })}

                  <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3">
                    <label
                      htmlFor={`vague-custom-${item.id}`}
                      className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2dd4bf]" aria-hidden="true" />
                      Custom meaning to propose to client
                    </label>
                    <input
                      id={`vague-custom-${item.id}`}
                      type="text"
                      value={item.customMeaning}
                      onChange={(e) => {
                        if (e.target.value.trim()) {
                          onSelectOption(item.id, null);
                        }
                        onCustomChange(item.id, e.target.value);
                      }}
                      placeholder="Write your own clarification option..."
                      className="mt-2 min-h-[44px] w-full scroll-mb-24 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
