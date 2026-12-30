"use client";

import { AlertCircle, CheckCircle2, FileText, HelpCircle, ListChecks } from "lucide-react";
import { useState } from "react";
import { AmbiguityChoice } from "@/components/AmbiguityChoice";
import { EmptyScopeState } from "@/components/EmptyScopeState";
import { PointCard } from "@/components/PointCard";
import { ReadinessRing } from "@/components/ReadinessRing";
import { useScope } from "@/components/ScopeProvider";
import { SourcePanel } from "@/components/SourcePanel";
import { StepNav } from "@/components/StepNav";
import { WorkflowProgress } from "@/components/WorkflowProgress";
import type { ScopePoint, VagueWordItem } from "@/types";

export default function ReviewPage() {
  const { state, isHydrated, dispatch, highlightVagueWord } = useScope();
  const [mobileTab, setMobileTab] = useState<"original" | "points">("points");
  const analysis = state.analysis;

  if (!isHydrated) {
    return (
      <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <WorkflowProgress currentStep="review" />
        <div className="card-soft rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
          <div className="skeleton-bar h-6 w-48 rounded-lg" />
          <div className="skeleton-bar mt-4 h-36 w-full rounded-2xl" />
        </div>
      </main>
    );
  }

  if (!analysis) {
    return (
      <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <WorkflowProgress currentStep="review" />
        <EmptyScopeState
          pageTitle="No request reviewed yet"
          description="Paste a client request on the Analyze page or load one of the built-in samples to verify quotes and inspect open gaps."
        />
      </main>
    );
  }

  const confirmedCount = analysis.points.filter(
    (p) => p.label === "Confirmed"
  ).length;
  const unclearCount = analysis.points.filter(
    (p) => p.label === "Unclear"
  ).length;
  const missingCount = analysis.points.filter(
    (p) => p.label === "Missing"
  ).length;

  const visiblePoints = analysis.points.filter((p) => {
    const matchCat =
      state.categoryFilter === "all" || p.category === state.categoryFilter;
    const matchLbl =
      state.labelFilter === "all" || p.label === state.labelFilter;
    return matchCat && matchLbl;
  });

  function handleSelectPoint(pt: ScopePoint) {
    dispatch({ type: "SELECT_POINT", point: pt });
    if (
      pt.quoteVerified &&
      typeof window !== "undefined" &&
      window.innerWidth < 768
    ) {
      setMobileTab("original");
    }
  }

  function handleSelectVagueWord(item: VagueWordItem) {
    highlightVagueWord(item);
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setMobileTab("original");
    }
  }

  return (
    <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <WorkflowProgress currentStep="review" />

      {analysis.isDemo && (
        <div className="card-soft flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#0F766E]/30 bg-[#0F766E]/10 px-4 py-3 text-sm font-medium text-[#16324F] dark:text-slate-100">
          <div>
            <strong className="font-bold">Sample Demo Mode:</strong> Showing saved
            results for{" "}
            <span className="font-semibold">
              {analysis.demoLabel ?? "Sample"}
            </span>
            . Go to <em>Analyze</em> anytime to check your own client text.
          </div>
        </div>
      )}

      <ReadinessRing analysis={analysis} />

      {/* Phone Tabs (< 768px): Original vs Points */}
      <div
        role="tablist"
        aria-label="Review view mode"
        className="card-soft grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-1.5 md:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "original"}
          onClick={() => setMobileTab("original")}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition duration-150 ${
            mobileTab === "original"
              ? "bg-[#16324F] text-white shadow-2xs dark:bg-[#0F766E]"
              : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
          }`}
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          Original
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "points"}
          onClick={() => setMobileTab("points")}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition duration-150 ${
            mobileTab === "points"
              ? "bg-[#16324F] text-white shadow-2xs dark:bg-[#0F766E]"
              : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
          }`}
        >
          <ListChecks className="h-4 w-4" aria-hidden="true" />
          Points ({analysis.points.length})
        </button>
      </div>

      {/* Tablet (768–1023px): comfortable single column; Computer (>=1024px): aligned 2 columns */}
      <section
        aria-label="Scope review results"
        className="grid gap-6 lg:grid-cols-[0.92fr_1.28fr] lg:items-start"
      >
        <div
          className={
            mobileTab === "original" ? "block min-w-0" : "hidden min-w-0 md:block"
          }
        >
          <SourcePanel analysis={analysis} />
        </div>

        <div
          className={
            mobileTab === "points"
              ? "min-w-0 space-y-4"
              : "hidden min-w-0 space-y-4 md:block"
          }
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#16324F] dark:text-white">
              Scope Review
            </h1>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: `All (${analysis.points.length})` },
                  {
                    id: "Confirmed",
                    label: `Confirmed (${confirmedCount})`,
                    icon: CheckCircle2,
                  },
                  {
                    id: "Unclear",
                    label: `Unclear (${unclearCount})`,
                    icon: HelpCircle,
                  },
                  {
                    id: "Missing",
                    label: `Missing (${missingCount})`,
                    icon: AlertCircle,
                  },
                ] as const
              ).map((chip) => {
                const active = state.labelFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() =>
                      dispatch({
                        type: "SET_LABEL_FILTER",
                        label: chip.id,
                      })
                    }
                    className={`min-h-[44px] rounded-full border px-3 py-1.5 text-xs font-semibold transition duration-150 md:min-h-[34px] ${
                      active
                        ? "border-[#16324F] bg-[#16324F] text-white dark:border-[#0F766E] dark:bg-[#0F766E]"
                        : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#0F766E]/40"
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {state.categoryFilter !== "all" && (
            <div className="flex items-center justify-between rounded-xl border border-[#0F766E]/25 bg-[#0F766E]/8 px-3.5 py-2.5 text-sm">
              <span>
                Filtered by category:{" "}
                <strong className="capitalize">{state.categoryFilter}</strong>
              </span>
              <button
                type="button"
                onClick={() =>
                  dispatch({ type: "SET_CATEGORY_FILTER", category: "all" })
                }
                className="min-h-[44px] px-2 font-semibold text-[#0F766E] hover:underline md:min-h-0 dark:text-[#2dd4bf]"
              >
                Clear filter
              </button>
            </div>
          )}

          {visiblePoints.length === 0 ? (
            <div className="card-soft rounded-2xl border border-dashed border-[var(--border-soft)] bg-[var(--bg-surface)] p-6 text-center text-base text-[var(--text-secondary)]">
              No review points match your current filter.{" "}
              <button
                type="button"
                onClick={() => {
                  dispatch({ type: "SET_CATEGORY_FILTER", category: "all" });
                  dispatch({ type: "SET_LABEL_FILTER", label: "all" });
                }}
                className="font-semibold text-[#0F766E] underline dark:text-[#2dd4bf]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {visiblePoints.map((point) => (
                <PointCard
                  key={point.id}
                  point={point}
                  isSelected={analysis.selectedPointId === point.id}
                  onSelect={handleSelectPoint}
                  onLabelChange={(pointId, nextLabel) =>
                    dispatch({
                      type: "CHANGE_POINT_LABEL",
                      pointId,
                      nextLabel,
                    })
                  }
                  labelWarning={
                    state.labelWarningPointId === point.id
                      ? "Needs a verified quote from the message before marking Confirmed."
                      : null
                  }
                />
              ))}
            </div>
          )}

          <AmbiguityChoice
            vagueWords={analysis.vagueWords}
            selectedHighlightStart={
              analysis.activeQuoteHighlight?.sourceKind === "initial"
                ? analysis.activeQuoteHighlight.start
                : null
            }
            onHighlightWord={handleSelectVagueWord}
            onSelectOption={(vagueId, optionIndex) =>
              dispatch({ type: "SET_VAGUE_OPTION", vagueId, optionIndex })
            }
            onCustomChange={(vagueId, customMeaning) =>
              dispatch({ type: "SET_VAGUE_CUSTOM", vagueId, customMeaning })
            }
          />
        </div>
      </section>

      <StepNav
        backHref="/analyze"
        backLabel="Back: Analyze"
        nextHref="/brief"
        nextLabel="Next: Brief"
      />
    </main>
  );
}
