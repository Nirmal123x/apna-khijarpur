import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import FarmerServices from "../components/FarmerServices";
import { LiveUpdatesSection } from "../components/AdminHelplineAndUpdates";
import { SectionActionBar, WhatsAppShareButton } from "../components/AccessibleActions";
import VillageSearch from "../components/VillageSearch";
import { FULL_LOOK_PRESETS, useTheme } from "../context/ThemeContext";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { useLookStudio } from "../components/LookStudio";
import { GeminiPromptButton } from "../components/GeminiAssistant";
import { observeOffscreenAnimations } from "../utils/perf";

const QUICK_TILES = [
  { emoji: "🏘️", title: "गाँव के बारे में", text: "पता, नक्शा और चवाली नदी", to: "/about-village" },
  { emoji: "📚", title: "मुफ़्त किताबें और YouTube", text: "NCERT PDF, कक्षा वीडियो और करियर", to: "/padhai" },
  { emoji: "🌾", title: "किसान सहायता", text: "PM-KISAN, बीमा, मंडी और फसल मदद", to: "/kisan-sahayata-kendra" },
  { emoji: "📞", title: "मदद और 112 / 108", text: "आपात और गाँव के ज़रूरी नंबर", to: "/madad" },
  { emoji: "🏪", title: "दुकानें (खुली / बंद)", text: "कौन-सी दुकान अभी खुली है", to: "/all-shops" },
  { emoji: "📷", title: "गाँव की फोटो", text: "फोटो देखें और अपनी फोटो जोड़ें", to: "/village-photos" },
  { emoji: "🏫", title: "गाँव का स्कूल", text: "शिक्षक, समय और नोटिस", to: "/village-school" },
  { emoji: "✨", title: "बोलकर AI से पूछें", text: "हिंदी में माइक दबाकर सवाल पूछें", to: "/ai-assistant" },
];

