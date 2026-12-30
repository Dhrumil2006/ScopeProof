"use client";

import { Check, Globe, Layers, Palette, Smartphone } from "lucide-react";
import { useRouter } from "next/navigation";
import { RequestInput } from "@/components/RequestInput";
import { useScope } from "@/components/ScopeProvider";
import { StepNav } from "@/components/StepNav";
import { WorkflowProgress } from "@/components/WorkflowProgress";
import { PROJECT_TEMPLATES } from "@/lib/templates";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import type { ProjectTemplate } from "@/types";

const TEMPLATE_LIST: Array<{
  id: ProjectTemplate;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "website", icon: Globe },
  { id: "mobile-app", icon: Smartphone },
  { id: "design-job", icon: Palette },
  { id: "general", icon: Layers },
];

export default function AnalyzePage() {
  const router = useRouter();
  const shouldReduceMotion = usePrefersReducedMotion();
  const { state, dispatch, analyzeRequest, loadSample, showToast } = useScope();

  async function handleAnalyzeAndProceed() {
    const ok = await analyzeRequest();
    if (ok) {
      router.push("/review");
    }
  }

  async function handleLoadSampleAndProceed(presetId: string) {
    await loadSample(presetId);
    showToast("Sample loaded — inspecting verified points");
    router.push("/review");
  }

  const templateSelector = (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          Project Template
        </span>
        <button
          type="button"
          onClick={() =>
            dispatch({
              type: "SET_INPUT_TEXT",
              text: PROJECT_TEMPLATES[state.template].starterPrompt,
            })
          }
          className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-xs font-semibold text-[#0F766E] hover:underline sm:min-h-[32px] dark:text-[#2dd4bf]"
        >
          Fill template starter text
        </button>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {TEMPLATE_LIST.map(({ id, icon: Icon }) => {
          const tpl = PROJECT_TEMPLATES[id];
          const active = state.template === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => dispatch({ type: "SET_TEMPLATE", template: id })}
              aria-pressed={active}
              className={`relative min-h-[44px] rounded-2xl border p-3.5 text-left transition duration-200 hover:-translate-y-0.5 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#0F766E] ${
                active
                  ? "border-[#0F766E]"
                  : "border-[var(--border-soft)] bg-[var(--bg-page)] hover:border-[#0F766E]/40"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-2xl bg-[#0F766E]/10 ring-1 ring-[#0F766E]/35 transition-opacity duration-150"
                />
              )}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active
                        ? "text-[#0F766E] dark:text-[#2dd4bf]"
                        : "text-[var(--text-secondary)]"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-bold text-[#16324F] dark:text-white">
                    {tpl.name}
                  </span>
                </div>
                {active && (
                  <Check
                    className="h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2dd4bf]"
                    aria-hidden="true"
                  />
                )}
              </div>
              <p className="relative z-10 mt-1.5 line-clamp-2 text-xs leading-snug text-[var(--text-secondary)]">
                {tpl.shortDesc}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <WorkflowProgress currentStep="analyze" />

      <RequestInput
        text={state.inputText}
        template={state.template}
        isAnalyzing={state.isAnalyzing}
        error={state.error}
        onTextChange={(text) => dispatch({ type: "SET_INPUT_TEXT", text })}
        onAnalyze={handleAnalyzeAndProceed}
        onLoadSample={handleLoadSampleAndProceed}
        templateSlot={templateSelector}
      />

      {state.isAnalyzing && (
        <section
          aria-label="Analyzing request"
          className="card-soft relative overflow-hidden space-y-3 rounded-2xl border border-[#0F766E]/30 bg-[var(--bg-surface)] p-6"
        >
          {!shouldReduceMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 animate-pulse bg-gradient-to-r from-transparent via-[#0F766E]/8 to-transparent"
            />
          )}
          <p className="relative text-sm font-semibold text-[#0F766E] dark:text-[#2dd4bf]">
            Checking scope and verifying every quote against your message...
          </p>
          <div className="skeleton-bar h-4 w-56 rounded-lg" />
          <div className="skeleton-bar h-20 w-full rounded-2xl" />
        </section>
      )}

      <StepNav
        backHref="/"
        backLabel="Back to Home"
        nextHref="/review"
        nextLabel="Next: Review"
        nextDisabled={!state.analysis}
        nextDisabledHint="Run Check scope or pick a sample first."
      />
    </main>
  );
}
