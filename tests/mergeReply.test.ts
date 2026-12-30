import { describe, expect, it } from "vitest";
import { applyReplyUpdate } from "@/lib/mergeReply";
import { instantiateSampleAnalysis, SAMPLE_PRESETS } from "@/lib/sampleData";
import type { AIReplyUpdatePayload } from "@/types";

describe("applyReplyUpdate signature rules", () => {
  it("updates unedited brief fields, records before/after diffs, and flags contradictions", () => {
    const initial = instantiateSampleAnalysis(SAMPLE_PRESETS[0]);
    const replyText = SAMPLE_PRESETS[0].suggestedReply;

    const result = applyReplyUpdate({
      current: initial,
      replyText,
      aiUpdate: SAMPLE_PRESETS[0].sampleReplyPayload,
    });

    // Features & timeline updated from verified quotes
    const featuresDiff = result.briefDiffs.find((d) => d.field === "features");
    expect(featuresDiff?.status).toBe("updated");
    expect(featuresDiff?.before).toBe("To be confirmed");
    expect(featuresDiff?.after).toContain("Online checkout & catalog");

    const timelineDiff = result.briefDiffs.find((d) => d.field === "timeline");
    expect(timelineDiff?.status).toBe("updated");
    expect(timelineDiff?.after).toContain("3-week launch timeline");
    expect(
      (timelineDiff?.after ?? "").split("3-week launch timeline").length - 1
    ).toBe(1);

    // Vague words resolved because reply had verified quotes
    expect(result.updatedAnalysis.vagueWords.every((v) => v.resolvedByClient)).toBe(true);

    // Contradiction flagged with verified reply quote
    expect(result.newContradictions).toHaveLength(1);
    expect(result.newContradictions[0].quoteVerified).toBe(true);
    expect(result.newContradictions[0].newQuote).toBe("live in 3 weeks, not next week");
  });

  it("never overwrites user-edited brief sections silently and creates a conflict", () => {
    const initial = instantiateSampleAnalysis(SAMPLE_PRESETS[0]);
    const manuallyEdited = {
      ...initial,
      brief: {
        ...initial.brief,
        budget: "Custom freelancer note: Fixed $3,000 ceiling.",
      },
      userEditedFields: {
        budget: true,
      },
    };

    const result = applyReplyUpdate({
      current: manuallyEdited,
      replyText: SAMPLE_PRESETS[0].suggestedReply,
      aiUpdate: SAMPLE_PRESETS[0].sampleReplyPayload,
    });

    // User's edited budget section MUST remain untouched
    expect(result.updatedAnalysis.brief.budget).toBe(
      "Custom freelancer note: Fixed $3,000 ceiling."
    );

    const budgetDiff = result.briefDiffs.find((d) => d.field === "budget");
    expect(budgetDiff?.status).toBe("conflict_preserved");

    // Unresolved conflict surfaced for explicit user decision
    expect(result.updatedAnalysis.pendingConflicts).toHaveLength(1);
    expect(result.updatedAnalysis.pendingConflicts[0].field).toBe("budget");
    expect(result.updatedAnalysis.pendingConflicts[0].proposedValue).toContain(
      "Budget around $2,500"
    );
  });

  it("keeps vague words Unclear if the reply quote fails verification", () => {
    const initial = instantiateSampleAnalysis(SAMPLE_PRESETS[0]);
    const replyText = "We will discuss payment later.";

    const unverifiedUpdate: AIReplyUpdatePayload = {
      detectedLanguage: "en",
      resolvedPointTitles: [],
      updatedOrNewPoints: [
        {
          category: "budget",
          title: "Budget confirmed at $9,000",
          detail: "Client confirmed $9,000.",
          label: "Confirmed",
          quote: "Our budget is $9,000", // NOT in replyText!
          impactWeight: 9,
        },
      ],
      resolvedVaguePhrases: [
        {
          phrase: "simple",
          confirmedMeaning: "Full enterprise checkout",
          quote: "We want enterprise checkout", // NOT in replyText!
        },
      ],
      contradictions: [],
      updatedQuestions: [],
    };

    const result = applyReplyUpdate({
      current: initial,
      replyText,
      aiUpdate: unverifiedUpdate,
    });

    // Hallucinated Confirmed point must be demoted and NOT appear in brief
    expect(result.updatedAnalysis.brief.budget).toBe("To be confirmed");

    // Vague word must stay unresolved because reply quote didn't verify
    const simpleVague = result.updatedAnalysis.vagueWords.find(
      (v) => v.phrase === "simple"
    );
    expect(simpleVague?.resolvedByClient).toBe(false);
  });
});
