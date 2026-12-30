import "server-only";

import { GoogleGenAI, Type, type Schema } from "@google/genai";
import {
  buildAnalyzePrompt,
  buildReplyUpdatePrompt,
  SYSTEM_INSTRUCTION_ANALYZE,
  SYSTEM_INSTRUCTION_UPDATE,
} from "@/lib/prompts";
import {
  AIAnalysisPayloadSchema,
  AIReplyUpdatePayloadSchema,
} from "@/lib/schema";
import type {
  AIAnalysisPayload,
  AIReplyUpdatePayload,
  AnalysisData,
  ProjectTemplate,
} from "@/types";

export class GeminiConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GeminiConfigError";
  }
}

export class GeminiResponseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GeminiResponseError";
  }
}

function getGeminiConfig(): { apiKey: string; model: string } {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim();

  if (!apiKey && !model) {
    throw new GeminiConfigError(
      "Server AI API key and model are missing. Add both environment variables to .env.local (or Vercel environment variables), restart the server, and retry."
    );
  }
  if (!apiKey) {
    throw new GeminiConfigError(
      "Server AI API key is missing. Add it to .env.local, restart the server, and retry."
    );
  }
  if (!model) {
    throw new GeminiConfigError(
      "Server AI model is missing. Set the model environment variable in .env.local, restart the server, and retry."
    );
  }

  return { apiKey, model };
}

function formatSafeGeminiError(err: unknown, context: string): string {
  if (err instanceof GeminiConfigError || err instanceof GeminiResponseError) {
    return err.message;
  }
  const rawMessage = err instanceof Error ? err.message : String(err);
  // Strip any accidental key-like fragments before surfacing upstream status details
  const sanitized = rawMessage
    .replace(/AIza[0-9A-Za-z_-]+/g, "[REDACTED]")
    .replace(/AQ\.[0-9A-Za-z._-]+/g, "[REDACTED]")
    .trim();

  // Extract clean message when SDK wraps JSON error payload
  try {
    const jsonStart = sanitized.indexOf("{");
    if (jsonStart !== -1) {
      const parsed = JSON.parse(sanitized.slice(jsonStart)) as {
        error?: { code?: number; message?: string; status?: string };
      };
      if (parsed?.error?.message) {
        const code = parsed.error.code ? ` (${parsed.error.code})` : "";
        const cleanMsg = parsed.error.message.replace(/gemini/gi, "AI");
        return `AI service error${code} while ${context}: ${cleanMsg}`;
      }
    }
  } catch {
    // Fall back to sanitized text
  }

  if (!sanitized) {
    return `AI request failed while ${context}. Please retry.`;
  }
  const clipped =
    sanitized.length > 220 ? `${sanitized.slice(0, 220)}...` : sanitized;
  return `AI service error (${context}): ${clipped.replace(/gemini/gi, "AI")}`;
}

function isTransientGeminiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    /\b503\b/.test(msg) ||
    /UNAVAILABLE/i.test(msg) ||
    /high demand/i.test(msg) ||
    /temporarily/i.test(msg)
  );
}

async function generateWithTransientRetry<T>(
  fn: () => Promise<T>,
  delaysMs = [900, 1800]
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= delaysMs.length; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < delaysMs.length && isTransientGeminiError(err)) {
        await new Promise((r) => setTimeout(r, delaysMs[attempt]));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

const POINT_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    category: {
      type: Type.STRING,
      enum: [
        "deliverables",
        "features",
        "content",
        "dates",
        "budget",
        "responsibilities",
        "definitionOfDone",
      ],
    },
    title: { type: Type.STRING },
    detail: { type: Type.STRING },
    label: {
      type: Type.STRING,
      enum: ["Confirmed", "Unclear", "Missing"],
    },
    quote: { type: Type.STRING, nullable: true },
    impactWeight: { type: Type.INTEGER },
  },
  required: ["category", "title", "detail", "label", "quote"],
};

const QUESTION_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    question: { type: Type.STRING },
    impactArea: {
      type: Type.STRING,
      enum: ["Cost & Time", "Cost", "Time", "Scope"],
    },
    impactScore: { type: Type.INTEGER },
    impactReason: { type: Type.STRING },
    linkedPointTitle: { type: Type.STRING },
  },
  required: ["question", "impactArea", "impactScore", "impactReason"],
};

const ANALYZE_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    detectedLanguage: {
      type: Type.STRING,
      enum: ["en", "hi", "gu", "mixed"],
    },
    confirmedProjectSummary: { type: Type.STRING },
    points: {
      type: Type.ARRAY,
      description:
        "Exactly one point for each of the 7 fixed checklist categories: deliverables, features, content, dates, budget, responsibilities, definitionOfDone.",
      items: POINT_RESPONSE_SCHEMA,
    },
    vagueWords: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          phrase: { type: Type.STRING },
          quote: { type: Type.STRING },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          linkedPointTitle: { type: Type.STRING },
        },
        required: ["phrase", "quote", "options"],
      },
    },
    questions: {
      type: Type.ARRAY,
      items: QUESTION_RESPONSE_SCHEMA,
    },
  },
  required: [
    "detectedLanguage",
    "confirmedProjectSummary",
    "points",
    "vagueWords",
    "questions",
  ],
};

