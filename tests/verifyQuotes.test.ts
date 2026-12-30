import { describe, expect, it } from "vitest";
import { buildBriefFromPoints, TBC_TEXT } from "@/lib/mergeReply";
import { AnalyzeRequestSchema } from "@/lib/schema";
import {
  mergeChecklistPoints,
  verifyPoints,
  verifyQuoteInText,
} from "@/lib/verifyQuotes";

describe("verifyQuoteInText", () => {
  const bakeryMessage = "We need a simple online store for our bakery ASAP.";

  it("matches an exact substring and returns character offsets", () => {
    const res = verifyQuoteInText(bakeryMessage, "online store for our bakery");
    expect(res.verified).toBe(true);
    expect(res.matchStart).toBe(17);
    expect(res.matchEnd).toBe(44);
    expect(res.matchedText).toBe("online store for our bakery");
  });

  it("handles trivial whitespace and smart quote normalization while returning original slice", () => {
    const messySource = "Client said: “we   need\n a booking page”.";
    const res = verifyQuoteInText(messySource, '"we need a booking page"');
    expect(res.verified).toBe(true);
    expect(res.matchedText).toBe("“we   need\n a booking page”");
  });

  it("rejects fabricated or paraphrased quotes", () => {
    const res = verifyQuoteInText(bakeryMessage, "budget is $3,000");
    expect(res.verified).toBe(false);
    expect(res.matchStart).toBeNull();
    expect(res.matchedText).toBeNull();
  });

  it("verifies Hindi (Devanagari) and Gujarati quotes verbatim", () => {
    const hiText = "हमें अपनी मिठाई की दुकान के लिए एक सरल ऑनलाइन ऑर्डर वेबसाइट चाहिए।";
    const hiRes = verifyQuoteInText(hiText, "मिठाई की दुकान के लिए एक सरल ऑनलाइन ऑर्डर वेबसाइट");
    expect(hiRes.verified).toBe(true);
    expect(hiRes.matchedText).toBe("मिठाई की दुकान के लिए एक सरल ऑनलाइन ऑर्डर वेबसाइट");

    const guText = "અમારી ફરસાણની દુકાન માટે એક સરળ ઓનલાઈન સ્ટોર બનાવવો છે.";
    const guRes = verifyQuoteInText(guText, "સરળ ઓનલાઈન સ્ટોર");
    expect(guRes.verified).toBe(true);
    expect(guRes.matchedText).toBe("સરળ ઓનલાઈન સ્ટોર");
  });
});

describe("verifyPoints golden rule", () => {
  const source = "We need a simple online store for our bakery ASAP.";

  it("demotes a Confirmed point if its quote fails verification", () => {
    const verified = verifyPoints(
      [
        {
          category: "deliverables",
          title: "Online bakery store",
          detail: "Build an online bakery store.",
          label: "Confirmed",
          quote: "online store for our bakery",
        },
        {
          category: "budget",
          title: "Budget is $4,000",
          detail: "Client confirmed $4,000 budget.",
          label: "Confirmed",
          quote: "budget is $4,000",
        },
        {
          category: "dates",
          title: "Launch timeline unclear",
          detail: "Mentioned ASAP only.",
          label: "Unclear",
          quote: "next Tuesday",
        },
      ],
      source
    );

    expect(verified[0].label).toBe("Confirmed");
    expect(verified[0].quoteVerified).toBe(true);
    expect(verified[0].wasDemoted).toBe(false);

    // Failed quote MUST NEVER stay Confirmed
    expect(verified[1].label).toBe("Missing");
    expect(verified[1].quoteVerified).toBe(false);
    expect(verified[1].wasDemoted).toBe(true);

    // Unclear also needs an exact verified quote
    expect(verified[2].label).toBe("Missing");
    expect(verified[2].quoteVerified).toBe(false);
    expect(verified[2].wasDemoted).toBe(true);
  });

  it("builds brief using confirmed details only and puts To be confirmed for everything else", () => {
    const verified = verifyPoints(
      [
        {
          category: "deliverables",
          title: "Online bakery store",
          detail: "Online store for our bakery.",
          label: "Confirmed",
          quote: "online store for our bakery",
        },
        {
          category: "features",
          title: "Simple store",
          detail: "Unclear what simple includes.",
          label: "Unclear",
          quote: "simple",
        },
        {
          category: "budget",
          title: "Budget",
          detail: "Hallucinated budget.",
          label: "Confirmed",
          quote: "$5,000 budget",
        },
      ],
      source
    );

    const brief = buildBriefFromPoints(verified);
    expect(brief.deliverables).toContain("Online bakery store");
    expect(brief.features).toBe(TBC_TEXT);
    expect(brief.content).toBe(TBC_TEXT);
    expect(brief.budget).toBe(TBC_TEXT);
    expect(brief.timeline).toBe(TBC_TEXT);
    expect(brief.responsibilities).toBe(TBC_TEXT);
    expect(brief.definitionOfDone).toBe(TBC_TEXT);
  });

  it("merges duplicate category points and synthesizes the fixed 7-item checklist", () => {
    const text =
      "We need a 3-page website with a contact form. Budget is $1,500.";
    const verified = verifyPoints(
      [
        {
          category: "deliverables",
          title: "3-page website",
          detail: "Three pages.",
          label: "Confirmed",
          quote: "3-page website",
        },
        {
          category: "deliverables",
          title: "Spurious missing deliverable",
          detail: "Extra item.",
          label: "Missing",
          quote: null,
        },
        {
          category: "features",
          title: "Contact form",
          detail: "Includes contact form.",
          label: "Confirmed",
          quote: "contact form",
        },
        {
          category: "budget",
          title: "Budget $1,500",
          detail: "Stated $1,500 budget.",
          label: "Confirmed",
          quote: "Budget is $1,500",
        },
      ],
      text
    );

    const merged = mergeChecklistPoints(verified, "website");
    expect(merged).toHaveLength(7);
    expect(merged.find((p) => p.category === "deliverables")?.label).toBe(
      "Confirmed"
    );
    expect(merged.find((p) => p.category === "content")?.label).toBe("Missing");
  });
});

describe("AnalyzeRequestSchema safety validation", () => {
  it("enforces max length and rejects empty requests", () => {
    expect(AnalyzeRequestSchema.safeParse({ text: "hi" }).success).toBe(false);
    expect(
      AnalyzeRequestSchema.safeParse({ text: "a".repeat(8001) }).success
    ).toBe(false);
    expect(
      AnalyzeRequestSchema.safeParse({
        text: "We need a simple online store for our bakery ASAP.",
        template: "website",
      }).success
    ).toBe(true);
  });
});
