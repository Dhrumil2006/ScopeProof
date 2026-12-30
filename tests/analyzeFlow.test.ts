import { afterEach, describe, expect, it, vi } from "vitest";

const generateContentMock = vi.fn();

vi.mock("server-only", () => ({}));
vi.mock("@google/genai", () => {
  return {
    GoogleGenAI: class {
      models = {
        generateContent: generateContentMock,
      };
    },
    Type: {
      OBJECT: "OBJECT",
      ARRAY: "ARRAY",
      STRING: "STRING",
      INTEGER: "INTEGER",
    },
  };
});

describe("POST /api/analyze env checks and distinct message flow", () => {
  const originalKey = process.env.GEMINI_API_KEY;
  const originalModel = process.env.GEMINI_MODEL;

  afterEach(() => {
    process.env.GEMINI_API_KEY = originalKey;
    process.env.GEMINI_MODEL = originalModel;
    generateContentMock.mockReset();
  });

  it("returns 503 with a clear error when GEMINI_API_KEY or GEMINI_MODEL is missing", async () => {
    const { POST } = await import("@/app/api/analyze/route");

    process.env.GEMINI_API_KEY = "";
    process.env.GEMINI_MODEL = "";
    const reqBothMissing = new Request("http://localhost/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: "Build a landing page for our yoga studio.",
        template: "website",
      }),
    });
    const res1 = await POST(reqBothMissing);
    expect(res1.status).toBe(503);
    const json1 = await res1.json();
    expect(json1.error).toContain("API key");
    expect(json1.error).toContain("model");

    process.env.GEMINI_API_KEY = "test-key-placeholder";
    process.env.GEMINI_MODEL = "";
    const reqModelMissing = new Request("http://localhost/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: "Build a landing page for our yoga studio.",
        template: "website",
      }),
    });
    const res2 = await POST(reqModelMissing);
    expect(res2.status).toBe(503);
    const json2 = await res2.json();
    expect(json2.error).toContain("model");
  });

  it("produces distinct quote-verified results for three different messages and never uses sample data", async () => {
    process.env.GEMINI_API_KEY = "test-key-placeholder";
    process.env.GEMINI_MODEL = "gemini-2.5-flash";

    const { POST } = await import("@/app/api/analyze/route");
    const { calculateReadiness } = await import("@/lib/readiness");

    const cases = [
      {
        text: "Need a dental clinic booking website with 5 pages by October 10.",
        template: "website",
        aiPayload: {
          detectedLanguage: "en",
          confirmedProjectSummary: "5-page dental clinic booking website.",
          points: [
            {
              category: "deliverables",
              title: "5-page dental clinic booking website",
              detail: "Website with 5 pages and booking for a dental clinic.",
              label: "Confirmed",
              quote: "dental clinic booking website with 5 pages",
              impactWeight: 9,
            },
            {
              category: "dates",
              title: "Target launch October 10",
              detail: "Client requested completion by October 10.",
              label: "Confirmed",
              quote: "by October 10",
              impactWeight: 8,
            },
          ],
          vagueWords: [],
          questions: [
            {
              question: "Which booking calendar tool do you already use?",
              impactArea: "Cost & Time",
              impactScore: 9,
              impactReason: "Third-party calendar integrations affect build hours.",
            },
          ],
        },
      },
      {
        text: "We want an iOS and Android fitness app with push reminders, budget $8,000.",
        template: "mobile-app",
        aiPayload: {
          detectedLanguage: "en",
          confirmedProjectSummary: "iOS and Android fitness app.",
          points: [
            {
              category: "deliverables",
              title: "iOS and Android fitness app",
              detail: "Cross-platform mobile app for iOS and Android.",
              label: "Confirmed",
              quote: "iOS and Android fitness app",
              impactWeight: 10,
            },
            {
              category: "features",
              title: "Push reminders",
              detail: "Include push notification reminders.",
              label: "Confirmed",
              quote: "push reminders",
              impactWeight: 7,
            },
            {
              category: "budget",
              title: "Budget $8,000",
              detail: "Stated budget of $8,000.",
              label: "Confirmed",
              quote: "budget $8,000",
              impactWeight: 9,
            },
          ],
          vagueWords: [],
          questions: [
            {
              question: "Do you have an existing backend API for workouts?",
              impactArea: "Cost & Time",
              impactScore: 10,
              impactReason: "Backend development significantly changes cost.",
            },
          ],
        },
      },
      {
        text: "Looking for a modern Figma UI redesign for our SaaS billing screen.",
        template: "design-job",
        aiPayload: {
          detectedLanguage: "en",
          confirmedProjectSummary: "Figma UI redesign for SaaS billing screen.",
          points: [
            {
              category: "deliverables",
              title: "Figma UI redesign for SaaS billing screen",
              detail: "Redesign the SaaS billing screen in Figma.",
              label: "Confirmed",
              quote: "Figma UI redesign for our SaaS billing screen",
              impactWeight: 9,
            },
            {
              category: "features",
              title: "Visual style ('modern')",
              detail: "Subjective term 'modern' needs style references.",
              label: "Unclear",
              quote: "modern",
              impactWeight: 7,
            },
          ],
          vagueWords: [
            {
              phrase: "modern",
              quote: "modern",
              options: [
                "Clean layout following existing SaaS brand colors",
                "Full visual overhaul with new typography and components",
              ],
            },
          ],
          questions: [
            {
              question: "How many screen states and revision rounds are needed?",
              impactArea: "Cost",
              impactScore: 8,
              impactReason: "Controls design hours.",
            },
          ],
        },
      },
    ];

    const outputs = [];
    for (const c of cases) {
      generateContentMock.mockResolvedValueOnce({
        text: JSON.stringify(c.aiPayload),
      });

      const res = await POST(
        new Request("http://localhost/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: c.text, template: c.template }),
        })
      );
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.analysis.isDemo).toBe(false);
      expect(data.analysis.sourceText).toBe(c.text);
      expect(data.analysis.points).toHaveLength(7);
      outputs.push({
        summary: data.analysis.brief.projectSummary,
        readiness: calculateReadiness(
          data.analysis.points,
          data.analysis.vagueWords,
          data.analysis.contradictions
        ).score,
      });
    }

    // Confirm all 3 outputs differ cleanly matching their respective requests
    expect(new Set(outputs.map((o) => o.summary)).size).toBe(3);
    expect(outputs[0].summary).toContain("dental clinic");
    expect(outputs[1].summary).toContain("iOS and Android");
    expect(outputs[2].summary).toContain("Figma");
    expect(new Set(outputs.map((o) => o.readiness)).size).toBe(3);
  });
});
