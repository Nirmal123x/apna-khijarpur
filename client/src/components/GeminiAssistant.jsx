import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Camera,
  ImagePlus,
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { apiFetch } from "../api";
import { useLanguage } from "../context/LanguageContext";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { parseChatBlocks } from "../utils/creativeEffects";

const MAX_PHOTO_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const QUICK_PROMPTS = {
  en: [
    "Tell me about Khijarpur village",
    "What official farmer portals can I use?",
    "How do I check mandi prices safely?",
    "My soybean leaves are turning yellow. Safe first steps?",
  ],
  hi: [
    "खिजरपुर गांव के बारे में जानकारी दें",
    "किसानों के लिए कौन-कौन से सरकारी पोर्टल हैं?",
    "मंडी भाव ऑनलाइन कैसे देखें?",
    "सोयाबीन की पत्तियां पीली पड़ रही हैं, सुरक्षित शुरुआती कदम क्या हैं?",
  ],
};

const GeminiAssistantContext = createContext({
  isOpen: false,
  openAssistant: () => {},
  closeAssistant: () => {},
  status: { loading: true, configured: false, enabled: true, model: "" },
  messages: [],
  sendMessage: async () => {},
  clearMessages: () => {},
  sending: false,
  error: "",
  setError: () => {},
  draft: "",
  setDraft: () => {},
  photo: null,
  photoPreview: "",
  pickPhoto: () => {},
  clearPhoto: () => {},
});

function InlineSegments({ segments }) {
  return segments.map((seg, idx) =>
    seg.type === "bold" ? (
      <strong key={idx} className="font-semibold">
        {seg.value}
      </strong>
    ) : (
      <span key={idx}>{seg.value}</span>
    )
  );
}

function FormattedMessage({ text }) {
  const blocks = parseChatBlocks(text);
  return (
    <div className="space-y-2 text-sm leading-relaxed">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          return (
            <h4 key={index} className="font-bold">
              <InlineSegments segments={block.segments} />
            </h4>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={index} className="list-disc space-y-1 pl-5">
              {block.items.map((segments, itemIdx) => (
                <li key={itemIdx}>
                  <InlineSegments segments={segments} />
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index}>
            <InlineSegments segments={block.segments} />
          </p>
        );
      })}
    </div>
  );
}

export function GeminiAssistantProvider({ children }) {
  const { language } = useLanguage();
  const { settings } = useSiteSettings();
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState({
    loading: true,
    configured: false,
    enabled: true,
    model: "",
  });
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");

  const refreshStatus = useCallback(async () => {
    try {
      const data = await apiFetch("/ai/status");
      setStatus({
        loading: false,
        configured: Boolean(data.configured),
        enabled: data.enabled !== false,
        model: data.model || "",
      });
    } catch {
      setStatus((prev) => ({ ...prev, loading: false, configured: false }));
    }
  }, []);

  useEffect(() => {
    if (settings.enableGeminiAssistant !== false) {
      refreshStatus();
    }
  }, [settings.enableGeminiAssistant, refreshStatus]);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const clearPhoto = useCallback(() => {
    setPhoto(null);
    setPhotoPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return "";
    });
  }, []);

  const pickPhoto = useCallback(
    (file) => {
      if (!file) return;
      setError("");
      if (!ALLOWED_TYPES.has(file.type)) {
        setError(
          language === "hi"
            ? "कृपया केवल JPG, PNG, या WEBP फोटो चुनें।"
            : "Please choose a JPG, PNG, or WEBP photograph."
        );
        return;
      }
      if (file.size > MAX_PHOTO_SIZE) {
        setError(
          language === "hi"
            ? "फोटो 10 MB से छोटी होनी चाहिए।"
            : "Please choose a photograph smaller than 10 MB."
        );
        return;
      }
      setPhotoPreview((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(file);
      });
      setPhoto(file);
    },
    [language]
  );

  const sendMessage = useCallback(
    async (overrideText) => {
      const text = String(overrideText ?? draft).trim();
      if ((!text && !photo) || sending) return;

      setError("");
      const userMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        text:
          text ||
          (language === "hi"
            ? "कृपया इस फसल फोटो की जांच करें।"
            : "Please review this crop photograph."),
        hasImage: Boolean(photo),
        imageName: photo?.name || "",
      };

      const historyPayload = messages.slice(-10).map((item) => ({
        role: item.role,
        text: item.text,
      }));

      setMessages((prev) => [...prev, userMessage]);
      if (overrideText === undefined) setDraft("");
      const attachedPhoto = photo;
      clearPhoto();
      setSending(true);

      try {
        let data;
        if (attachedPhoto) {
          const body = new FormData();
          body.set("message", text);
          body.set("language", language);
          body.set("history", JSON.stringify(historyPayload));
          body.set("photo", attachedPhoto);
          data = await apiFetch("/ai/chat", { method: "POST", body });
        } else {
          data = await apiFetch("/ai/chat", {
            method: "POST",
            body: JSON.stringify({
              message: text,
              language,
              history: historyPayload,
            }),
          });
        }

        setMessages((prev) => [
          ...prev,
          {
            id: `model-${Date.now()}`,
            role: "model",
            text: data.reply,
            model: data.model,
            disclaimer: data.disclaimer,
          },
        ]);
        setStatus((prev) => ({ ...prev, configured: true }));
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setSending(false);
      }
    },
    [draft, photo, sending, language, messages, clearPhoto]
  );

  const openAssistant = useCallback((presetPrompt = "") => {
    setIsOpen(true);
    setError("");
    if (presetPrompt) {
      setDraft(presetPrompt);
    }
  }, []);

  const closeAssistant = useCallback(() => setIsOpen(false), []);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError("");
    clearPhoto();
  }, [clearPhoto]);

  return (
    <GeminiAssistantContext.Provider
      value={{
        isOpen,
        openAssistant,
        closeAssistant,
        status,
        messages,
        sendMessage,
        clearMessages,
        sending,
        error,
        setError,
        draft,
        setDraft,
        photo,
        photoPreview,
        pickPhoto,
        clearPhoto,
      }}
    >
      {children}
    </GeminiAssistantContext.Provider>
  );
}

