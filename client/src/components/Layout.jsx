import { Suspense, lazy, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { useLanguage } from "../context/LanguageContext";
import { useAccessibility } from "../context/AccessibilityContext";
import { VillageBackground } from "./VillageScene";
import { ScrollProgressBar } from "./CreativeTemplate";
import { GeminiFloatingDrawer } from "./GeminiAssistant";
import { LookStudioDrawer, useLookStudio } from "./LookStudio";
import { WhatsAppShareButton } from "./AccessibleActions";
import { lockBodyScroll } from "../utils/bodyScrollLock";
import { isLowEndDevice } from "../utils/perf";

const VoicePicker = lazy(() => import("./VoicePicker"));

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showInstallTip, setShowInstallTip] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== "undefined" ? !navigator.onLine : false
  );
  const lowEnd = isLowEndDevice();

  const { isDark, toggleTheme } = useTheme();
  const { openStudio } = useLookStudio();
  const { settings } = useSiteSettings();
  const { language, toggleLanguage } = useLanguage();
  const {
    fontSize,
    increaseFont,
    decreaseFont,
    canDecrease,
    canIncrease,
    highContrast,
    toggleHighContrast,
  } = useAccessibility();
  const location = useLocation();

  const navigation = [
    { emoji: "🏠", label: language === "hi" ? "होम" : "Home", to: "/" },
    { emoji: "🏘️", label: language === "hi" ? "गाँव" : "Village", to: "/about-village" },
    { emoji: "📚", label: language === "hi" ? "पढ़ाई" : "Study", to: "/padhai" },
    { emoji: "🌾", label: language === "hi" ? "किसान" : "Farmer", to: "/kisan-sahayata-kendra" },
    { emoji: "📞", label: language === "hi" ? "मदद" : "Help", to: "/madad" },
    ...(settings.showVillagePhotos !== false
      ? [{ emoji: "📷", label: language === "hi" ? "फोटो" : "Photos", to: "/village-photos" }]
      : []),
    { emoji: "🌊", label: language === "hi" ? "चवाली नदी" : "Chavali River", to: "/chavali-river" },
    { emoji: "🛕", label: language === "hi" ? "मंदिर" : "Temple", to: "/temple" },
    { emoji: "🏫", label: language === "hi" ? "स्कूल" : "School", to: "/village-school" },
    ...(settings.showVillageShops !== false
      ? [{ emoji: "🏪", label: language === "hi" ? "दुकानें" : "Shops", to: "/all-shops" }]
      : []),
    { emoji: "🖥️", label: language === "hi" ? "ई-मित्र" : "E-Mitra", to: "/e-mitra" },
    ...(settings.enableGeminiAssistant !== false
      ? [{ emoji: "✨", label: language === "hi" ? "AI सहायक" : "AI Help", to: "/ai-assistant" }]
      : []),
    ...(settings.showCommunityPage !== false
      ? [{ emoji: "🤝", label: language === "hi" ? "समुदाय" : "Community", to: "/village-community" }]
      : []),
    { emoji: "📋", label: language === "hi" ? "किसान खाता" : "Farmer Panel", to: "/farmer-dashboard" },
    ...(settings.enableSchoolDashboard !== false
      ? [{ emoji: "📝", label: language === "hi" ? "स्कूल पैनल" : "School Panel", to: "/school-dashboard" }]
      : []),
    { emoji: "☎️", label: language === "hi" ? "संपर्क" : "Contact", to: "/contact" },
    { emoji: "⚙️", label: language === "hi" ? "एडमिन" : "Admin", to: "/admin" },
  ];

  // Exactly 5 fixed bottom navigation tabs as requested
  const mobileTabs = [
    { emoji: "🏠", label: "होम", to: "/" },
    { emoji: "🏘️", label: "गाँव", to: "/about-village" },
    { emoji: "📚", label: "पढ़ाई", to: "/padhai" },
    { emoji: "🌾", label: "किसान", to: "/kisan-sahayata-kendra" },
    { emoji: "📞", label: "मदद", to: "/madad" },
  ];

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;
    return lockBodyScroll();
  }, [open]);

  useEffect(() => {
    function handleOnline() {
      setIsOffline(false);
    }
    function handleOffline() {
      setIsOffline(true);
    }
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    const standalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
    setIsStandalone(standalone);

    function onBeforeInstallPrompt(event) {
      event.preventDefault();
      setInstallPrompt(event);
    }

    function onAppInstalled() {
      setInstallPrompt(null);
      setIsStandalone(true);
      setShowInstallTip(false);
    }

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  async function handleInstallClick() {
    if (installPrompt) {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setInstallPrompt(null);
      }
      return;
    }
    setShowInstallTip((prev) => !prev);
  }

  return (
    <div className="relative min-h-screen pb-28 lg:pb-0">
      <a href="#main-content" className="skip-link">
        सीधे मुख्य जानकारी पर जाएं
      </a>

      <ScrollProgressBar />
      {isDark && !highContrast && !lowEnd && <VillageBackground fixed />}

      <div className="relative z-10 flex min-h-screen flex-col">
        {isOffline && (
          <div role="alert" className="offline-banner">
            ⚠️ इंटरनेट नहीं है, पुरानी जानकारी दिख रही है
          </div>
        )}

        <header className="site-header relative z-50 border-b border-slate-200 bg-white lg:sticky lg:top-0 dark:border-luxury-gold/25 dark:bg-[#11100d]">
          <div className="site-header-inner mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
            <Link
              to="/"
              className="flex min-h-[48px] items-center gap-2.5"
              onClick={() => setOpen(false)}
            >
              <span
                aria-hidden="true"
                className="site-logo-mark grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-village-700 text-lg font-bold text-white dark:border dark:border-luxury-gold/40 dark:bg-luxury-gold/15 dark:text-luxury-gold"
              >
                खि
              </span>
              <span className="leading-tight">
                <span className="block text-base font-bold text-village-900 dark:text-luxury-ivory sm:text-lg">
                  अपना खिजरपुर
                </span>
                <span className="block text-xs text-slate-600 dark:text-luxury-muted">
                  झालावाड़ • 326036
                </span>
              </span>
            </Link>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* A- / A+ text size controls */}
              <div
                className="flex items-center gap-1 rounded-xl border border-slate-300 bg-slate-50 p-0.5 dark:border-luxury-gold/30 dark:bg-[#1e1a13]"
                role="group"
                aria-label="अक्षर छोटे या बड़े करें"
              >
                <button
                  type="button"
                  onClick={decreaseFont}
                  disabled={!canDecrease}
                  className="touch-btn rounded-lg px-2.5 text-sm font-bold text-village-900 disabled:opacity-40 dark:text-luxury-gold"
                  aria-label="A- अक्षर छोटे करें"
                  title="अक्षर छोटे करें"
                >
                  A-
                </button>
                <span className="hidden text-xs font-semibold text-slate-700 sm:inline dark:text-luxury-ivory" aria-hidden="true">
                  {fontSize}
                </span>
                <button
                  type="button"
                  onClick={increaseFont}
                  disabled={!canIncrease}
                  className="touch-btn rounded-lg px-2.5 text-sm font-bold text-village-900 disabled:opacity-40 dark:text-luxury-gold"
                  aria-label="A+ अक्षर बड़े करें"
                  title="अक्षर बड़े करें"
                >
                  A+
                </button>
              </div>

              <button
                type="button"
                onClick={toggleHighContrast}
                className={`touch-btn inline-flex items-center gap-1 rounded-xl border px-2.5 text-xs font-bold ${
                  highContrast
                    ? "border-amber-400 bg-amber-300 text-black"
                    : "border-slate-300 text-village-900 dark:border-luxury-gold/30 dark:text-luxury-gold"
                }`}
                aria-pressed={highContrast}
                aria-label="तेज़ चमक और साफ़ लिखावट चालू या बंद करें"
                title="साफ़ लिखावट (High Contrast)"
              >
                <span aria-hidden="true">◐</span>
                <span className="hidden sm:inline">{highContrast ? "सामान्य" : "साफ़ रंग"}</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className="touch-btn inline-flex items-center justify-center rounded-xl border border-slate-300 px-2.5 text-sm font-bold text-village-900 dark:border-luxury-gold/30 dark:text-luxury-gold"
                aria-label={isDark ? "दिन वाला हल्का रंग चुनें" : "रात वाला गहरा रंग चुनें"}
                title={isDark ? "हल्का रंग" : "गहरा रंग"}
              >
                <span aria-hidden="true">{isDark ? "☀️" : "🌙"}</span>
              </button>

              <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                className="touch-btn inline-flex items-center gap-1.5 rounded-xl border border-village-700 bg-village-50 px-3 text-sm font-bold text-village-900 dark:border-luxury-gold/45 dark:bg-[#2a2216] dark:text-luxury-gold"
                aria-expanded={open}
                aria-label={open ? "मेन्यू बंद करें" : "मेन्यू खोलें"}
              >
                <span aria-hidden="true">{open ? "✖️" : "☰"}</span>
                <span>मेन्यू</span>
              </button>
            </div>
          </div>

          {/* Desktop quick horizontal nav */}
          <nav
            className="hidden border-t border-slate-200/70 px-4 py-1.5 lg:block dark:border-luxury-gold/15"
            aria-label="मुख्य मेन्यू"
          >
            <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-1">
              {navigation.slice(0, 12).map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    `inline-flex min-h-[48px] items-center gap-1.5 rounded-xl px-3 text-sm font-bold transition ${
                      isActive
                        ? "bg-village-700 text-white dark:bg-luxury-gold dark:text-[#110f0c]"
                        : "text-slate-700 hover:bg-village-100 dark:text-luxury-ivory dark:hover:bg-white/10"
                    }`
                  }
                >
                  <span aria-hidden="true">{item.emoji}</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          </nav>

          {settings.showAnnouncementBanner && settings.announcementBanner && (
            <div className="border-t border-amber-300/60 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-950 dark:border-luxury-gold/25 dark:bg-luxury-gold/15 dark:text-luxury-ivory">
              <div className="mx-auto flex max-w-7xl items-center gap-2">
                <span aria-hidden="true">📢</span>
                <span>{settings.announcementBanner}</span>
              </div>
            </div>
          )}

          {showInstallTip && !isStandalone && (
            <div className="border-t border-slate-200 bg-village-50 px-4 py-3 text-sm text-village-900 dark:border-luxury-gold/20 dark:bg-luxury-surface dark:text-luxury-ivory">
              <div className="mx-auto flex max-w-3xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <p className="font-bold">📲 फ़ोन में ऐप की तरह लगाने के आसान कदम:</p>
                  <p>1. ब्राउज़र में ऊपर या नीचे तीन बिंदुओं (⋮) या शेयर बटन को दबाएं।</p>
                  <p>2. “Add to Home screen” या “ऐप इंस्टॉल करें” चुनें।</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowInstallTip(false)}
                  className="btn-secondary shrink-0 px-4 py-2 text-sm"
                >
                  ✖️ बंद करें
                </button>
              </div>
            </div>
          )}

          {/* Full Slide-Down Menu Drawer (mobile & desktop extra tools) */}
          {open && (
            <nav
              className="drawer-scroll max-h-[75vh] overflow-y-auto border-t border-slate-200 bg-white px-4 py-4 dark:border-luxury-gold/20 dark:bg-[#14120e]"
              aria-label="सभी विकल्प मेन्यू"
            >
              <div className="mx-auto max-w-4xl space-y-3">
                <div className="flex flex-wrap gap-2">
                  {!isStandalone && (
                    <button
                      type="button"
                      onClick={handleInstallClick}
                      className="btn-primary flex-1 text-sm"
                    >
                      <span aria-hidden="true">📲</span>
                      <span>ऐप की तरह इंस्टॉल करें</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      openStudio();
                    }}
                    className="btn-secondary text-sm"
                  >
                    <span aria-hidden="true">🎨</span>
                    <span>लुक बदलें</span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleLanguage}
                    className="btn-secondary text-sm"
                  >
                    <span aria-hidden="true">🔤</span>
                    <span>{language === "hi" ? "English" : "हिंदी"}</span>
                  </button>
                </div>

                <Suspense fallback={null}>
                  <VoicePicker compact />
                </Suspense>

                <div className="grid gap-2 sm:grid-cols-2">
                  {navigation.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === "/"}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) =>
                        `flex min-h-[52px] items-center gap-3 rounded-xl border px-4 py-2.5 text-base font-bold transition ${
                          isActive
                            ? "border-village-700 bg-village-700 text-white dark:border-luxury-gold dark:bg-luxury-gold dark:text-[#110f0c]"
                            : "border-slate-200 text-village-900 hover:bg-village-50 dark:border-luxury-gold/20 dark:text-luxury-ivory dark:hover:bg-white/5"
                        }`
                      }
                    >
                      <span className="text-xl" aria-hidden="true">{item.emoji}</span>
                      <span>{item.label}</span>
                    </NavLink>
                  ))}
                </div>
              </div>
            </nav>
          )}
        </header>

        <main id="main-content" className="flex-1" tabIndex={-1}>
          <Outlet />
        </main>

        <footer className="site-footer mt-12 border-t border-village-700/20 bg-village-900 text-white dark:border-luxury-gold/20 dark:bg-[#0d0c09]/95">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 md:grid-cols-3">
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-white">🏘️ अपना खिजरपुर</h2>
              <p className="text-sm text-village-100">
                खिजरपुर, झालावाड़, राजस्थान – पिन 326036
              </p>
              {settings.showAdminContact !== false && (
                <p className="text-sm text-village-100">
                  एडमिन: <strong>{settings.adminName || "Nirmal Dangi"}</strong> •{" "}
                  <a
                    href={`tel:${String(settings.contactPhone || "7568031559").replace(/\s+/g, "")}`}
                    className="font-bold underline"
                  >
                    📞 {settings.contactPhone || "7568031559"}
                  </a>
                </p>
              )}
              <div className="pt-2">
                <WhatsAppShareButton
                  message="अपना खिजरपुर गाँव पोर्टल देखें – गाँव, पढ़ाई, किसान और मदद एक ही जगह:"
                  path="/"
                />
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-bold text-white">⚠️ किसान सुरक्षा सलाह</h2>
              <p className="text-sm text-village-100">
                फ़ोटो से फसल की बीमारी पक्की नहीं बताई जा सकती। कोई भी दवा डालने से पहले कृषि अधिकारी या KVK से सलाह लें।
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-bold text-white">🔗 ज़रूरी लिंक</h2>
              <div className="flex flex-col gap-1.5 text-sm">
                <Link to="/madad" className="min-h-[44px] inline-flex items-center gap-2 underline">
                  📞 मदद और आपात नंबर (112, 108)
                </Link>
                {settings.enableGeminiAssistant !== false && (
                  <Link to="/ai-assistant" className="min-h-[44px] inline-flex items-center gap-2 underline">
                    ✨ AI सहायक (बोलकर पूछें)
                  </Link>
                )}
                <Link to="/school-dashboard" className="min-h-[44px] inline-flex items-center gap-2 underline">
                  📝 स्कूल डैशबोर्ड
                </Link>
                <button
                  type="button"
                  onClick={openStudio}
                  className="min-h-[44px] w-fit inline-flex items-center gap-2 text-left underline"
                >
                  🎨 लुक और आउटलाइन बदलें
                </button>
                <Link to="/admin" className="min-h-[44px] inline-flex items-center gap-2 underline">
                  ⚙️ एडमिन डैशबोर्ड
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* Fixed 5-item bottom navigation bar for phones */}
      <nav
        aria-label="नीचे का मुख्य मेन्यू"
        className="mobile-tab-bar fixed inset-x-0 bottom-0 z-50 border-t-2 border-village-700/30 bg-white lg:hidden dark:border-luxury-gold/35 dark:bg-[#11100d]"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 items-center gap-0.5 px-1 py-1">
          {mobileTabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.to === "/"}
              className={({ isActive }) =>
                `bottom-tab-item transition ${
                  isActive
                    ? "bg-village-700 text-white dark:bg-luxury-gold dark:text-[#110f0c]"
                    : "text-slate-700 dark:text-luxury-ivory"
                }`
              }
            >
              <span className="text-xl leading-none" aria-hidden="true">
                {tab.emoji}
              </span>
              <span>{tab.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      <GeminiFloatingDrawer />
      <LookStudioDrawer />
    </div>
  );
}
