export const BAKERY_SAMPLE_TEXT =
  "We need a simple online store for our bakery ASAP.";

export interface SamplePresetMeta {
  id: string;
  languageLabel: string;
  sourceText: string;
  suggestedReply: string;
}

export const SAMPLE_PRESET_META: SamplePresetMeta[] = [
  {
    id: "bakery-en",
    languageLabel: "English",
    sourceText: BAKERY_SAMPLE_TEXT,
    suggestedReply:
      "Thanks! We want full online card/UPI payments with local pickup and delivery for around 25 pastries and cakes. We need it live in 3 weeks, not next week, and we already have product photos and menu copy ready. Launch budget is around $2,500.",
  },
  {
    id: "hindi-clinic",
    languageLabel: "हिन्दी (Hindi)",
    sourceText:
      "हमें अपनी मिठाई की दुकान के लिए एक सरल ऑनलाइन ऑर्डर वेबसाइट चाहिए। ग्राहक मोबाइल से ऑर्डर कर सकें और यह काम जल्द से जल्द शुरू हो।",
    suggestedReply:
      "जी हाँ, शुरुआत में सिर्फ़ WhatsApp पर ऑर्डर और कैश ऑन डिलीवरी चाहिए, ऑनलाइन पेमेंट अभी नहीं। हमें 25 मई तक वेबसाइट तैयार चाहिए और प्रोडक्ट की फ़ोटो हम खुद देंगे।",
  },
  {
    id: "gujarati-studio",
    languageLabel: "ગુજરાતી (Gujarati)",
    sourceText:
      "અમારી ફરસાણની દુકાન માટે એક સરળ ઓનલાઈન સ્ટોર બનાવવો છે. ગ્રાહકો ફોનથી ઓર્ડર આપી શકે અને કામ ઝડપથી પૂરું થાય તે જરૂરી છે.",
    suggestedReply:
      "અમારે કાર્ટ અને UPI પેમેન્ટ સાથે સંપૂર્ણ સ્ટોર જોઈએ છે. 15 જૂન સુધીમાં લોન્ચ કરવું છે અને પ્રોડક્ટના ફોટા અમે મોકલી આપીશું.",
  },
];
