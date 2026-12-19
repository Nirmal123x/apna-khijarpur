import { useEffect, useState } from "react";
import { Clock, ExternalLink, MapPin, ShoppingBag, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api";
import { PageHero, EmptyState, ErrorState, LoadingState } from "../components/Common";
import ShopStatusBadge from "../components/ShopStatusBadge";
import { AdminContactCard } from "../components/AdminHelplineAndUpdates";
import { SectionActionBar } from "../components/AccessibleActions";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { useLanguage } from "../context/LanguageContext";
import { getShopStatus } from "../utils/shopStatus";

function VillageShopsPage() {
  const { language } = useLanguage();
  const [shops, setShops] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/village-shops")
      .then((data) => setShops(data.shops || []))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredShops = shops.filter((shop) => {
    if (statusFilter === "all") return true;
    const status = getShopStatus(shop);
    return status.state === statusFilter;
  });

  const filterButtons = [
    { value: "all", labelEn: "All Shops", labelHi: "सभी दुकानें" },
    { value: "open", labelEn: "Open Now", labelHi: "अभी खुली" },
    { value: "closed", labelEn: "Closed", labelHi: "बंद हैं" },
  ];

  return (
    <>
      <PageHero eyebrow="Village services" title="All Shops – सभी दुकानें" subtitle="Verified local shop details and live Open / Closed status." />
      <section className="page-shell">
        {loading && <LoadingState text="Loading village shops..." />}
        {error && <ErrorState error={error} />}
        {!loading && !error && shops.length === 0 && (
          <EmptyState title="No verified village shop has been added" text="The portal does not invent shop names, addresses, phone numbers, or timings." />
        )}
        {!loading && !error && shops.length > 0 && (
          <>
            <div className="mb-5 flex flex-wrap gap-2">
              {filterButtons.map((btn) => (
                <button
                  key={btn.value}
                  type="button"
                  onClick={() => setStatusFilter(btn.value)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    statusFilter === btn.value
                      ? "bg-village-700 text-white dark:bg-luxury-gold dark:text-[#11100d]"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-village-50 dark:border-luxury-gold/25 dark:bg-luxury-surface dark:text-luxury-ivory"
                  }`}
                >
                  {language === "hi" ? btn.labelHi : btn.labelEn}
                </button>
              ))}
            </div>
            {filteredShops.length === 0 ? (
              <EmptyState
                title={language === "hi" ? "इस श्रेणी में कोई दुकान नहीं मिली" : "No shops match this status"}
                text={language === "hi" ? "सभी दुकानें देखने के लिए 'सभी दुकानें' चुनें।" : "Switch back to 'All Shops' to view every verified shop."}
              />
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredShops.map((shop) => (
                  <article key={shop._id} className="card">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-village-100 px-3 py-1 text-xs font-bold text-village-700">{shop.shopType}</span>
                      <ShopStatusBadge shop={shop} />
                    </div>
                    <h2 className="mt-4 text-xl font-bold text-village-900">{shop.name}</h2>
                    <p className="mt-2 text-sm text-slate-600">{shop.address}</p>
                    {shop.statusNote && (
                      <p className="mt-2 text-xs font-medium text-amber-800 dark:text-luxury-gold">{shop.statusNote}</p>
                    )}
                    {(shop.openingTime || shop.closingTime) && (
                      <p className="mt-3 flex items-center gap-2 text-sm text-slate-700">
                        <Clock size={17} />
                        {shop.openingTime || "Opening time not added"} – {shop.closingTime || "Closing time not added"}
                      </p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-3">
                      {shop.phone && <a href={`tel:${shop.phone}`} className="btn-primary">Call Shop</a>}
                      {shop.mapUrl && (
                        <a href={shop.mapUrl} target="_blank" rel="noreferrer" className="btn-secondary">
                          <MapPin size={17} /> Directions
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
        <div className="mt-5 card">
          <ShoppingBag className="text-village-700" />
          <h2 className="mt-4 text-xl font-bold text-village-900">Agriculture shops</h2>
          <p className="mt-2 text-slate-600">Khijarpur currently has no agriculture shop. Use the verified nearby-shop section for farming needs.</p>
          <Link to="/kisan-sahayata-kendra" className="btn-primary mt-5">Nearby Agriculture Shops</Link>
        </div>
        <div className="mt-5">
          <AdminContactCard compact />
        </div>
        <SectionActionBar
          text="गाँव की सभी जाँची गई दुकानों की सूची और यह कि कौन-सी दुकान अभी खुली है या बंद है।"
          shareMessage="अपना खिजरपुर – गाँव की खुली और बंद दुकानें देखें:"
          path="/all-shops"
        />
      </section>
    </>
  );
}

export default function OtherPages({ page }) {
  const { settings } = useSiteSettings();
  const mapUrl =
    settings.mapUrl ||
    "https://www.google.com/maps/search/?api=1&query=Khijarpur%2C%20Jhalawar%2C%20Rajasthan%20326036";

  if (page === "emitra") {
    return (
      <>
        <PageHero eyebrow="Citizen services" title="E-Mitra – ई-मित्र" subtitle="Use the official Rajasthan E-Mitra portal for government citizen services." />
        <section className="page-shell">
          <div className="card">
            <h2 className="text-xl font-bold text-village-900">Official portal</h2>
            <p className="mt-3 text-slate-600">Confirm service availability, fees, and requirements on the official Rajasthan portal.</p>
            <a href="https://emitra.rajasthan.gov.in/" target="_blank" rel="noreferrer" className="btn-primary mt-5">
              <span aria-hidden="true">🖥️</span> ई-मित्र खोलें <ExternalLink size={18} />
            </a>
            <SectionActionBar
              text="सरकारी फॉर्म, प्रमाणपत्र और नागरिक काम के लिए राजस्थान ई-मित्र का सरकारी पोर्टल खोलें।"
              shareMessage="अपना खिजरपुर – राजस्थान ई-मित्र सरकारी लिंक:"
              path="/e-mitra"
            />
          </div>
        </section>
      </>
    );
  }

  if (page === "shops") {
    return <VillageShopsPage />;
  }

  if (page === "community") {
    return (
      <>
        <PageHero eyebrow="Together" title="Village Community – गांव समुदाय" subtitle="A place for verified village notices and community information." />
        <section className="page-shell space-y-5">
          <div className="card">
            <Users className="text-village-700" />
            <h2 className="mt-4 text-xl font-bold text-village-900">Community information</h2>
            <p className="mt-3 whitespace-pre-line text-slate-600">
              {settings.communityInfoText ||
                "Community contacts and group links should be added only with permission. No such details are currently supplied."}
            </p>
            {settings.showVillagePhotos !== false && (
              <Link to="/village-photos" className="btn-primary mt-5">
                Open Village Photos Gallery
              </Link>
            )}
          </div>
        </section>
      </>
    );
  }

  if (page === "contact") {
    return (
      <>
        <PageHero eyebrow="Get directions & help" title="Contact Us – संपर्क करें" subtitle="Call the portal administrator for details, live village updates, or directions." />
        <section className="page-shell space-y-5">
          <AdminContactCard />
          <div className="card">
            <MapPin className="text-village-700" />
            <h2 className="mt-4 text-xl font-bold text-village-900">Khijarpur location</h2>
            <p className="mt-3 whitespace-pre-line text-slate-600">
              {settings.contactInfoText ||
                "Khijarpur, District Jhalawar (झालावाड़), Rajasthan – PIN 326036."}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={mapUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
              >
                <span aria-hidden="true">📍</span> गूगल मैप <ExternalLink size={18} />
              </a>
            </div>
            <SectionActionBar
              text="खिजरपुर, जिला झालावाड़, राजस्थान, पिन 326036। किसी भी जानकारी के लिए एडमिन निर्मल डांगी से 7568031559 पर कॉल कर सकते हैं।"
              shareMessage="अपना खिजरपुर – संपर्क और एडमिन हेल्पलाइन (7568031559):"
              path="/contact"
            />
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHero title="Page not found" subtitle="The requested page does not exist." />
      <section className="page-shell">
        <Link to="/" className="btn-primary">Go to Home</Link>
      </section>
    </>
  );
}
