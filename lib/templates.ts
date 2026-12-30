import type {
  ClientQuestion,
  ProjectTemplate,
  QuestionChannel,
  QuestionTone,
  RequestLanguage,
  ScopeCategory,
} from "@/types";

export const FIXED_CHECKLIST_CATEGORIES: ScopeCategory[] = [
  "deliverables",
  "features",
  "content",
  "dates",
  "budget",
  "responsibilities",
  "definitionOfDone",
];

export interface ChecklistExpectation {
  category: ScopeCategory;
  label: string;
  criteria: string;
}

export interface TemplateConfig {
  id: ProjectTemplate;
  name: string;
  shortDesc: string;
  focusPromptHint: string;
  requiredChecklistExpectations: ChecklistExpectation[];
  starterPrompt: string;
}

export const PROJECT_TEMPLATES: Record<ProjectTemplate, TemplateConfig> = {
  general: {
    id: "general",
    name: "General Project",
    shortDesc: "Works for any client request, email, or chat message",
    focusPromptHint:
      "Assess only the 7 fixed checklist items fairly for the requested project type without asking for unneeded domain extras.",
    requiredChecklistExpectations: [
      {
        category: "deliverables",
        label: "Core deliverables",
        criteria: "What concrete output or artifact must be delivered.",
      },
      {
        category: "features",
        label: "Features & scope",
        criteria: "Specific behaviors, flows, or capabilities requested.",
      },
      {
        category: "content",
        label: "Content & assets",
        criteria: "Text, copy, photos, logos, or input data needed.",
      },
      {
        category: "dates",
        label: "Dates & milestones",
        criteria: "Target delivery date, launch date, or review schedule.",
      },
      {
        category: "budget",
        label: "Budget & pricing limits",
        criteria: "Stated budget range, cap, or fixed price.",
      },
      {
        category: "responsibilities",
        label: "Responsibilities & ownership",
        criteria: "Who supplies assets, hosting/accounts, and approvals.",
      },
      {
        category: "definitionOfDone",
        label: "Definition of done",
        criteria: "Acceptance criteria, QA checks, or sign-off condition.",
      },
    ],
    starterPrompt: "We need a simple online store for our bakery ASAP.",
  },
  website: {
    id: "website",
    name: "Website",
    shortDesc: "Marketing sites, landing pages, and e-commerce stores",
    focusPromptHint:
      "Check pages/site deliverables, functional features (forms, booking, cart only if requested), website copy/images, launch dates, budget, domain/hosting/content ownership, and mobile/test sign-off. Do NOT demand a CMS or payment gateway unless the request implies one.",
    requiredChecklistExpectations: [
      {
        category: "deliverables",
        label: "Pages & website deliverable",
        criteria: "Site type, page list or count, and stack if mentioned.",
      },
      {
        category: "features",
        label: "Functional features",
        criteria: "Forms, booking, maps, catalog, or checkout stated.",
      },
      {
        category: "content",
        label: "Copy, photos & branding",
        criteria: "Whether page copy, images, prices, or brand assets exist.",
      },
      {
        category: "dates",
        label: "Launch & review dates",
        criteria: "Target go-live date or staging review milestones.",
      },
      {
        category: "budget",
        label: "Website budget",
        criteria: "Stated budget cap, range, or fixed fee.",
      },
      {
        category: "responsibilities",
        label: "Hosting, domain & client duties",
        criteria: "Who owns domain, hosting/deployment, and approvals.",
      },
      {
        category: "definitionOfDone",
        label: "QA & launch sign-off",
        criteria: "Acceptance checks such as responsive QA or live form test.",
      },
    ],
    starterPrompt:
      "Hi! We want a clean 5-page website for our dental clinic with online appointment booking and Google Maps. Please make it modern and ready before next month.",
  },
  "mobile-app": {
    id: "mobile-app",
    name: "Mobile App",
    shortDesc: "iOS, Android, and cross-platform product builds",
    focusPromptHint:
      "Check target platforms (iOS/Android), core user flows, app copy/API/brand assets, build or store dates, budget, developer account/backend ownership, and test build/store acceptance.",
    requiredChecklistExpectations: [
      {
        category: "deliverables",
        label: "iOS / Android app builds",
        criteria: "Target mobile OS platforms and framework if stated.",
      },
      {
        category: "features",
        label: "Core app flows & features",
        criteria: "Specific flows such as auth, booking, scan, sync, or push.",
      },
      {
        category: "content",
        label: "App content, API data & assets",
        criteria: "Logos, onboarding text, store listing copy, or data feeds.",
      },
      {
        category: "dates",
        label: "Beta & store release dates",
        criteria: "Target delivery or store submission deadline.",
      },
      {
        category: "budget",
        label: "App budget",
        criteria: "Stated budget range, cap, or fixed fee.",
      },
      {
        category: "responsibilities",
        label: "Store accounts & backend roles",
        criteria: "Who supplies backend APIs, developer accounts, and builds.",
      },
      {
        category: "definitionOfDone",
        label: "Device QA & release criteria",
        criteria: "Acceptance tests, TestFlight/APK verification, or store pass.",
      },
    ],
    starterPrompt:
      "We need a mobile app for our fitness studio members to book classes and get reminders. Needs to work on phones and launch fast.",
  },
  "design-job": {
    id: "design-job",
    name: "Design Job",
    shortDesc: "Branding, UI/UX design, pitch decks, and Figma handoffs",
    focusPromptHint:
      "Check design deliverables/formats (e.g. Figma screens, SVG, PDF), interactive/prototype states, existing copy/brand guide, draft and final dates, budget, feedback/revision ownership, and design sign-off. Never ask for hosting, servers, or backend code on a design-only job.",
    requiredChecklistExpectations: [
      {
        category: "deliverables",
        label: "Screens, assets & file formats",
        criteria: "Number/type of screens or deliverables and handoff format.",
      },
      {
        category: "features",
        label: "Interactive states & scope",
        criteria: "Prototype flows, component variants, or UI states needed.",
      },
      {
        category: "content",
        label: "Copy & brand guidelines",
        criteria: "Text copy, brand colors, logos, or reference assets.",
      },
      {
        category: "dates",
        label: "Draft & final handoff dates",
        criteria: "First draft review date and final delivery deadline.",
      },
      {
        category: "budget",
        label: "Design budget",
        criteria: "Stated project budget or fee limit.",
      },
      {
        category: "responsibilities",
        label: "Feedback & revision ownership",
        criteria: "Who provides feedback, turnarounds, and revision rounds.",
      },
      {
        category: "definitionOfDone",
        label: "Design approval criteria",
        criteria: "What makes the design handoff complete and approved.",
      },
    ],
    starterPrompt:
      "Looking for a brand refresh and Figma UI redesign for our SaaS dashboard. Needs to feel modern and clean, ideally wrapped up in two weeks.",
  },
};

