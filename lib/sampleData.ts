import { buildBriefFromPoints } from "@/lib/briefFields";
import { BAKERY_SAMPLE_TEXT } from "@/lib/sampleMeta";
import { rankAndLimitQuestions } from "@/lib/templates";
import { buildVagueWords } from "@/lib/vagueWords";
import { mergeChecklistPoints, verifyPoints } from "@/lib/verifyQuotes";
import type {
  AIAnalysisPayload,
  AIReplyUpdatePayload,
  AnalysisData,
  ProjectTemplate,
} from "@/types";

export { BAKERY_SAMPLE_TEXT };

export interface SamplePreset {
  id: string;
  label: string;
  badge: string;
  languageLabel: string;
  template: ProjectTemplate;
  sourceText: string;
  suggestedReply: string;
  payload: AIAnalysisPayload;
  sampleReplyPayload: AIReplyUpdatePayload;
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: "bakery-en",
    label: "Bakery Store (Default Sample)",
    badge: "English · 1-sentence request",
    languageLabel: "English",
    template: "website",
    sourceText: BAKERY_SAMPLE_TEXT,
    suggestedReply:
      "Thanks! We want full online card/UPI payments with local pickup and delivery for around 25 pastries and cakes. We need it live in 3 weeks, not next week, and we already have product photos and menu copy ready. Launch budget is around $2,500.",
    payload: {
      detectedLanguage: "en",
      confirmedProjectSummary: "An online store for the client's bakery.",
      points: [
        {
          category: "deliverables",
          title: "Online bakery store",
          detail: "Build an online store for the client's bakery.",
          label: "Confirmed",
          quote: "online store for our bakery",
          impactWeight: 9,
        },
        {
          category: "features",
          title: "Store complexity & checkout ('simple')",
          detail:
            "Client asked for a 'simple' store, leaving cart, checkout, payment gateway, and delivery options undefined.",
          label: "Unclear",
          quote: "simple",
          impactWeight: 10,
        },
        {
          category: "content",
          title: "Bakery photos & menu copy",
          detail:
            "No mention of whether product photos, item descriptions, and pricing copy are ready.",
          label: "Missing",
          quote: null,
          impactWeight: 7,
        },
        {
          category: "dates",
          title: "Urgent timeline ('ASAP')",
          detail:
            "Client requested delivery 'ASAP' without specifying a calendar launch date or milestone reviews.",
          label: "Unclear",
          quote: "ASAP",
          impactWeight: 9,
        },
        {
          category: "budget",
          title: "Budget & catalog constraints",
          detail:
            "No budget range, preferred platform (Shopify/WooCommerce/custom), or product SKU count was shared.",
          label: "Missing",
          quote: null,
          impactWeight: 10,
        },
        {
          category: "responsibilities",
          title: "Domain, hosting & store setup ownership",
          detail:
            "Unclear who will manage domain/hosting accounts and ongoing product entry.",
          label: "Missing",
          quote: null,
          impactWeight: 7,
        },
        {
          category: "definitionOfDone",
          title: "Launch & payment testing sign-off",
          detail:
            "No acceptance criteria defined for test orders, mobile QA, or post-launch handoff.",
          label: "Missing",
          quote: null,
          impactWeight: 6,
        },
      ],
      vagueWords: [
        {
          phrase: "simple",
          quote: "simple",
          options: [
            "Product catalog with an inquiry / pre-order form (no online payment)",
            "Full shopping cart, local pickup/delivery slots, and online card checkout",
          ],
          linkedPointTitle: "Store complexity & checkout ('simple')",
        },
        {
          phrase: "ASAP",
          quote: "ASAP",
          options: [
            "Rush 10–14 day MVP launch with essential pages only",
            "Standard 4-week build with full product setup and QA",
          ],
          linkedPointTitle: "Urgent timeline ('ASAP')",
        },
      ],
      questions: [
        {
          question:
            "By 'simple online store', do you need full online checkout with payments, or an order inquiry/WhatsApp form?",
          impactArea: "Cost & Time",
          impactScore: 10,
          impactReason:
            "Payments, tax, and shipping logic double build complexity compared to an inquiry catalog.",
          linkedPointTitle: "Store complexity & checkout ('simple')",
        },
        {
          question:
            "What exact calendar date are you targeting for launch instead of 'ASAP'?",
          impactArea: "Time",
          impactScore: 9,
          impactReason:
            "Determines whether rush resourcing or phased MVP delivery is required.",
          linkedPointTitle: "Urgent timeline ('ASAP')",
        },
        {
          question:
            "What is your target budget range and roughly how many bakery items will be listed?",
          impactArea: "Cost",
          impactScore: 9,
          impactReason:
            "Guides platform choice (template vs. custom) and product setup effort.",
          linkedPointTitle: "Budget, platform & catalog size",
        },
        {
          question:
            "Do you already have product photos, prices, and domain/hosting, or should we include those?",
          impactArea: "Time",
          impactScore: 7,
          impactReason:
            "Missing photography or copy is the #1 cause of launch delays.",
          linkedPointTitle: "Photos, menu copy & domain hosting",
        },
        {
          question:
            "What needs to pass before you sign off on launch (e.g., live test order and mobile check)?",
          impactArea: "Scope",
          impactScore: 6,
          impactReason:
            "Prevents open-ended revision loops at handover.",
          linkedPointTitle: "Launch & payment testing sign-off",
        },
      ],
    },
    sampleReplyPayload: {
      detectedLanguage: "en",
      resolvedPointTitles: [
        "Store complexity & checkout ('simple')",
        "Urgent timeline ('ASAP')",
        "Budget & catalog constraints",
        "Bakery photos & menu copy",
      ],
      updatedOrNewPoints: [
        {
          category: "features",
          title: "Online checkout & catalog (~25 items)",
          detail:
            "Full card/UPI checkout with local pickup and delivery for around 25 pastries and cakes.",
          label: "Confirmed",
          quote:
            "full online card/UPI payments with local pickup and delivery for around 25 pastries and cakes",
          impactWeight: 9,
        },
        {
          category: "dates",
          title: "3-week launch timeline",
          detail: "Client confirmed launch target in 3 weeks.",
          label: "Confirmed",
          quote: "live in 3 weeks",
          impactWeight: 9,
        },
        {
          category: "budget",
          title: "Budget around $2,500",
          detail: "Client stated a launch budget of around $2,500.",
          label: "Confirmed",
          quote: "Launch budget is around $2,500",
          impactWeight: 9,
        },
        {
          category: "content",
          title: "Client supplies photos & copy",
          detail: "Client confirmed product photos and menu copy are ready.",
          label: "Confirmed",
          quote: "we already have product photos and menu copy ready",
          impactWeight: 7,
        },
      ],
      resolvedVaguePhrases: [
        {
          phrase: "simple",
          confirmedMeaning:
            "Full card/UPI online payments with local pickup & delivery for ~25 pastries and cakes.",
          quote:
            "full online card/UPI payments with local pickup and delivery for around 25 pastries and cakes",
        },
        {
          phrase: "ASAP",
          confirmedMeaning: "Target go-live in 3 weeks (not immediate/next week).",
          quote: "live in 3 weeks, not next week",
        },
      ],
      contradictions: [
        {
          topic: "Urgency vs. 3-week timeline",
          previousStatement: "Requested ASAP delivery",
          previousQuote: "ASAP",
          newStatement: "Clarified 3-week target instead of next week",
          newQuote: "live in 3 weeks, not next week",
          severity: "medium",
          explanation:
            "Initial request asked for ASAP delivery, whereas the reply sets a 3-week schedule.",
        },
      ],
      updatedQuestions: [
        {
          question:
            "Which payment provider account (e.g., Stripe or Razorpay) and domain registrar should we connect at launch?",
          impactArea: "Cost & Time",
          impactScore: 8,
          impactReason: "Payment KYC approvals can take 3–5 business days.",
        },
        {
          question:
            "What criteria will confirm final sign-off (for example, one live test payment and mobile review)?",
          impactArea: "Scope",
          impactScore: 6,
          impactReason: "Establishes a clear handover checklist.",
        },
      ],
    },
  },
  {
    id: "hindi-clinic",
    label: "Hindi Request (Bakery / Shop)",
    badge: "हिन्दी · Original quotes kept",
    languageLabel: "हिन्दी (Hindi)",
    template: "website",
    sourceText:
      "हमें अपनी मिठाई की दुकान के लिए एक सरल ऑनलाइन ऑर्डर वेबसाइट चाहिए। ग्राहक मोबाइल से ऑर्डर कर सकें और यह काम जल्द से जल्द शुरू हो।",
    suggestedReply:
      "जी हाँ, शुरुआत में सिर्फ़ WhatsApp पर ऑर्डर और कैश ऑन डिलीवरी चाहिए, ऑनलाइन पेमेंट अभी नहीं। हमें 25 मई तक वेबसाइट तैयार चाहिए और प्रोडक्ट की फ़ोटो हम खुद देंगे।",
    payload: {
      detectedLanguage: "hi",
      confirmedProjectSummary:
        "मिठाई की दुकान के लिए मोबाइल-फ्रेंडली ऑनलाइन ऑर्डर वेबसाइट।",
      points: [
        {
          category: "deliverables",
          title: "मिठाई की दुकान की ऑनलाइन ऑर्डर वेबसाइट",
          detail: "मिठाई की दुकान के लिए ऑनलाइन ऑर्डर वेबसाइट बनाना।",
          label: "Confirmed",
          quote: "अपनी मिठाई की दुकान के लिए एक सरल ऑनलाइन ऑर्डर वेबसाइट",
          impactWeight: 9,
        },
        {
          category: "features",
          title: "मोबाइल से ऑर्डर की सुविधा",
          detail: "ग्राहक मोबाइल फ़ोन से ऑर्डर कर सकें।",
          label: "Confirmed",
          quote: "ग्राहक मोबाइल से ऑर्डर कर सकें",
          impactWeight: 8,
        },
        {
          category: "features",
          title: "'सरल' वेबसाइट का दायरा (पेमेंट व कार्ट)",
          detail:
            "क्लाइंट ने 'सरल' लिखा है — यह स्पष्ट नहीं कि UPI/कार्ड पेमेंट चाहिए या केवल ऑर्डर फ़ॉर्म।",
          label: "Unclear",
          quote: "सरल",
          impactWeight: 10,
        },
        {
          category: "content",
          title: "प्रोडक्ट फ़ोटो और मेनू कीमतें",
          detail: "मिठाई की फ़ोटो और दाम की सूची क्लाइंट के पास तैयार हैं या नहीं, यह नहीं बताया गया।",
          label: "Missing",
          quote: null,
          impactWeight: 7,
        },
        {
          category: "dates",
          title: "शुरू करने की तारीख ('जल्द से जल्द')",
          detail: "'जल्द से जल्द' लिखा गया है, पर निश्चित तारीख नहीं दी गई है।",
          label: "Unclear",
          quote: "जल्द से जल्द",
          impactWeight: 9,
        },
        {
          category: "budget",
          title: "बजट और प्रोडक्ट संख्या",
          detail: "कुल बजट और वेबसाइट पर कितने आइटम होंगे, यह नहीं बताया गया।",
          label: "Missing",
          quote: null,
          impactWeight: 9,
        },
        {
          category: "responsibilities",
          title: "डोमेन, होस्टिंग और अप्रूवल",
          detail: "डोमेन व होस्टिंग कौन संभालेगा और अप्रूवल कौन देगा, यह स्पष्ट नहीं है।",
          label: "Missing",
          quote: null,
          impactWeight: 7,
        },
        {
          category: "definitionOfDone",
          title: "लॉन्च और टेस्टिंग की स्वीकृति",
          detail: "काम पूरा मानने के लिए टेस्ट ऑर्डर या अप्रूवल की शर्तें तय नहीं हैं।",
          label: "Missing",
          quote: null,
          impactWeight: 6,
        },
      ],
      vagueWords: [
        {
          phrase: "सरल",
          quote: "सरल",
          options: [
            "केवल प्रोडक्ट लिस्ट और WhatsApp/फ़ॉर्म ऑर्डर (ऑनलाइन पेमेंट बिना)",
            "पूरी कार्ट, चेकआउट और UPI/कार्ड पेमेंट के साथ ऑनलाइन स्टोर",
          ],
          linkedPointTitle: "'सरल' वेबसाइट का दायरा (पेमेंट व कार्ट)",
        },
        {
          phrase: "जल्द से जल्द",
          quote: "जल्द से जल्द",
          options: [
            "2 सप्ताह में बेसिक वर्ज़न (MVP) लॉन्च",
            "4 सप्ताह में पूरी टेस्टिंग और कंटेंट के साथ लॉन्च",
          ],
          linkedPointTitle: "शुरू करने की तारीख ('जल्द से जल्द')",
        },
      ],
      questions: [
        {
          question:
            "क्या आपको ऑनलाइन UPI/कार्ड पेमेंट और कार्ट चाहिए, या सिर्फ़ WhatsApp/फ़ॉर्म से ऑर्डर?",
          impactArea: "Cost & Time",
          impactScore: 10,
          impactReason: "पेमेंट गेटवे जुड़ने से समय और लागत दोनों बढ़ जाते हैं।",
        },
        {
          question:
            "'जल्द से जल्द' की जगह वेबसाइट लाइव करने की आपकी निश्चित तारीख क्या है?",
          impactArea: "Time",
          impactScore: 9,
          impactReason: "सटीक तारीख से स्प्रिंट और प्राथमिकताएं तय होती हैं।",
        },
        {
          question:
            "आपका अनुमानित बजट क्या है और स्टोर में लगभग कितने उत्पाद (आइटम) होंगे?",
          impactArea: "Cost",
          impactScore: 9,
          impactReason: "बजट और प्रोडक्ट गिनती के हिसाब से सही प्लेटफॉर्म चुना जाएगा।",
        },
        {
          question:
            "क्या उत्पादों की फ़ोटो, दाम और डोमेन आप उपलब्ध कराएँगे?",
          impactArea: "Time",
          impactScore: 7,
          impactReason: "कंटेंट देर से मिलने पर लॉन्च समय आगे खिसक सकता है।",
        },
        {
          question:
            "फाइनल डिलीवरी पास करने के लिए कौन-सी जांच (जैसे मोबाइल टेस्ट ऑर्डर) ज़रूरी होगी?",
          impactArea: "Scope",
          impactScore: 6,
          impactReason: "रिवीज़न की सीमा स्पष्ट रहती है।",
        },
      ],
    },
    sampleReplyPayload: {
      detectedLanguage: "hi",
      resolvedPointTitles: [
        "'सरल' वेबसाइट का दायरा (पेमेंट व कार्ट)",
        "शुरू करने की तारीख ('जल्द से जल्द')",
        "फ़ोटो, कीमतें और डोमेन/होस्टिंग",
      ],
      updatedOrNewPoints: [
        {
          category: "features",
          title: "WhatsApp ऑर्डर व कैश ऑन डिलीवरी",
          detail: "सिर्फ़ WhatsApp ऑर्डर और कैश ऑन डिलीवरी (ऑनलाइन पेमेंट नहीं)।",
          label: "Confirmed",
          quote: "सिर्फ़ WhatsApp पर ऑर्डर और कैश ऑन डिलीवरी चाहिए, ऑनलाइन पेमेंट अभी नहीं",
          impactWeight: 9,
        },
        {
          category: "dates",
          title: "25 मई तक वेबसाइट डिलीवरी",
          detail: "क्लाइंट ने 25 मई की निश्चित तारीख बताई है।",
          label: "Confirmed",
          quote: "25 मई तक वेबसाइट तैयार चाहिए",
          impactWeight: 9,
        },
        {
          category: "content",
          title: "प्रोडक्ट फ़ोटो क्लाइंट की ओर से",
          detail: "उत्पादों की फ़ोटो क्लाइंट स्वयं देंगे।",
          label: "Confirmed",
          quote: "प्रोडक्ट की फ़ोटो हम खुद देंगे",
          impactWeight: 7,
        },
      ],
      resolvedVaguePhrases: [
        {
          phrase: "सरल",
          confirmedMeaning: "सिर्फ़ WhatsApp ऑर्डर और कैश ऑन डिलीवरी (ऑनलाइन पेमेंट अभी नहीं)।",
          quote: "सिर्फ़ WhatsApp पर ऑर्डर और कैश ऑन डिलीवरी चाहिए, ऑनलाइन पेमेंट अभी नहीं",
        },
        {
          phrase: "जल्द से जल्द",
          confirmedMeaning: "25 मई तक वेबसाइट तैयार करनी है।",
          quote: "25 मई तक वेबसाइट तैयार चाहिए",
        },
      ],
      contradictions: [],
      updatedQuestions: [
        {
          question: "आपका अनुमानित बजट और कुल उत्पादों की संख्या लगभग कितनी है?",
          impactArea: "Cost",
          impactScore: 8,
          impactReason: "बजट से सही टेम्पलेट और समय तय होगा।",
        },
      ],
    },
  },
  {
    id: "gujarati-studio",
    label: "Gujarati Request (Farsan / Bakery)",
    badge: "ગુજરાતી · Original quotes kept",
    languageLabel: "ગુજરાતી (Gujarati)",
    template: "website",
    sourceText:
      "અમારી ફરસાણ અને બેકરીની દુકાન માટે એક સરળ ઓનલાઈન સ્ટોર બનાવવો છે. ગ્રાહકો ફોનથી ઓર્ડર આપી શકે અને કામ ઝડપથી પૂરું થાય તે જરૂરી છે.",
    suggestedReply:
      "અમારે કાર્ટ અને UPI પેમેન્ટ સાથે સંપૂર્ણ સ્ટોર જોઈએ છે. 15 જૂન સુધીમાં લોન્ચ કરવું છે અને પ્રોડક્ટના ફોટા અમે મોકલી આપીશું.",
    payload: {
      detectedLanguage: "gu",
      confirmedProjectSummary:
        "ફરસાણ અને બેકરીની દુકાન માટે ફોન-ફ્રેન્ડલી ઓનલાઈન સ્ટોર.",
      points: [
        {
          category: "deliverables",
          title: "ફરસાણ અને બેકરીનો ઓનલાઈન સ્ટોર",
          detail: "ફરસાણ અને બેકરીની દુકાન માટે ઓનલાઈન સ્ટોર બનાવવો.",
          label: "Confirmed",
          quote: "અમારી ફરસાણ અને બેકરીની દુકાન માટે એક સરળ ઓનલાઈન સ્ટોર",
          impactWeight: 9,
        },
        {
          category: "features",
          title: "ફોન પરથી ઓર્ડરની સુવિધા",
          detail: "ગ્રાહકો મોબાઇલ ફોન પરથી ઓર્ડર આપી શકે.",
          label: "Confirmed",
          quote: "ગ્રાહકો ફોનથી ઓર્ડર આપી શકે",
          impactWeight: 8,
        },
        {
          category: "features",
          title: "'સરળ' સ્ટોરની વ્યાખ્યા (પેમેન્ટ અને કાર્ટ)",
          detail:
            "ગ્રાહકે 'સરળ' લખ્યું છે — ઓનલાઈન પેમેન્ટ/કાર્ટ જોઈએ છે કે ફક્ત ઓર્ડર ફોર્મ તે સ્પષ્ટ નથી.",
          label: "Unclear",
          quote: "સરળ",
          impactWeight: 10,
        },
        {
          category: "content",
          title: "પ્રોડક્ટના ફોટા અને ભાવની યાદી",
          detail: "ફોટા, ભાવ અને વિગતો તૈયાર છે કે નહીં તે લખેલું નથી.",
          label: "Missing",
          quote: null,
          impactWeight: 7,
        },
        {
          category: "dates",
          title: "ડિલિવરી તારીખ ('ઝડપથી')",
          detail: "'ઝડપથી' લખ્યું છે પરંતુ ચોક્કસ લોન્ચ તારીખ આપી નથી.",
          label: "Unclear",
          quote: "ઝડપથી",
          impactWeight: 9,
        },
        {
          category: "budget",
          title: "બજેટ અને પ્રોડક્ટની સંખ્યા",
          detail: "અંદાજિત બજેટ અને કુલ કેટલી પ્રોડક્ટ ઉમેરવી છે તે જણાવેલ નથી.",
          label: "Missing",
          quote: null,
          impactWeight: 9,
        },
        {
          category: "responsibilities",
          title: "ડોમેન, હોસ્ટિંગ અને મંજૂરી જવાબદારી",
          detail: "ડોમેન, હોસ્ટિંગ અને અંતિમ મંજૂરી કોણ આપશે તે નક્કી નથી.",
          label: "Missing",
          quote: null,
          impactWeight: 7,
        },
        {
          category: "definitionOfDone",
          title: "લોન્ચ અને ટેસ્ટિંગની મંજૂરી",
          detail: "અંતિમ સ્વીકૃતિ માટે ટેસ્ટ ઓર્ડર કે QA શરતો લખેલી નથી.",
          label: "Missing",
          quote: null,
          impactWeight: 6,
        },
      ],
      vagueWords: [
        {
          phrase: "સરળ",
          quote: "સરળ",
          options: [
            "ફક્ત પ્રોડક્ટ કેટલોગ અને WhatsApp/ફોર્મ ઓર્ડર (ઓનલાઇન પેમેન્ટ વિના)",
            "સંપૂર્ણ કાર્ટ, ચેકઆઉટ અને UPI/કાર્ડ પેમેન્ટ સાથે ઓનલાઇન સ્ટોર",
          ],
          linkedPointTitle: "'સરળ' સ્ટોરની વ્યાખ્યા (પેમેન્ટ અને કાર્ટ)",
        },
        {
          phrase: "ઝડપથી",
          quote: "ઝડપથી",
          options: [
            "2 અઠવાડિયામાં પ્રાથમિક (MVP) વર્ઝન લાઇવ",
            "4 અઠવાડિયામાં સંપૂર્ણ ટેસ્ટિંગ સાથે ફાઇનલ ડિલિવરી",
          ],
          linkedPointTitle: "ડિલિવરી તારીખ ('ઝડપથી')",
        },
      ],
      questions: [
        {
          question:
            "શું તમને કાર્ટ અને UPI/કાર્ડ ઓનલાઈન પેમેન્ટ જોઈએ છે, કે માત્ર WhatsApp/ઓર્ડર ફોર્મ?",
          impactArea: "Cost & Time",
          impactScore: 10,
          impactReason: "ઓનલાઈન પેમેન્ટ અને શિપિંગ લોજિકથી સમય અને ખર્ચ બંને વધે છે.",
        },
        {
          question: "'ઝડપથી' ને બદલે વેબસાઈટ લોન્ચ કરવાની ચોક્કસ તારીખ કઈ છે?",
          impactArea: "Time",
          impactScore: 9,
          impactReason: "ચોક્કસ તારીખથી ડેવલપમેન્ટ પ્લાન નક્કી થાય છે.",
        },
        {
          question: "તમારું અંદાજિત બજેટ અને સ્ટોરમાં આશરે કેટલી વસ્તુઓ (આઇટમ) હશે?",
          impactArea: "Cost",
          impactScore: 9,
          impactReason: "યોગ્ય ટેક્નોલોજી અને સેટઅપ સમય નક્કી કરવા માટે જરૂરી છે.",
        },
        {
          question: "પ્રોડક્ટના ફોટા, ભાવની યાદી અને ડોમેન તમે આપશો કે અમારે તૈયાર કરવાનું રહેશે?",
          impactArea: "Time",
          impactScore: 7,
          impactReason: "ફોટા અને માહિતી સમયસર ન મળે તો લોન્ચ મોડું થઈ શકે છે.",
        },
        {
          question: "ફાઇનલ હેન્ડઓવર પહેલાં કયા ટેસ્ટ (જેમ કે લાઇવ ટેસ્ટ ઓર્ડર) પાસ થવા જરૂરી છે?",
          impactArea: "Scope",
          impactScore: 6,
          impactReason: "છેલ્લી ઘડીના ફેરફારો ટાળવા માટે સ્પષ્ટતા મળે છે.",
        },
      ],
    },
    sampleReplyPayload: {
      detectedLanguage: "gu",
      resolvedPointTitles: [
        "'સરળ' સ્ટોરની વ્યાખ્યા (પેમેન્ટ અને કાર્ટ)",
        "ડિલિવરી તારીખ ('ઝડપથી')",
        "ફોટા, ભાવ અને ડોમેન-હોસ્ટિંગ",
      ],
      updatedOrNewPoints: [
        {
          category: "features",
          title: "કાર્ટ અને UPI પેમેન્ટ સાથે સંપૂર્ણ સ્ટોર",
          detail: "ક્લાયન્ટે કાર્ટ અને UPI પેમેન્ટ સાથે સંપૂર્ણ સ્ટોરની પુષ્ટિ કરી.",
          label: "Confirmed",
          quote: "કાર્ટ અને UPI પેમેન્ટ સાથે સંપૂર્ણ સ્ટોર જોઈએ છે",
          impactWeight: 10,
        },
        {
          category: "dates",
          title: "15 જૂન લોન્ચ તારીખ",
          detail: "15 જૂન સુધીમાં લોન્ચ કરવાનું નક્કી થયું છે.",
          label: "Confirmed",
          quote: "15 જૂન સુધીમાં લોન્ચ કરવું છે",
          impactWeight: 9,
        },
        {
          category: "content",
          title: "પ્રોડક્ટના ફોટા ક્લાયન્ટ આપશે",
          detail: "ફોટા ક્લાયન્ટ મોકલી આપશે.",
          label: "Confirmed",
          quote: "પ્રોડક્ટના ફોટા અમે મોકલી આપીશું",
          impactWeight: 7,
        },
      ],
      resolvedVaguePhrases: [
        {
          phrase: "સરળ",
          confirmedMeaning: "કાર્ટ અને UPI પેમેન્ટ સાથે સંપૂર્ણ સ્ટોર.",
          quote: "કાર્ટ અને UPI પેમેન્ટ સાથે સંપૂર્ણ સ્ટોર જોઈએ છે",
        },
        {
          phrase: "ઝડપથી",
          confirmedMeaning: "15 જૂન સુધીમાં લોન્ચ.",
          quote: "15 જૂન સુધીમાં લોન્ચ કરવું છે",
        },
      ],
      contradictions: [],
      updatedQuestions: [
        {
          question: "તમારું અંદાજિત બજેટ અને કુલ પ્રોડક્ટની સંખ્યા જણાવી શકશો?",
          impactArea: "Cost",
          impactScore: 8,
          impactReason: "સચોટ કોટેશન માટે જરૂરી છે.",
        },
      ],
    },
  },
];

