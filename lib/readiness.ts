import type {
  ContradictionFlag,
  ReadinessBreakdown,
  ScopeCategory,
  ScopePoint,
  VagueWordItem,
} from "@/types";

/**
 * Collapses duplicate points sharing the same checklist category so every
 * checklist item counts at most once toward readiness.
 */
function collapseChecklistPoints(points: ScopePoint[]): ScopePoint[] {
  const byCategory = new Map<ScopeCategory, ScopePoint[]>();
  for (const point of points) {
    const list = byCategory.get(point.category);
    if (list) {
      list.push(point);
    } else {
      byCategory.set(point.category, [point]);
    }
  }

  const collapsed: ScopePoint[] = [];
  for (const catPoints of byCategory.values()) {
    if (catPoints.length === 1) {
      collapsed.push(catPoints[0]);
      continue;
    }

    const unclear = catPoints.find(
      (p) => p.label === "Unclear" && p.quoteVerified
    );
    if (unclear) {
      collapsed.push(unclear);
      continue;
    }

    const confirmed = catPoints.find(
      (p) => p.label === "Confirmed" && p.quoteVerified
    );
    if (confirmed) {
      collapsed.push(confirmed);
      continue;
    }

    const anyUnclear = catPoints.find((p) => p.label === "Unclear");
    if (anyUnclear) {
      collapsed.push(anyUnclear);
      continue;
    }

    collapsed.push(catPoints[0]);
  }
  return collapsed;
}

/**
 * Computes a deterministic scope readiness score (0-100) from verified confirmed
 * checklist items and remaining open items (Unclear, Missing, vague words, contradictions).
 * One checklist item counts once.
 */
export function calculateReadiness(
  points: ScopePoint[],
  vagueWords: VagueWordItem[] = [],
  contradictions: ContradictionFlag[] = []
): ReadinessBreakdown {
  const uniquePoints = collapseChecklistPoints(points);
  const confirmedCount = uniquePoints.filter(
    (p) => p.label === "Confirmed" && p.quoteVerified
  ).length;
  const unclearCount = uniquePoints.filter((p) => p.label === "Unclear").length;
  const missingCount = uniquePoints.filter(
    (p) => p.label === "Missing" || (p.label === "Confirmed" && !p.quoteVerified)
  ).length;
  const totalTracked = uniquePoints.length;

  const unresolvedVague = vagueWords.filter((v) => !v.resolvedByClient);
  const unresolvedVagueCount = unresolvedVague.length;
  const contradictionCount = contradictions.length;

  if (totalTracked === 0) {
    return {
      score: 0,
      statusText: "Paste a request to check scope readiness",
      confirmedCount: 0,
      unclearCount: 0,
      missingCount: 0,
      unresolvedVagueCount,
      contradictionCount,
      totalTracked: 0,
    };
  }

  // Confirmed items carry full weight; Unclear/Missing stay open.
  // Unlinked vague words and active contradictions apply bounded penalties so
  // a brief with unresolved contradictions never looks "ready".
  const basePercent = (confirmedCount / totalTracked) * 100;

  const unclearPointIds = new Set(
    points.filter((p) => p.label === "Unclear").map((p) => p.id)
  );
  const unlinkedVagueCount = unresolvedVague.filter(
    (v) => !v.pointId || !unclearPointIds.has(v.pointId)
  ).length;

  const vaguePenalty = Math.min(15, unlinkedVagueCount * 5);
  const contradictionPenalty = Math.min(30, contradictionCount * 12);

  const rawScore = Math.round(basePercent - vaguePenalty - contradictionPenalty);
  const score = Math.max(0, Math.min(100, rawScore));

  let statusText = "Not ready to quote";
  if (score >= 90 && contradictionCount === 0 && unresolvedVagueCount === 0) {
    statusText = "Ready to scope";
  } else if (score >= 70) {
    statusText = "Almost ready";
  } else if (score >= 35) {
    statusText = "Needs client answers";
  }

  return {
    score,
    statusText,
    confirmedCount,
    unclearCount,
    missingCount,
    unresolvedVagueCount,
    contradictionCount,
    totalTracked,
  };
}