export default function Home() {
  const { settings } = useSiteSettings();
  const { openStudio } = useLookStudio();
  const { applyFullLook, activeLookPresetId } = useTheme();
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showInstallSteps, setShowInstallSteps] = useState(false);
  const pageRef = useRef(null);

  useEffect(() => {
    return observeOffscreenAnimations(pageRef.current);
  }, []);

  const mapUrl =
    settings.mapUrl ||
    "https://www.google.com/maps/search/?api=1&query=Khijarpur%2C%20Jhalawar%2C%20Rajasthan%20326036";

  useEffect(() => {
    function onBeforeInstallPrompt(event) {
      event.preventDefault();
      setInstallPrompt(event);
    }
    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
  }, []);

  async function handleInstallApp() {
    if (installPrompt) {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") setInstallPrompt(null);
      return;
    }
    setShowInstallSteps((prev) => !prev);
  }

  const visibleTiles = QUICK_TILES.filter((tile) => {
    if (tile.to === "/village-photos" && settings.showVillagePhotos === false) return false;
    if (tile.to === "/all-shops" && settings.showVillageShops === false) return false;
    if (tile.to === "/ai-assistant" && settings.enableGeminiAssistant === false) return false;
    return true;
  });

  const heroIntroSpeech =
    "अपना खिजरपुर। जिला झालावाड़, राजस्थान, पिन 326036। यहाँ गाँव की जानकारी, पढ़ाई, किसान सेवाएँ, दुकानों के खुलने का समय और तुरंत मदद के नंबर एक ही जगह मिलेंगे।";

  return (
    <div ref={pageRef} className="page-shell space-y-6">
      {/* 1. Simple 360px-first Hero Section */}
      <section className="creative-hero-frame p-5 sm:p-8" aria-labelledby="home-hero-title">
        <div className="relative z-10 space-y-4">
          <p className="hero-eyebrow-pill">🏘️ खिजरपुर • झालावाड़ • 326036</p>
          <h1
            id="home-hero-title"
            className="text-3xl font-bold leading-tight text-white sm:text-5xl"
          >
            अपना खिजरपुर
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-amber-50 sm:text-lg">
            गाँव की सभी ज़रूरी जानकारी एक जगह — बुज़ुर्गों, बच्चों, महिलाओं और किसानों के लिए बिल्कुल आसान और मुफ़्त।
          </p>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
            <a href={mapUrl} target="_blank" rel="noreferrer" className="btn-primary">
              <span aria-hidden="true">📍</span>
              <span>नक्शा खोलें</span>
            </a>
            <Link to="/madad" className="btn-secondary border-amber-200 bg-white/15 text-white hover:bg-white/25">
              <span aria-hidden="true">📞</span>
              <span>मदद (112 / 108)</span>
            </Link>
            <button
              type="button"
              onClick={handleInstallApp}
              className="btn-secondary border-amber-200 bg-white/15 text-white hover:bg-white/25"
            >
              <span aria-hidden="true">📲</span>
              <span>ऐप की तरह इंस्टॉल करें</span>
            </button>
            <WhatsAppShareButton
              message="अपना खिजरपुर गाँव पोर्टल देखें – गाँव, पढ़ाई, किसान, दुकान और आपात मदद नंबर:"
              path="/"
            />
          </div>

          {showInstallSteps && (
            <div className="rounded-xl border border-amber-200/70 bg-black/55 p-4 text-sm text-amber-50">
              <p className="font-bold">📲 फ़ोन की होम स्क्रीन पर लगाने का तरीका:</p>
              <p className="mt-1">1. Chrome या Safari में तीन बिंदुओं (⋮) या शेयर बटन को दबाएं।</p>
              <p>2. “Add to Home screen” या “इंस्टॉल करें” पर टैप करें।</p>
            </div>
          )}

          <SectionActionBar
            text={heroIntroSpeech}
            shareMessage="अपना खिजरपुर – गाँव, पढ़ाई, किसान और आपात मदद:"
            path="/"
          />
        </div>
      </section>

      {/* 2. Search Bar (always works) + Optional Hindi Voice Search */}
      <VillageSearch />

      {/* 3. Big Emoji + Hindi Quick Tiles (easy for people who read little) */}
      <section className="space-y-4" aria-labelledby="quick-services-heading">
        <h2 id="quick-services-heading" className="section-title">
          👇 क्या देखना है? बटन दबाएं
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {visibleTiles.map((tile) => (
            <Link
              key={tile.to}
              to={tile.to}
              className="card flex min-h-[76px] items-center gap-3.5 transition hover:border-village-700"
            >
              <span className="text-3xl shrink-0" aria-hidden="true">
                {tile.emoji}
              </span>
              <span>
                <span className="block text-lg font-bold text-village-900 dark:text-luxury-ivory">
                  {tile.title}
                </span>
                <span className="block text-sm text-slate-600 dark:text-luxury-muted">
                  {tile.text}
                </span>
              </span>
            </Link>
          ))}
        </div>
        <SectionActionBar
          text="मुख्य सेवाएँ: गाँव के बारे में, पढ़ाई और करियर, किसान सहायता, मदद और 112 या 108 नंबर, खुली या बंद दुकानें, गाँव की फोटो, गाँव का स्कूल और AI सहायक।"
          shareMessage="अपना खिजरपुर की सभी आसान सेवाएँ:"
          path="/"
        />
      </section>

      {/* 4. Live Village Updates & Admin Helpline (Nirmal Dangi / 7568031559) */}
      <section aria-label="लाइव अपडेट और एडमिन संपर्क" className="anim-scope space-y-3">
        <LiveUpdatesSection />
        <SectionActionBar
          text="ताज़ा गाँव अपडेट और एडमिन सहायता। किसी भी जानकारी के लिए निर्मल डांगी से 7568031559 पर कॉल कर सकते हैं।"
          shareMessage="अपना खिजरपुर लाइव अपडेट और एडमिन हेल्पलाइन (7568031559):"
          path="/"
        />
      </section>

      {/* 5. Tap-to-load Hindi Video Guide (NO autoplay, zero data until tapped!) */}
      <section className="card overflow-hidden p-0" aria-labelledby="video-guide-heading">
        <div className="grid gap-0 md:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-3 p-5 sm:p-7">
            <p className="text-sm font-bold text-village-700 dark:text-luxury-gold">
              🎬 हिंदी वीडियो गाइड (डेटा बचाएं)
            </p>
            <h2 id="video-guide-heading" className="text-2xl font-bold text-village-900 dark:text-luxury-ivory">
              इस वेबसाइट का उपयोग कैसे करें
            </h2>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-luxury-muted">
              वीडियो अपने आप नहीं चलता, ताकि आपका मोबाइल डेटा बचे। देखने के लिए बटन दबाएं।
            </p>
            <SectionActionBar
              text="इस वीडियो में बताया गया है कि अपना खिजरपुर वेबसाइट में मेन्यू, फोटो, किसान सहायता और स्कूल डैशबोर्ड कैसे चलाएं।"
              shareMessage="अपना खिजरपुर उपयोग करने का आसान हिंदी वीडियो देखें:"
              path="/"
            />
          </div>

          <div className="relative flex min-h-60 items-center justify-center bg-black">
            {videoLoaded ? (
              <video
                controls
                autoPlay
                playsInline
                preload="metadata"
                poster="/main-village.jpg"
                className="h-full min-h-60 w-full bg-black object-cover"
                aria-label="अपना खिजरपुर वेबसाइट चलाने की हिंदी वीडियो गाइड"
              >
                <source src="/how-to-use-hindi.mp4" type="video/mp4" />
                <source src="/how-to-use-hindi.webm" type="video/webm" />
                आपके फ़ोन में यह वीडियो नहीं चल रहा।
              </video>
            ) : (
              <div className="relative w-full">
                <img
                  src="/main-village.jpg"
                  alt="अपना खिजरपुर गाँव का दृश्य – वीडियो चलाने के लिए बटन दबाएं"
                  loading="lazy"
                  decoding="async"
                  width="640"
                  height="640"
                  className="h-64 w-full object-cover opacity-75"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/35 p-4">
                  <button
                    type="button"
                    onClick={() => setVideoLoaded(true)}
                    className="btn-primary text-base"
                  >
                    <span aria-hidden="true">▶️</span>
                    <span>वीडियो देखें (1.5 MB)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. Official Farmer Portals */}
      {settings.showFarmerServices !== false && (
        <section className="anim-scope cv-section space-y-3" aria-label="सरकारी किसान पोर्टल">
          <FarmerServices heading="🌾 किसान पोर्टल (सरकारी लिंक)" />
          <SectionActionBar
            text="किसानों के लिए 6 सरकारी लिंक: PM-KISAN, फसल बीमा, मंडी भाव, e-NAM, मिट्टी जांच कार्ड और मौसम जानकारी।"
            shareMessage="किसानों के लिए 6 ज़रूरी सरकारी पोर्टल – अपना खिजरपुर:"
            path="/kisan-sahayata-kendra"
          />
        </section>
      )}

      {/* 7. Gemini AI Assistant Spotlight */}
      {settings.enableGeminiAssistant !== false && (
        <section className="shimmer-surface cv-section" aria-labelledby="ai-banner-heading">
          <div className="shimmer-surface-inner space-y-4 p-5 sm:p-7">
            <p className="text-sm font-bold text-village-700 dark:text-luxury-gold">
              ✨ बोलकर पूछने वाला AI सहायक
            </p>
            <h2 id="ai-banner-heading" className="text-2xl font-bold text-village-900 dark:text-luxury-ivory">
              माइक दबाएं और हिंदी में पूछें
            </h2>
            <p className="text-slate-700 dark:text-luxury-muted">
              गाँव की जानकारी, स्कूल नोटिस, सरकारी किसान पोर्टल या फसल की फोटो के बारे में सुरक्षित जानकारी पाएं।
            </p>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <GeminiPromptButton label="🎤 अभी पूछें" />
              <Link to="/ai-assistant" className="btn-primary">
                <span aria-hidden="true">✨</span>
                <span>पूरा AI पेज खोलें</span>
              </Link>
            </div>
            <SectionActionBar
              text="माइक दबाकर हिंदी में गाँव या खेती से जुड़ा कोई भी सवाल पूछें। दवा के बारे में हमेशा कृषि अधिकारी से सलाह लें।"
              shareMessage="अपना खिजरपुर – बोलकर पूछने वाला हिंदी AI सहायक:"
              path="/ai-assistant"
            />
          </div>
        </section>
      )}

      {/* 8. Full Website Look & Outline Switcher */}
      <section className="card cv-section space-y-4" aria-labelledby="looks-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-village-700 dark:text-luxury-gold">
              🎨 लुक और डिज़ाइन
            </p>
            <h2 id="looks-heading" className="text-xl font-bold text-village-900 dark:text-luxury-ivory">
              वेबसाइट का रंग और लुक बदलें
            </h2>
          </div>
          <button type="button" onClick={openStudio} className="btn-secondary text-sm">
            <span aria-hidden="true">🎨</span>
            <span>सभी विकल्प खोलें</span>
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {FULL_LOOK_PRESETS.map((preset) => {
            const active = activeLookPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyFullLook(preset)}
                className={`look-option-btn min-h-[56px] p-2.5 text-left ${active ? "is-active" : ""}`}
                aria-pressed={active}
              >
                <div
                  className="mb-1.5 h-6 w-full"
                  style={{
                    backgroundColor: preset.preview.bg,
                    border: `2px solid ${preset.preview.border}`,
                    borderRadius: preset.preview.radius,
                  }}
                  aria-hidden="true"
                />
                <span className="block truncate text-xs font-bold">{preset.nameHi}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
