import {
  BRIEF_FIELD_META,
  buildBriefFromPoints,
  formatBriefAsPlainText,
  TBC_TEXT,
} from "@/lib/briefFields";
import { rankAndLimitQuestions } from "@/lib/templates";
import {
  mergeChecklistPoints,
  verifyPoints,
  verifyQuoteInText,
} from "@/lib/verifyQuotes";
import type {
  AIReplyUpdatePayload,
  AnalysisData,
  BriefConflict,
  BriefDiffItem,
  BriefFields,
  ContradictionFlag,
  ScopeCategory,
  ScopePoint,
  VagueWordItem,
} from "@/types";

export {
  BRIEF_FIELD_META,
  buildBriefFromPoints,
  formatBriefAsPlainText,
  TBC_TEXT,
};

export interface MergeReplyInput {
  current: AnalysisData;
  replyText: string;
  aiUpdate: AIReplyUpdatePayload;
}

export interface MergeReplyOutput {
  updatedAnalysis: AnalysisData;
  briefDiffs: BriefDiffItem[];
  newContradictions: ContradictionFlag[];
  resolvedCount: number;
}

function normalizeTitle(str: string): string {
  return str.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Applies a client reply to the current scope analysis:
 * - Verifies all new quotes verbatim against `replyText`
 * - Updates resolved vague words only when backed by verified reply quotes
 * - Flags verified contradictions
 * - Computes before/after brief diffs
 * - NEVER overwrites fields marked in `userEditedFields` silently
 */
export function applyReplyUpdate({
  current,
  replyText,
  aiUpdate,
}: MergeReplyInput): MergeReplyOutput {
  const replyIndex = current.replyHistory.length + 1;
  const verifiedNewPoints = verifyPoints(
    aiUpdate.updatedOrNewPoints,
    replyText,
    "reply",
    `reply${replyIndex}`
  );

  const resolvedTitleSet = new Set(
    aiUpdate.resolvedPointTitles.map(normalizeTitle)
  );

  // Merge points: update existing points that are superseded or resolved, append truly new ones
  const mergedPoints: ScopePoint[] = [];
  const consumedNewIds = new Set<string>();
  let resolvedCount = 0;

  for (const existing of current.points) {
    const existingNorm = normalizeTitle(existing.title);
    const matchingNew = verifiedNewPoints.find(
      (np) =>
        normalizeTitle(np.title) === existingNorm ||
        (np.category === existing.category &&
          existing.label === "Missing" &&
          np.label === "Confirmed" &&
          !consumedNewIds.has(np.id))
    );

    if (matchingNew && !consumedNewIds.has(matchingNew.id)) {
      consumedNewIds.add(matchingNew.id);
      if (existing.label !== "Confirmed" && matchingNew.label === "Confirmed") {
        resolvedCount += 1;
      }
      mergedPoints.push({
        ...matchingNew,
        id: existing.id,
      });
      continue;
    }

    if (resolvedTitleSet.has(existingNorm) && existing.label !== "Confirmed") {
      // Only promote if there is a verified confirmed point in the same category
      const categoryProof = verifiedNewPoints.find(
        (np) =>
          np.category === existing.category &&
          np.label === "Confirmed" &&
          np.quoteVerified &&
          !consumedNewIds.has(np.id)
      );
      if (categoryProof) {
        consumedNewIds.add(categoryProof.id);
        resolvedCount += 1;
        mergedPoints.push({
          ...existing,
          title: categoryProof.title,
          detail: categoryProof.detail,
          label: "Confirmed",
          quote: categoryProof.quote,
          quoteVerified: true,
          matchStart: categoryProof.matchStart,
          matchEnd: categoryProof.matchEnd,
          matchedText: categoryProof.matchedText,
          sourceKind: "reply",
          wasDemoted: false,
          verificationNote: null,
        });
        continue;
      }
    }

    mergedPoints.push(existing);
  }

  for (const np of verifiedNewPoints) {
    if (!consumedNewIds.has(np.id)) {
      if (np.label === "Confirmed") {
        resolvedCount += 1;
      }
      mergedPoints.push(np);
    }
  }

  // Guarantee one canonical point per fixed checklist category after reply updates
  const canonicalPoints = mergeChecklistPoints(mergedPoints, current.template);
  const categoryByOldId = new Map<string, ScopeCategory>(
    mergedPoints.map((p) => [p.id, p.category])
  );
  const canonicalIdSet = new Set(canonicalPoints.map((p) => p.id));

  // Resolve vague words ONLY if backed by a verified quote in the client's reply
  const updatedVagueWords: VagueWordItem[] = current.vagueWords.map((vw) => {
    const resolvedPointId =
      vw.pointId && !canonicalIdSet.has(vw.pointId)
        ? canonicalPoints.find(
            (p) => p.category === categoryByOldId.get(vw.pointId!)
          )?.id ?? vw.pointId
        : vw.pointId;

    if (vw.resolvedByClient) {
      return { ...vw, pointId: resolvedPointId };
    }

    const resolvedMatch = aiUpdate.resolvedVaguePhrases.find(
      (r) =>
        normalizeTitle(r.phrase) === normalizeTitle(vw.phrase) ||
        normalizeTitle(r.phrase).includes(normalizeTitle(vw.phrase))
    );
    if (!resolvedMatch) return { ...vw, pointId: resolvedPointId };

    const quoteCheck = verifyQuoteInText(replyText, resolvedMatch.quote);
    if (!quoteCheck.verified) return { ...vw, pointId: resolvedPointId };

    // Also update linked point to Confirmed if it was Unclear and now has reply proof
    if (resolvedPointId) {
      const idx = canonicalPoints.findIndex((p) => p.id === resolvedPointId);
      if (idx !== -1 && canonicalPoints[idx].label === "Unclear") {
        resolvedCount += 1;
        canonicalPoints[idx] = {
          ...canonicalPoints[idx],
          detail: resolvedMatch.confirmedMeaning,
          label: "Confirmed",
          quote: quoteCheck.matchedText,
          quoteVerified: true,
          matchStart: quoteCheck.matchStart,
          matchEnd: quoteCheck.matchEnd,
          matchedText: quoteCheck.matchedText,
          sourceKind: "reply",
          wasDemoted: false,
          verificationNote: null,
        };
      }
    }

    return {
      ...vw,
      pointId: resolvedPointId,
      resolvedByClient: true,
      confirmedMeaning: resolvedMatch.confirmedMeaning,
    };
  });

  // Verify contradictions
  const newContradictions: ContradictionFlag[] = aiUpdate.contradictions.map(
    (c, idx) => {
      const newCheck = verifyQuoteInText(replyText, c.newQuote);
      return {
        id: `contra-${replyIndex}-${idx + 1}`,
        topic: c.topic,
        previousStatement: c.previousStatement,
        previousQuote: c.previousQuote,
        newStatement: c.newStatement,
        newQuote: newCheck.verified ? newCheck.matchedText : c.newQuote,
        quoteVerified: newCheck.verified,
        severity: c.severity,
        explanation: c.explanation,
      };
    }
  );

  // Build proposed brief from updated verified points
  const proposedBrief = buildBriefFromPoints(canonicalPoints);
  const finalBrief: BriefFields = { ...current.brief };
  const briefDiffs: BriefDiffItem[] = [];
  const nextConflicts: BriefConflict[] = [...current.pendingConflicts];

  for (const meta of BRIEF_FIELD_META) {
    const before = current.brief[meta.key];
    const proposed = proposedBrief[meta.key];
    const isChanged = before.trim() !== proposed.trim();

    if (!isChanged) {
      briefDiffs.push({
        field: meta.key,
        label: meta.label,
        before,
        after: before,
        status: "unchanged",
      });
      continue;
    }

    if (current.userEditedFields[meta.key]) {
      // Golden rule: NEVER overwrite user edits silently!
      finalBrief[meta.key] = before;
      briefDiffs.push({
        field: meta.key,
        label: meta.label,
        before,
        after: before,
        status: "conflict_preserved",
      });

      const matchingPointQuote =
        verifiedNewPoints.find(
          (p) => p.category === meta.category && p.quoteVerified
        )?.quote ?? null;

      // Replace existing unresolved conflict for same field or add new one
      const existingConflictIdx = nextConflicts.findIndex(
        (c) => c.field === meta.key && !c.resolved
      );
      const conflictObj: BriefConflict = {
        id: `conflict-${replyIndex}-${meta.key}`,
        field: meta.key,
        fieldLabel: meta.label,
        userValue: before,
        proposedValue: proposed,
        sourceQuote: matchingPointQuote,
        resolved: false,
      };
      if (existingConflictIdx !== -1) {
        nextConflicts[existingConflictIdx] = conflictObj;
      } else {
        nextConflicts.push(conflictObj);
      }
    } else {
      finalBrief[meta.key] = proposed;
      briefDiffs.push({
        field: meta.key,
        label: meta.label,
        before,
        after: proposed,
        status: "updated",
      });
    }
  }

  const nextQuestions = rankAndLimitQuestions(
    aiUpdate.updatedQuestions.map((q) => ({
      question: q.question,
      impactArea: q.impactArea,
      impactScore: q.impactScore,
      impactReason: q.impactReason,
      relatedPointId: null,
    })),
    5
  );

  const record = {
    id: `reply-${replyIndex}`,
    replyText,
    appliedAt: new Date().toISOString(),
    contradictions: newContradictions,
    briefDiffs,
    resolvedCount,
  };

  const updatedAnalysis: AnalysisData = {
    ...current,
    points: canonicalPoints,
    vagueWords: updatedVagueWords,
    questions: nextQuestions,
    brief: finalBrief,
    pendingConflicts: nextConflicts,
    contradictions: [...current.contradictions, ...newContradictions],
    replyHistory: [...current.replyHistory, record],
    latestBriefDiffs: briefDiffs,
  };

  return {
    updatedAnalysis,
    briefDiffs,
    newContradictions,
    resolvedCount,
  };
}
