import { Camera, Compass, ExternalLink, Landmark, MapPin, School, Waves } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "../components/Common";
import {
  CreativeHeroTemplate,
  HeritageTimeline,
  SpotlightCard,
} from "../components/CreativeTemplate";
import { GeminiPromptButton } from "../components/GeminiAssistant";
import { useSiteSettings } from "../context/SiteSettingsContext";

export default function VillageInformation({ type }) {
  const { settings } = useSiteSettings();
  const mapUrl =
    settings.mapUrl ||
    "https://www.google.com/maps/search/?api=1&query=Khijarpur%2C%20Jhalawar%2C%20Rajasthan%20326036";

  if (type === "river") {
    return (
      <>
        <CreativeHeroTemplate
          eyebrow="Village Geography • भौगोलिक पहचान"
          title="Chavali River"
          highlight="चवाली नदी"
          subtitle="The river identified for Khijarpur, Jhalawar, Rajasthan."
          actions={
            <>
              <a href={mapUrl} target="_blank" rel="noreferrer" className="btn-primary">
                <MapPin size={18} /> View on Google Maps
              </a>
              <GeminiPromptButton
                prompt="What verified information does this portal have about Chavali River (चवाली नदी) near Khijarpur?"
                className="border-amber-200/45 bg-white/10 text-amber-50 hover:bg-white/20"
              />
            </>
          }
          aside={
            <div className="space-y-2 text-sm text-amber-50/90">
              <div className="flex items-center gap-2 font-semibold text-amber-200">
                <Waves size={18} /> Verified Baseline
              </div>
              <p className="text-amber-50/80">
                Region: Khijarpur, District Jhalawar (झालावाड़), Rajasthan • PIN 326036.
              </p>
            </div>
          }
        />
        <section className="page-shell space-y-6">
          <SpotlightCard className="p-6">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-village-100 text-village-700 dark:bg-luxury-gold/15 dark:text-luxury-gold">
              <Waves size={22} />
            </span>
            <h2 className="mt-4 font-serif text-2xl font-bold text-village-900">
              Chavali River (चवाली नदी)
            </h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-600">
              {settings.chavaliRiverText ||
                "Detailed river information, photographs, and local guidance should be verified before publishing. This portal intentionally does not invent them."}
            </p>
            {settings.showVillagePhotos !== false && (
              <Link to="/village-photos" className="btn-secondary mt-5">
                <Camera size={17} /> View Village Photos
              </Link>
            )}
          </SpotlightCard>
        </section>
      </>
    );
  }

  if (type === "temple") {
    return (
      <>
        <CreativeHeroTemplate
          eyebrow="Village Places • गांव के स्थल"
          title="Temple"
          highlight="मंदिर"
          subtitle="Temple information is published only after verification by the village community."
          actions={
            <GeminiPromptButton
              prompt="Has any verified temple information been added to the Khijarpur portal yet?"
              className="border-amber-200/45 bg-white/10 text-amber-50 hover:bg-white/20"
            />
          }
          aside={
            <div className="space-y-2 text-sm text-amber-50/90">
              <div className="flex items-center gap-2 font-semibold text-amber-200">
                <Landmark size={18} /> Verification Policy
              </div>
              <p className="text-amber-50/80">
                Temple names, timings, and contact details are entered only by administrators with confirmed village records.
              </p>
            </div>
          }
        />
        <section className="page-shell">
          {settings.templeInfoText ? (
            <SpotlightCard className="p-6">
              <h2 className="font-serif text-2xl font-bold text-village-900">
                Temple Information
              </h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-600">
                {settings.templeInfoText}
              </p>
            </SpotlightCard>
          ) : (
            <EmptyState
              title="Temple details are not available yet"
              text="Temple name, address, timings, photographs, and contact details have not been supplied."
            />
          )}
        </section>
      </>
    );
  }

  const villageSteps = [
    {
      eyebrow: "Location",
      title: "Khijarpur, Jhalawar (झालावाड़), Rajasthan",
      text: "PIN code 326036. Open Google Maps below for verified route directions.",
    },
    {
      eyebrow: "River",
      title: "Chavali River (चवाली नदी)",
      text: "Explore the dedicated Chavali River page or share verified community photographs in the Village Photos gallery.",
    },
    {
      eyebrow: "Education",
      title: "One Village School (Classes 1–8)",
      text: "Verified school timings, teacher profiles, and notices are maintained via the School Dashboard and Admin Panel.",
    },
  ];

  return (
    <>
      <CreativeHeroTemplate
        eyebrow="About the Village • गांव परिचय"
        title="Khijarpur"
        highlight="खिजरपुर"
        subtitle="Verified village identity, location, education, and community services for residents and visitors."
        actions={
          <>
            <a href={mapUrl} target="_blank" rel="noreferrer" className="btn-primary">
              Google Maps <ExternalLink size={18} />
            </a>
            <GeminiPromptButton
              prompt="Give me the verified details of Khijarpur village in Jhalawar, Rajasthan."
              className="border-amber-200/45 bg-white/10 text-amber-50 hover:bg-white/20"
            />
          </>
        }
        aside={
          <dl className="space-y-3 text-sm text-amber-50/90">
            <div className="flex justify-between gap-4 border-b border-amber-100/15 pb-2">
              <dt className="text-amber-200/75">Village</dt>
              <dd className="font-semibold">Khijarpur (खिजरपुर)</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-amber-100/15 pb-2">
              <dt className="text-amber-200/75">District</dt>
              <dd className="font-semibold">Jhalawar (झालावाड़)</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-amber-100/15 pb-2">
              <dt className="text-amber-200/75">State</dt>
              <dd className="font-semibold">Rajasthan</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-amber-100/15 pb-2">
              <dt className="text-amber-200/75">PIN</dt>
              <dd className="font-semibold">326036</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-amber-200/75">River</dt>
              <dd className="font-semibold">Chavali (चवाली नदी)</dd>
            </div>
          </dl>
        }
      />
      <section className="page-shell space-y-10">
        {settings.aboutVillageText && (
          <SpotlightCard className="p-6">
            <h2 className="font-serif text-2xl font-bold text-village-900">About Khijarpur</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-600">
              {settings.aboutVillageText}
            </p>
          </SpotlightCard>
        )}

        <div className="grid gap-5 md:grid-cols-3">
          <SpotlightCard as={Link} to="/chavali-river" className="block p-5">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-village-100 text-village-700 dark:bg-luxury-gold/15 dark:text-luxury-gold">
              <Waves size={20} />
            </span>
            <h2 className="mt-4 text-lg font-bold text-village-900">Chavali River</h2>
            <p className="mt-1.5 text-sm text-slate-600">Explore verified river information and location details.</p>
          </SpotlightCard>
          <SpotlightCard as={Link} to="/village-school" className="block p-5">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-village-100 text-village-700 dark:bg-luxury-gold/15 dark:text-luxury-gold">
              <School size={20} />
            </span>
            <h2 className="mt-4 text-lg font-bold text-village-900">Village School</h2>
            <p className="mt-1.5 text-sm text-slate-600">Classes 1 to 8, teachers, timings, and published notices.</p>
          </SpotlightCard>
          <SpotlightCard as="a" href={mapUrl} target="_blank" rel="noreferrer" className="block p-5">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-village-100 text-village-700 dark:bg-luxury-gold/15 dark:text-luxury-gold">
              <Compass size={20} />
            </span>
            <h2 className="mt-4 text-lg font-bold text-village-900">Directions</h2>
            <p className="mt-1.5 text-sm text-slate-600">Open Google Maps search for Khijarpur, Jhalawar 326036.</p>
          </SpotlightCard>
        </div>

        <HeritageTimeline
          title="Khijarpur Highlights"
          subtitle="Verified village baseline records displayed without invented details."
          steps={villageSteps}
        />
      </section>
    </>
  );
}
