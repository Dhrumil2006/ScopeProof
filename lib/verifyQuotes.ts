import { FIXED_CHECKLIST_CATEGORIES, PROJECT_TEMPLATES } from "@/lib/templates";
import type {
  AIExtractedPointInput,
  PointLabel,
  ProjectTemplate,
  ScopeCategory,
  ScopePoint,
} from "@/types";

export interface QuoteMatchResult {
  verified: boolean;
  matchStart: number | null;
  matchEnd: number | null;
  matchedText: string | null;
  reason: string | null;
}

interface NormalizedSourceMap {
  normalized: string;
  normalizedLower: string;
  origStartAt: number[];
  origEndAt: number[];
}

function normalizeChar(ch: string): string {
  switch (ch) {
    case "\u2018":
    case "\u2019":
      return "'";
    case "\u201C":
    case "\u201D":
      return '"';
    case "\u2013":
    case "\u2014":
      return "-";
    default:
      return ch;
  }
}

function buildNormalizedSourceMap(sourceText: string): NormalizedSourceMap {
  const chars: string[] = [];
  const origStartAt: number[] = [];
  const origEndAt: number[] = [];
  let inWhitespace = false;

  let i = 0;
  while (i < sourceText.length) {
    const codePoint = sourceText.codePointAt(i);
    const charLen = codePoint !== undefined && codePoint > 0xffff ? 2 : 1;
    const rawSlice = sourceText.slice(i, i + charLen);

    if (/^\s+$/.test(rawSlice)) {
      if (!inWhitespace && chars.length > 0) {
        chars.push(" ");
        origStartAt.push(i);
        origEndAt.push(i + charLen);
        inWhitespace = true;
      } else if (inWhitespace && origEndAt.length > 0) {
        origEndAt[origEndAt.length - 1] = i + charLen;
      }
    } else {
      inWhitespace = false;
      const mapped = normalizeChar(rawSlice.normalize("NFC"));
      for (const piece of mapped) {
        chars.push(piece);
        origStartAt.push(i);
        origEndAt.push(i + charLen);
      }
    }

    i += charLen;
  }

  // Trim trailing collapsed whitespace if present
  if (chars.length > 0 && chars[chars.length - 1] === " ") {
    chars.pop();
    origStartAt.pop();
    origEndAt.pop();
  }

  const normalized = chars.join("");
  return {
    normalized,
    normalizedLower: normalized.toLowerCase(),
    origStartAt,
    origEndAt,
  };
}

function normalizeQuoteString(rawQuote: string): string {
  const trimmed = rawQuote.trim().normalize("NFC");
  let out = "";
  let inWs = false;

  for (const ch of trimmed) {
    if (/\s/.test(ch)) {
      if (!inWs) {
        out += " ";
        inWs = true;
      }
    } else {
      inWs = false;
      out += normalizeChar(ch);
    }
  }
  return out;
}

/**
 * Verifies that `quote` appears as an exact contiguous substring in `sourceText`.
 * Allows only trivial whitespace collapsing, smart-quote normalization, and case-preserving
 * fallback when the exact sequence of words/characters matches in the source.
 */
export function verifyQuoteInText(
  sourceText: string,
  quote: string | null | undefined
): QuoteMatchResult {
  if (!sourceText || !quote) {
    return {
      verified: false,
      matchStart: null,
      matchEnd: null,
      matchedText: null,
      reason: "No quote was provided to verify against the source message.",
    };
  }

  const trimmedQuote = quote.trim();
  if (!trimmedQuote) {
    return {
      verified: false,
      matchStart: null,
      matchEnd: null,
      matchedText: null,
      reason: "Quote was empty.",
    };
  }

  // 1. Exact verbatim match first
  const exactIndex = sourceText.indexOf(trimmedQuote);
  if (exactIndex !== -1) {
    const matchEnd = exactIndex + trimmedQuote.length;
    return {
      verified: true,
      matchStart: exactIndex,
      matchEnd,
      matchedText: sourceText.slice(exactIndex, matchEnd),
      reason: null,
    };
  }

  // 2. Whitespace/punctuation normalized match mapped back to original offsets
  const normMap = buildNormalizedSourceMap(sourceText);
  const normQuote = normalizeQuoteString(trimmedQuote);
  if (!normQuote) {
    return {
      verified: false,
      matchStart: null,
      matchEnd: null,
      matchedText: null,
      reason: "Quote contained no verifiable characters.",
    };
  }

  let normIndex = normMap.normalized.indexOf(normQuote);
  if (normIndex === -1) {
    // Case-insensitive fallback (keeps exact source slice via offset map)
    normIndex = normMap.normalizedLower.indexOf(normQuote.toLowerCase());
  }

  if (normIndex !== -1) {
    const endNormIndex = normIndex + normQuote.length - 1;
    const matchStart = normMap.origStartAt[normIndex];
    const matchEnd = normMap.origEndAt[endNormIndex];
    const matchedText = sourceText.slice(matchStart, matchEnd);

    if (matchedText.trim().length > 0) {
      return {
        verified: true,
        matchStart,
        matchEnd,
        matchedText,
        reason: null,
      };
    }
  }

  return {
    verified: false,
    matchStart: null,
    matchEnd: null,
    matchedText: null,
    reason: "Quote was not found verbatim in the client's message.",
  };
}

