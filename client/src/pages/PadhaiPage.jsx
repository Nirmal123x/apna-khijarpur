import { Link } from "react-router-dom";
import { SectionActionBar } from "../components/AccessibleActions";
import LazySection from "../components/LazySection";
import {
  CAREER_AND_STUDY_DATA,
  FREE_STUDY_BOOKS,
  FREE_YOUTUBE_CHANNELS,
  OFFICIAL_STUDY_LINKS,
} from "../data/villageData";

export default function PadhaiPage() {
  const pageIntro =
    "किताबों या वीडियो के लिए किसी को कॉल या मैसेज करने की ज़रूरत नहीं है। नीचे से सीधे मुफ़्त सरकारी किताबें (PDF) और हिंदी YouTube क्लास खोलें।";

  return (
    <div className="page-shell space-y-6">
      <section className="card space-y-3" aria-labelledby="padhai-heading">
        <p className="text-sm font-bold text-village-700 dark:text-luxury-gold">
          📚 मुफ़्त किताबें और YouTube क्लास (सीधे खोलें)
        </p>
        <h1 id="padhai-heading" className="text-3xl font-bold text-village-900 dark:text-luxury-ivory">
          पढ़ाई, किताबें और वीडियो
        </h1>
        <p className="text-slate-700 dark:text-luxury-muted">{pageIntro}</p>

        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <a href="#free-books" className="btn-primary w-full justify-center sm:w-auto">
            <span aria-hidden="true">📕</span>
            <span>मुफ़्त किताबें (PDF)</span>
          </a>
          <a href="#free-youtube" className="btn-secondary w-full justify-center sm:w-auto">
            <span aria-hidden="true">▶️</span>
            <span>YouTube वीडियो क्लास</span>
          </a>
          <Link to="/village-school" className="btn-secondary w-full justify-center sm:w-auto">
            <span aria-hidden="true">🏫</span>
            <span>गाँव का स्कूल</span>
          </Link>
        </div>

        <SectionActionBar
          text={pageIntro}
          shareMessage="अपना खिजरपुर – सीधे मुफ़्त NCERT किताबें और YouTube क्लास खोलें:"
          path="/padhai"
        />
      </section>

      {/* 1. Direct Free Books (PDF / Digital) */}
      <section id="free-books" className="card space-y-4" aria-labelledby="books-heading">
        <h2 id="books-heading" className="section-title">
          📕 मुफ़्त सरकारी किताबें (PDF डाउनलोड करें)
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {FREE_STUDY_BOOKS.map((book) => (
            <a
              key={book.id}
              href={book.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[72px] items-center justify-between gap-3 rounded-xl border border-slate-200 bg-village-50 p-4 transition hover:border-village-700 dark:border-luxury-gold/25 dark:bg-white/5"
            >
              <span className="flex items-start gap-3">
                <span className="text-2xl shrink-0" aria-hidden="true">{book.emoji}</span>
                <span>
                  <span className="block font-bold text-village-900 dark:text-luxury-ivory">
                    {book.title}
                  </span>
                  <span className="block text-sm text-slate-600 dark:text-luxury-muted">
                    {book.subtitle}
                  </span>
                </span>
              </span>
              <span className="shrink-0 font-bold text-village-700 dark:text-luxury-gold" aria-hidden="true">
                ↗
              </span>
            </a>
          ))}
        </div>
        <SectionActionBar
          text="मुफ़्त सरकारी किताबें: एनसीईआरटी कक्षा 1 से 12 हिंदी पीडीएफ, ई-पाठशाला, दीक्षा पोर्टल और राजस्थान बोर्ड।"
          shareMessage="मुफ़्त सरकारी किताबें (NCERT, ePathshala, DIKSHA, RBSE) – अपना खिजरपुर:"
          path="/padhai#free-books"
        />
      </section>

      {/* 2. Direct Free YouTube Channels */}
      <section id="free-youtube" className="card space-y-4" aria-labelledby="yt-heading">
        <h2 id="yt-heading" className="section-title">
          ▶️ मुफ़्त YouTube पढ़ाई चैनल (हिंदी में)
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {FREE_YOUTUBE_CHANNELS.map((channel) => (
            <a
              key={channel.id}
              href={channel.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[72px] items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50/70 p-4 transition hover:border-red-600 dark:border-red-500/35 dark:bg-red-950/30"
            >
              <span className="flex items-start gap-3">
                <span className="text-2xl shrink-0" aria-hidden="true">{channel.emoji}</span>
                <span>
                  <span className="block font-bold text-village-900 dark:text-luxury-ivory">
                    {channel.title}
                  </span>
                  <span className="block text-sm text-slate-700 dark:text-luxury-muted">
                    {channel.subtitle}
                  </span>
                </span>
              </span>
              <span className="shrink-0 rounded-lg bg-red-600 px-2.5 py-1 text-xs font-bold text-white">
                YT ↗
              </span>
            </a>
          ))}
        </div>
        <SectionActionBar
          text="मुफ़्त हिंदी यूट्यूब चैनल: एनसीईआरटी ऑफिशियल, खान एकेडमी हिंदी, डियर सर, उत्कर्ष क्लासेस और पीडब्ल्यू हिंदी मीडियम।"
          shareMessage="मुफ़्त हिंदी YouTube पढ़ाई चैनल – अपना खिजरपुर:"
          path="/padhai#free-youtube"
        />
      </section>

      {/* 3. Career Paths with Direct Book & YouTube Buttons (lazy-rendered below the fold) */}
      <LazySection minHeight={360} rootMargin="480px 0px">
        <section className="space-y-4" aria-labelledby="career-list-heading">
        <h2 id="career-list-heading" className="section-title">
          🎯 पढ़ाई के बाद क्या करें? (सीधे लिंक)
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {CAREER_AND_STUDY_DATA.map((item) => {
            const fullSpeech = `${item.level}। ${item.title}। ${item.text}। ${item.tip}`;
            return (
              <article key={item.id} className="card space-y-3">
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

                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                  {item.bookUrl && (
                    <a
                      href={item.bookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary text-sm"
                    >
                      <span aria-hidden="true">📕</span>
                      <span>{item.bookLabel || "किताबें खोलें"}</span>
                    </a>
                  )}
                  {item.youtubeUrl && (
                    <a
                      href={item.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary text-sm"
                    >
                      <span aria-hidden="true">▶️</span>
                      <span>{item.youtubeLabel || "YouTube देखें"}</span>
                    </a>
                  )}
                </div>

                <SectionActionBar
                  text={fullSpeech}
                  shareMessage={`${item.title} (${item.level}) – मुफ़्त किताब और वीडियो लिंक:`}
                  path="/padhai"
                />
              </article>
            );
          })}
        </div>
        </section>
      </LazySection>

      {/* 4. Official Scholarship & School Links */}
      <section className="card cv-section space-y-4" aria-labelledby="study-links-heading">
        <h2 id="study-links-heading" className="section-title">
          🔗 छात्रवृत्ति और सरकारी पोर्टल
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
