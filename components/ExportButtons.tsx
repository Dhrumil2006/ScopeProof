"use client";

import { FileDown, FileText, Loader2 } from "lucide-react";
import { useState } from "react";
import type { AnalysisData, QuestionChannel, QuestionTone } from "@/types";

interface ExportButtonsProps {
  analysis: AnalysisData;
  tone: QuestionTone;
  channel: QuestionChannel;
  onSuccess?: (message: string) => void;
  onError?: (message: string) => void;
}

export function ExportButtons({
  analysis,
  tone,
  channel,
  onSuccess,
  onError,
}: ExportButtonsProps) {
  const [exporting, setExporting] = useState<"pdf" | "word" | null>(null);

  async function handlePdf() {
    setExporting("pdf");
    try {
      const { downloadBriefAsPdf } = await import("@/lib/exportPdf");
      await downloadBriefAsPdf(analysis, { tone, channel });
      onSuccess?.("Exported PDF brief with embedded fonts");
    } catch {
      onError?.("Could not generate PDF export. Please try again.");
    } finally {
      setExporting(null);
    }
  }

  async function handleWord() {
    setExporting("word");
    try {
      const { downloadBriefAsWord } = await import("@/lib/exportWord");
      await downloadBriefAsWord(analysis, { tone, channel });
      onSuccess?.("Exported Word (.docx) brief");
    } catch {
      onError?.("Could not generate Word export. Please try again.");
    } finally {
      setExporting(null);
    }
  }

  return (
    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
      <button
        type="button"
        onClick={handlePdf}
        disabled={exporting !== null}
        className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] transition duration-150 hover:border-[#0F766E]/45 hover:bg-[var(--bg-subtle)] disabled:opacity-50 sm:min-h-[38px] sm:w-auto sm:text-xs"
      >
        {exporting === "pdf" ? (
          <Loader2 className="h-4 w-4 animate-spin sm:h-3.5 sm:w-3.5" aria-hidden="true" />
        ) : (
          <FileDown className="h-4 w-4 text-[#0F766E] sm:h-3.5 sm:w-3.5 dark:text-[#2dd4bf]" aria-hidden="true" />
        )}
        Export PDF
      </button>

      <button
        type="button"
        onClick={handleWord}
        disabled={exporting !== null}
        className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] transition duration-150 hover:border-[#0F766E]/45 hover:bg-[var(--bg-subtle)] disabled:opacity-50 sm:min-h-[38px] sm:w-auto sm:text-xs"
      >
        {exporting === "word" ? (
          <Loader2 className="h-4 w-4 animate-spin sm:h-3.5 sm:w-3.5" aria-hidden="true" />
        ) : (
          <FileText className="h-4 w-4 text-[#16324F] sm:h-3.5 sm:w-3.5 dark:text-sky-300" aria-hidden="true" />
        )}
        Export Word
      </button>
    </div>
  );
}
