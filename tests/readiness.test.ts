import { describe, expect, it } from "vitest";
import { calculateReadiness } from "@/lib/readiness";
import { instantiateSampleAnalysis, SAMPLE_PRESETS } from "@/lib/sampleData";
import type { ContradictionFlag, ScopeCategory, ScopePoint } from "@/types";

function makePoint(
  id: string,
  label: ScopePoint["label"],
  quoteVerified = true,
  category: ScopeCategory = "deliverables"
): ScopePoint {
  return {
    id,
    category,
    title: `Point ${id}`,
    detail: "Detail",
    label,
    aiLabel: label,
    quote: quoteVerified ? "quote" : null,
    quoteVerified,
    matchStart: quoteVerified ? 0 : null,
    matchEnd: quoteVerified ? 5 : null,
    matchedText: quoteVerified ? "quote" : null,
    sourceKind: "initial",
    wasDemoted: false,
    verificationNote: null,
    impactWeight: 5,
  };
}

describe("calculateReadiness", () => {
  it("returns 0% when there are no tracked points", () => {
    const res = calculateReadiness([]);
    expect(res.score).toBe(0);
    expect(res.totalTracked).toBe(0);
  });

  it("excludes unverified Confirmed claims from confirmed count", () => {
    const res = calculateReadiness([
      makePoint("1", "Confirmed", false),
      makePoint("2", "Missing", false),
    ]);
    expect(res.confirmedCount).toBe(0);
    expect(res.score).toBe(0);
  });

  it("scores the Bakery sample realistically below 35% before client answers", () => {
    const bakery = instantiateSampleAnalysis(SAMPLE_PRESETS[0]);
    const res = calculateReadiness(bakery.points, bakery.vagueWords, bakery.contradictions);
    expect(res.confirmedCount).toBe(1);
    expect(res.unclearCount).toBe(2);
    expect(res.missingCount).toBe(4);
    expect(res.totalTracked).toBe(7);
    expect(res.score).toBeLessThan(35);
    expect(res.statusText).toBe("Not ready to quote");
  });

  it("counts each fixed checklist item only once even if duplicate points exist in a category", () => {
    const res = calculateReadiness([
      makePoint("1", "Confirmed", true, "deliverables"),
      makePoint("2", "Confirmed", true, "deliverables"),
      makePoint("3", "Confirmed", true, "deliverables"),
      makePoint("4", "Missing", false, "budget"),
    ]);
    expect(res.totalTracked).toBe(2);
    expect(res.confirmedCount).toBe(1);
    expect(res.missingCount).toBe(1);
    expect(res.score).toBe(50);
  });

  it("applies contradiction penalties so conflicting scopes do not look ready", () => {
    const points = [
      makePoint("1", "Confirmed", true, "deliverables"),
      makePoint("2", "Confirmed", true, "features"),
      makePoint("3", "Confirmed", true, "dates"),
      makePoint("4", "Confirmed", true, "budget"),
    ];
    const clean = calculateReadiness(points, [], []);
    expect(clean.score).toBe(100);
    expect(clean.statusText).toBe("Ready to scope");

    const contradiction: ContradictionFlag = {
      id: "c1",
      topic: "Launch date",
      previousStatement: "ASAP",
      previousQuote: "ASAP",
      newStatement: "In 3 weeks",
      newQuote: "3 weeks",
      quoteVerified: true,
      severity: "medium",
      explanation: "Changed timeline",
    };

    const withConflict = calculateReadiness(points, [], [contradiction]);
    expect(withConflict.score).toBe(88);
    expect(withConflict.statusText).toBe("Almost ready");
  });
});
