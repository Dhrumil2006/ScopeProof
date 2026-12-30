"use client";

import * as m from "framer-motion/m";
import { Quote, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useRef } from "react";
import { MotionLazy } from "@/components/MotionLazy";
import type { AnalysisData } from "@/types";

interface SourcePanelProps {
  analysis: AnalysisData;
}

function renderHighlightedText(
  text: string,
  highlight: { start: number; end: number; pointId: string } | null,
  markRef: React.RefObject<HTMLElement | null>
) {
  if (
    !highlight ||
    highlight.start < 0 ||
    highlight.end <= highlight.start ||
    highlight.end > text.length
  ) {
    return <span>{text}</span>;
  }

  const before = text.slice(0, highlight.start);
  const matched = text.slice(highlight.start, highlight.end);
  const after = text.slice(highlight.end);

  return (
    <>
      <span>{before}</span>
      <m.mark
        key={`${highlight.pointId}-${highlight.start}-${highlight.end}`}
        ref={markRef}
        initial={{ scale: 0.97, backgroundColor: "rgba(15, 118, 110, 0.45)" }}
        animate={{ scale: 1, backgroundColor: "rgba(15, 118, 110, 0.24)" }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        className="inline rounded-md px-1.5 py-0.5 font-semibold text-[#16324F] ring-2 ring-[#0F766E] dark:text-white dark:ring-[#2dd4bf]"
      >
        {matched}
      </m.mark>
      <span>{after}</span>
    </>
  );
}

export function SourcePanel({ analysis }: SourcePanelProps) {
  const activeMarkRef = useRef<HTMLElement | null>(null);
  const highlight = analysis.activeQuoteHighlight;

  useEffect(() => {
    if (highlight && activeMarkRef.current) {
      activeMarkRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [highlight]);

  const initialHighlight =
    highlight && highlight.sourceKind === "initial"
      ? { start: highlight.start, end: highlight.end, pointId: highlight.pointId }
      : null;

  const verifiedQuoteCount = analysis.points.filter((p) => p.quoteVerified).length;

  return (
    <aside
      aria-labelledby="source-panel-heading"
      className="card-soft min-w-0 self-start overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] lg:sticky lg:top-24"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-soft)] bg-[var(--bg-page)]/80 px-5 py-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0F766E]/12 text-[#0F766E] dark:text-[#2dd4bf]">
            <Quote className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2
              id="source-panel-heading"
              className="truncate text-sm font-bold text-[#16324F] dark:text-white"
            >
              Original Client Message
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Verbatim proof source
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          {analysis.detectedLanguage}
        </span>
      </div>

      <div className="p-4 sm:p-5">
        <p className="text-sm text-[var(--text-secondary)]">
          Tap any review card or vague phrase to spotlight its exact quote here.
        </p>

        <div className="mt-3.5 rounded-2xl border border-[var(--border-soft)] border-l-4 border-l-[#0F766E] bg-[var(--bg-page)] p-4 text-base leading-relaxed break-words whitespace-pre-wrap text-[var(--text-primary)]">
          <MotionLazy>
            {renderHighlightedText(analysis.sourceText, initialHighlight, activeMarkRef)}
          </MotionLazy>
        </div>

        {highlight && (
          <div className="animate-page-enter mt-3 flex items-center gap-2 rounded-xl border border-[#0F766E]/35 bg-[#0F766E]/10 px-3 py-2 text-xs text-[#16324F] dark:text-slate-100">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#0F766E] dark:text-[#2dd4bf]" aria-hidden="true" />
            <span className="min-w-0 truncate">
              Spotlighted proof: <strong>&ldquo;{highlight.quote}&rdquo;</strong>
            </span>
          </div>
        )}

        {analysis.replyHistory.length > 0 && (
          <div className="mt-5 space-y-3 border-t border-[var(--border-soft)] pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Client Follow-up Replies
            </h3>
            {analysis.replyHistory.map((reply, idx) => {
              const isLatestReply = idx === analysis.replyHistory.length - 1;
              const replyHighlight =
                highlight && highlight.sourceKind === "reply" && isLatestReply
                  ? {
                      start: highlight.start,
                      end: highlight.end,
                      pointId: highlight.pointId,
                    }
                  : null;
              return (
                <div
                  key={reply.id}
                  className="rounded-2xl border border-[#0F766E]/25 border-l-4 border-l-[#0F766E] bg-[#0F766E]/6 p-3.5 text-base leading-relaxed break-words whitespace-pre-wrap text-[var(--text-primary)]"
                >
                  <div className="mb-1.5 text-xs font-bold uppercase tracking-wide text-[#0F766E] dark:text-[#2dd4bf]">
                    Client Reply #{idx + 1}
                  </div>
                  {renderHighlightedText(reply.replyText, replyHighlight, activeMarkRef)}
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-soft)] pt-3 text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2dd4bf]" aria-hidden="true" />
            {verifiedQuoteCount} verified quote{verifiedQuoteCount === 1 ? "" : "s"} linked
          </span>
          <span>100% verbatim check</span>
        </div>
      </div>
    </aside>
  );
}
