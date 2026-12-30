import { NextResponse } from "next/server";
import {
  GeminiConfigError,
  GeminiResponseError,
  updateScopeWithGemini,
} from "@/lib/gemini";
import { applyReplyUpdate } from "@/lib/mergeReply";
import { UpdateRequestSchema } from "@/lib/schema";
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

  const parsedInput = UpdateRequestSchema.safeParse(rawBody);
  if (!parsedInput.success) {
    const firstIssue = parsedInput.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message || "Invalid update payload.",
        code: "VALIDATION_ERROR",
      },
      { status: 400 }
    );
  }

  const currentAnalysis = parsedInput.data.currentAnalysis as AnalysisData;
  const { replyText } = parsedInput.data;

  try {
    const aiUpdate = await updateScopeWithGemini(currentAnalysis, replyText);
    const merged = applyReplyUpdate({
      current: currentAnalysis,
      replyText,
      aiUpdate,
    });

    return NextResponse.json(merged, { status: 200 });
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
          "Failed to process client reply with the AI service. Your reply text is kept—please retry.",
        code: "UPSTREAM_ERROR",
      },
      { status: 502 }
    );
  }
}
