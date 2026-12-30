import { verifyQuoteInText } from "@/lib/verifyQuotes";
import type {
  AIVagueWordInput,
  ScopePoint,
  VagueWordItem,
} from "@/types";

interface VaguePatternEntry {
  pattern: RegExp;
  phraseLabel: string;
  options: [string, string];
}

const KNOWN_VAGUE_PATTERNS: VaguePatternEntry[] = [
  {
    pattern: /\bsimple\b/i,
    phraseLabel: "simple",
    options: [
      "Catalog showcase with an inquiry / pre-order form (no online payment)",
      "Full online store with cart, taxes, and card/UPI checkout",
    ],
  },
  {
    pattern: /\b(ASAP|as soon as possible|soon)\b/i,
    phraseLabel: "ASAP",
    options: [
      "MVP launch within 2 weeks with core pages only",
      "Full launch within 4–6 weeks including content and QA",
    ],
  },
  {
    pattern: /\bmodern\b/i,
    phraseLabel: "modern",
    options: [
      "Clean, mobile-friendly layout using a refined starter design system",
      "Bespoke art direction with custom typography, graphics, and motion",
    ],
  },
  {
    pattern: /\b(user-friendly|easy to use)\b/i,
    phraseLabel: "user-friendly",
    options: [
      "Clear navigation and responsive mobile layout",
      "Search, filters, guided flows, and formal accessibility compliance",
    ],
  },
  {
    pattern: /\bstandard\b/i,
    phraseLabel: "standard",
    options: [
      "Core essentials only (pages, contact form, basic SEO)",
      "Includes admin dashboard, analytics, and automated notifications",
    ],
  },
  {
    pattern: /\bfast\b/i,
    phraseLabel: "fast",
    options: [
      "Expedited delivery timeline (rush schedule)",
      "Optimized page load speed and Core Web Vitals tuning",
    ],
  },
  {
    pattern: /\b(etc\.?|and more)\b/i,
    phraseLabel: "etc.",
    options: [
      "Only the explicitly named items are in scope for this quote",
      "Additional unstated items will be scoped and priced as Phase 2",
    ],
  },
  // Hindi vague expressions
  {
    pattern: /(सरल|साधारण|सिंपल)/u,
    phraseLabel: "सरल",
    options: [
      "केवल प्रोडक्ट लिस्ट और WhatsApp/फ़ॉर्म ऑर्डर (ऑनलाइन पेमेंट बिना)",
      "पूरी कार्ट, चेकआउट और UPI/कार्ड पेमेंट के साथ ऑनलाइन स्टोर",
    ],
  },
  {
    pattern: /(जल्द से जल्द|जल्दी)/u,
    phraseLabel: "जल्द से जल्द",
    options: [
      "2 सप्ताह में बेसिक (MVP) वर्ज़न लॉन्च",
      "4–6 सप्ताह में कंटेंट और टेस्टिंग सहित पूरा लॉन्च",
    ],
  },
  {
    pattern: /(आधुनिक|अच्छा)/u,
    phraseLabel: "आधुनिक",
    options: [
      "साफ़ मोबाइल-फ्रेंडली लेआउट और आपके ब्रांड रंग",
      "कस्टम UI/UX डिज़ाइन और लॉन्च से पहले प्रोटोटाइप रिव्यू",
    ],
  },
  // Gujarati vague expressions
  {
    pattern: /(સરળ|સાદું|સિમ્પલ)/u,
    phraseLabel: "સરળ",
    options: [
      "ફક્ત પ્રોડક્ટ કેટલોગ અને WhatsApp/ફોર્મ ઓર્ડર (ઓનલાઇન પેમેન્ટ વિના)",
      "સંપૂર્ણ કાર્ટ, ચેકઆઉટ અને UPI/કાર્ડ પેમેન્ટ સાથે ઓનલાઇન સ્ટોર",
    ],
  },
  {
    pattern: /(ઝડપથી|વહેલી તકે|જલ્દી)/u,
    phraseLabel: "ઝડપથી",
    options: [
      "2 અઠવાડિયામાં પ્રાથમિક (MVP) વર્ઝન લાઇવ",
      "4–6 અઠવાડિયામાં સંપૂર્ણ ટેસ્ટિંગ સાથે ફાઇનલ ડિલિવરી",
    ],
  },
  {
    pattern: /(આધુનિક|સારું)/u,
    phraseLabel: "આધુનિક",
    options: [
      "ક્લીન મોબાઇલ-ફ્રેન્ડલી લેઆઉટ અને બ્રાન્ડ કલર્સ",
      "કસ્ટમ UI/UX ડિઝાઇન અને લોન્ચ પહેલાં પ્રોટોટાઇપ મંજૂરી",
    ],
  },
];

