import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useSiteSettings } from "./SiteSettingsContext";

const THEME_STORAGE_KEY = "apna-khijarpur-theme";
const TEMPLATE_STORAGE_KEY = "apna-khijarpur-theme-template";
const LAYOUT_STORAGE_KEY = "apna-khijarpur-layout-style";
const OUTLINE_STORAGE_KEY = "apna-khijarpur-outline-style";
const FONT_STORAGE_KEY = "apna-khijarpur-font-preset";

export const THEME_TEMPLATE_OPTIONS = [
  {
    value: "classic",
    label: "Classic Village",
    swatches: ["#40532b", "#d4af6a", "#e68a2e"],
  },
  {
    value: "luxury",
    label: "Luxurious Gold",
    swatches: ["#0d0a06", "#e0bc72", "#b6802e"],
  },
  {
    value: "royal",
    label: "Royal Heritage",
    swatches: ["#4c1e34", "#d2a3b5", "#e6c98b"],
  },
  {
    value: "nature",
    label: "Nature Green",
    swatches: ["#1b3221", "#91b687", "#d1a062"],
  },
  {
    value: "sapphire",
    label: "Sapphire Palace",
    swatches: ["#0b1930", "#6aa9f0", "#e2c47d"],
  },
  {
    value: "emerald",
    label: "Emerald Obsidian",
    swatches: ["#081713", "#34d399", "#e0c47e"],
  },
];

export const LAYOUT_STYLE_OPTIONS = [
  {
    value: "classic",
    label: "Classic Heritage",
    labelHi: "क्लासिक हेरिटेज",
    description: "Balanced rounded cards, warm aurora hero, soft elevation.",
  },
  {
    value: "architectural",
    label: "Architectural Editorial",
    labelHi: "आर्किटेक्चरल एडिटर",
    description: "Sharp 0–4px corners, Swiss hairline rules, blueprint grid.",
  },
  {
    value: "haveli",
    label: "Royal Haveli Arch",
    labelHi: "रॉयल हवेली आर्च",
    description: "Arched palace crowns, double gilded frames, serif majesty.",
  },
  {
    value: "neo-brutal",
    label: "Bold Poster Outline",
    labelHi: "बोल्ड पोस्टर आउटलाइन",
    description: "Chunky solid ink borders, crisp offset shadows, punchy look.",
  },
  {
    value: "floating-glass",
    label: "Floating Island Glass",
    labelHi: "फ्लोटिंग ग्लास",
    description: "Detached pill navbar, translucent capsules, luminous blur.",
  },
  {
    value: "bento-frame",
    label: "Bento Grid Studio",
    labelHi: "बेंटो ग्रिड स्टूडियो",
    description: "Modular engineering panels with crisp crosshair corners.",
  },
];

export const OUTLINE_STYLE_OPTIONS = [
  { value: "soft", label: "Soft Hairline", labelHi: "सॉफ्ट लाइन" },
  { value: "double", label: "Double Engraved", labelHi: "डबल फ्रेम" },
  { value: "glow", label: "Luminous Glow", labelHi: "ग्लोइंग रिम" },
  { value: "bold", label: "Bold Ink", labelHi: "बोल्ड बॉर्डर" },
  { value: "dashed", label: "Artisan Dashed", labelHi: "डैश्ड बॉर्डर" },
];

export const FONT_PRESET_OPTIONS = [
  { value: "heritage", label: "Heritage Pair", labelHi: "हेरिटेज फॉन्ट" },
  { value: "editorial", label: "Editorial Serif", labelHi: "एडिटोरियल सेरिफ" },
  { value: "modern", label: "Modern Sans", labelHi: "मॉडर्न सैन्स" },
];