export function useGeminiAssistant() {
  return useContext(GeminiAssistantContext);
}

export function GeminiChatPanel({ onClose, embedded = false }) {
  const { language, t } = useLanguage();
  const {
    status,
    messages,
    sendMessage,
    clearMessages,
    sending,
    error,
    draft,
    setDraft,
    photo,
    photoPreview,
    pickPhoto,
    clearPhoto,
  } = useGeminiAssistant();
  const endRef = useRef(null);
  const inputRef = useRef(null);

  const prompts = QUICK_PROMPTS[language] || QUICK_PROMPTS.en;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, sending]);

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage();
  }

  return (
    <div className={`flex flex-col ${embedded ? "min-h-[540px]" : "h-full"}`}>
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-luxury-gold/20">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-amber-300 via-yellow-500 to-orange-500 text-[#14100a] shadow-md">
            <Sparkles size={19} />
          </span>
          <div>
            <h2 className="font-serif text-xl font-bold leading-tight text-village-900 dark:text-luxury-ivory">
              {t("geminiTitle")}
            </h2>
            <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-luxury-muted">
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  status.configured ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              {status.loading
                ? t("geminiChecking")
                : status.configured
                ? `${t("geminiReady")}${status.model ? ` • ${status.model}` : ""}`
                : t("geminiSetupNeeded")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={clearMessages}
              className="grid h-9 w-9 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-village-900 dark:text-luxury-muted dark:hover:bg-white/10 dark:hover:text-luxury-ivory"
              title={t("clearChat")}
              aria-label={t("clearChat")}
            >
              <Trash2 size={16} />
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="grid h-9 w-9 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-village-900 dark:text-luxury-muted dark:hover:bg-white/10 dark:hover:text-luxury-ivory"
              aria-label={t("close")}
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Safety banner */}
      <div className="flex items-start gap-2 border-b border-amber-200/80 bg-amber-50/85 px-5 py-2.5 text-[11px] leading-snug text-amber-950 dark:border-amber-500/25 dark:bg-amber-950/35 dark:text-amber-100">
        <ShieldAlert size={14} className="mt-0.5 shrink-0 text-amber-700 dark:text-amber-300" />
        <span>{t("geminiSafetyShort")}</span>
      </div>

      {/* Unconfigured server notice */}
      {!status.loading && !status.configured && (
        <div className="mx-4 mt-3 flex items-start gap-2 rounded-xl border border-amber-300/70 bg-amber-50 p-3 text-xs text-amber-950 dark:border-amber-500/35 dark:bg-amber-950/40 dark:text-amber-100">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" />
          <span>{t("geminiConfigHint")}</span>
        </div>
      )}

      {/* Messages area */}
      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
        {messages.length === 0 ? (
          <div className="space-y-4">
            <div className="gemini-msg-ai p-4">
              <p className="text-sm font-semibold text-village-900 dark:text-luxury-gold">
                {t("geminiWelcomeTitle")}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-luxury-muted">
                {t("geminiWelcomeText")}
              </p>
            </div>

            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-luxury-muted">
                {t("geminiSuggestions")}
              </p>
              <div className="flex flex-wrap gap-2">
                {prompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="gemini-chip text-left"
                  >
                    <Sparkles size={12} className="shrink-0" />
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[88%] px-4 py-3 shadow-sm ${
                  msg.role === "user" ? "gemini-msg-user" : "gemini-msg-ai"
                }`}
              >
                {msg.hasImage && (
                  <p className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-black/15 px-2 py-0.5 text-[11px] font-medium">
                    <Camera size={12} /> {msg.imageName || "Crop photo"}
                  </p>
                )}
                {msg.role === "user" ? (
                  <p className="whitespace-pre-line text-sm leading-relaxed">{msg.text}</p>
                ) : (
                  <FormattedMessage text={msg.text} />
                )}
                {msg.disclaimer && (
                  <p className="mt-2 border-t border-slate-200/70 pt-2 text-[10px] leading-snug text-slate-500 dark:border-luxury-gold/15 dark:text-luxury-muted">
                    {msg.disclaimer}
                  </p>
                )}
              </div>
            </div>
          ))
        )}

        {sending && (
          <div className="flex justify-start">
            <div className="gemini-msg-ai flex items-center gap-2 px-4 py-3">
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="ml-1 text-xs text-slate-500 dark:text-luxury-muted">
                {t("geminiThinking")}
              </span>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
            {error}
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-slate-200/80 bg-white/75 p-3.5 dark:border-luxury-gold/20 dark:bg-[#12100b]/85"
      >
        {photoPreview && (
          <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-luxury-gold/25 dark:bg-luxury-surface">
            <div className="flex min-w-0 items-center gap-2">
              <img
                src={photoPreview}
                alt="Selected crop preview"
                className="h-10 w-10 rounded-lg object-cover"
              />
              <span className="truncate text-xs font-medium text-slate-700 dark:text-luxury-ivory">
                {photo?.name}
              </span>
            </div>
            <button
              type="button"
              onClick={clearPhoto}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-white/10"
              aria-label="Remove photo"
            >
              <X size={15} />
            </button>
          </div>
        )}

        <div className="flex items-end gap-2">
          <label
            className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl border border-slate-200 bg-white text-village-700 transition hover:bg-village-50 dark:border-luxury-gold/30 dark:bg-luxury-surface dark:text-luxury-gold dark:hover:bg-white/5"
            title={t("geminiAttachPhoto")}
            aria-label={t("geminiAttachPhoto")}
          >
            <ImagePlus size={19} />
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(event) => {
                pickPhoto(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>

          <textarea
            ref={inputRef}
            rows={1}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                sendMessage();
              }
            }}
            placeholder={t("geminiPlaceholder")}
            className="field min-h-[44px] max-h-28 resize-none py-2.5 text-sm"
          />

          <button
            type="submit"
            disabled={sending || (!draft.trim() && !photo)}
            className="btn-primary h-11 w-11 shrink-0 p-0 disabled:opacity-50"
            aria-label={t("geminiSend")}
          >
            <Send size={17} />
          </button>
        </div>
      </form>
    </div>
  );
}

export function GeminiFloatingDrawer() {
  const { settings } = useSiteSettings();
  const { t } = useLanguage();
  const { isOpen, openAssistant, closeAssistant } = useGeminiAssistant();

  if (settings.enableGeminiAssistant === false) {
    return null;
  }

  return (
    <>
      <div className="fixed bottom-24 right-4 z-50 lg:bottom-6 lg:right-6">
        <button
          type="button"
          onClick={() => openAssistant()}
          className="gemini-orb-btn"
          aria-label={t("geminiOpen")}
        >
          <Sparkles size={18} />
          <span className="hidden sm:inline">{t("geminiAskBtn")}</span>
          <span className="sm:hidden">AI</span>
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              className="gemini-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeAssistant}
            />
            <motion.aside
              className="gemini-drawer"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              role="dialog"
              aria-modal="true"
              aria-label={t("geminiTitle")}
            >
              <GeminiChatPanel onClose={closeAssistant} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export function GeminiPromptButton({ prompt = "", label, className = "" }) {
  const { settings } = useSiteSettings();
  const { t } = useLanguage();
  const { openAssistant } = useGeminiAssistant();

  if (settings.enableGeminiAssistant === false) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => openAssistant(prompt)}
      className={`btn-secondary ${className}`}
    >
      <Sparkles size={17} />
      {label || t("geminiAskBtn")}
    </button>
  );
}
