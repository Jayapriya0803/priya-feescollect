// Languages the app can be shown in (Tamil is the original). Translations: src/lang.json → public/lang/<code>.json.
export const LANGS: [code: string, name: string, english: string][] = [
  ["ta", "தமிழ்", "Tamil"], ["hi", "हिन्दी", "Hindi"], ["ml", "മലയാളം", "Malayalam"],
  ["mr", "मराठी", "Marathi"], ["te", "తెలుగు", "Telugu"], ["kn", "ಕನ್ನಡ", "Kannada"],
];
export const isLang = (v: unknown): v is string => typeof v === "string" && LANGS.some(([c]) => c === v);
