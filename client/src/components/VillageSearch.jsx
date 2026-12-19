import { memo, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { VILLAGE_SEARCH_ITEMS } from "../data/villageData";

function hasSpeechRecognition() {
  return (
    typeof window !== "undefined" &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
  );
}

function VillageSearch() {
  const [query, setQuery] = useState("");
  const [listening, setListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState("");
  const recognitionRef = useRef(null);
  const speechSupported = hasSpeechRecognition();

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore abort errors
        }
      }
    };
  }, []);

  const results = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) return [];
    return VILLAGE_SEARCH_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(clean) ||
        item.text.toLowerCase().includes(clean) ||
        item.keywords.some((kw) => kw.toLowerCase().includes(clean))
    );
  }, [query]);

  async function startVoiceSearch() {
    const { getSpeechRecognitionConstructor } = await import("../utils/voice");
    const SpeechCtor = getSpeechRecognitionConstructor();
    if (!SpeechCtor) {
      setVoiceMessage("इस फ़ोन में बोलकर खोजने की सुविधा नहीं है। ऊपर लिखकर खोजें।");
      return;
    }

    if (listening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      setListening(false);
      return;
    }

    setVoiceMessage("");
    const recognition = new SpeechCtor();
    recognition.lang = "hi-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript || "";
      if (spoken) {
        setQuery(spoken.trim());
      }
    };
    recognition.onerror = (event) => {
      if (event?.error === "not-allowed") {
        setVoiceMessage("माइक की अनुमति दें, तभी बोलकर खोज सकेंगे।");
      } else if (event?.error === "no-speech") {
        setVoiceMessage("आवाज़ सुनाई नहीं दी। कृपया फिर से बोलें।");
      } else if (event?.error !== "aborted") {
        setVoiceMessage("बोलकर खोजने में दिक्कत हुई। ऊपर लिखकर खोजें।");
      }
      setListening(false);
    };
    recognition.onend = () => {
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
        setListening(false);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setListening(false);
      setVoiceMessage("बोलकर खोजने में दिक्कत हुई। ऊपर लिखकर खोजें।");
    }
  }

  return (
    <section
      aria-label="गाँव की जानकारी खोजें"
      className="card space-y-3"
    >
      <label htmlFor="village-search-input" className="block text-base font-bold text-village-900 dark:text-luxury-ivory">
        🔍 कुछ भी खोजें (स्कूल, दुकान, किसान, 108, पढ़ाई...)
      </label>

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <input
          id="village-search-input"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="यहाँ लिखें, जैसे: स्कूल, 108, दुकान..."
          className="field flex-1 text-base"
          autoComplete="off"
        />

        {speechSupported && (
          <button
            type="button"
            onClick={startVoiceSearch}
            className={`btn-secondary shrink-0 ${listening ? "gemini-mic-btn is-listening" : ""}`}
            aria-pressed={listening}
          >
            <span aria-hidden="true">{listening ? "⏹️" : "🎤"}</span>
            <span>{listening ? "सुन रहे हैं..." : "बोलकर खोजें"}</span>
          </button>
        )}
      </div>

      {voiceMessage && (
        <p role="status" className="text-sm font-medium text-amber-800 dark:text-amber-200">
          {voiceMessage}
        </p>
      )}

      {query.trim() && (
        <div className="space-y-2 pt-1" role="region" aria-live="polite" aria-label="खोज के नतीजे">
          {results.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-700 dark:border-luxury-gold/30 dark:text-luxury-muted">
              “{query}” से जुड़ी कोई चीज़ नहीं मिली। दूसरा शब्द लिखें जैसे: स्कूल, किसान, मदद, दुकान।
            </p>
          ) : (
            results.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                className="flex min-h-[56px] items-center gap-3 rounded-xl border border-slate-200 bg-village-50 p-3 text-left transition hover:border-village-700 dark:border-luxury-gold/25 dark:bg-white/5 dark:hover:border-luxury-gold"
              >
                <span className="text-2xl" aria-hidden="true">{item.emoji}</span>
                <div>
                  <span className="block font-bold text-village-900 dark:text-luxury-ivory">
                    {item.title}
                  </span>
                  <span className="block text-sm text-slate-600 dark:text-luxury-muted">
                    {item.text}
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>
      )}
    </section>
  );
}

export default memo(VillageSearch);