const UPDATE_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    detectedLanguage: {
      type: Type.STRING,
      enum: ["en", "hi", "gu", "mixed"],
    },
    resolvedPointTitles: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    updatedOrNewPoints: {
      type: Type.ARRAY,
      items: POINT_RESPONSE_SCHEMA,
    },
    resolvedVaguePhrases: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          phrase: { type: Type.STRING },
          confirmedMeaning: { type: Type.STRING },
          quote: { type: Type.STRING, nullable: true },
        },
        required: ["phrase", "confirmedMeaning", "quote"],
      },
    },
    contradictions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING },
          previousStatement: { type: Type.STRING },
          previousQuote: { type: Type.STRING, nullable: true },
          newStatement: { type: Type.STRING },
          newQuote: { type: Type.STRING, nullable: true },
          severity: { type: Type.STRING, enum: ["high", "medium"] },
          explanation: { type: Type.STRING },
        },
        required: [
          "topic",
          "previousStatement",
          "previousQuote",
          "newStatement",
          "newQuote",
          "severity",
          "explanation",
        ],
      },
    },
    updatedQuestions: {
      type: Type.ARRAY,
      items: QUESTION_RESPONSE_SCHEMA,
    },
  },
  required: [
    "detectedLanguage",
    "resolvedPointTitles",
    "updatedOrNewPoints",
    "resolvedVaguePhrases",
    "contradictions",
    "updatedQuestions",
  ],
};

export async function analyzeRequestWithGemini(
  text: string,
  template: ProjectTemplate
): Promise<AIAnalysisPayload> {
  const { apiKey, model } = getGeminiConfig();
  const ai = new GoogleGenAI({ apiKey });

  let response;
  try {
    response = await generateWithTransientRetry(() =>
      ai.models.generateContent({
        model,
        contents: buildAnalyzePrompt(text, template),
        config: {
          systemInstruction: SYSTEM_INSTRUCTION_ANALYZE,
          temperature: 0,
          responseMimeType: "application/json",
          responseSchema: ANALYZE_RESPONSE_SCHEMA,
        },
      })
    );
  } catch (err) {
    throw new GeminiResponseError(
      formatSafeGeminiError(err, "analyzing request")
    );
  }

  if (!response.text) {
    throw new GeminiResponseError(
      "AI service returned an empty response. Please retry."
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(response.text);
  } catch {
    throw new GeminiResponseError(
      "AI service returned malformed JSON. Please retry."
    );
  }

  if (parsed && typeof parsed === "object") {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.points)) {
      obj.points = obj.points.slice(0, 25).map((pt) => {
        if (!pt || typeof pt !== "object") return pt;
        const p = pt as Record<string, unknown>;
        const weight = Number(p.impactWeight);
        return {
          ...p,
          impactWeight:
            Number.isFinite(weight)
              ? Math.max(1, Math.min(10, Math.round(weight)))
              : undefined,
        };
      });
    }
    if (Array.isArray(obj.vagueWords)) {
      obj.vagueWords = obj.vagueWords
        .filter(
          (v): v is Record<string, unknown> =>
            Boolean(v) &&
            typeof v === "object" &&
            typeof (v as Record<string, unknown>).phrase === "string" &&
            String((v as Record<string, unknown>).phrase).trim().length > 0 &&
            typeof (v as Record<string, unknown>).quote === "string" &&
            String((v as Record<string, unknown>).quote).trim().length > 0 &&
            Array.isArray((v as Record<string, unknown>).options) &&
            ((v as Record<string, unknown>).options as unknown[]).length >= 2
        )
        .slice(0, 10)
        .map((v) => ({
          ...v,
          phrase: String(v.phrase).trim().slice(0, 200),
          quote: String(v.quote).trim().slice(0, 600),
          options: [
            String((v.options as unknown[])[0]).slice(0, 320),
            String((v.options as unknown[])[1]).slice(0, 320),
          ],
        }));
    }
    if (Array.isArray(obj.questions)) {
      obj.questions = obj.questions.slice(0, 8).map((q) => {
        if (!q || typeof q !== "object") return q;
        const qq = q as Record<string, unknown>;
        const score = Number(qq.impactScore);
        return {
          ...qq,
          impactScore: Number.isFinite(score)
            ? Math.max(1, Math.min(10, Math.round(score)))
            : 5,
        };
      });
    }
  }

  const validated = AIAnalysisPayloadSchema.safeParse(parsed);
  if (!validated.success) {
    throw new GeminiResponseError(
      "AI response did not match the expected schema. Please retry."
    );
  }

  return validated.data;
}

export async function updateScopeWithGemini(
  current: AnalysisData,
  replyText: string
): Promise<AIReplyUpdatePayload> {
  const { apiKey, model } = getGeminiConfig();
  const ai = new GoogleGenAI({ apiKey });

  let response;
  try {
    response = await generateWithTransientRetry(() =>
      ai.models.generateContent({
        model,
        contents: buildReplyUpdatePrompt(current, replyText),
        config: {
          systemInstruction: SYSTEM_INSTRUCTION_UPDATE,
          temperature: 0,
          responseMimeType: "application/json",
          responseSchema: UPDATE_RESPONSE_SCHEMA,
        },
      })
    );
  } catch (err) {
    throw new GeminiResponseError(
      formatSafeGeminiError(err, "updating from client reply")
    );
  }

  if (!response.text) {
    throw new GeminiResponseError(
      "AI service returned an empty update response. Please retry."
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(response.text);
  } catch {
    throw new GeminiResponseError(
      "AI update returned malformed JSON. Please retry."
    );
  }

  const validated = AIReplyUpdatePayloadSchema.safeParse(parsed);
  if (!validated.success) {
    throw new GeminiResponseError(
      "AI update did not match the expected schema. Please retry."
    );
  }

  return validated.data;
}