export const FULL_LOOK_PRESETS = [
  {
    id: "classic-khijarpur",
    name: "Classic Khijarpur",
    nameHi: "क्लासिक खिजरपुर",
    tagline: "Warm sunset village elegance",
    theme: "dark",
    themeTemplate: "classic",
    layoutStyle: "classic",
    outlineStyle: "soft",
    fontPreset: "heritage",
    preview: { bg: "#17140f", surface: "#242018", accent: "#d4af6a", border: "#665536", radius: "14px" },
  },
  {
    id: "royal-haveli",
    name: "Royal Haveli Gold",
    nameHi: "रॉयल हवेली गोल्ड",
    tagline: "Rajasthan arched palace double-frame",
    theme: "dark",
    themeTemplate: "luxury",
    layoutStyle: "haveli",
    outlineStyle: "double",
    fontPreset: "editorial",
    preview: { bg: "#090806", surface: "#1c160e", accent: "#e8c982", border: "#c49642", radius: "22px 22px 8px 8px" },
  },
  {
    id: "architectural-print",
    name: "Architectural Journal",
    nameHi: "आर्किटेक्चरल जर्नल",
    tagline: "Ultra-sharp light editorial lines",
    theme: "light",
    themeTemplate: "luxury",
    layoutStyle: "architectural",
    outlineStyle: "soft",
    fontPreset: "editorial",
    preview: { bg: "#f7f1e4", surface: "#ffffff", accent: "#8c6424", border: "#4d3c22", radius: "0px" },
  },
  {
    id: "liquid-glass",
    name: "Liquid Sunset Glass",
    nameHi: "लिक्विड ग्लास",
    tagline: "Floating pill bar & glowing capsules",
    theme: "dark",
    themeTemplate: "royal",
    layoutStyle: "floating-glass",
    outlineStyle: "glow",
    fontPreset: "modern",
    preview: { bg: "#170b17", surface: "#2a1627", accent: "#e6c98b", border: "#d2a3b5", radius: "999px" },
  },
  {
    id: "bold-poster",
    name: "Bold Village Poster",
    nameHi: "बोल्ड विलेज पोस्टर",
    tagline: "Thick ink outlines & crisp shadows",
    theme: "light",
    themeTemplate: "nature",
    layoutStyle: "neo-brutal",
    outlineStyle: "bold",
    fontPreset: "modern",
    preview: { bg: "#edf3ea", surface: "#ffffff", accent: "#2f5727", border: "#182115", radius: "8px", shadow: "4px 4px 0 #182115" },
  },
  {
    id: "emerald-bento",
    name: "Emerald Bento Studio",
    nameHi: "एमरल्ड बेंटो स्टूडियो",
    tagline: "Crosshair modular dark dashboard",
    theme: "dark",
    themeTemplate: "emerald",
    layoutStyle: "bento-frame",
    outlineStyle: "glow",
    fontPreset: "modern",
    preview: { bg: "#071410", surface: "#0e221b", accent: "#34d399", border: "#2f9f78", radius: "10px" },
  },
];

const TEMPLATE_VALUES = THEME_TEMPLATE_OPTIONS.map((o) => o.value);
const LAYOUT_VALUES = LAYOUT_STYLE_OPTIONS.map((o) => o.value);
const OUTLINE_VALUES = OUTLINE_STYLE_OPTIONS.map((o) => o.value);
const FONT_VALUES = FONT_PRESET_OPTIONS.map((o) => o.value);

const META_THEME_COLORS = {
  classic: { dark: "#11100d", light: "#40532b" },
  luxury: { dark: "#090806", light: "#f7f1e4" },
  royal: { dark: "#160b16", light: "#f5edf2" },
  nature: { dark: "#0b1410", light: "#edf3ea" },
  sapphire: { dark: "#081326", light: "#edf3fb" },
  emerald: { dark: "#071410", light: "#ebf6f1" },
};

function readStoredValue(key, allowedValues) {
  try {
    const value = localStorage.getItem(key);
    return allowedValues.includes(value) ? value : null;
  } catch {
    return null;
  }
}

