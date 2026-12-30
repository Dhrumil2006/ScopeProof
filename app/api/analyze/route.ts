import { NextResponse } from "next/server";
import {
  analyzeRequestWithGemini,
  GeminiConfigError,
  GeminiResponseError,
} from "@/lib/gemini";
import { buildBriefFromPoints } from "@/lib/mergeReply";
import { AnalyzeRequestSchema } from "@/lib/schema";
import { rankAndLimitQuestions } from "@/lib/templates";
import { buildVagueWords } from "@/lib/vagueWords";
import { mergeChecklistPoints, verifyPoints } from "@/lib/verifyQuotes";
import type { AnalysisData } from "@/types";

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body.", code: "BAD_REQUEST" },
      { status: 400 }
    );
  }

  const parsedInput = AnalyzeRequestSchema.safeParse(rawBody);
  if (!parsedInput.success) {
    const firstIssue = parsedInput.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message || "Invalid request input.",
        code: "VALIDATION_ERROR",
      },
      { status: 400 }
    );
  }

  const { text, template } = parsedInput.data;

  try {
    const aiPayload = await analyzeRequestWithGemini(text, template);

    // Deterministic verification: failed quotes can NEVER be Confirmed, and
    // each of the 7 fixed checklist categories counts once (duplicates merged).
    const rawVerifiedPoints = verifyPoints(aiPayload.points, text, "initial", "pt");
    const verifiedPoints = mergeChecklistPoints(rawVerifiedPoints, template);

    const vagueWords = buildVagueWords(
      aiPayload.vagueWords,
      verifiedPoints,
      text
    );

    const questions = rankAndLimitQuestions(
      aiPayload.questions.map((q) => ({
        question: q.question,
        impactArea: q.impactArea,
        impactScore: q.impactScore,
        impactReason: q.impactReason,
        relatedPointId:
          verifiedPoints.find(
            (p) =>
              q.linkedPointTitle &&
              p.title.toLowerCase() === q.linkedPointTitle.toLowerCase()
          )?.id ?? null,
      })),
      5
    );

    const brief = buildBriefFromPoints(verifiedPoints);

    const result: AnalysisData = {
      requestId: `live-${Date.now()}`,
      sourceText: text,
      template,
      detectedLanguage: aiPayload.detectedLanguage,
      isDemo: false,
      points: verifiedPoints,
      vagueWords,
      questions,
      brief,
      userEditedFields: {},
      pendingConflicts: [],
      contradictions: [],
      replyHistory: [],
      latestBriefDiffs: [],
      selectedPointId: null,
      activeQuoteHighlight: null,
    };

    return NextResponse.json({ analysis: result }, { status: 200 });
  } catch (error) {
    if (error instanceof GeminiConfigError) {
      return NextResponse.json(
        {
          error: error.message,
          code: "MISSING_API_KEY",
        },
        { status: 503 }
      );
    }

    if (error instanceof GeminiResponseError) {
      return NextResponse.json(
        {
          error: error.message,
          code: "AI_RESPONSE_ERROR",
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        error:
          "Could not reach the AI service right now. Your text is preserved—please retry or try a sample.",
        code: "UPSTREAM_ERROR",
      },
      { status: 502 }
    );
  }
}
