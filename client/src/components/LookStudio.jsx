import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  LayoutTemplate,
  Moon,
  Palette,
  RotateCcw,
  Sparkles,
  Square,
  Sun,
  Type,
  X,
} from "lucide-react";
import {
  FONT_PRESET_OPTIONS,
  FULL_LOOK_PRESETS,
  LAYOUT_STYLE_OPTIONS,
  OUTLINE_STYLE_OPTIONS,
  THEME_TEMPLATE_OPTIONS,
  useTheme,
} from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";

const LookStudioContext = createContext({
  isOpen: false,
  openStudio: () => {},
  closeStudio: () => {},
});

export function LookStudioProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);

  const openStudio = useCallback(() => setIsOpen(true), []);
  const closeStudio = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape" && isOpen) setIsOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <LookStudioContext.Provider value={{ isOpen, openStudio, closeStudio }}>
      {children}
    </LookStudioContext.Provider>
  );
}

export function useLookStudio() {
  return useContext(LookStudioContext);
}

function LayoutWireframe({ value }) {
  const shapeStyles = {
    classic: { radius: "8px", border: "1.5px solid currentColor", shadow: "none" },
    architectural: { radius: "0px", border: "1.5px solid currentColor", shadow: "none" },
    haveli: {
      radius: "16px 16px 4px 4px",
      border: "2px solid currentColor",
      outline: "1px solid currentColor",
      outlineOffset: "-4px",
    },
    "neo-brutal": {
      radius: "4px",
      border: "2.5px solid currentColor",
      boxShadow: "3px 3px 0 currentColor",
    },
    "floating-glass": { radius: "14px", border: "1px solid currentColor" },
    "bento-frame": { radius: "5px", border: "1.5px dashed currentColor" },
  };

  const navStyle =
    value === "floating-glass"
      ? { borderRadius: "999px", width: "86%", marginInline: "auto" }
      : { borderRadius: value === "architectural" ? "0px" : "4px", width: "100%" };

  const heroShape = shapeStyles[value] || shapeStyles.classic;

  return (
    <div
      className="wireframe-thumb opacity-85"
      style={{
        borderRadius: value === "floating-glass" ? "12px" : value === "architectural" ? "0px" : "8px",
        borderStyle: value === "bento-frame" ? "dashed" : "solid",
      }}
      aria-hidden="true"
    >
      <div className="h-2 bg-current opacity-40" style={navStyle} />
      <div
        className="h-5 w-full opacity-70"
        style={{
          borderRadius: heroShape.radius,
          border: heroShape.border,
          outline: heroShape.outline,
          outlineOffset: heroShape.outlineOffset,
          boxShadow: heroShape.boxShadow,
        }}
      />
      <div className="grid grid-cols-3 gap-1">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="h-3 border border-current opacity-50"
            style={{ borderRadius: value === "architectural" ? "0px" : value === "floating-glass" ? "999px" : "3px" }}
          />
        ))}
      </div>
    </div>
  );
}

function OutlinePreview({ value }) {
  const styles = {
    soft: { border: "1px solid currentColor", opacity: 0.7 },
    double: { border: "4px double currentColor" },
    glow: { border: "1.5px solid var(--ak-accent)", boxShadow: "0 0 12px var(--ak-glow)" },
    bold: { border: "3px solid currentColor" },
    dashed: { border: "2px dashed currentColor" },
  };
  return (
    <div
      className="h-8 w-full rounded-lg"
      style={{ backgroundColor: "rgba(128, 128, 128, 0.08)", ...(styles[value] || styles.soft) }}
      aria-hidden="true"
    />
  );
}