function writeStoredValue(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

const ThemeContext = createContext({
  theme: "dark",
  isDark: true,
  toggleTheme: () => {},
  setThemeMode: () => {},
  themeTemplate: "classic",
  setThemeTemplate: () => {},
  layoutStyle: "classic",
  setLayoutStyle: () => {},
  outlineStyle: "soft",
  setOutlineStyle: () => {},
  fontPreset: "heritage",
  setFontPreset: () => {},
  applyFullLook: () => {},
  resetAppearance: () => {},
  activeLookPresetId: "classic-khijarpur",
});

export function ThemeProvider({ children }) {
  const { settings } = useSiteSettings();
  const initialTheme = readStoredValue(THEME_STORAGE_KEY, ["dark", "light"]);
  const initialTemplate = readStoredValue(TEMPLATE_STORAGE_KEY, TEMPLATE_VALUES);
  const initialLayout = readStoredValue(LAYOUT_STORAGE_KEY, LAYOUT_VALUES);
  const initialOutline = readStoredValue(OUTLINE_STORAGE_KEY, OUTLINE_VALUES);
  const initialFont = readStoredValue(FONT_STORAGE_KEY, FONT_VALUES);

  const [theme, setTheme] = useState(() => initialTheme || "dark");
  const [themeTemplate, setThemeTemplateState] = useState(() => initialTemplate || "classic");
  const [layoutStyle, setLayoutStyleState] = useState(() => initialLayout || "classic");
  const [outlineStyle, setOutlineStyleState] = useState(() => initialOutline || "soft");
  const [fontPreset, setFontPresetState] = useState(() => initialFont || "heritage");

  const [savedFlags, setSavedFlags] = useState(() => ({
    theme: Boolean(initialTheme),
    template: Boolean(initialTemplate),
    layout: Boolean(initialLayout),
    outline: Boolean(initialOutline),
    font: Boolean(initialFont),
  }));

  useEffect(() => {
    if (!savedFlags.theme && ["dark", "light"].includes(settings.defaultTheme)) {
      setTheme(settings.defaultTheme);
    }
  }, [settings.defaultTheme, savedFlags.theme]);

  useEffect(() => {
    if (!savedFlags.template && TEMPLATE_VALUES.includes(settings.themeTemplate)) {
      setThemeTemplateState(settings.themeTemplate);
    }
  }, [settings.themeTemplate, savedFlags.template]);

  useEffect(() => {
    if (!savedFlags.layout && LAYOUT_VALUES.includes(settings.layoutStyle)) {
      setLayoutStyleState(settings.layoutStyle);
    }
  }, [settings.layoutStyle, savedFlags.layout]);

  useEffect(() => {
    if (!savedFlags.outline && OUTLINE_VALUES.includes(settings.outlineStyle)) {
      setOutlineStyleState(settings.outlineStyle);
    }
  }, [settings.outlineStyle, savedFlags.outline]);

  useEffect(() => {
    if (!savedFlags.font && FONT_VALUES.includes(settings.fontPreset)) {
      setFontPresetState(settings.fontPreset);
    }
  }, [settings.fontPreset, savedFlags.font]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.dataset.themeTemplate = themeTemplate;
    root.dataset.layoutStyle = layoutStyle;
    root.dataset.outlineStyle = outlineStyle;
    root.dataset.fontPreset = fontPreset;

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      const palette = META_THEME_COLORS[themeTemplate] || META_THEME_COLORS.classic;
      metaTheme.setAttribute("content", palette[theme] || palette.dark);
    }
  }, [theme, themeTemplate, layoutStyle, outlineStyle, fontPreset]);

  const setThemeMode = useCallback((mode) => {
    if (mode !== "dark" && mode !== "light") return;
    setTheme(mode);
    setSavedFlags((prev) => ({ ...prev, theme: true }));
    writeStoredValue(THEME_STORAGE_KEY, mode);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      writeStoredValue(THEME_STORAGE_KEY, next);
      return next;
    });
    setSavedFlags((prev) => ({ ...prev, theme: true }));
  }, []);

  const setThemeTemplate = useCallback((template) => {
    if (!TEMPLATE_VALUES.includes(template)) return;
    setThemeTemplateState(template);
    setSavedFlags((prev) => ({ ...prev, template: true }));
    writeStoredValue(TEMPLATE_STORAGE_KEY, template);
  }, []);

  const setLayoutStyle = useCallback((layout) => {
    if (!LAYOUT_VALUES.includes(layout)) return;
    setLayoutStyleState(layout);
    setSavedFlags((prev) => ({ ...prev, layout: true }));
    writeStoredValue(LAYOUT_STORAGE_KEY, layout);
  }, []);

  const setOutlineStyle = useCallback((outline) => {
    if (!OUTLINE_VALUES.includes(outline)) return;
    setOutlineStyleState(outline);
    setSavedFlags((prev) => ({ ...prev, outline: true }));
    writeStoredValue(OUTLINE_STORAGE_KEY, outline);
  }, []);

  const setFontPreset = useCallback((font) => {
    if (!FONT_VALUES.includes(font)) return;
    setFontPresetState(font);
    setSavedFlags((prev) => ({ ...prev, font: true }));
    writeStoredValue(FONT_STORAGE_KEY, font);
  }, []);

  const applyFullLook = useCallback((preset) => {
    if (!preset) return;
    if (preset.theme === "dark" || preset.theme === "light") {
      setTheme(preset.theme);
      writeStoredValue(THEME_STORAGE_KEY, preset.theme);
    }
    if (TEMPLATE_VALUES.includes(preset.themeTemplate)) {
      setThemeTemplateState(preset.themeTemplate);
      writeStoredValue(TEMPLATE_STORAGE_KEY, preset.themeTemplate);
    }
    if (LAYOUT_VALUES.includes(preset.layoutStyle)) {
      setLayoutStyleState(preset.layoutStyle);
      writeStoredValue(LAYOUT_STORAGE_KEY, preset.layoutStyle);
    }
    if (OUTLINE_VALUES.includes(preset.outlineStyle)) {
      setOutlineStyleState(preset.outlineStyle);
      writeStoredValue(OUTLINE_STORAGE_KEY, preset.outlineStyle);
    }
    if (FONT_VALUES.includes(preset.fontPreset)) {
      setFontPresetState(preset.fontPreset);
      writeStoredValue(FONT_STORAGE_KEY, preset.fontPreset);
    }
    setSavedFlags({
      theme: true,
      template: true,
      layout: true,
      outline: true,
      font: true,
    });
  }, []);

  const resetAppearance = useCallback(() => {
    writeStoredValue(THEME_STORAGE_KEY, null);
    writeStoredValue(TEMPLATE_STORAGE_KEY, null);
    writeStoredValue(LAYOUT_STORAGE_KEY, null);
    writeStoredValue(OUTLINE_STORAGE_KEY, null);
    writeStoredValue(FONT_STORAGE_KEY, null);
    setSavedFlags({
      theme: false,
      template: false,
      layout: false,
      outline: false,
      font: false,
    });
    setTheme(["dark", "light"].includes(settings.defaultTheme) ? settings.defaultTheme : "dark");
    setThemeTemplateState(
      TEMPLATE_VALUES.includes(settings.themeTemplate) ? settings.themeTemplate : "classic"
    );
    setLayoutStyleState(
      LAYOUT_VALUES.includes(settings.layoutStyle) ? settings.layoutStyle : "classic"
    );
    setOutlineStyleState(
      OUTLINE_VALUES.includes(settings.outlineStyle) ? settings.outlineStyle : "soft"
    );
    setFontPresetState(
      FONT_VALUES.includes(settings.fontPreset) ? settings.fontPreset : "heritage"
    );
  }, [
    settings.defaultTheme,
    settings.themeTemplate,
    settings.layoutStyle,
    settings.outlineStyle,
    settings.fontPreset,
  ]);

  const activeLookPresetId =
    FULL_LOOK_PRESETS.find(
      (preset) =>
        preset.theme === theme &&
        preset.themeTemplate === themeTemplate &&
        preset.layoutStyle === layoutStyle &&
        preset.outlineStyle === outlineStyle &&
        preset.fontPreset === fontPreset
    )?.id || "";

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === "dark",
        toggleTheme,
        setThemeMode,
        themeTemplate,
        setThemeTemplate,
        layoutStyle,
        setLayoutStyle,
        outlineStyle,
        setOutlineStyle,
        fontPreset,
        setFontPreset,
        applyFullLook,
        resetAppearance,
        activeLookPresetId,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
