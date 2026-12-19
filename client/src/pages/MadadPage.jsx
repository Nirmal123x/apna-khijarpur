import { AdminContactCard } from "../components/AdminHelplineAndUpdates";
import { SectionActionBar } from "../components/AccessibleActions";
import LazySection from "../components/LazySection";
import { EMERGENCY_CONTACTS, LOCAL_CONTACT_SLOTS } from "../data/villageData";

export default function MadadPage() {
  const emergencySpeech =
    "आपातकालीन फोन नंबर। बड़ी मुसीबत के लिए 112 दबाएं। पुलिस 100। आग 101। एम्बुलेंस 108। चाइल्डलाइन 1098। महिला हेल्पलाइन 181।";

  const localSpeech =
    "गाँव के स्थानीय नंबर। सरपंच, पटवारी, स्कूल और एएनएम या आशा दीदी के नंबर यहाँ सही जानकारी मिलने पर जोड़े जाएंगे। किसी भी जानकारी के लिए एडमिन निर्मल डांगी से 7568031559 पर कॉल कर सकते हैं।";

  return (
    <div className="page-shell space-y-6">
      <section className="card space-y-3" aria-labelledby="madad-heading">
        <p className="text-sm font-bold text-red-700 dark:text-red-300">
          📞 तुरंत मदद और ज़रूरी नंबर (मुफ़्त कॉल)
        </p>
        <h1 id="madad-heading" className="text-3xl font-bold text-village-900 dark:text-luxury-ivory">
          मदद और आपात नंबर
        </h1>
        <p className="text-slate-700 dark:text-luxury-muted">
          नीचे किसी भी नंबर को दबाते ही सीधे फ़ोन लग जाएगा। यह पेज बिना इंटरनेट के भी खुलता है।
        </p>

        <SectionActionBar
          text={emergencySpeech}
          shareMessage="अपना खिजरपुर – ज़रूरी और आपातकालीन फोन नंबर (112, 100, 101, 108, 1098, 181):"
          path="/madad"
        />
      </section>

      <section className="space-y-4" aria-labelledby="emergency-heading">
        <h2 id="emergency-heading" className="section-title">
          🚨 सरकारी आपात नंबर (दबाकर कॉल करें)
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">
          {EMERGENCY_CONTACTS.map((contact) => (
            <a
              key={contact.id}
              href={`tel:${contact.number}`}
              className="emergency-call-card"
            >
              <div className="flex items-start gap-3">
                <span className="text-3xl" aria-hidden="true">{contact.emoji}</span>
                <div>
                  <span className="block text-lg font-bold leading-snug">
                    {contact.label}
                  </span>
                  <span className="mt-0.5 block text-sm opacity-85">
                    {contact.note}
                  </span>
                </div>
              </div>
              <span className="shrink-0 rounded-xl bg-red-700 px-3.5 py-2 text-xl font-bold tabular-nums text-white">
                {contact.number}
              </span>
            </a>
          ))}
        </div>
      </section>

      <LazySection minHeight={260}>
        <section className="card space-y-4" aria-labelledby="local-contacts-heading">
        <h2 id="local-contacts-heading" className="section-title">
          🏘️ गाँव के स्थानीय संपर्क नंबर
        </h2>
        <p className="text-sm text-slate-700 dark:text-luxury-muted">
          यहाँ केवल सही और जाँचे गए नंबर ही रखे जाएंगे। खाली जगह में नंबर जुड़ने पर तुरंत कॉल का बटन चालू हो जाएगा।
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          {LOCAL_CONTACT_SLOTS.map((slot) => {
            const hasPhone = Boolean(String(slot.phone || "").trim());
            const cleanPhone = String(slot.phone || "").replace(/[^\d+]/g, "");
            return (
              <div
                key={slot.id}
                className="flex min-h-[82px] flex-col justify-between gap-3 rounded-2xl border border-dashed border-slate-300 bg-village-50 p-4 dark:border-luxury-gold/35 dark:bg-white/5"
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden="true">{slot.emoji}</span>
                  <div>
                    <h3 className="text-lg font-bold text-village-900 dark:text-luxury-ivory">
                      {slot.role}
                    </h3>
                    {slot.name && (
                      <p className="text-sm font-semibold text-slate-800 dark:text-luxury-ivory">
                        {slot.name}
                      </p>
                    )}
                    <p className="text-sm text-slate-600 dark:text-luxury-muted">
                      {slot.note}
                    </p>
                  </div>
                </div>

                {hasPhone ? (
                  <a href={`tel:${cleanPhone}`} className="btn-primary w-full justify-center">
                    <span aria-hidden="true">📞</span>
                    <span>{slot.phone} पर कॉल करें</span>
                  </a>
                ) : (
                  <p className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-center text-sm font-semibold text-slate-600 dark:border-luxury-gold/25 dark:bg-black/30 dark:text-luxury-muted">
                    नंबर अभी जोड़ा नहीं गया
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <SectionActionBar
          text={localSpeech}
          shareMessage="अपना खिजरपुर – गाँव के मदद नंबर और सरपंच/पटवारी/स्कूल/ANM संपर्क:"
          path="/madad"
        />
        </section>
      </LazySection>

      <section className="cv-section" aria-labelledby="admin-help-heading">
        <h2 id="admin-help-heading" className="section-title mb-3">
          ☎️ पोर्टल एडमिन से सीधे बात करें
        </h2>
        <AdminContactCard />
      </section>
    </div>
  );
}
