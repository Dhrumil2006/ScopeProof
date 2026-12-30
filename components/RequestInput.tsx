"use client";

import { AlertTriangle, Loader2, RefreshCw, ShieldCheck, Sparkles } from "lucide-react";
import { MAX_REQUEST_CHARS } from "@/lib/prompts";
import { BAKERY_SAMPLE_TEXT, SAMPLE_PRESET_META } from "@/lib/sampleMeta";
import type { ProjectTemplate } from "@/types";

interface RequestInputProps {
  text: string;
  template: ProjectTemplate;
  isAnalyzing: boolean;
  error: string | null;
  onTextChange: (text: string) => void;
  onAnalyze: () => void;
  onLoadSample: (presetId: string) => void;
  templateSlot?: React.ReactNode;
}

export function RequestInput({
  text,
  isAnalyzing,
  error,
  onTextChange,
  onAnalyze,
  onLoadSample,
  templateSlot,
}: RequestInputProps) {
  const charCount = text.length;
  const isTooLong = charCount > MAX_REQUEST_CHARS;
  const canSubmit = text.trim().length >= 5 && !isTooLong && !isAnalyzing;

  return (
    <section
      id="workspace-input"
      aria-labelledby="workspace-heading"
      className="card-elevated relative overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 sm:p-7"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#16324F] via-[#0F766E] to-[#16324F]"
      />

      <div className="flex flex-col justify-between gap-4 pt-1 lg:flex-row lg:items-start">
        <div className="min-w-0">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#2dd4bf]">
            Step 01 · Input Studio
          </span>
          <h1
            id="workspace-heading"
            className="font-display mt-0.5 text-2xl font-bold text-[#16324F] sm:text-3xl dark:text-white"
          >
            Client Request Workspace
          </h1>
          <p className="mt-1 text-base text-[var(--text-secondary)]">
            Paste a client&apos;s raw message below to analyze it with AI, or
            choose a clearly marked sample preset.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="w-full text-xs font-semibold text-[var(--text-secondary)] sm:w-auto">
            Try a sample:
          </span>
          {SAMPLE_PRESET_META.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onLoadSample(preset.id)}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] shadow-2xs transition duration-150 hover:-translate-y-0.5 hover:border-[#0F766E]/45 hover:bg-[#0F766E]/8 sm:min-h-[38px] sm:flex-none"
            >
              {preset.id === "bakery-en"
                ? "Sample: Bakery (EN)"
                : `Sample: ${preset.languageLabel}`}
            </button>
          ))}
        </div>
      </div>

      {templateSlot && <div className="mt-6">{templateSlot}</div>}

      <div className="mt-5">
        <label htmlFor="client-request-textarea" className="sr-only">
          Client project request text
        </label>
        <textarea
          id="client-request-textarea"
          rows={5}
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder={`Paste your client's message here, e.g., "${BAKERY_SAMPLE_TEXT}"`}
          aria-describedby="request-privacy-note request-char-count"
          className="w-full scroll-mb-24 resize-y rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-4 text-base leading-relaxed text-[var(--text-primary)] shadow-inner placeholder:text-[var(--text-secondary)]/65 focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/25 focus:outline-none"
        />

        <div className="mt-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <p
            id="request-privacy-note"
            className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:items-center"
          >
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E] sm:mt-0 dark:text-[#2dd4bf]"
              aria-hidden="true"
            />
            <span>
              Live checks send your pasted text to Google&apos;s AI via our
              server (not logged or stored). Work in progress is kept temporarily
              in browser <code>sessionStorage</code> until you close the tab or
              click Start over. Sample presets run locally.
            </span>
          </p>

          <span
            id="request-char-count"
            className={`shrink-0 font-mono text-xs ${
              isTooLong
                ? "font-semibold text-red-600 dark:text-red-400"
                : "text-[var(--text-secondary)]"
            }`}
          >
            {charCount.toLocaleString()} / {MAX_REQUEST_CHARS.toLocaleString()} chars
          </span>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-[var(--status-missing-border)] bg-[var(--status-missing-bg)] px-4 py-3.5 text-sm text-[var(--status-missing-text)] sm:flex-row sm:items-center"
        >
          <div className="flex min-w-0 items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="break-words">{error}</span>
          </div>
          <button
            type="button"
            onClick={onAnalyze}
            disabled={!canSubmit}
            className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-red-700 px-4 py-2 text-xs font-semibold text-white transition duration-150 hover:bg-red-800 disabled:opacity-50 sm:min-h-[38px] sm:w-auto"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      <div className="mt-5 flex flex-col-reverse gap-3 border-t border-[var(--border-soft)] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => onTextChange("")}
          disabled={!text || isAnalyzing}
          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] transition duration-150 hover:bg-[var(--bg-subtle)] disabled:opacity-40 sm:min-h-[40px] sm:w-auto"
        >
          Clear text
        </button>

        <button
          type="button"
          onClick={onAnalyze}
          disabled={!canSubmit}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#16324F] to-[#0F766E] px-6 py-3 text-base font-semibold text-white shadow-md transition duration-200 hover:-translate-y-0.5 hover:shadow-lg disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-sm"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Verifying quotes...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 text-teal-200" aria-hidden="true" />
              Check scope
            </>
          )}
        </button>
      </div>
    </section>
  );
}
