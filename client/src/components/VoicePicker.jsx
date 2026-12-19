import { useState } from "react";
import { useAccessibility } from "../context/AccessibilityContext";
import {
  VOICE_PRESETS,
  configureUtterance,
  getRelevantVoices,
  isSpeechSynthesisSupported,
} from "../utils/voice";

export default function VoicePicker({ compact = false }) {
  const {
    voicePreset,
    setVoicePreset,
    voiceURI,
    setVoiceURI,
    availableVoices,
  } = useAccessibility();
  const [notice, setNotice] = useState("");
  const [playingId, setPlayingId] = useState("");

  const relevantVoices = getRelevantVoices(availableVoices);

  function previewVoice(preset, overrideUri = voiceURI) {
    setNotice("");
    if (!isSpeechSynthesisSupported()) {
      setNotice("इस फ़ोन में बोलकर सुनाने की सुविधा उपलब्ध नहीं है।");
      return;
    }

    const synth = window.speechSynthesis;
    const voices = synth.getVoices() || availableVoices;
    const hasHindi = voices.some((voice) =>
      String(voice.lang || "").toLowerCase().startsWith("hi")
    );

    if (voices.length > 0 && !hasHindi && !overrideUri) {
      setNotice("आपके फ़ोन में हिंदी आवाज़ उपलब्ध नहीं है।");
      return;
    }

    try {
      synth.cancel();
      const utterance = new window.SpeechSynthesisUtterance(preset.sampleText);
      configureUtterance(utterance, {
        presetId: preset.id,
        voiceURI: overrideUri,
        voices,
        langCode: "hi-IN",
      });
      utterance.onend = () => setPlayingId("");
      utterance.onerror = () => {
        setPlayingId("");
        setNotice("आवाज़ चलाने में दिक्कत हुई।");
      };
      setPlayingId(preset.id);
      synth.speak(utterance);
    } catch {
      setPlayingId("");
      setNotice("आवाज़ शुरू नहीं हो सकी।");
    }
  }

  function selectPreset(preset) {
    setVoicePreset(preset.id);
    previewVoice(preset);
  }

  return (
    <div className={compact ? "space-y-2.5" : "card space-y-3"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-village-900 dark:text-luxury-ivory">
          🎙️ आवाज़ चुनें (4 विकल्प)
        </p>
        <span className="text-xs text-slate-600 dark:text-luxury-muted">
          टैप करके सुनें और चुनें
        </span>
      </div>

      <div className={`grid gap-2 ${compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4"}`}>
        {VOICE_PRESETS.map((preset) => {
          const active = voicePreset === preset.id;
          const isPlaying = playingId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => selectPreset(preset)}
              className={`flex min-h-[54px] flex-col items-start justify-center rounded-xl border-2 px-3 py-2 text-left transition ${
                active
                  ? "border-village-700 bg-village-700 text-white dark:border-luxury-gold dark:bg-luxury-gold dark:text-[#110f0c]"
                  : "border-slate-300 bg-white text-village-900 hover:border-village-700 dark:border-luxury-gold/30 dark:bg-white/5 dark:text-luxury-ivory"
              }`}
              aria-pressed={active}
            >
              <span className="flex w-full items-center justify-between gap-1 text-sm font-bold">
                <span>
                  <span aria-hidden="true">{preset.emoji}</span> {preset.label}
                </span>
                {isPlaying && <span aria-hidden="true">🔊</span>}
              </span>
              {!compact && (
                <span className="mt-0.5 text-xs opacity-85">{preset.hint}</span>
              )}
            </button>
          );
        })}
      </div>

      {relevantVoices.length > 1 && (
        <div className="space-y-1">
          <label
            htmlFor={compact ? "device-voice-compact" : "device-voice-select"}
            className="block text-xs font-bold text-slate-700 dark:text-luxury-muted"
          >
            फ़ोन की आवाज़ बदलें (वैकल्पिक):
          </label>
          <select
            id={compact ? "device-voice-compact" : "device-voice-select"}
            value={voiceURI}
            onChange={(event) => {
              const nextUri = event.target.value;
              setVoiceURI(nextUri);
              const currentPreset =
                VOICE_PRESETS.find((p) => p.id === voicePreset) || VOICE_PRESETS[0];
              previewVoice(currentPreset, nextUri);
            }}
            className="field py-2 text-sm"
          >
            <option value="">अपने आप सबसे अच्छी आवाज़</option>
            {relevantVoices.map((voice) => (
              <option key={voice.voiceURI} value={voice.voiceURI}>
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
        </div>
      )}

      {notice && (
        <p role="status" className="text-xs font-semibold text-amber-800 dark:text-amber-200">
          {notice}
        </p>
      )}
    </div>
  );
}
