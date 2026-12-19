import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  Camera,
  Download,
  Home as HomeIcon,
  Languages,
  LayoutGrid,
  LayoutTemplate,
  Megaphone,
  Menu,
  Moon,
  School,
  ShieldCheck,
  Sprout,
  Sun,
  X,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { useLanguage } from "../context/LanguageContext";
import { VillageBackground } from "./VillageScene";
import { AmbientFireflies, ScrollProgressBar } from "./CreativeTemplate";
import { GeminiFloatingDrawer } from "./GeminiAssistant";
import { LookStudioDrawer, useLookStudio } from "./LookStudio";

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showInstallTip, setShowInstallTip] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const { openStudio } = useLookStudio();
  const { settings } = useSiteSettings();
  const { language, toggleLanguage, t } = useLanguage();
  const location = useLocation();

  const navigation = [
    { label: t("home"), to: "/" },
    { label: t("aboutVillage"), to: "/about-village" },
    ...(settings.showVillagePhotos !== false ? [{ label: t("villagePhotos"), to: "/village-photos" }] : []),
    { label: t("chavaliRiver"), to: "/chavali-river" },
    { label: t("temple"), to: "/temple" },
    { label: t("villageSchool"), to: "/village-school" },
    ...(settings.enableSchoolDashboard !== false
      ? [{ label: t("schoolDashboard"), to: "/school-dashboard" }]
      : []),
    { label: t("emitra"), to: "/e-mitra" },
    ...(settings.showVillageShops !== false ? [{ label: t("allShops"), to: "/all-shops" }] : []),
    { label: t("kisanKendra"), to: "/kisan-sahayata-kendra" },
    ...(settings.enableGeminiAssistant !== false
      ? [{ label: t("aiAssistant"), to: "/ai-assistant" }]
      : []),
    ...(settings.showCommunityPage !== false
      ? [{ label: t("villageCommunity"), to: "/village-community" }]
      : []),
    { label: t("farmerDashboard"), to: "/farmer-dashboard" },
    { label: t("contactUs"), to: "/contact" },
    { label: t("admin"), to: "/admin" },
  ];

  const mobileTabs = [
    { label: t("home"), to: "/", icon: HomeIcon },
    { label: t("kisan"), to: "/kisan-sahayata-kendra", icon: Sprout },
    { label: t("school"), to: "/village-school", icon: School },
    { label: t("photos"), to: "/village-photos", icon: Camera },
    { label: t("dashboard"), to: "/school-dashboard", icon: LayoutGrid },
  ];

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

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
    <div className="relative min-h-screen pb-24 lg:pb-0">
      <ScrollProgressBar />
      {isDark && <VillageBackground fixed />}
      <AmbientFireflies count={isDark ? 18 : 10} />

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="site-header sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-luxury-gold/20 dark:bg-[#11100d]/85">
          <div className="site-header-inner mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
            <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
              <span className="site-logo-mark grid h-10 w-10 place-items-center rounded-xl bg-village-700 text-lg font-bold text-white dark:border dark:border-luxury-gold/40 dark:bg-luxury-gold/15 dark:text-luxury-gold">
                खि
              </span>
              <span>
                <span className="block font-serif text-base font-bold tracking-[0.14em] text-village-900 dark:text-luxury-ivory sm:text-lg">
                  K H I J A R P U R
                </span>
                <span className="block text-[11px] text-slate-500 dark:text-luxury-muted">
                  {settings.portalTitle || "Apna Khijarpur • अपना खिजरपुर"}
                </span>
              </span>
            </Link>

            <nav className="hidden flex-wrap items-center gap-1 lg:flex" aria-label="Main navigation">
              {navigation.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `rounded-lg px-2 py-2 text-xs font-semibold transition ${
                      isActive
                        ? "bg-village-100 text-village-900 dark:bg-luxury-gold/20 dark:text-luxury-gold"
                        : "text-slate-600 hover:bg-village-50 dark:text-luxury-muted dark:hover:bg-white/5 dark:hover:text-luxury-ivory"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleLanguage}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-village-900 transition active:scale-95 hover:bg-slate-100 dark:border-luxury-gold/30 dark:text-luxury-gold dark:hover:bg-white/5"
                aria-label={language === "en" ? "Switch to Hindi" : "Switch to English"}
                title={language === "en" ? "हिंदी में बदलें" : "Switch to English"}
              >
                <Languages size={16} />
                {language === "en" ? "हिं" : "EN"}
              </button>

              {!isStandalone && (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-village-300 bg-village-50 px-3 text-xs font-semibold text-village-900 transition active:scale-95 hover:bg-village-100 dark:border-luxury-gold/35 dark:bg-luxury-gold/10 dark:text-luxury-gold dark:hover:bg-luxury-gold/20"
                  title="Install mobile app"
                >
                  <Download size={15} />
                  <span className="hidden sm:inline">{t("installApp")}</span>
                  <span className="sm:hidden">{t("app")}</span>
                </button>
              )}

              <button
                type="button"
                onClick={toggleTheme}
                className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-village-900 transition active:scale-95 hover:bg-slate-100 dark:border-luxury-gold/30 dark:text-luxury-gold dark:hover:bg-white/5"
                aria-label={isDark ? "Switch to light mode" : "Switch to dark village mode"}
                title={isDark ? "Light mode" : "Dark village mode"}
              >
                {isDark ? <Sun size={18} /> : <Moon size={18} />}
              </button>

              <button
                type="button"
                onClick={openStudio}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-village-300 bg-village-50 px-3 text-xs font-semibold text-village-900 transition active:scale-95 hover:bg-village-100 dark:border-luxury-gold/35 dark:bg-luxury-gold/10 dark:text-luxury-gold dark:hover:bg-luxury-gold/20"
                aria-label={t("openLookStudio")}
                title={t("lookStudioTitle")}
              >
                <LayoutTemplate size={15} />
                <span className="hidden sm:inline">{t("looksBtn")}</span>
              </button>

              <button
                type="button"
                className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-village-900 lg:hidden dark:border-luxury-gold/30 dark:text-luxury-ivory"
                onClick={() => setOpen((value) => !value)}
                aria-label={open ? t("closeMenu") : t("openMenu")}
              >
                {open ? <X size={19} /> : <Menu size={19} />}
              </button>
            </div>
          </div>

          {settings.showAnnouncementBanner && settings.announcementBanner && (
            <div className="border-t border-amber-300/60 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-950 dark:border-luxury-gold/25 dark:bg-luxury-gold/15 dark:text-luxury-ivory">
              <div className="mx-auto flex max-w-7xl items-center gap-2">
                <Megaphone size={14} className="shrink-0 text-amber-700 dark:text-luxury-gold" />
                <span>{settings.announcementBanner}</span>
              </div>
            </div>
          )}

          {showInstallTip && !isStandalone && (
            <div className="border-t border-slate-200 bg-village-50 px-4 py-3 text-xs text-village-900 dark:border-luxury-gold/20 dark:bg-luxury-surface dark:text-luxury-ivory">
              <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
                <p>
                  To install <strong>Apna Khijarpur</strong> as a mobile app: tap your browser&apos;s{" "}
                  <strong>Share / Menu</strong> button and choose <strong>Add to Home Screen</strong> or{" "}
                  <strong>Install app</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => setShowInstallTip(false)}
                  className="shrink-0 rounded-lg px-2 py-1 font-semibold underline"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {open && (
            <nav
              className="max-h-[75vh] overflow-y-auto border-t border-slate-200 bg-white px-4 py-3 lg:hidden dark:border-luxury-gold/20 dark:bg-[#14120e]"
              aria-label={t("mobileMenu")}
            >
              <div className="grid gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    openStudio();
                  }}
                  className="mb-2 flex items-center justify-between rounded-xl border border-village-300 bg-village-50 px-3.5 py-3 text-sm font-semibold text-village-900 dark:border-luxury-gold/35 dark:bg-luxury-gold/10 dark:text-luxury-gold"
                >
                  <span className="flex items-center gap-2">
                    <LayoutTemplate size={17} /> {t("lookStudioTitle")}
                  </span>
                  <span className="text-xs opacity-80">{t("looksBtn")}</span>
                </button>
                {navigation.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-semibold transition ${
                        isActive
                          ? "bg-village-100 text-village-900 dark:bg-luxury-gold/20 dark:text-luxury-gold"
                          : "text-slate-700 hover:bg-slate-50 dark:text-luxury-ivory dark:hover:bg-white/5"
                      }`
                    }
                  >
                    <span>{item.label}</span>
                    {item.to === "/admin" && <ShieldCheck size={16} />}
                  </NavLink>
                ))}
              </div>
            </nav>
          )}
        </header>

        <main className="flex-1">
          <Outlet />
        </main>

        <footer className="site-footer mt-16 border-t border-village-700/20 bg-village-900 text-white dark:border-luxury-gold/20 dark:bg-[#0d0c09]/90 dark:backdrop-blur-md">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-3">
            <div>
              <h2 className="font-serif text-xl font-bold dark:text-luxury-ivory">Apna Khijarpur</h2>
              <p className="mt-2 text-sm text-village-100 dark:text-luxury-muted">
                Khijarpur, Jhalawar (झालावाड़), Rajasthan – PIN 326036
              </p>
              {settings.showAdminContact !== false && (
                <p className="mt-3 text-sm text-village-100 dark:text-luxury-ivory">
                  Admin: <strong>{settings.adminName || "Nirmal Dangi"}</strong>{" "}
                  •{" "}
                  <a
                    href={`tel:${String(settings.contactPhone || "7568031559").replace(/\s+/g, "")}`}
                    className="underline"
                  >
                    {settings.contactPhone || "7568031559"}
                  </a>
                </p>
              )}
            </div>
            <div>
              <h2 className="font-semibold dark:text-luxury-gold">Farmer safety</h2>
              <p className="mt-2 text-sm text-village-100 dark:text-luxury-muted">
                Photograph diagnosis is not always accurate. Consult a qualified agriculture officer or KVK expert before chemical use.
              </p>
            </div>
            <div className="space-y-2">
              <h2 className="font-semibold dark:text-luxury-gold">{t("footerDashboards")}</h2>
              <div className="flex flex-col gap-1.5 text-sm">
                {settings.enableGeminiAssistant !== false && (
                  <Link to="/ai-assistant" className="text-village-100 underline dark:text-luxury-ivory">
                    {t("geminiTitle")}
                  </Link>
                )}
                <Link to="/school-dashboard" className="text-village-100 underline dark:text-luxury-ivory">
                  {t("footerSchoolDashboard")}
                </Link>
                <button
                  type="button"
                  onClick={openStudio}
                  className="w-fit text-left text-village-100 underline dark:text-luxury-ivory"
                >
                  {t("lookStudioTitle")}
                </button>
                <Link to="/admin" className="text-village-100 underline dark:text-luxury-ivory">
                  {t("footerAdminDashboard")}
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* Native-feel Mobile App Bottom Tab Bar */}
      <nav
        aria-label={t("bottomTabs")}
        className="mobile-tab-bar fixed inset-x-0 bottom-0 z-50 border-t border-slate-200/90 bg-white/95 backdrop-blur-lg lg:hidden dark:border-luxury-gold/25 dark:bg-[#11100d]/92"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <div className="mx-auto grid max-w-lg grid-cols-6 items-center px-1 py-1.5">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.to === "/"}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition active:scale-95 ${
                    isActive
                      ? "text-village-700 dark:text-luxury-gold"
                      : "text-slate-500 dark:text-luxury-muted"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`rounded-full px-3 py-1 transition ${
                        isActive
                          ? "bg-village-100 dark:bg-luxury-gold/15"
                          : "bg-transparent"
                      }`}
                    >
                      <Icon size={18} />
                    </span>
                    <span>{tab.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition active:scale-95 ${
              open
                ? "text-village-700 dark:text-luxury-gold"
                : "text-slate-500 dark:text-luxury-muted"
            }`}
          >
            <span
              className={`rounded-full px-3 py-1 transition ${
                open ? "bg-village-100 dark:bg-luxury-gold/15" : "bg-transparent"
              }`}
            >
              <LayoutGrid size={18} />
            </span>
            <span>{t("more")}</span>
          </button>
        </div>
      </nav>

      <GeminiFloatingDrawer />
      <LookStudioDrawer />
    </div>
  );
}
