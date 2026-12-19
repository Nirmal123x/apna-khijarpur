import { useCallback, useEffect, useState } from "react";
import { isSpeechSynthesisSupported, stripMarkdownForSpeech } from "../utils/voice";

export function buildWhatsAppShareUrl(message = "", path = "") {
  const origin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "https://apna-khijarpur.vercel.app";
  const pageUrl = path
    ? `${origin}${path.startsWith("/") ? path : `/${path}`}`
    : typeof window !== "undefined"
    ? window.location.href
    : origin;
  const fullText = `${message || "अपना खिजरपुर गाँव पोर्टल देखें:"} ${pageUrl}`.trim();
  return `https://wa.me/?text=${encodeURIComponent(fullText)}`;
}

export function ListenButton({ text = "", label = "सुनें", className = "" }) {
  const [speaking, setSpeaking] = useState(false);
  const [notice, setNotice] = useState("");

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors
      }
    }
    setSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      if (speaking) stop();
    };
  }, [speaking, stop]);

  function handleSpeak() {
    setNotice("");
    if (speaking) {
      stop();
      return;
    }

    if (!isSpeechSynthesisSupported()) {
      setNotice("इस फ़ोन में बोलकर सुनाने की सुविधा उपलब्ध नहीं है।");
      return;
    }

    const clean = stripMarkdownForSpeech(text);
    if (!clean) {
      setNotice("पढ़ने के लिए यहाँ कोई जानकारी नहीं है।");
      return;
    }

    const synth = window.speechSynthesis;
    const voices = synth.getVoices() || [];
    const hindiVoice = voices.find((voice) =>
      String(voice.lang || "").toLowerCase().startsWith("hi")
    );

    if (voices.length > 0 && !hindiVoice) {
      setNotice("आपके फ़ोन में हिंदी आवाज़ उपलब्ध नहीं है। कृपया A+ से अक्षर बड़े करके पढ़ें।");
      return;
    }

    try {
      synth.cancel();
      const utterance = new window.SpeechSynthesisUtterance(clean);
      utterance.lang = "hi-IN";
      if (hindiVoice) utterance.voice = hindiVoice;
      utterance.rate = 0.94;
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => {
        setSpeaking(false);
        setNotice("आपके फ़ोन में हिंदी आवाज़ उपलब्ध नहीं है।");
      };
      setSpeaking(true);
      synth.speak(utterance);
    } catch {
      setSpeaking(false);
      setNotice("इस फ़ोन में हिंदी आवाज़ शुरू नहीं हो सकी।");
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={handleSpeak}
        className={`btn-listen ${speaking ? "is-speaking" : ""} ${className}`}
        aria-pressed={speaking}
        aria-label={speaking ? "आवाज़ रोकें" : `यह जानकारी बोलकर सुनें: ${label}`}
      >
        <span aria-hidden="true">{speaking ? "⏹️" : "🔊"}</span>
        <span>{speaking ? "रोकें" : label}</span>
      </button>
      {notice && (
        <p
          role="status"
          className="rounded-lg border border-amber-400 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-950 dark:bg-amber-950/60 dark:text-amber-100"
        >
          {notice}
        </p>
      )}
    </div>
  );
}

export function WhatsAppShareButton({
  message = "अपना खिजरपुर गाँव पोर्टल देखें – गाँव की जानकारी, पढ़ाई, किसान और आपात मदद:",
  path = "",
  label = "WhatsApp पर भेजें",
  className = "",
}) {
  return (
    <a
      href={buildWhatsAppShareUrl(message, path)}
      target="_blank"
      rel="noopener noreferrer"
      className={`btn-whatsapp ${className}`}
      aria-label={`${label} (नया पेज खुलेगा)`}
    >
      <span aria-hidden="true">💬</span>
      <span>{label}</span>
    </a>
  );
}

export function SectionActionBar({ text, shareMessage, path = "", className = "" }) {
  return (
    <div className={`mt-4 flex flex-wrap items-start gap-2.5 ${className}`}>
      {text && <ListenButton text={text} />}
      <WhatsAppShareButton message={shareMessage || text?.slice(0, 110)} path={path} />
    </div>
  );
}
