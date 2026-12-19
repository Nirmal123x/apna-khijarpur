import {
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  ExternalLink,
  LayoutTemplate,
  MapPin,
  MessageCircle,
  PlayCircle,
  School,
  ShieldCheck,
  Sparkles,
  Sprout,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import FarmerServices from "../components/FarmerServices";
import {
  AnimatedStat,
  CreativeHeroTemplate,
  HeritageTimeline,
  SpotlightCard,
} from "../components/CreativeTemplate";
import { GeminiPromptButton } from "../components/GeminiAssistant";
import { LiveUpdatesSection } from "../components/AdminHelplineAndUpdates";
import { useLookStudio } from "../components/LookStudio";
import { FULL_LOOK_PRESETS, useTheme } from "../context/ThemeContext";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { useLanguage } from "../context/LanguageContext";

const cards = [
  { title: "About Village", text: "Village identity and location.", to: "/about-village", icon: MapPin },
  { title: "Village Photos", text: "Share and view photos from all villagers.", to: "/village-photos", icon: Camera },
  { title: "Village School", text: "School, teachers, classes, and notices.", to: "/village-school", icon: School },
  { title: "Kisan Sahayata Kendra", text: "Crop problems, expert help, and verified information.", to: "/kisan-sahayata-kendra", icon: Sprout },
  { title: "Village Community", text: "A shared space for village information.", to: "/village-community", icon: Users },
];

export default function Home() {
  const { settings } = useSiteSettings();
  const { language, t } = useLanguage();
  const { openStudio } = useLookStudio();
  const { applyFullLook, activeLookPresetId } = useTheme();
  const mapUrl =
    settings.mapUrl ||
    "https://www.google.com/maps/search/?api=1&query=Khijarpur%2C%20Jhalawar%2C%20Rajasthan%20326036";

  const visibleCards = cards.filter((card) => {
    if (card.to === "/village-photos" && settings.showVillagePhotos === false) return false;
    if (card.to === "/village-community" && settings.showCommunityPage === false) return false;
    return true;
  });

  const portalSteps =
    language === "hi"
      ? [
          {
            eyebrow: "कदम 01",
            title: "गांव की पहचान और तस्वीरें देखें",
            text: "खिजरपुर, चवाली नदी, मंदिर और गांववासियों द्वारा साझा की गई तस्वीरें देखें या अपनी फोटो अपलोड करें।",
          },
          {
            eyebrow: "कदम 02",
            title: "सरकारी किसान पोर्टल और फसल सहायता",
            text: "PM-KISAN, फसल बीमा, मंडी भाव, e-NAM और मौसम जानकारी एक ही स्थान पर पाएं।",
          },
          {
            eyebrow: "कदम 03",
            title: "Gemini AI से हिंदी या English में पूछें",
            text: "गांव की सत्यापित जानकारी, स्कूल नोटिस या सुरक्षित फसल मार्गदर्शन के लिए कभी भी सहायक खोलें।",
          },
        ]
      : [
          {
            eyebrow: "Step 01",
            title: "Explore village life & community photos",
            text: "Browse Khijarpur details, Chavali River, temple info, and photographs shared directly by villagers.",
          },
          {
            eyebrow: "Step 02",
            title: "Access official farmer & citizen portals",
            text: "Jump directly to PM-KISAN, PMFBY, Agmarknet mandi rates, e-NAM, Soil Health Card, and IMD weather.",
          },
          {
            eyebrow: "Step 03",
            title: "Ask the Gemini AI village assistant",
            text: "Use the glowing AI button or dedicated page for bilingual answers grounded in verified portal data.",
          },
        ];

  const rawTitle = settings.portalTitle || "Apna Khijarpur – अपना खिजरपुर";
  const [heroTitleMain, heroTitleAccent] = rawTitle.includes("–")
    ? rawTitle.split("–").map((part) => part.trim())
    : [rawTitle, ""];

  return (
    <>
      <CreativeHeroTemplate
        eyebrow="Khijarpur • Jhalawar (झालावाड़) • Rajasthan"
        title={heroTitleMain}
        highlight={heroTitleAccent}
        subtitle={
          settings.portalTagline ||
          "A digital village portal for students, families, teachers, and farmers. Scroll to watch dusk settle over Khijarpur."
        }
        actions={
          <>
            <a href={mapUrl} target="_blank" rel="noreferrer" className="btn-primary">
              <MapPin size={18} /> View on Google Maps
            </a>
            <Link
              to="/kisan-sahayata-kendra"
              className="btn-secondary border-amber-200/45 bg-white/10 text-amber-50 hover:bg-white/20"
            >
              <Sprout size={18} /> Farmer Help
            </Link>
            {settings.showVillagePhotos !== false && (
              <Link
                to="/village-photos"
                className="btn-secondary border-amber-200/45 bg-white/10 text-amber-50 hover:bg-white/20"
              >
                <Camera size={18} /> Village Photos
              </Link>
            )}
          </>
        }
        aside={
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.22em] text-amber-200/90">
              <span>Village Snapshot</span>
              <span>PIN 326036</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-amber-100/20 bg-black/20 p-3.5">
                <p className="text-[11px] uppercase tracking-wider text-amber-200/75">District</p>
                <p className="mt-1 font-semibold text-white">Jhalawar (झालावाड़)</p>
              </div>
              <div className="rounded-xl border border-amber-100/20 bg-black/20 p-3.5">
                <p className="text-[11px] uppercase tracking-wider text-amber-200/75">River</p>
                <p className="mt-1 font-semibold text-white">Chavali (चवाली)</p>
              </div>
              <div className="rounded-xl border border-amber-100/20 bg-black/20 p-3.5">
                <p className="text-[11px] uppercase tracking-wider text-amber-200/75">School</p>
                <p className="mt-1 font-semibold text-white">Classes 1 – 8</p>
              </div>
              <div className="rounded-xl border border-amber-100/20 bg-black/20 p-3.5">
                <p className="text-[11px] uppercase tracking-wider text-amber-200/75">Assistant</p>
                <p className="mt-1 font-semibold text-amber-200">Gemini EN / हिं</p>
              </div>
            </div>
            {settings.enableGeminiAssistant !== false && (
              <GeminiPromptButton
                prompt={
                  language === "hi"
                    ? "खिजरपुर गांव और इस पोर्टल की प्रमुख सुविधाएं बताएं।"
                    : "Give me a quick verified overview of Khijarpur and this portal."
                }
                label={t("geminiAskBtn")}
                className="w-full justify-center border-amber-200/50 bg-amber-300/15 text-amber-50 hover:bg-amber-300/25"
              />
            )}
          </div>
        }
      />

      <section className="page-shell space-y-12">
        {/* Animated Bento Highlights */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatedStat value={326036} label="PIN Code" sublabel="Khijarpur, Jhalawar, Rajasthan" />
          <AnimatedStat value={8} label="School Classes" sublabel="Village school (Class 1 to Class 8)" />
          <AnimatedStat value={6} label="Full Website Looks" sublabel="Switch layouts, outlines, colors & fonts live" />
          <AnimatedStat value="EN / हिं" label="Bilingual + AI" sublabel="Gemini backend assistant & dark village mode" />
        </div>

        {/* Live Village Updates & Admin Helpline */}
        <LiveUpdatesSection />

        {/* Live Website Look & Outline Switcher Bar */}
        <SpotlightCard className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-village-700 dark:text-luxury-gold">
                <LayoutTemplate size={15} /> {t("fullLookPresets")}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-village-900 dark:text-luxury-ivory">
                {language === "hi"
                  ? "पूरी वेबसाइट का लुक और आउटलाइन बदलें"
                  : "Change the entire website look & outline"}
              </h2>
            </div>
            <button type="button" onClick={openStudio} className="btn-secondary text-xs">
              <LayoutTemplate size={15} /> {t("lookStudioTitle")}
            </button>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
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
                    className="relative mb-2 flex h-11 flex-col justify-between p-1.5"
                    style={{
                      backgroundColor: preset.preview.bg,
                      border: `1.5px solid ${preset.preview.border}`,
                      borderRadius: preset.preview.radius,
                      boxShadow: preset.preview.shadow || "none",
                    }}
                  >
                    <span
                      className="h-1.5 w-8 rounded-full"
                      style={{ backgroundColor: preset.preview.accent }}
                    />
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
                        className="absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full"
                        style={{ backgroundColor: preset.preview.accent, color: preset.preview.bg }}
                      >
                        <Check size={10} />
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs font-bold">
                    {language === "hi" ? preset.nameHi : preset.name}
                  </p>
                </button>
              );
            })}
          </div>
        </SpotlightCard>

        {/* Featured Gemini AI Banner */}
        {settings.enableGeminiAssistant !== false && (
          <div className="shimmer-surface">
            <div className="shimmer-surface-inner flex flex-col items-start justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-village-700 dark:text-luxury-gold">
                  <Sparkles size={15} /> {t("geminiEyebrow")}
                </p>
                <h2 className="mt-2 font-serif text-3xl font-bold text-village-900 dark:text-luxury-ivory">
                  {t("geminiTitle")}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-luxury-muted">
                  {t("geminiWelcomeText")}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <GeminiPromptButton
                  label={t("geminiAskBtn")}
                  className="border-village-700/30"
                />
                <Link to="/ai-assistant" className="btn-primary">
                  Open Full Studio <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </div>
        )}

        <SpotlightCard className="overflow-hidden p-0">
          <div className="grid gap-0 md:grid-cols-[0.9fr_1.1fr]">
            <div className="p-6 sm:p-8">
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-village-700 dark:text-luxury-gold">
                <PlayCircle size={18} /> हिंदी वीडियो गाइड
              </p>
              <h2 className="mt-3 text-2xl font-bold text-village-900">
                इस साइट का उपयोग कैसे करें
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                वीडियो में मोबाइल मेन्यू, भाषा बदलना, गांव की तस्वीरें, किसान सहायता और स्कूल डैशबॉर्ड का उपयोग बताया गया है।
              </p>
            </div>
            <video
              controls
              playsInline
              preload="auto"
              poster="/main-village.jpg"
              className="h-full min-h-64 w-full bg-black object-cover"
              aria-label="अपना खिजरपुर वेबसाइट उपयोग करने की हिंदी वीडियो गाइड"
            >
              <source src="/how-to-use-hindi.mp4" type="video/mp4" />
              <source src="/how-to-use-hindi.webm" type="video/webm" />
              आपका ब्राउज़र वीडियो चलाने का समर्थन नहीं करता।
            </video>
          </div>
        </SpotlightCard>

        {settings.showFarmerServices !== false && <FarmerServices heading="Farmer Services" />}

        <div>
          <h2 className="section-title">Explore Khijarpur</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {visibleCards.map((card) => {
              const Icon = card.icon;
              return (
                <SpotlightCard key={card.to} as={Link} to={card.to} className="block h-full p-5">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-village-100 text-village-700 dark:bg-luxury-gold/15 dark:text-luxury-gold">
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-4 font-bold text-village-900">{card.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{card.text}</p>
                </SpotlightCard>
              );
            })}
          </div>
        </div>

        <HeritageTimeline
          title={language === "hi" ? "पोर्टल का उपयोग कैसे करें" : "How the portal works"}
          subtitle={
            language === "hi"
              ? "सत्यापित जानकारी, किसान सुरक्षा और सामुदायिक भागीदारी के साथ बनाया गया।"
              : "Designed for verified village records, farmer safety, and effortless mobile use."
          }
          steps={portalSteps}
        />

        <div className="grid gap-5 md:grid-cols-3">
          <SpotlightCard className="p-5">
            <BookOpen className="text-village-700" />
            <h2 className="mt-4 text-xl font-bold text-village-900">Village School</h2>
            <p className="mt-2 text-slate-600">
              The village has one school providing education from Class 1 to Class 8. School staff can add or update details in the School Dashboard.
            </p>
            <div className="mt-5 flex flex-wrap gap-4">
              <Link to="/village-school" className="inline-flex items-center gap-2 font-semibold text-village-700">
                Open school <ExternalLink size={17} />
              </Link>
              {settings.enableSchoolDashboard !== false && (
                <Link to="/school-dashboard" className="inline-flex items-center gap-2 font-semibold text-village-700">
                  School dashboard <ExternalLink size={17} />
                </Link>
              )}
            </div>
          </SpotlightCard>
          <SpotlightCard className="p-5">
            <MessageCircle className="text-village-700" />
            <h2 className="mt-4 text-xl font-bold text-village-900">Farmer assistance</h2>
            <p className="mt-2 text-slate-600">
              Submit crop problems, ask an agriculture expert, and review verified information. No pesticide names or doses are guessed.
            </p>
            <Link to="/farmer-dashboard" className="mt-5 inline-flex items-center gap-2 font-semibold text-village-700">
              Farmer dashboard <ExternalLink size={17} />
            </Link>
          </SpotlightCard>
          <SpotlightCard className="p-5">
            <ShieldCheck className="text-village-700" />
            <h2 className="mt-4 text-xl font-bold text-village-900">Admin control</h2>
            <p className="mt-2 text-slate-600">
              Administrators can control all portal options, approve villager photos, toggle Gemini AI, manage school info, crops, shops, and notices.
            </p>
            <Link to="/admin" className="mt-5 inline-flex items-center gap-2 font-semibold text-village-700">
              Open Admin Panel <ExternalLink size={17} />
            </Link>
          </SpotlightCard>
        </div>
      </section>
    </>
  );
}
