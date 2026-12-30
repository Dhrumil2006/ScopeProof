"use client";

import { ArrowRight, CheckCircle2, FileText } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EmptyScopeState } from "@/components/EmptyScopeState";
import { ReadinessRing } from "@/components/ReadinessRing";
import { ReplyUpdate } from "@/components/ReplyUpdate";
import { useScope } from "@/components/ScopeProvider";
import { StepNav } from "@/components/StepNav";
import { WorkflowProgress } from "@/components/WorkflowProgress";
import type { ContradictionFlag } from "@/types";

export default function ReplyPage() {
  const router = useRouter();
  const {
    state,
    isHydrated,
    dispatch,
    applyReply,
    highlightContradiction,
  } = useScope();
  const analysis = state.analysis;

  if (!isHydrated) {
    return (
      <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <WorkflowProgress currentStep="reply" />
        <div className="card-soft rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
          <div className="skeleton-bar h-6 w-48 rounded-lg" />
          <div className="skeleton-bar mt-4 h-44 w-full rounded-2xl" />
        </div>
      </main>
    );
  }

  if (!analysis) {
    return (
      <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <WorkflowProgress currentStep="reply" />
        <EmptyScopeState
          pageTitle="No active project scope to update"
          description="Start on Analyze or load a sample first, then come here when your client replies to merge their answers safely."
        />
      </main>
    );
  }

  async function handleInspectContradiction(c: ContradictionFlag) {
    await highlightContradiction(c);
    router.push("/review");
  }

  return (
    <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <WorkflowProgress currentStep="reply" />

      <ReadinessRing analysis={analysis} />

      <ReplyUpdate
        analysis={analysis}
        replyText={state.replyText}
        isUpdating={state.isUpdatingReply}
        error={state.replyError}
        onReplyTextChange={(text) =>
          dispatch({ type: "SET_REPLY_TEXT", text })
        }
        onApplyReply={() => void applyReply()}
        onResolveConflict={(conflictId, decision) =>
          dispatch({
            type: "RESOLVE_CONFLICT",
            conflictId,
            decision,
          })
        }
        onHighlightContradiction={handleInspectContradiction}
      />

      {analysis.replyHistory.length > 0 && (
        <div className="card-soft flex flex-col justify-between gap-3 rounded-2xl border border-[#0F766E]/30 bg-[#0F766E]/8 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2 text-sm font-semibold text-[#16324F] sm:items-center dark:text-slate-100">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E] sm:mt-0 dark:text-[#2dd4bf]"
              aria-hidden="true"
            />
            <span>
              Applied {analysis.replyHistory.length} client repl
              {analysis.replyHistory.length === 1 ? "y" : "ies"}. Inspect your
              updated evidence or export the brief:
            </span>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Link
              href="/review"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:border-[#0F766E]/45 sm:min-h-[38px] sm:w-auto sm:text-xs"
            >
              View Review
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/brief"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#16324F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e4368] sm:min-h-[38px] sm:w-auto sm:text-xs dark:bg-[#0F766E]"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              View Updated Brief
            </Link>
          </div>
        </div>
      )}

      <StepNav backHref="/questions" backLabel="Back: Questions" />
    </main>
  );
}
