"use client";

import { useRouter } from "next/navigation";
import { BriefEditor } from "@/components/BriefEditor";
import { Checklist } from "@/components/Checklist";
import { EmptyScopeState } from "@/components/EmptyScopeState";
import { ExportButtons } from "@/components/ExportButtons";
import { useScope } from "@/components/ScopeProvider";
import { StepNav } from "@/components/StepNav";
import { WorkflowProgress } from "@/components/WorkflowProgress";
import type { ScopeCategory } from "@/types";

export default function BriefPage() {
  const router = useRouter();
  const { state, isHydrated, dispatch, showToast } = useScope();
  const analysis = state.analysis;

  if (!isHydrated) {
    return (
      <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <WorkflowProgress currentStep="brief" />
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
        <WorkflowProgress currentStep="brief" />
        <EmptyScopeState
          pageTitle="No project brief yet"
          description="Analyze a client request or load a sample first so ScopeProof can generate an editable brief from confirmed facts."
        />
      </main>
    );
  }

  function handleInspectCategory(cat: ScopeCategory) {
    dispatch({ type: "SET_CATEGORY_FILTER", category: cat });
    dispatch({ type: "SET_LABEL_FILTER", label: "all" });
    router.push("/review");
  }

  return (
    <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <WorkflowProgress currentStep="brief" />

      {analysis.isDemo && (
        <div className="card-soft rounded-2xl border border-[#0F766E]/30 bg-[#0F766E]/10 px-4 py-3 text-sm font-medium text-[#16324F] dark:text-slate-100">
          <strong>Sample Demo Mode:</strong> Editing and exporting{" "}
          <span className="font-semibold">{analysis.demoLabel ?? "Sample"}</span>.
        </div>
      )}

      {/* Single column on phone & tablet; 2 columns (editor left, checklist right) on >= 1024px */}
      <section
        aria-label="Project brief and coverage checklist"
        className="grid gap-6 lg:grid-cols-[1.25fr_0.95fr] lg:items-start"
      >
        <BriefEditor
          brief={analysis.brief}
          userEditedFields={analysis.userEditedFields}
          onChangeField={(field, value) =>
            dispatch({ type: "EDIT_BRIEF_FIELD", field, value })
          }
          onResetField={(field) =>
            dispatch({ type: "RESET_BRIEF_FIELD", field })
          }
          onCopySuccess={showToast}
          exportSlot={
            <ExportButtons
              analysis={analysis}
              tone={state.tone}
              channel={state.channel}
              onSuccess={showToast}
              onError={showToast}
            />
          }
        />

        <div className="min-w-0 space-y-4">
          <Checklist
            points={analysis.points}
            onSelectCategory={handleInspectCategory}
          />
          <p className="px-2 text-sm text-[var(--text-secondary)]">
            Tip: Tap any checklist item to inspect or adjust its points on the{" "}
            <strong>Review</strong> page.
          </p>
        </div>
      </section>

      <StepNav
        backHref="/review"
        backLabel="Back: Review"
        nextHref="/questions"
        nextLabel="Next: Questions"
      />
    </main>
  );
}
