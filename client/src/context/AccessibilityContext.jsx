import { createContext, useCallback, useContext, useEffect, useState } from "react";

const FONT_SIZE_KEY = "apna-khijarpur-font-size";
const HIGH_CONTRAST_KEY = "apna-khijarpur-high-contrast";
const MIN_FONT_SIZE = 18;
const MAX_FONT_SIZE = 24;
const STEP = 2;

const AccessibilityContext = createContext({
  fontSize: MIN_FONT_SIZE,
  increaseFont: () => {},
  decreaseFont: () => {},
  resetFont: () => {},
  canDecrease: false,
  canIncrease: true,
  highContrast: false,
  toggleHighContrast: () => {},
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

export function AccessibilityProvider({ children }) {
  const [fontSize, setFontSize] = useState(readFontSize);
  const [highContrast, setHighContrast] = useState(readHighContrast);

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
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  return useContext(AccessibilityContext);
}
