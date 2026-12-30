"use client";

import { EmptyScopeState } from "@/components/EmptyScopeState";
import { QuestionList } from "@/components/QuestionList";
import { useScope } from "@/components/ScopeProvider";
import { StepNav } from "@/components/StepNav";
import { WorkflowProgress } from "@/components/WorkflowProgress";

export default function QuestionsPage() {
  const { state, isHydrated, dispatch, showToast } = useScope();
  const analysis = state.analysis;

  if (!isHydrated) {
    return (
      <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <WorkflowProgress currentStep="questions" />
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
        <WorkflowProgress currentStep="questions" />
        <EmptyScopeState
          pageTitle="No client questions generated yet"
          description="Analyze a client request or try a sample first to get up to 5 questions ranked by cost and timeline impact."
        />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <WorkflowProgress currentStep="questions" />

      <div className="mx-auto max-w-4xl">
        <QuestionList
          questions={analysis.questions}
          language={analysis.detectedLanguage}
          tone={state.tone}
          channel={state.channel}
          showToneControls={true}
          onToneChange={(tone) => dispatch({ type: "SET_TONE", tone })}
          onChannelChange={(channel) =>
            dispatch({ type: "SET_CHANNEL", channel })
          }
          onCopySuccess={showToast}
        />
      </div>

      <StepNav
        backHref="/brief"
        backLabel="Back: Brief"
        nextHref="/reply"
        nextLabel="Next: Reply"
      />
    </main>
  );
}
