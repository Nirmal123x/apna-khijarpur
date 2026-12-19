import { ShieldCheck, Sparkles, Sprout, Waves, BookOpen } from "lucide-react";
import {
  CreativeHeroTemplate,
  SpotlightCard,
} from "../components/CreativeTemplate";
import { GeminiChatPanel, useGeminiAssistant } from "../components/GeminiAssistant";
import { useLanguage } from "../context/LanguageContext";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { EmptyState } from "../components/Common";

export default function AiAssistant() {
  const { language, t } = useLanguage();
  const { settings } = useSiteSettings();
  const { sendMessage } = useGeminiAssistant();

  const topics =
    language === "hi"
      ? [
          {
            icon: Sprout,
            title: "फसल और खेती",
            text: "पीली पत्तियां, कीट लक्षण, सिंचाई और सरकारी कृषि योजनाएं।",
            prompt: "मेरी फसल की देखभाल के सुरक्षित सामान्य नियम और सरकारी पोर्टल बताएं।",
          },
          {
            icon: Waves,
            title: "खिजरपुर और चवाली नदी",
            text: "गांव की पहचान, जिला झालावाड़ और सत्यापित स्थानीय जानकारी।",
            prompt: "खिजरपुर गांव और चवाली नदी के बारे में सत्यापित जानकारी बताएं।",
          },
          {
            icon: BookOpen,
            title: "गांव का स्कूल और सेवाएं",
            text: "कक्षा 1–8 स्कूल, नोटिस, ई-मित्र और स्थानीय सहायता।",
            prompt: "गांव के स्कूल और ई-मित्र सेवा के बारे में जानकारी दें।",
          },
        ]
      : [
          {
            icon: Sprout,
            title: "Crop & Farmer Help",
            text: "Preliminary symptoms, safe prevention habits, and official govt links.",
            prompt: "Share safe general crop care tips and official Rajasthan farmer portals.",
          },
          {
            icon: Waves,
            title: "Khijarpur & Chavali River",
            text: "Verified village identity, location in Jhalawar, and local landmarks.",
            prompt: "Tell me the verified facts about Khijarpur village and Chavali River.",
          },
          {
            icon: BookOpen,
            title: "School & Citizen Services",
            text: "Class 1–8 village school notices, E-Mitra, and community portals.",
            prompt: "What school details and E-Mitra citizen services are available on this portal?",
          },
        ];

  return (
    <>
      <CreativeHeroTemplate
        eyebrow={t("geminiEyebrow")}
        title={t("geminiPageTitle")}
        highlight="Gemini AI"
        subtitle={t("geminiWelcomeText")}
        aside={
          <div className="space-y-3 text-sm text-amber-50/90">
            <div className="flex items-center gap-2 font-semibold text-amber-200">
              <ShieldCheck size={18} />
              <span>{t("geminiTrustTitle")}</span>
            </div>
            <p className="leading-relaxed text-amber-50/80">{t("geminiSafetyShort")}</p>
            <p className="flex items-center gap-1.5 text-xs text-amber-200/80">
              <Sparkles size={14} /> {t("geminiBilingualNote")}
            </p>
          </div>
        }
      />

      <section className="page-shell space-y-8">
        {settings.enableGeminiAssistant === false ? (
          <EmptyState
            title={t("geminiDisabledTitle")}
            text={t("geminiDisabledText")}
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[0.82fr_1.18fr]">
            <div className="space-y-4">
              {topics.map((topic) => {
                const Icon = topic.icon;
                return (
                  <SpotlightCard
                    key={topic.title}
                    as="button"
                    type="button"
                    onClick={() => sendMessage(topic.prompt)}
                    className="w-full p-5 text-left"
                  >
                    <div className="flex items-start gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-village-100 text-village-700 dark:bg-luxury-gold/15 dark:text-luxury-gold">
                        <Icon size={19} />
                      </span>
                      <div>
                        <h2 className="font-bold text-village-900 dark:text-luxury-ivory">
                          {topic.title}
                        </h2>
                        <p className="mt-1 text-sm text-slate-600 dark:text-luxury-muted">
                          {topic.text}
                        </p>
                      </div>
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>

            <div className="shimmer-surface">
              <div className="shimmer-surface-inner overflow-hidden">
                <GeminiChatPanel embedded />
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
