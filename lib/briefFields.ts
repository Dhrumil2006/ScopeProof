import type { BriefFieldKey, BriefFields, ScopeCategory, ScopePoint } from "@/types";

export const TBC_TEXT = "To be confirmed";

export const BRIEF_FIELD_META: Array<{
  key: BriefFieldKey;
  label: string;
  category?: ScopeCategory;
}> = [
  { key: "projectSummary", label: "Project Summary" },
  { key: "deliverables", label: "Deliverables", category: "deliverables" },
  { key: "features", label: "Features", category: "features" },
  { key: "content", label: "Content & Assets", category: "content" },
  { key: "timeline", label: "Timeline & Dates", category: "dates" },
  { key: "budget", label: "Budget & Constraints", category: "budget" },
  { key: "responsibilities", label: "Responsibilities", category: "responsibilities" },
  {
    key: "definitionOfDone",
    label: "Definition of Done",
    category: "definitionOfDone",
  },
];

export function formatCategoryBriefText(
  category: ScopeCategory,
  points: ScopePoint[]
): string {
  const confirmed = points.filter(
    (p) => p.category === category && p.label === "Confirmed" && p.quoteVerified
  );
  const openCount = points.filter(
    (p) => p.category === category && p.label !== "Confirmed"
  ).length;

  if (confirmed.length === 0) {
    return TBC_TEXT;
  }

  const lines = confirmed.map((p) => {
    const quoteSuffix = p.quote ? ` (Proof: "${p.quote}")` : "";
    return `• ${p.title}: ${p.detail}${quoteSuffix}`;
  });

  if (openCount > 0) {
    lines.push(`• Additional details: ${TBC_TEXT}`);
  }

  return lines.join("\n");
}

/**
 * Builds the editable brief strictly from Confirmed, quote-verified points.
 * Every unconfirmed or missing category defaults to "To be confirmed".
 */
export function buildBriefFromPoints(points: ScopePoint[]): BriefFields {
  const confirmedDeliverables = points.filter(
    (p) =>
      (p.category === "deliverables" || p.category === "features") &&
      p.label === "Confirmed" &&
      p.quoteVerified
  );

  const anyConfirmed = points.filter(
    (p) => p.label === "Confirmed" && p.quoteVerified
  );

  let projectSummary = TBC_TEXT;
  if (confirmedDeliverables.length > 0) {
    projectSummary = confirmedDeliverables
      .map((p) => p.detail)
      .slice(0, 2)
      .join(" ");
  } else if (anyConfirmed.length > 0) {
    projectSummary = anyConfirmed
      .map((p) => p.detail)
      .slice(0, 2)
      .join(" ");
  }

  return {
    projectSummary,
    deliverables: formatCategoryBriefText("deliverables", points),
    features: formatCategoryBriefText("features", points),
    content: formatCategoryBriefText("content", points),
    timeline: formatCategoryBriefText("dates", points),
    budget: formatCategoryBriefText("budget", points),
    responsibilities: formatCategoryBriefText("responsibilities", points),
    definitionOfDone: formatCategoryBriefText("definitionOfDone", points),
  };
}

/**
 * Formats the editable brief into clean plain text for clipboard copy.
 */
export function formatBriefAsPlainText(brief: BriefFields): string {
  return BRIEF_FIELD_META.map(
    (meta) => `${meta.label.toUpperCase()}\n${brief[meta.key]}`
  ).join("\n\n");
}
