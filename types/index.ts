export type ScopeCategory =
  | "deliverables"
  | "features"
  | "content"
  | "dates"
  | "budget"
  | "responsibilities"
  | "definitionOfDone";

export type PointLabel = "Confirmed" | "Unclear" | "Missing";

export type ProjectTemplate = "general" | "website" | "mobile-app" | "design-job";

export type QuestionTone = "friendly" | "formal";

export type QuestionChannel = "email" | "chat";

export type RequestLanguage = "en" | "hi" | "gu" | "mixed";

export type BriefFieldKey =
  | "projectSummary"
  | "deliverables"
  | "features"
  | "content"
  | "timeline"
  | "budget"
  | "responsibilities"
  | "definitionOfDone";

export interface ScopePoint {
  id: string;
  category: ScopeCategory;
  title: string;
  detail: string;
  label: PointLabel;
  aiLabel: PointLabel;
  quote: string | null;
  quoteVerified: boolean;
  matchStart: number | null;
  matchEnd: number | null;
  matchedText: string | null;
  sourceKind: "initial" | "reply";
  wasDemoted: boolean;
  verificationNote: string | null;
  impactWeight: number; // 1-10 used for question ranking & readiness context
}

export interface VagueWordItem {
  id: string;
  phrase: string;
  pointId: string | null;
  quote: string;
  quoteVerified: boolean;
  matchStart: number | null;
  matchEnd: number | null;
  matchedText: string | null;
  options: [string, string];
  selectedOptionIndex: 0 | 1 | null;
  customMeaning: string;
  resolvedByClient: boolean;
  confirmedMeaning: string | null;
}

export interface ClientQuestion {
  id: string;
  rank: number;
  question: string;
  impactArea: "Cost & Time" | "Cost" | "Time" | "Scope";
  impactScore: number; // 1-10
  impactReason: string;
  relatedPointId: string | null;
}

export interface ChecklistItem {
  id: string;
  category: ScopeCategory;
  label: string;
  status: PointLabel;
  detail: string;
}

export interface BriefFields {
  projectSummary: string;
  deliverables: string;
  features: string;
  content: string;
  timeline: string;
  budget: string;
  responsibilities: string;
  definitionOfDone: string;
}

export interface BriefConflict {
  id: string;
  field: BriefFieldKey;
  fieldLabel: string;
  userValue: string;
  proposedValue: string;
  sourceQuote: string | null;
  resolved: boolean;
}

export interface ContradictionFlag {
  id: string;
  topic: string;
  previousStatement: string;
  previousQuote: string | null;
  newStatement: string;
  newQuote: string | null;
  quoteVerified: boolean;
  severity: "high" | "medium";
  explanation: string;
}

export interface BriefDiffItem {
  field: BriefFieldKey;
  label: string;
  before: string;
  after: string;
  status: "updated" | "conflict_preserved" | "unchanged";
}

export interface ReplyUpdateRecord {
  id: string;
  replyText: string;
  appliedAt: string;
  contradictions: ContradictionFlag[];
  briefDiffs: BriefDiffItem[];
  resolvedCount: number;
}

export interface ReadinessBreakdown {
  score: number; // 0-100
  statusText: string;
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
  unresolvedVagueCount: number;
  contradictionCount: number;
  totalTracked: number;
}

export interface AnalysisData {
  requestId: string;
  sourceText: string;
  template: ProjectTemplate;
  detectedLanguage: RequestLanguage;
  isDemo: boolean;
  demoLabel?: string;
  points: ScopePoint[];
  vagueWords: VagueWordItem[];
  questions: ClientQuestion[];
  brief: BriefFields;
  userEditedFields: Partial<Record<BriefFieldKey, boolean>>;
  pendingConflicts: BriefConflict[];
  contradictions: ContradictionFlag[];
  replyHistory: ReplyUpdateRecord[];
  latestBriefDiffs: BriefDiffItem[];
  selectedPointId: string | null;
  activeQuoteHighlight: {
    pointId: string;
    sourceKind: "initial" | "reply";
    start: number;
    end: number;
    quote: string;
  } | null;
}

export interface AIExtractedPointInput {
  category: ScopeCategory;
  title: string;
  detail: string;
  label: PointLabel;
  quote: string | null;
  impactWeight?: number;
}

export interface AIVagueWordInput {
  phrase: string;
  quote: string;
  options: [string, string];
  linkedPointTitle?: string;
}

export interface AIQuestionInput {
  question: string;
  impactArea: "Cost & Time" | "Cost" | "Time" | "Scope";
  impactScore: number;
  impactReason: string;
  linkedPointTitle?: string;
}

export interface AIAnalysisPayload {
  detectedLanguage: RequestLanguage;
  confirmedProjectSummary: string;
  points: AIExtractedPointInput[];
  vagueWords: AIVagueWordInput[];
  questions: AIQuestionInput[];
}

export interface AIReplyUpdatePayload {
  detectedLanguage: RequestLanguage;
  resolvedPointTitles: string[];
  updatedOrNewPoints: AIExtractedPointInput[];
  resolvedVaguePhrases: Array<{
    phrase: string;
    confirmedMeaning: string;
    quote: string | null;
  }>;
  contradictions: Array<{
    topic: string;
    previousStatement: string;
    previousQuote: string | null;
    newStatement: string;
    newQuote: string | null;
    severity: "high" | "medium";
    explanation: string;
  }>;
  updatedQuestions: AIQuestionInput[];
}
