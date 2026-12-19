/**
 * Browser Web Speech API helpers for Gemini voice input (STT) and read-aloud (TTS).
 * Zero external dependencies; gracefully degrades when unsupported.
 */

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

export function pickPreferredVoice(voices = [], langCode = "en-IN") {
  if (!Array.isArray(voices) || !voices.length) return null;
  const normalized = String(langCode || "en-IN").toLowerCase();
  const baseLang = normalized.split("-")[0];

  return (
    voices.find((voice) => String(voice.lang || "").toLowerCase() === normalized) ||
    voices.find((voice) => String(voice.lang || "").toLowerCase().startsWith(baseLang)) ||
    null
  );
}