export function instantiateSampleAnalysis(preset: SamplePreset): AnalysisData {
  const verifiedPoints = mergeChecklistPoints(
    verifyPoints(preset.payload.points, preset.sourceText, "initial", preset.id),
    preset.template
  );
  const vagueWords = buildVagueWords(
    preset.payload.vagueWords,
    verifiedPoints,
    preset.sourceText
  );
  const questions = rankAndLimitQuestions(
    preset.payload.questions.map((q) => ({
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

  return {
    requestId: `sample-${preset.id}`,
    sourceText: preset.sourceText,
    template: preset.template,
    detectedLanguage: preset.payload.detectedLanguage,
    isDemo: true,
    demoLabel: `Sample Demo (${preset.languageLabel})`,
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
}

/**
 * Provides deterministic demo reply analysis when running without an API key
 * on one of the built-in samples (or a generic safe fallback for custom demo replies).
 */
export function buildDemoReplyPayload(
  current: AnalysisData,
  replyText: string
): AIReplyUpdatePayload {
  const matchingPreset = SAMPLE_PRESETS.find(
    (s) => s.sourceText.trim() === current.sourceText.trim()
  );

  if (
    matchingPreset &&
    replyText.trim() === matchingPreset.suggestedReply.trim()
  ) {
    return matchingPreset.sampleReplyPayload;
  }

  // Safe local extraction from the reply without inventing anything:
  // If the user enters a custom reply in Demo mode, verify what sentences exist verbatim
  // and flag common timeline/budget patterns transparently as Unclear or Confirmed only when unambiguous.
  const sentences = replyText
    .split(/(?<=[.!?।\n])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 4);

  const updatedOrNewPoints: AIReplyUpdatePayload["updatedOrNewPoints"] = [];
  const contradictions: AIReplyUpdatePayload["contradictions"] = [];
  const resolvedVaguePhrases: AIReplyUpdatePayload["resolvedVaguePhrases"] = [];

  for (const sentence of sentences.slice(0, 4)) {
    const hasBudget = /([$₹€£]\s?\d+|budget|rupees|rs\.?|बजट|બજેટ)/i.test(sentence);
    const hasDate = /(\d+\s*(days?|weeks?|months?|सप्ताह|अઠવાડિયા)|may|june|july|aug|sep|oct|nov|dec|मई|जून|જૂન|\d{1,2}\/\d{1,2})/i.test(
      sentence
    );
    const hasNoPayment = /(no online payment|whatsapp|cash on delivery|inquiry only|पेमेंट नहीं|પેમેન્ટ વિના)/i.test(
      sentence
    );
    const hasCheckout = /(stripe|upi|razorpay|card|checkout|payment|कार्ट|પેમેન્ટ)/i.test(
      sentence
    );
    const hasAssets = /(photos|copy|images|logo|content|फ़ोटो|ફોટા)/i.test(sentence);

    if (hasBudget) {
      updatedOrNewPoints.push({
        category: "budget",
        title: "Budget detail from client reply",
        detail: sentence,
        label: "Confirmed",
        quote: sentence,
        impactWeight: 9,
      });
    } else if (hasDate) {
      updatedOrNewPoints.push({
        category: "dates",
        title: "Timeline update from client reply",
        detail: sentence,
        label: "Confirmed",
        quote: sentence,
        impactWeight: 9,
      });
      const prevAsap = current.points.find(
        (p) => p.category === "dates" && /asap/i.test(p.quote ?? "")
      );
      if (prevAsap && /weeks?|month|\d{1,2}/i.test(sentence)) {
        contradictions.push({
          topic: "Timeline clarification vs. ASAP",
          previousStatement: prevAsap.detail,
          previousQuote: prevAsap.quote,
          newStatement: sentence,
          newQuote: sentence,
          severity: "medium",
          explanation:
            "Initial message asked for ASAP, whereas the reply sets a specific timeframe.",
        });
      }
    } else if (hasNoPayment || hasCheckout) {
      updatedOrNewPoints.push({
        category: "features",
        title: "Ordering & payment preference",
        detail: sentence,
        label: "Confirmed",
        quote: sentence,
        impactWeight: 10,
      });
      const simpleVague = current.vagueWords.find(
        (v) => !v.resolvedByClient && /(simple|सरल|સરળ)/i.test(v.phrase)
      );
      if (simpleVague) {
        resolvedVaguePhrases.push({
          phrase: simpleVague.phrase,
          confirmedMeaning: sentence,
          quote: sentence,
        });
      }
    } else if (hasAssets) {
      updatedOrNewPoints.push({
        category: "content",
        title: "Content & asset readiness",
        detail: sentence,
        label: "Confirmed",
        quote: sentence,
        impactWeight: 7,
      });
    } else {
      updatedOrNewPoints.push({
        category: "features",
        title: "Additional note from reply",
        detail: sentence,
        label: "Unclear",
        quote: sentence,
        impactWeight: 5,
      });
    }
  }

  return {
    detectedLanguage: current.detectedLanguage,
    resolvedPointTitles: [],
    updatedOrNewPoints,
    resolvedVaguePhrases,
    contradictions,
    updatedQuestions: current.questions.slice(0, 3).map((q) => ({
      question: q.question,
      impactArea: q.impactArea,
      impactScore: q.impactScore,
      impactReason: q.impactReason,
    })),
  };
}