/**
 * Verifies every extracted point against `sourceText`.
 * Enforces the golden rule:
 * - Confirmed and Unclear points MUST have an exact quote verified by code.
 * - A failed quote is NEVER Confirmed (and unverified Unclear is demoted to Missing).
 */
export function verifyPoints(
  aiPoints: AIExtractedPointInput[],
  sourceText: string,
  sourceKind: "initial" | "reply" = "initial",
  idPrefix = "pt"
): ScopePoint[] {
  return aiPoints.map((point, index) => {
    const match = verifyQuoteInText(sourceText, point.quote);
    const aiLabel = point.label;
    let finalLabel: PointLabel = aiLabel;
    let wasDemoted = false;
    let verificationNote: string | null = null;

    if ((aiLabel === "Confirmed" || aiLabel === "Unclear") && !match.verified) {
      finalLabel = "Missing";
      wasDemoted = true;
      verificationNote =
        aiLabel === "Confirmed"
          ? "Demoted from Confirmed: quote could not be verified verbatim in the message."
          : "Moved to Missing: Unclear items require a verified quote from the message.";
    }

    const verifiedQuote = match.verified ? match.matchedText : point.quote ?? null;

    return {
      id: `${idPrefix}-${index + 1}`,
      category: point.category,
      title: point.title.trim(),
      detail: point.detail.trim(),
      label: finalLabel,
      aiLabel,
      quote: verifiedQuote,
      quoteVerified: match.verified,
      matchStart: match.matchStart,
      matchEnd: match.matchEnd,
      matchedText: match.matchedText,
      sourceKind,
      wasDemoted,
      verificationNote,
      impactWeight: Math.max(1, Math.min(10, Math.round(point.impactWeight ?? 5))),
    };
  });
}

function joinUniqueDetails(details: string[]): string {
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const raw of details) {
    const clean = raw.trim();
    if (!clean) continue;
    const norm = clean.toLowerCase().replace(/\s+/g, " ");
    if (seen.has(norm)) continue;
    seen.add(norm);
    unique.push(clean);
  }
  return unique.join(" ");
}

function mergeCategoryPoints(
  cat: ScopeCategory,
  catPoints: ScopePoint[],
  template: ProjectTemplate
): ScopePoint {
  const expectation = PROJECT_TEMPLATES[
    template
  ].requiredChecklistExpectations.find((e) => e.category === cat);

  if (catPoints.length === 0) {
    return {
      id: `pt-gap-${cat}`,
      category: cat,
      title: expectation?.label ?? cat,
      detail: expectation
        ? `Not stated in the client's message (${expectation.criteria})`
        : "Not mentioned in the client's message yet.",
      label: "Missing",
      aiLabel: "Missing",
      quote: null,
      quoteVerified: false,
      matchStart: null,
      matchEnd: null,
      matchedText: null,
      sourceKind: "initial",
      wasDemoted: false,
      verificationNote: null,
      impactWeight: cat === "budget" || cat === "dates" ? 8 : 6,
    };
  }

  if (catPoints.length === 1) {
    return catPoints[0];
  }

  const verifiedConfirmed = catPoints.filter(
    (p) => p.label === "Confirmed" && p.quoteVerified
  );
  const verifiedUnclear = catPoints.filter(
    (p) => p.label === "Unclear" && p.quoteVerified
  );
  const maxImpact = Math.max(...catPoints.map((p) => p.impactWeight ?? 5));

  // Keep Unclear when a checklist item mixes confirmed fragments with unresolved ambiguities.
  if (verifiedUnclear.length > 0 && verifiedConfirmed.length > 0) {
    const primary = verifiedUnclear[0];
    return {
      ...primary,
      detail: joinUniqueDetails([
        ...verifiedConfirmed.map((p) => p.detail),
        ...verifiedUnclear.map((p) => p.detail),
      ]),
      label: "Unclear",
      impactWeight: maxImpact,
    };
  }

  if (verifiedUnclear.length > 0) {
    const primary = verifiedUnclear[0];
    return {
      ...primary,
      detail: joinUniqueDetails(verifiedUnclear.map((p) => p.detail)),
      label: "Unclear",
      impactWeight: maxImpact,
    };
  }

  if (verifiedConfirmed.length > 0) {
    const primary = verifiedConfirmed[0];
    return {
      ...primary,
      detail: joinUniqueDetails(verifiedConfirmed.map((p) => p.detail)),
      label: "Confirmed",
      impactWeight: maxImpact,
    };
  }

  const demoted = catPoints.find((p) => p.wasDemoted);
  const fallback = demoted ?? catPoints[0];
  return {
    ...fallback,
    impactWeight: maxImpact,
  };
}

/**
 * Enforces the 7-item fixed checklist invariant:
 * merges duplicate points sharing a category into one canonical item (discarding
 * redundant Missing duplicates when verified facts exist) and fills missing categories.
 */
export function mergeChecklistPoints(
  points: ScopePoint[],
  template: ProjectTemplate = "general"
): ScopePoint[] {
  return FIXED_CHECKLIST_CATEGORIES.map((cat) => {
    const catPoints = points.filter((p) => p.category === cat);
    return mergeCategoryPoints(cat, catPoints, template);
  });
}
