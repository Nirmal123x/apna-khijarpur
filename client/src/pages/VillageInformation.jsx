import { Link } from "react-router-dom";
import { EmptyState } from "../components/Common";
import { SectionActionBar } from "../components/AccessibleActions";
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
    const riverText =
      settings.chavaliRiverText ||
      "चवाली नदी खिजरपुर गाँव की प्रमुख नदी है। इसकी और पक्की जानकारी, फोटो और रास्ता सही जांच के बाद ही यहाँ जोड़ा जाएगा।";
    return (
      <>
        <CreativeHeroTemplate
          eyebrow="🌊 गाँव की नदी"
          title="चवाली नदी"
          highlight="Chavali River"
          subtitle="खिजरपुर, झालावाड़, राजस्थान के पास स्थित नदी।"
          actions={
            <>
              <a href={mapUrl} target="_blank" rel="noreferrer" className="btn-primary">
                <span aria-hidden="true">📍</span>
                <span>नक्शा खोलें</span>
              </a>
              <GeminiPromptButton
                prompt="खिजरपुर के पास चवाली नदी के बारे में सत्यापित जानकारी दें।"
                label="✨ AI से पूछें"
                className="border-amber-200/45 bg-white/10 text-amber-50 hover:bg-white/20"
              />
            </>
          }
        />
        <section className="page-shell space-y-6">
          <SpotlightCard className="p-6">
            <h2 className="text-2xl font-bold text-village-900 dark:text-luxury-ivory">
              🌊 चवाली नदी के बारे में
            </h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-700 dark:text-luxury-muted">
              {riverText}
            </p>
            {settings.showVillagePhotos !== false && (
              <Link to="/village-photos" className="btn-secondary mt-5">
                <span aria-hidden="true">📷</span>
                <span>गाँव की फोटो देखें</span>
              </Link>
            )}
            <SectionActionBar
              text={`चवाली नदी। ${riverText}`}
              shareMessage="अपना खिजरपुर – चवाली नदी की जानकारी:"
              path="/chavali-river"
            />
          </SpotlightCard>
        </section>
      </>
    );
  }

  if (type === "temple") {
    const templeText =
      settings.templeInfoText ||
      "मंदिर का नाम, समय, पता और फोटो अभी जोड़े नहीं गए हैं। सही जानकारी मिलने पर एडमिन यहाँ जोड़ेंगे।";
    return (
      <>
        <CreativeHeroTemplate
          eyebrow="🛕 गाँव के स्थल"
          title="मंदिर"
          highlight="गाँव का मंदिर"
          subtitle="मंदिर से जुड़ी जानकारी केवल सही जांच के बाद ही यहाँ दिखाई जाती है।"
          actions={
            <GeminiPromptButton
              prompt="क्या खिजरपुर पोर्टल पर मंदिर की कोई सत्यापित जानकारी जोड़ी गई है?"
              label="✨ AI से पूछें"
              className="border-amber-200/45 bg-white/10 text-amber-50 hover:bg-white/20"
            />
          }
        />
        <section className="page-shell space-y-5">
          {settings.templeInfoText ? (
            <SpotlightCard className="p-6">
              <h2 className="text-2xl font-bold text-village-900 dark:text-luxury-ivory">
                🛕 मंदिर की जानकारी
              </h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-700 dark:text-luxury-muted">
                {settings.templeInfoText}
              </p>
            </SpotlightCard>
          ) : (
            <EmptyState
              title="मंदिर की जानकारी अभी उपलब्ध नहीं है"
              text="मंदिर का नाम, पता, समय और फोटो अभी जोड़े नहीं गए हैं।"
            />
          )}
          <SectionActionBar
            text={templeText}
            shareMessage="अपना खिजरपुर – गाँव के मंदिर की जानकारी:"
            path="/temple"
          />
        </section>
      </>
    );
  }

  const villageSpeech =
    settings.aboutVillageText ||
    "खिजरपुर गाँव, जिला झालावाड़, राजस्थान, पिन कोड 326036। पास की नदी चवाली नदी है। गाँव में कक्षा 1 से 8 तक का एक स्कूल है।";

  const villageSteps = [
    {
      eyebrow: "पता",
      title: "खिजरपुर, झालावाड़, राजस्थान",
      text: "पिन कोड 326036। सही रास्ता देखने के लिए नक्शा बटन दबाएं।",
    },
    {
      eyebrow: "नदी",
      title: "चवाली नदी",
      text: "चवाली नदी की जानकारी और गाँव वालों की फोटो देखें।",
    },
    {
      eyebrow: "शिक्षा",
      title: "गाँव का स्कूल (कक्षा 1 से 8)",
      text: "स्कूल, शिक्षक, समय और नोटिस की जानकारी स्कूल पेज पर देखें।",
    },
  ];

  return (
    <>
      <CreativeHeroTemplate
        eyebrow="🏘️ गाँव परिचय"
        title="खिजरपुर"
        highlight="अपना गाँव"
        subtitle="जिला झालावाड़, राजस्थान • पिन 326036"
        actions={
          <>
            <a href={mapUrl} target="_blank" rel="noreferrer" className="btn-primary">
              <span aria-hidden="true">📍</span>
              <span>गूगल मैप पर देखें</span>
            </a>
            <Link to="/madad" className="btn-secondary border-amber-200/45 bg-white/10 text-amber-50 hover:bg-white/20">
              <span aria-hidden="true">📞</span>
              <span>मदद और नंबर</span>
            </Link>
          </>
        }
        aside={
          <dl className="space-y-3 text-base text-amber-50">
            <div className="flex justify-between gap-4 border-b border-amber-100/20 pb-2">
              <dt className="text-amber-200">गाँव</dt>
              <dd className="font-bold">खिजरपुर</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-amber-100/20 pb-2">
              <dt className="text-amber-200">जिला</dt>
              <dd className="font-bold">झालावाड़</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-amber-100/20 pb-2">
              <dt className="text-amber-200">राज्य</dt>
              <dd className="font-bold">राजस्थान</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-amber-100/20 pb-2">
              <dt className="text-amber-200">पिन कोड</dt>
              <dd className="font-bold">326036</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-amber-200">नदी</dt>
              <dd className="font-bold">चवाली नदी</dd>
            </div>
          </dl>
        }
      />
      <section className="page-shell space-y-6">
        <SpotlightCard className="p-5 sm:p-6">
          <h2 className="text-2xl font-bold text-village-900 dark:text-luxury-ivory">
            🏘️ खिजरपुर के बारे में
          </h2>
          <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-700 dark:text-luxury-muted">
            {villageSpeech}
          </p>
          <SectionActionBar
            text={villageSpeech}
            shareMessage="अपना खिजरपुर गाँव (झालावाड़, राजस्थान) की जानकारी:"
            path="/about-village"
          />
        </SpotlightCard>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SpotlightCard as={Link} to="/chavali-river" className="block p-5">
            <span className="text-3xl" aria-hidden="true">🌊</span>
            <h2 className="mt-3 text-xl font-bold text-village-900 dark:text-luxury-ivory">चवाली नदी</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-luxury-muted">नदी के बारे में जानकारी देखें।</p>
          </SpotlightCard>
          <SpotlightCard as={Link} to="/village-school" className="block p-5">
            <span className="text-3xl" aria-hidden="true">🏫</span>
            <h2 className="mt-3 text-xl font-bold text-village-900 dark:text-luxury-ivory">गाँव का स्कूल</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-luxury-muted">कक्षा 1 से 8, शिक्षक और नोटिस।</p>
          </SpotlightCard>
          <SpotlightCard as={Link} to="/village-photos" className="block p-5">
            <span className="text-3xl" aria-hidden="true">📷</span>
            <h2 className="mt-3 text-xl font-bold text-village-900 dark:text-luxury-ivory">गाँव की फोटो</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-luxury-muted">फोटो देखें या अपनी फोटो डालें।</p>
          </SpotlightCard>
        </div>

        <HeritageTimeline
          title="गाँव की खास बातें"
          subtitle="यहाँ केवल सही और जाँची गई जानकारी ही दिखाई जाती है।"
          steps={villageSteps}
        />
      </section>
    </>
  );
}