export function LookStudioDrawer() {
  const { isOpen, closeStudio } = useLookStudio();
  const { language, t } = useLanguage();
  const {
    theme,
    isDark,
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
  } = useTheme();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="gemini-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeStudio}
          />
          <motion.aside
            className="look-studio-drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            role="dialog"
            aria-modal="true"
            aria-label={t("lookStudioTitle")}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-luxury-gold/20">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-village-700 text-white dark:bg-luxury-gold/20 dark:text-luxury-gold">
                  <LayoutTemplate size={19} />
                </span>
                <div>
                  <h2 className="font-serif text-xl font-bold leading-tight text-village-900 dark:text-luxury-ivory">
                    {t("lookStudioTitle")}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-luxury-muted">
                    {t("lookStudioSubtitle")}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeStudio}
                className="grid h-9 w-9 place-items-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-luxury-muted dark:hover:bg-white/10"
                aria-label={t("close")}
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
              {/* Light / Dark Mode Switch */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setThemeMode("dark")}
                  className={`look-option-btn flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold ${
                    isDark ? "is-active" : ""
                  }`}
                >
                  <Moon size={15} /> {language === "hi" ? "डार्क मोड" : "Dark Mode"}
                </button>
                <button
                  type="button"
                  onClick={() => setThemeMode("light")}
                  className={`look-option-btn flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold ${
                    !isDark ? "is-active" : ""
                  }`}
                >
                  <Sun size={15} /> {language === "hi" ? "लाइट मोड" : "Light Mode"}
                </button>
              </div>

              {/* 1. One-Click Full Website Looks */}
              <section className="space-y-3">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-village-700 dark:text-luxury-gold">
                  <Sparkles size={14} /> {t("fullLookPresets")}
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {FULL_LOOK_PRESETS.map((preset) => {
                    const active = activeLookPresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyFullLook(preset)}
                        className={`look-option-btn p-2.5 text-left ${active ? "is-active" : ""}`}
                      >
                        <div
                          className="relative mb-2 flex h-12 flex-col justify-between overflow-hidden p-2"
                          style={{
                            backgroundColor: preset.preview.bg,
                            border: `1.5px solid ${preset.preview.border}`,
                            borderRadius: preset.preview.radius,
                            boxShadow: preset.preview.shadow || "none",
                          }}
                        >
                          <div className="flex items-center gap-1">
                            <span
                              className="h-1.5 w-6 rounded-full"
                              style={{ backgroundColor: preset.preview.accent }}
                            />
                            <span
                              className="ml-auto h-2 w-2 rounded-full"
                              style={{ backgroundColor: preset.preview.accent }}
                            />
                          </div>
                          <div className="flex gap-1">
                            <span
                              className="h-3 flex-1 rounded-sm"
                              style={{ backgroundColor: preset.preview.surface, border: `1px solid ${preset.preview.border}` }}
                            />
                            <span
                              className="h-3 flex-1 rounded-sm"
                              style={{ backgroundColor: preset.preview.surface, border: `1px solid ${preset.preview.border}` }}
                            />
                          </div>
                          {active && (
                            <span
                              className="absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full text-[10px]"
                              style={{ backgroundColor: preset.preview.accent, color: preset.preview.bg }}
                            >
                              <Check size={10} />
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-bold leading-tight">
                          {language === "hi" ? preset.nameHi : preset.name}
                        </p>
                        <p className="mt-0.5 text-[10px] leading-snug text-slate-500 dark:text-luxury-muted">
                          {preset.tagline}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 2. Structural Layout Outline (6 Options) */}
              <section className="space-y-3">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-village-700 dark:text-luxury-gold">
                  <LayoutTemplate size={14} /> {t("websiteOutlineLabel")}
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {LAYOUT_STYLE_OPTIONS.map((option) => {
                    const active = layoutStyle === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setLayoutStyle(option.value)}
                        className={`look-option-btn p-2.5 text-left ${active ? "is-active" : ""}`}
                        aria-pressed={active}
                      >
                        <LayoutWireframe value={option.value} />
                        <p className="mt-2 flex items-center justify-between gap-1 text-xs font-bold">
                          <span>{language === "hi" ? option.labelHi : option.label}</span>
                          {active && <Check size={13} className="shrink-0 text-village-700 dark:text-luxury-gold" />}
                        </p>
                        <p className="mt-0.5 text-[10px] leading-snug text-slate-500 dark:text-luxury-muted">
                          {option.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 3. Border / Outline Finish */}
              <section className="space-y-3">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-village-700 dark:text-luxury-gold">
                  <Square size={14} /> {t("borderStyleLabel")}
                </h3>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {OUTLINE_STYLE_OPTIONS.map((option) => {
                    const active = outlineStyle === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setOutlineStyle(option.value)}
                        className={`look-option-btn p-2 text-center ${active ? "is-active" : ""}`}
                        aria-pressed={active}
                      >
                        <OutlinePreview value={option.value} />
                        <p className="mt-1.5 text-[10px] font-semibold leading-tight">
                          {language === "hi" ? option.labelHi : option.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 4. Color Palette */}
              <section className="space-y-3">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-village-700 dark:text-luxury-gold">
                  <Palette size={14} /> {t("colorPaletteLabel")}
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {THEME_TEMPLATE_OPTIONS.map((option) => {
                    const active = themeTemplate === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setThemeTemplate(option.value)}
                        className={`look-option-btn flex items-center justify-between gap-2 px-3 py-2.5 text-left text-xs font-semibold ${
                          active ? "is-active" : ""
                        }`}
                        aria-pressed={active}
                      >
                        <span className="truncate">{option.label}</span>
                        <span className="flex shrink-0 -space-x-1">
                          {option.swatches.map((color) => (
                            <span
                              key={color}
                              className="h-3.5 w-3.5 rounded-full border border-white/60"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 5. Typography Style */}
              <section className="space-y-3">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-village-700 dark:text-luxury-gold">
                  <Type size={14} /> {t("typographyLabel")}
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {FONT_PRESET_OPTIONS.map((option) => {
                    const active = fontPreset === option.value;
                    const sampleFont =
                      option.value === "modern"
                        ? '"Plus Jakarta Sans", sans-serif'
                        : '"Cormorant Garamond", Georgia, serif';
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setFontPreset(option.value)}
                        className={`look-option-btn px-2 py-2.5 text-center ${
                          active ? "is-active" : ""
                        }`}
                        aria-pressed={active}
                      >
                        <span className="block text-lg font-bold" style={{ fontFamily: sampleFont }}>
                          Aa अ
                        </span>
                        <span className="mt-1 block text-[10px] font-semibold leading-tight">
                          {language === "hi" ? option.labelHi : option.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 px-5 py-3.5 dark:border-luxury-gold/20">
              <p className="text-[11px] text-slate-500 dark:text-luxury-muted">
                {language === "hi"
                  ? `सक्रिय: ${theme} • ${layoutStyle}`
                  : `Active: ${theme} • ${layoutStyle}`}
              </p>
              <button
                type="button"
                onClick={resetAppearance}
                className="btn-secondary px-3 py-2 text-xs"
              >
                <RotateCcw size={14} /> {t("resetLook")}
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
