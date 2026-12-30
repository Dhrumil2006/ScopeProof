import { z } from "zod";
import { MAX_REPLY_CHARS, MAX_REQUEST_CHARS } from "@/lib/prompts";

export const ScopeCategorySchema = z.enum([
  "deliverables",
  "features",
  "content",
  "dates",
  "budget",
  "responsibilities",
  "definitionOfDone",
]);

export const PointLabelSchema = z.enum(["Confirmed", "Unclear", "Missing"]);

export const ProjectTemplateSchema = z.enum([
  "general",
  "website",
  "mobile-app",
  "design-job",
]);

export const RequestLanguageSchema = z.enum(["en", "hi", "gu", "mixed"]);

export const ImpactAreaSchema = z.enum([
  "Cost & Time",
  "Cost",
  "Time",
  "Scope",
]);

export const AIExtractedPointSchema = z.object({
  category: ScopeCategorySchema,
  title: z.string().min(1).max(200),
  detail: z.string().min(1).max(1000),
  label: PointLabelSchema,
  quote: z.string().max(600).nullable(),
  impactWeight: z.number().min(1).max(10).optional(),
});

export const AIVagueWordSchema = z.object({
  phrase: z.string().min(1).max(200),
  quote: z.string().min(1).max(600),
  options: z.tuple([z.string().min(1).max(320), z.string().min(1).max(320)]),
  linkedPointTitle: z.string().max(200).optional(),
});

export const AIQuestionSchema = z.object({
  question: z.string().min(4).max(400),
  impactArea: ImpactAreaSchema,
  impactScore: z.number().min(1).max(10),
  impactReason: z.string().min(2).max(400),
  linkedPointTitle: z.string().max(200).optional(),
});

export const AIAnalysisPayloadSchema = z.object({
  detectedLanguage: RequestLanguageSchema,
  confirmedProjectSummary: z.string().min(1).max(500),
  points: z.array(AIExtractedPointSchema).min(1).max(25),
  vagueWords: z.array(AIVagueWordSchema).max(10),
  questions: z.array(AIQuestionSchema).max(8),
});

export const AIReplyUpdatePayloadSchema = z.object({
  detectedLanguage: RequestLanguageSchema,
  resolvedPointTitles: z.array(z.string().max(160)).max(25),
  updatedOrNewPoints: z.array(AIExtractedPointSchema).max(25),
  resolvedVaguePhrases: z
    .array(
      z.object({
        phrase: z.string().min(1).max(80),
        confirmedMeaning: z.string().min(1).max(350),
        quote: z.string().max(400).nullable(),
      })
    )
    .max(10),
  contradictions: z
    .array(
      z.object({
        topic: z.string().min(1).max(140),
        previousStatement: z.string().min(1).max(300),
        previousQuote: z.string().max(300).nullable(),
        newStatement: z.string().min(1).max(300),
        newQuote: z.string().max(300).nullable(),
        severity: z.enum(["high", "medium"]),
        explanation: z.string().min(1).max(400),
      })
    )
    .max(10),
  updatedQuestions: z.array(AIQuestionSchema).max(8),
});

export const AnalyzeRequestSchema = z.object({
  text: z
    .string()
    .trim()
    .min(5, "Please paste at least a short client request (5+ characters).")
    .max(
      MAX_REQUEST_CHARS,
      `Please keep the pasted request under ${MAX_REQUEST_CHARS.toLocaleString()} characters.`
    ),
  template: ProjectTemplateSchema.default("general"),
});

export const ExistingPointSummarySchema = z.object({
  id: z.string(),
  category: ScopeCategorySchema,
  title: z.string(),
  detail: z.string(),
  label: PointLabelSchema,
  aiLabel: PointLabelSchema,
  quote: z.string().nullable(),
  quoteVerified: z.boolean(),
  matchStart: z.number().nullable(),
  matchEnd: z.number().nullable(),
  matchedText: z.string().nullable(),
  sourceKind: z.enum(["initial", "reply"]),
  wasDemoted: z.boolean(),
  verificationNote: z.string().nullable(),
  impactWeight: z.number(),
});

export const UpdateRequestSchema = z.object({
  replyText: z
    .string()
    .trim()
    .min(3, "Please paste the client's reply before updating.")
    .max(
      MAX_REPLY_CHARS,
      `Please keep the client reply under ${MAX_REPLY_CHARS.toLocaleString()} characters.`
    ),
  currentAnalysis: z.object({
    requestId: z.string(),
    sourceText: z.string().max(MAX_REQUEST_CHARS + 500),
    template: ProjectTemplateSchema,
    detectedLanguage: RequestLanguageSchema,
    isDemo: z.boolean(),
    points: z.array(ExistingPointSummarySchema),
    vagueWords: z.array(z.any()),
    questions: z.array(z.any()),
    brief: z.object({
      projectSummary: z.string(),
      deliverables: z.string(),
      features: z.string(),
      content: z.string(),
      timeline: z.string(),
      budget: z.string(),
      responsibilities: z.string(),
      definitionOfDone: z.string(),
    }),
    userEditedFields: z.record(z.string(), z.boolean()),
    pendingConflicts: z.array(z.any()),
    contradictions: z.array(z.any()),
    replyHistory: z.array(z.any()),
    latestBriefDiffs: z.array(z.any()),
    selectedPointId: z.string().nullable(),
    activeQuoteHighlight: z.any().nullable(),
  }),
});