export const CATEGORY_LABELS: Record<ScopeCategory, string> = {
  deliverables: "Deliverables",
  features: "Features",
  content: "Content",
  dates: "Dates",
  budget: "Budget",
  responsibilities: "Responsibilities",
  definitionOfDone: "Definition of Done",
};

/**
 * Ranks up to 5 client questions by their effect on cost and timeline.
 */
export function rankAndLimitQuestions(
  questions: Omit<ClientQuestion, "id" | "rank">[],
  maxCount = 5
): ClientQuestion[] {
  const areaPriority: Record<ClientQuestion["impactArea"], number> = {
    "Cost & Time": 4,
    Cost: 3,
    Time: 2,
    Scope: 1,
  };

  return [...questions]
    .sort((a, b) => {
      if (b.impactScore !== a.impactScore) {
        return b.impactScore - a.impactScore;
      }
      return areaPriority[b.impactArea] - areaPriority[a.impactArea];
    })
    .slice(0, maxCount)
    .map((q, index) => ({
      ...q,
      id: `q-${index + 1}`,
      rank: index + 1,
    }));
}

function cleanQuestionEnding(q: string): string {
  const trimmed = q.trim();
  if (!trimmed) return "";
  return trimmed.endsWith("?") || trimmed.endsWith("।") ? trimmed : `${trimmed}?`;
}

/**
 * Formats a single question for tone (friendly/formal) without altering facts.
 */
export function formatQuestionText(
  question: ClientQuestion,
  tone: QuestionTone,
  channel: QuestionChannel,
  language: RequestLanguage = "en"
): string {
  const base = cleanQuestionEnding(question.question);

  if (language === "hi") {
    if (tone === "formal") {
      return base.startsWith("कृपया") ? base : `कृपया स्पष्ट करें: ${base}`;
    }
    return channel === "chat" ? base : base;
  }

  if (language === "gu") {
    if (tone === "formal") {
      return base.startsWith("કૃપા") ? base : `કૃપા કરીને સ્પષ્ટ કરશો: ${base}`;
    }
    return channel === "chat" ? base : base;
  }

  if (tone === "friendly") {
    if (channel === "chat") {
      return base
        .replace(/^Could you please confirm\s+/i, "Quick check — ")
        .replace(/^Could you clarify\s+/i, "Quick check — ");
    }
    return base;
  }

  const formalBody = base
    .replace(/^Do you\s+/i, "Could you please confirm whether you ")
    .replace(/^Are you\s+/i, "Could you clarify whether you are ")
    .replace(/^Will you\s+/i, "Could you confirm whether you will ")
    .replace(/^What\s+/i, "Could you specify what ")
    .replace(/^When\s+/i, "Could you confirm when ")
    .replace(/^Which\s+/i, "Could you indicate which ")
    .replace(/^Who\s+/i, "Could you clarify who ")
    .replace(/^By\s+/i, "Regarding ");

  if (formalBody === base && !/^Could you/i.test(formalBody)) {
    return `Could you please clarify: ${formalBody.charAt(0).toLowerCase()}${formalBody.slice(1)}`;
  }

  return formalBody;
}

