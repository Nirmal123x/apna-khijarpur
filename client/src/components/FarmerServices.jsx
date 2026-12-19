import { memo } from "react";
import { ArrowUpRight } from "lucide-react";
import { OrbitalSphere } from "./VillageScene";

export const OFFICIAL_FARMER_SERVICES = [
  {
    id: "pm-kisan",
    emoji: "💰",
    title: "PM-KISAN",
    subtitle: "किसान परिवारों को सरकारी आर्थिक मदद",
    url: "https://pmkisan.gov.in",
  },
  {
    id: "crop-insurance",
    emoji: "🛡️",
    title: "फसल बीमा (PMFBY)",
    subtitle: "फसल खराब होने पर बीमा मदद",
    url: "https://pmfby.gov.in",
  },
  {
    id: "mandi-prices",
    emoji: "📊",
    title: "मंडी भाव (Agmarknet)",
    subtitle: "आज के ताज़ा मंडी दाम देखें",
    url: "https://agmarknet.gov.in",
  },
  {
    id: "e-nam",
    emoji: "🛒",
    title: "e-NAM ऑनलाइन मंडी",
    subtitle: "ऑनलाइन फसल बेचने का सरकारी मंच",
    url: "https://www.enam.gov.in",
  },
  {
    id: "soil-health-card",
    emoji: "🌱",
    title: "मिट्टी जांच कार्ड",
    subtitle: "जानें आपकी मिट्टी को क्या चाहिए",
    url: "https://soilhealth.dac.gov.in",
  },
  {
    id: "weather",
    emoji: "⛅",
    title: "मौसम जानकारी (IMD)",
    subtitle: "सरकारी मौसम विभाग की ताज़ा खबर",
    url: "https://mausam.imd.gov.in",
  },
];

function FarmerServices({ showSphere = true, heading = "Kisan Portals", compact = false }) {
  return (
    <section
      className={`relative overflow-hidden rounded-3xl border transition-colors ${
        compact ? "px-5 py-7 sm:px-8" : "px-5 py-9 sm:px-10 sm:py-12"
      } border-village-200/80 bg-white shadow-soft dark:border-luxury-border dark:bg-[#14110c] dark:shadow-luxury`}
    >
      {showSphere && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-25 dark:opacity-80">
          <OrbitalSphere />
        </div>
      )}

      <div className="relative z-10">
        {heading && (
          <div className="mb-4 flex items-center justify-between border-b border-slate-200/80 pb-4 dark:border-luxury-gold/25">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-village-700 dark:text-luxury-gold">
                K H I J A R P U R
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold tracking-wide text-village-900 dark:text-luxury-ivory sm:text-3xl">
                {heading}
              </h2>
            </div>
            <span className="rounded-full border border-village-200 bg-village-50 px-3 py-1 text-xs font-semibold text-village-700 dark:border-luxury-gold/30 dark:bg-luxury-gold/10 dark:text-luxury-gold">
              Official Govt Links
            </span>
          </div>
        )}

        <div className="divide-y divide-slate-200/80 dark:divide-luxury-gold/20">
          {OFFICIAL_FARMER_SERVICES.map((service) => (
            <a
              key={service.id}
              href={service.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-[72px] items-center justify-between gap-4 py-4 transition active:scale-[0.99]"
            >
              <div className="flex items-start gap-3">
                <span className="mt-1 text-2xl shrink-0" aria-hidden="true">{service.emoji}</span>
                <div>
                  <h3 className="text-xl font-bold text-village-900 transition-colors group-hover:text-village-700 dark:text-luxury-ivory dark:group-hover:text-luxury-gold">
                    {service.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-slate-600 dark:text-luxury-muted">
                    {service.subtitle}
                  </p>
                </div>
              </div>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 text-village-700 transition group-hover:border-village-500 group-hover:bg-village-50 dark:border-luxury-gold/25 dark:text-luxury-gold dark:group-hover:border-luxury-gold dark:group-hover:bg-luxury-gold/15">
                <ArrowUpRight size={18} />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export default memo(FarmerServices);
