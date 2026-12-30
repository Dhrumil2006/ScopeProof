"use client";

import { Check, Copy, FileText, Lock, RotateCcw } from "lucide-react";
import { useState } from "react";
import { BRIEF_FIELD_META, formatBriefAsPlainText, TBC_TEXT } from "@/lib/briefFields";
import type { BriefFieldKey, BriefFields } from "@/types";

interface BriefEditorProps {
  brief: BriefFields;
  userEditedFields: Partial<Record<BriefFieldKey, boolean>>;
  onChangeField: (field: BriefFieldKey, value: string) => void;
  onResetField: (field: BriefFieldKey) => void;
  onCopySuccess?: (message: string) => void;
  exportSlot?: React.ReactNode;
}

export function BriefEditor({
  brief,
  userEditedFields,
  onChangeField,
  onResetField,
  onCopySuccess,
  exportSlot,
}: BriefEditorProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopyBrief() {
    try {
      await navigator.clipboard.writeText(formatBriefAsPlainText(brief));
      setCopied(true);
      onCopySuccess?.("Project brief copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onCopySuccess?.("Clipboard permission blocked — select and copy manually");
    }
  }

  return (
    <section
      aria-labelledby="brief-editor-heading"
      className="card-elevated min-w-0 overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)]"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-soft)] bg-[var(--bg-page)]/80 px-4 py-4 sm:px-6 lg:flex-row lg:items-start">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#16324F] text-white dark:bg-[#0F766E]">
            <FileText className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1
              id="brief-editor-heading"
              className="font-display text-2xl font-bold text-[#16324F] dark:text-white"
            >
              Editable Project Brief
            </h1>
            <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
              Built from verified{" "}
              <strong className="font-semibold">Confirmed</strong> facts only.
              Unconfirmed gaps stay &ldquo;{TBC_TEXT}&rdquo;. Manual edits are
              protected.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          {exportSlot}
          <button
            type="button"
            onClick={handleCopyBrief}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#16324F] px-4 py-2 text-sm font-semibold text-white shadow-2xs transition duration-150 hover:bg-[#1e4368] sm:min-h-[38px] sm:w-auto sm:text-xs dark:bg-[#0F766E] dark:hover:bg-[#0d655e]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                Copied brief
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                Copy brief
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid gap-4 p-4 sm:p-6">
        {BRIEF_FIELD_META.map((meta) => {
          const val = brief[meta.key];
          const isTbc = val.trim() === TBC_TEXT;
          const isEdited = Boolean(userEditedFields[meta.key]);

          return (
            <div key={meta.key} className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={`brief-field-${meta.key}`}
                  className="text-xs font-bold uppercase tracking-wider text-[#16324F] dark:text-slate-200"
                >
                  {meta.label}
                </label>

                <div className="flex flex-wrap items-center gap-2">
                  {isEdited && (
                    <>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#0F766E]/12 px-2.5 py-0.5 text-xs font-medium text-[#0F766E] dark:text-[#2dd4bf]">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        Edited by you
                      </span>
                      <button
                        type="button"
                        onClick={() => onResetField(meta.key)}
                        className="inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[#16324F] sm:min-h-0 sm:px-0 dark:hover:text-white"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        Reset to confirmed
                      </button>
                    </>
                  )}
                </div>
              </div>

              <textarea
                id={`brief-field-${meta.key}`}
                rows={meta.key === "projectSummary" ? 2 : 3}
                value={val}
                onChange={(e) => onChangeField(meta.key, e.target.value)}
                className={`w-full scroll-mb-24 rounded-2xl border px-3.5 py-2.5 text-base leading-relaxed transition focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/25 focus:outline-none ${
                  isTbc && !isEdited
                    ? "border-dashed border-[var(--status-unclear-border)] bg-[var(--status-unclear-bg)] italic text-[var(--text-secondary)]"
                    : "border-[var(--border-soft)] bg-[var(--bg-page)] text-[var(--text-primary)]"
                }`}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
