/**
 * Browser Web Speech API helpers for Gemini voice input (STT) and read-aloud (TTS).
 * Free built-in browser features only — zero external APIs or paid services.
 */

export const VOICE_PRESETS = [
  {
    id: "warm",
    emoji: "👩",
    label: "मीठी और साफ़",
    labelEn: "Warm & Clear",
    hint: "आराम से और साफ़ सुनने के लिए",
    rate: 0.92,
    pitch: 1.12,
    genderHint: "female",
    sampleText: "नमस्ते! अपना खिजरपुर में आपका स्वागत है। यह मीठी और साफ़ आवाज़ है।",
  },
  {
    id: "calm",
    emoji: "👨",
    label: "गहरी और शांत",
    labelEn: "Calm & Deep",
    hint: "गंभीर और शांत आवाज़",
    rate: 0.9,
    pitch: 0.84,
    genderHint: "male",
    sampleText: "नमस्ते! अपना खिजरपुर में आपका स्वागत है। यह गहरी और शांत आवाज़ है।",
  },
  {
    id: "slow",
    emoji: "🐢",
    label: "धीमी (बुज़ुर्गों हेतु)",
    labelEn: "Slow & Easy",
    hint: "धीरे-धीरे और बिल्कुल साफ़ पढ़ने के लिए",
    rate: 0.76,
    pitch: 0.98,
    genderHint: "any",
    sampleText: "नमस्ते। अपना खिजरपुर। यह धीरे-धीरे पढ़ने वाली आसान आवाज़ है।",
  },
  {
    id: "brisk",
    emoji: "⚡",
    label: "तेज़ और चुस्त",
    labelEn: "Brisk & Lively",
    hint: "जल्दी जानकारी सुनने के लिए",
    rate: 1.1,
    pitch: 1.04,
    genderHint: "any",
    sampleText: "नमस्ते! अपना खिजरपुर पोर्टल से जानकारी तेज़ी से सुनें।",
  },
];

const FEMALE_VOICE_HINTS = /female|woman|swara|lekha|kalpana|aditi|neerja|heera|kavya|ananya|samantha|zira|karen|veena/i;
const MALE_VOICE_HINTS = /\bmale\b|\bman\b|madhur|prabhat|hemant|rishi|aarav|daniel|david|mark|alex|ravi/i;

export function getVoicePreset(presetId = "warm") {
  return VOICE_PRESETS.find((preset) => preset.id === presetId) || VOICE_PRESETS[0];
}

export function getSpeechRecognitionConstructor() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported() {
  return Boolean(getSpeechRecognitionConstructor());
}

export function isSpeechSynthesisSupported() {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance !== "undefined"
  );
}

export function getVoiceLangCode(language = "en") {
  return language === "hi" ? "hi-IN" : "en-IN";
}

export function stripMarkdownForSpeech(text = "") {
  return String(text || "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^[-*•]\s+/gm, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function getRelevantVoices(voices = []) {
  if (!Array.isArray(voices)) return [];
  return voices.filter((voice) => {
    const lang = String(voice?.lang || "").toLowerCase();
    return lang.startsWith("hi") || lang === "en-in";
  });
}

export function pickPreferredVoice(voices = [], langCode = "en-IN", genderHint = "any") {
  if (!Array.isArray(voices) || !voices.length) return null;
  const normalized = String(langCode || "en-IN").toLowerCase();
  const baseLang = normalized.split("-")[0];

  const exactPool = voices.filter((voice) => String(voice.lang || "").toLowerCase() === normalized);
  const basePool = voices.filter((voice) => String(voice.lang || "").toLowerCase().startsWith(baseLang));
  const pool = exactPool.length ? exactPool : basePool;

  if (!pool.length) return null;

  if (genderHint === "female") {
    const female = pool.find((voice) => FEMALE_VOICE_HINTS.test(String(voice.name || "")));
    if (female) return female;
  } else if (genderHint === "male") {
    const male = pool.find((voice) => MALE_VOICE_HINTS.test(String(voice.name || "")));
    if (male) return male;
  }

  return pool[0] || null;
}

export function configureUtterance(utterance, { presetId = "warm", voiceURI = "", voices = [], langCode = "hi-IN" } = {}) {
  if (!utterance) return null;
  const preset = getVoicePreset(presetId);
  utterance.lang = langCode;
  utterance.rate = preset.rate;
  utterance.pitch = preset.pitch;

  let chosen = null;
  if (voiceURI && Array.isArray(voices)) {
    chosen = voices.find((voice) => voice.voiceURI === voiceURI) || null;
  }
  if (!chosen) {
    chosen = pickPreferredVoice(voices, langCode, preset.genderHint);
  }
  if (chosen) {
    utterance.voice = chosen;
  }
  return preset;
}
