import { createContext, useCallback, useContext, useEffect, useState } from "react";

const FONT_SIZE_KEY = "apna-khijarpur-font-size";
const HIGH_CONTRAST_KEY = "apna-khijarpur-high-contrast";
const VOICE_PRESET_KEY = "apna-khijarpur-voice-preset";
const VOICE_URI_KEY = "apna-khijarpur-voice-uri";
const MIN_FONT_SIZE = 18;
const MAX_FONT_SIZE = 24;
const STEP = 2;

const ALLOWED_PRESETS = new Set(["warm", "calm", "slow", "brisk"]);

const AccessibilityContext = createContext({
  fontSize: MIN_FONT_SIZE,
  increaseFont: () => {},
  decreaseFont: () => {},
  resetFont: () => {},
  canDecrease: false,
  canIncrease: true,
  highContrast: false,
  toggleHighContrast: () => {},
  voicePreset: "warm",
  setVoicePreset: () => {},
  voiceURI: "",
  setVoiceURI: () => {},
  availableVoices: [],
});

function readFontSize() {
  try {
    const raw = Number(localStorage.getItem(FONT_SIZE_KEY));
    if (Number.isFinite(raw) && raw >= MIN_FONT_SIZE && raw <= MAX_FONT_SIZE) {
      return raw;
    }
  } catch {
    // Ignore storage failures in restricted browsing modes
  }
  return MIN_FONT_SIZE;
}

function readHighContrast() {
  try {
    return localStorage.getItem(HIGH_CONTRAST_KEY) === "true";
  } catch {
    return false;
  }
}

function readVoicePreset() {
  try {
    const saved = localStorage.getItem(VOICE_PRESET_KEY);
    return saved && ALLOWED_PRESETS.has(saved) ? saved : "warm";
  } catch {
    return "warm";
  }
}

function readVoiceURI() {
  try {
    return localStorage.getItem(VOICE_URI_KEY) || "";
  } catch {
    return "";
  }
}

export function AccessibilityProvider({ children }) {
  const [fontSize, setFontSize] = useState(readFontSize);
  const [highContrast, setHighContrast] = useState(readHighContrast);
  const [voicePreset, setVoicePresetState] = useState(readVoicePreset);
  const [voiceURI, setVoiceURIState] = useState(readVoiceURI);
  const [availableVoices, setAvailableVoices] = useState([]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--ak-base-font", `${fontSize}px`);
    root.style.fontSize = `${fontSize}px`;
    try {
      localStorage.setItem(FONT_SIZE_KEY, String(fontSize));
    } catch {
      // Ignore storage errors
    }
  }, [fontSize]);

  useEffect(() => {
    const root = document.documentElement;
    if (highContrast) {
      root.dataset.highContrast = "true";
    } else {
      delete root.dataset.highContrast;
    }
    try {
      localStorage.setItem(HIGH_CONTRAST_KEY, String(highContrast));
    } catch {
      // Ignore storage errors
    }
  }, [highContrast]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return undefined;
    const synth = window.speechSynthesis;

    function loadVoices() {
      try {
        setAvailableVoices(synth.getVoices() || []);
      } catch {
        setAvailableVoices([]);
      }
    }

    loadVoices();
    if (typeof synth.addEventListener === "function") {
      synth.addEventListener("voiceschanged", loadVoices);
      return () => synth.removeEventListener("voiceschanged", loadVoices);
    }
    return undefined;
  }, []);

  const setVoicePreset = useCallback((nextId) => {
    if (!ALLOWED_PRESETS.has(nextId)) return;
    setVoicePresetState(nextId);
    try {
      localStorage.setItem(VOICE_PRESET_KEY, nextId);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setVoiceURI = useCallback((nextUri) => {
    const clean = String(nextUri || "");
    setVoiceURIState(clean);
    try {
      localStorage.setItem(VOICE_URI_KEY, clean);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const increaseFont = useCallback(() => {
    setFontSize((current) => Math.min(MAX_FONT_SIZE, current + STEP));
  }, []);

  const decreaseFont = useCallback(() => {
    setFontSize((current) => Math.max(MIN_FONT_SIZE, current - STEP));
  }, []);

  const resetFont = useCallback(() => {
    setFontSize(MIN_FONT_SIZE);
  }, []);

  const toggleHighContrast = useCallback(() => {
    setHighContrast((current) => !current);
  }, []);

  return (
    <AccessibilityContext.Provider
      value={{
        fontSize,
        increaseFont,
        decreaseFont,
        resetFont,
        canDecrease: fontSize > MIN_FONT_SIZE,
        canIncrease: fontSize < MAX_FONT_SIZE,
        highContrast,
        toggleHighContrast,
        voicePreset,
        setVoicePreset,
        voiceURI,
        setVoiceURI,
        availableVoices,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  return useContext(AccessibilityContext);
}