/**
 * Formats the ranked question list into a ready-to-send email or chat message.
 */
export function formatQuestionsMessage(
  questions: ClientQuestion[],
  tone: QuestionTone,
  channel: QuestionChannel,
  language: RequestLanguage = "en"
): string {
  if (questions.length === 0) {
    return "No open client questions right now — all tracked points are confirmed.";
  }

  const lines = questions.map((q, idx) => {
    const text = formatQuestionText(q, tone, channel, language);
    return channel === "chat"
      ? `${idx + 1}) ${text}`
      : `${idx + 1}. ${text} (${q.impactArea})`;
  });

  if (language === "hi") {
    if (channel === "chat") {
      return tone === "friendly"
        ? `नमस्ते! सही अनुमान और समय-सीमा देने के लिए बस ये ${questions.length} छोटे सवाल कन्फर्म कर दीजिए:\n\n${lines.join("\n")}`
        : `नमस्ते, सटीक लागत और डिलीवरी समय तय करने के लिए कृपया निम्नलिखित ${questions.length} बिंदुओं की पुष्टि करें:\n\n${lines.join("\n")}`;
    }
    return tone === "friendly"
      ? `नमस्ते,\n\nआपका प्रोजेक्ट अनुरोध भेजने के लिए धन्यवाद! काम शुरू करने और सही कोट देने से पहले कृपया ये ${questions.length} बातें स्पष्ट कर दें:\n\n${lines.join("\n")}\n\nआपके जवाब के बाद मैं अपडेटेड ब्रीफ साझा कर दूँगा।`
      : `महोदय / महोदया,\n\nप्रोजेक्ट विवरण साझा करने के लिए धन्यवाद। सटीक बजट और समय-सारणी तय करने हेतु कृपया नीचे दिए गए ${questions.length} प्रश्नों पर अपनी पुष्टि प्रदान करें:\n\n${lines.join("\n")}\n\nसादर,`;
  }

  if (language === "gu") {
    if (channel === "chat") {
      return tone === "friendly"
        ? `નમસ્તે! સાચો ખર્ચ અને સમય નક્કી કરવા માટે બસ આ ${questions.length} મુદ્દા સ્પષ્ટ કરી આપશો:\n\n${lines.join("\n")}`
        : `નમસ્તે, ચોક્કસ અંદાજ અને ડિલિવરી તારીખ નક્કી કરવા માટે કૃપા કરીને આ ${questions.length} પ્રશ્નોની પુષ્ટિ કરો:\n\n${lines.join("\n")}`;
    }
    return tone === "friendly"
      ? `નમસ્તે,\n\nપ્રોજેક્ટ વિગતો મોકલવા બદલ આભાર! સાચો અંદાજ અને સમયરેખા આપવા માટે કૃપા કરીને આ ${questions.length} બાબતો જણાવશો:\n\n${lines.join("\n")}\n\nતમારા જવાબ પછી હું ફાઇનલ બ્રીફ શેર કરીશ.`
      : `માનનીય,\n\nપ્રોજેક્ટ જરૂરિયાત શેર કરવા બદલ આભાર. ચોક્કસ બજેટ અને સમયમર્યાદા નક્કી કરવા માટે કૃપા કરીને નીચેના ${questions.length} મુદ્દાઓ પર પુષ્ટિ આપવા વિનંતી:\n\n${lines.join("\n")}\n\nઆભાર સહ,`;
  }

  if (channel === "chat") {
    return tone === "friendly"
      ? `Hey! Thanks for sharing this. Before I lock in cost & timeline, could you quick-confirm these ${questions.length} things?\n\n${lines.join("\n")}`
      : `Hello — before finalizing the estimate and schedule, please confirm the following ${questions.length} items:\n\n${lines.join("\n")}`;
  }

  return tone === "friendly"
    ? `Hi there,\n\nThanks so much for sending over your project details! To give you an accurate quote and timeline without guesswork, could you clarify these ${questions.length} points?\n\n${lines.join("\n")}\n\nOnce you confirm, I'll update the project brief right away.\n\nBest,`
    : `Hello,\n\nThank you for sharing your project requirements. To prepare an accurate scope, timeline, and cost estimate, please confirm the following ${questions.length} items:\n\n${lines.join("\n")}\n\nPlease reply with your preferences so we can finalize the project brief.\n\nBest regards,`;
}
