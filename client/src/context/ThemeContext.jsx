import { createContext, useContext, useEffect, useState } from "react";
import { useSiteSettings } from "./SiteSettingsContext";

const ThemeContext = createContext({
  theme: "dark",
  isDark: true,
  toggleTheme: () => {},
  themeTemplate: "classic",
  setThemeTemplate: () => {},
});

const THEME_STORAGE_KEY = "apna-khijarpur-theme";
const TEMPLATE_STORAGE_KEY = "apna-khijarpur-theme-template";

export const THEME_TEMPLATE_OPTIONS = [
  { value: "classic", label: "Classic Village" },
  { value: "luxury", label: "Luxurious Gold" },
  { value: "royal", label: "Royal Heritage" },
  { value: "nature", label: "Nature Green" },
];

function readStoredValue(key, allowedValues) {
  try {
    const value = localStorage.getItem(key);
    return allowedValues.includes(value) ? value : null;
  } catch {
    return null;
  }
}

export function ThemeProvider({ children }) {
  const { settings } = useSiteSettings();
  const storedTheme = readStoredValue(THEME_STORAGE_KEY, ["dark", "light"]);
  const storedTemplate = readStoredValue(
    TEMPLATE_STORAGE_KEY,
    THEME_TEMPLATE_OPTIONS.map((option) => option.value)
  );

  const [theme, setTheme] = useState(() => {
    return storedTheme || "dark";
  });
  const [themeTemplate, setThemeTemplateState] = useState(() => storedTemplate || "classic");
  const [themePreferenceSaved, setThemePreferenceSaved] = useState(Boolean(storedTheme));
  const [templatePreferenceSaved, setTemplatePreferenceSaved] = useState(Boolean(storedTemplate));

  useEffect(() => {
    if (!themePreferenceSaved && ["dark", "light"].includes(settings.defaultTheme)) {
      setTheme(settings.defaultTheme);
    }
  }, [settings.defaultTheme, themePreferenceSaved]);

  useEffect(() => {
    if (
      !templatePreferenceSaved &&
      THEME_TEMPLATE_OPTIONS.some((option) => option.value === settings.themeTemplate)
    ) {
      setThemeTemplateState(settings.themeTemplate);
    }
  }, [settings.themeTemplate, templatePreferenceSaved]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.dataset.themeTemplate = themeTemplate;

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      const colors = {
        classic: theme === "dark" ? "#11100d" : "#40532b",
        luxury: theme === "dark" ? "#090806" : "#f7f1e4",
        royal: theme === "dark" ? "#160b16" : "#f5edf2",
        nature: theme === "dark" ? "#0b1410" : "#edf3ea",
      };
      metaTheme.setAttribute("content", colors[themeTemplate] || colors.classic);
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, [theme, themeTemplate]);

  function toggleTheme() {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors in restricted browsing modes
      }
      return next;
    });
    setThemePreferenceSaved(true);
  }

  function setThemeTemplate(template) {
    if (!THEME_TEMPLATE_OPTIONS.some((option) => option.value === template)) return;
    setThemeTemplateState(template);
    setTemplatePreferenceSaved(true);
    try {
      localStorage.setItem(TEMPLATE_STORAGE_KEY, template);
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === "dark",
        toggleTheme,
        themeTemplate,
        setThemeTemplate,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