function findMatchingPointId(
  points: ScopePoint[],
  matchStart: number | null,
  matchEnd: number | null,
  linkedTitle?: string
): string | null {
  if (linkedTitle) {
    const byTitle = points.find(
      (p) => p.title.toLowerCase() === linkedTitle.trim().toLowerCase()
    );
    if (byTitle) return byTitle.id;
  }

  if (matchStart !== null && matchEnd !== null) {
    const overlapping = points.find(
      (p) =>
        p.matchStart !== null &&
        p.matchEnd !== null &&
        p.matchStart <= matchEnd &&
        p.matchEnd >= matchStart
    );
    if (overlapping) return overlapping.id;
  }

  return null;
}

/**
 * Combines AI-detected vague words and deterministic pattern matches,
 * verifying every phrase against `sourceText` and preserving two concrete
 * meanings + a custom option. Vague items remain unresolved until the client replies.
 */
export function buildVagueWords(
  aiVagueWords: AIVagueWordInput[],
  points: ScopePoint[],
  sourceText: string
): VagueWordItem[] {
  const items: VagueWordItem[] = [];
  const seenSpans = new Set<string>();

  for (const entry of aiVagueWords) {
    const phraseMatch = verifyQuoteInText(sourceText, entry.phrase);
    const quoteMatch = phraseMatch.verified
      ? phraseMatch
      : verifyQuoteInText(sourceText, entry.quote);

    if (!quoteMatch.verified || quoteMatch.matchStart === null || quoteMatch.matchEnd === null) {
      continue;
    }

    const spanKey = `${quoteMatch.matchStart}:${quoteMatch.matchEnd}`;
    if (seenSpans.has(spanKey)) continue;
    seenSpans.add(spanKey);

    items.push({
      id: `vw-${items.length + 1}`,
      phrase: phraseMatch.verified && phraseMatch.matchedText
        ? phraseMatch.matchedText
        : entry.phrase.trim(),
      pointId: findMatchingPointId(
        points,
        quoteMatch.matchStart,
        quoteMatch.matchEnd,
        entry.linkedPointTitle
      ),
      quote: quoteMatch.matchedText ?? entry.quote,
      quoteVerified: true,
      matchStart: quoteMatch.matchStart,
      matchEnd: quoteMatch.matchEnd,
      matchedText: quoteMatch.matchedText,
      options: [entry.options[0].trim(), entry.options[1].trim()],
      selectedOptionIndex: null,
      customMeaning: "",
      resolvedByClient: false,
      confirmedMeaning: null,
    });
  }

  // Deterministic fallback for common English, Hindi, and Gujarati vague words
  for (const rule of KNOWN_VAGUE_PATTERNS) {
    const exec = rule.pattern.exec(sourceText);
    if (!exec) continue;

    const matchedWord = exec[0];
    const start = exec.index;
    const end = start + matchedWord.length;
    const overlapsExisting = items.some(
      (item) =>
        item.matchStart !== null &&
        item.matchEnd !== null &&
        item.matchStart < end &&
        item.matchEnd > start
    );
    if (overlapsExisting) continue;

    items.push({
      id: `vw-${items.length + 1}`,
      phrase: matchedWord,
      pointId: findMatchingPointId(points, start, end),
      quote: matchedWord,
      quoteVerified: true,
      matchStart: start,
      matchEnd: end,
      matchedText: matchedWord,
      options: rule.options,
      selectedOptionIndex: null,
      customMeaning: "",
      resolvedByClient: false,
      confirmedMeaning: null,
    });
  }

  return items;
}
