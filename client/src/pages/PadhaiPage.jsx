import { Link } from "react-router-dom";
import { SectionActionBar } from "../components/AccessibleActions";
import { CAREER_AND_STUDY_DATA, OFFICIAL_STUDY_LINKS } from "../data/villageData";

export default function PadhaiPage() {
  const pageIntro =
    "पढ़ाई और आगे के रास्ते। यहाँ कक्षा 1 से 8 की जानकारी, 10वीं और 12वीं के बाद के कोर्स जैसे ITI, डिप्लोमा, खेती, पुलिस, सेना, शिक्षक और नर्सिंग की आसान जानकारी दी गई है। यह पेज बिना इंटरनेट के भी खुलता है।";

  return (
    <div className="page-shell space-y-6">
      <section className="card space-y-3" aria-labelledby="padhai-heading">
        <p className="text-sm font-bold text-village-700 dark:text-luxury-gold">
          📚 पढ़ाई और करियर (ऑफ़लाइन भी उपलब्ध)
        </p>
        <h1 id="padhai-heading" className="text-3xl font-bold text-village-900 dark:text-luxury-ivory">
          पढ़ाई और आगे के रास्ते
        </h1>
        <p className="text-slate-700 dark:text-luxury-muted">{pageIntro}</p>

        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <Link to="/village-school" className="btn-primary w-full justify-center sm:w-auto">
            <span aria-hidden="true">🏫</span>
            <span>गाँव का स्कूल देखें</span>
          </Link>
          <Link to="/school-dashboard" className="btn-secondary w-full justify-center sm:w-auto">
            <span aria-hidden="true">📝</span>
            <span>स्कूल जानकारी जोड़ें</span>
          </Link>
        </div>

        <SectionActionBar
          text={pageIntro}
          shareMessage="अपना खिजरपुर – बच्चों और युवाओं के लिए पढ़ाई और करियर की आसान जानकारी:"
          path="/padhai"
        />
      </section>

      <section className="space-y-4" aria-labelledby="career-list-heading">
        <h2 id="career-list-heading" className="section-title">
          🎯 पढ़ाई के बाद क्या करें?
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {CAREER_AND_STUDY_DATA.map((item) => {
            const fullSpeech = `${item.level}। ${item.title}। ${item.text}। ध्यान दें: ${item.tip}`;
            return (
              <article key={item.id} className="card space-y-2.5">
                <p className="inline-flex items-center gap-2 rounded-full bg-village-100 px-3 py-1 text-sm font-bold text-village-900 dark:bg-luxury-gold/20 dark:text-luxury-gold">
                  <span aria-hidden="true">{item.emoji}</span>
                  <span>{item.level}</span>
                </p>
                <h3 className="text-xl font-bold text-village-900 dark:text-luxury-ivory">
                  {item.title}
                </h3>
                <p className="text-slate-700 dark:text-luxury-muted">{item.text}</p>
                <p className="rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
                  💡 {item.tip}
                </p>
                <SectionActionBar
                  text={fullSpeech}
                  shareMessage={`${item.title} (${item.level}) – अपना खिजरपुर:`}
                  path="/padhai"
                />
              </article>
            );
          })}
        </div>
      </section>

      <section className="card space-y-4" aria-labelledby="study-links-heading">
        <h2 id="study-links-heading" className="section-title">
          🔗 काम की सरकारी वेबसाइट
        </h2>
        <div className="space-y-3">
          {OFFICIAL_STUDY_LINKS.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[58px] items-center justify-between gap-3 rounded-xl border border-slate-200 bg-village-50 p-4 transition hover:border-village-700 dark:border-luxury-gold/25 dark:bg-white/5"
            >
              <span className="flex items-center gap-3">
                <span className="text-2xl" aria-hidden="true">{link.emoji}</span>
                <span>
                  <span className="block font-bold text-village-900 dark:text-luxury-ivory">
                    {link.title}
                  </span>
                  <span className="block text-sm text-slate-600 dark:text-luxury-muted">
                    {link.subtitle}
                  </span>
                </span>
              </span>
              <span className="text-lg font-bold text-village-700 dark:text-luxury-gold" aria-hidden="true">
                ↗
              </span>
            </a>
          ))}
        </div>
        <SectionActionBar
          text="सरकारी वेबसाइट: राजस्थान शाला दर्पण, छात्रवृत्ति पोर्टल और ई-मित्र राजस्थान।"
          shareMessage="पढ़ाई और छात्रवृत्ति की सरकारी वेबसाइट – अपना खिजरपुर:"
          path="/padhai"
        />
      </section>
    </div>
  );
}
