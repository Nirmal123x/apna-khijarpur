const ALLOWED_THEMES = ["dark", "light"];
const ALLOWED_THEME_TEMPLATES = [
  "classic",
  "luxury",
  "royal",
  "nature",
  "sapphire",
  "emerald",
];
const ALLOWED_LAYOUT_STYLES = [
  "classic",
  "architectural",
  "haveli",
  "neo-brutal",
  "floating-glass",
  "bento-frame",
];
const ALLOWED_OUTLINE_STYLES = ["soft", "double", "glow", "bold", "dashed"];
const ALLOWED_FONT_PRESETS = ["heritage", "editorial", "modern"];

function pickAllowed(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

function normalizeSiteSettings(settings = {}) {
  return {
    ...settings,
    defaultTheme: pickAllowed(settings.defaultTheme, ALLOWED_THEMES, "dark"),
    themeTemplate: pickAllowed(
      settings.themeTemplate,
      ALLOWED_THEME_TEMPLATES,
      "classic"
    ),
    layoutStyle: pickAllowed(
      settings.layoutStyle,
      ALLOWED_LAYOUT_STYLES,
      "classic"
    ),
    outlineStyle: pickAllowed(
      settings.outlineStyle,
      ALLOWED_OUTLINE_STYLES,
      "soft"
    ),
    fontPreset: pickAllowed(
      settings.fontPreset,
      ALLOWED_FONT_PRESETS,
      "heritage"
    ),
  };
}

module.exports = {
  ALLOWED_THEMES,
  ALLOWED_THEME_TEMPLATES,
  ALLOWED_LAYOUT_STYLES,
  ALLOWED_OUTLINE_STYLES,
  ALLOWED_FONT_PRESETS,
  normalizeSiteSettings,
};
