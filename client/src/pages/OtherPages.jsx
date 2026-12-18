import { useEffect, useState } from "react";
import { Clock, ExternalLink, MapPin, Phone, ShoppingBag, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api";
import { PageHero, EmptyState, ErrorState, LoadingState } from "../components/Common";
import { useSiteSettings } from "../context/SiteSettingsContext";

function VillageShopsPage() {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/village-shops")
      .then((data) => setShops(data.shops || []))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHero eyebrow="Village services" title="All Shops – सभी दुकानें" subtitle="Verified local shop details will appear here when supplied." />
      <section className="page-shell">
        {loading && <LoadingState text="Loading village shops..." />}
        {error && <ErrorState error={error} />}
        {!loading && !error && shops.length === 0 && (
          <EmptyState title="No verified village shop has been added" text="The portal does not invent shop names, addresses, phone numbers, or timings." />
        )}
        {!loading && !error && shops.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {shops.map((shop) => (
              <article key={shop._id} className="card">
                <span className="rounded-full bg-village-100 px-3 py-1 text-xs font-bold text-village-700">{shop.shopType}</span>
                <h2 className="mt-4 text-xl font-bold text-village-900">{shop.name}</h2>
                <p className="mt-2 text-sm text-slate-600">{shop.address}</p>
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
        <div className="mt-5 card">
          <ShoppingBag className="text-village-700" />
          <h2 className="mt-4 text-xl font-bold text-village-900">Agriculture shops</h2>
          <p className="mt-2 text-slate-600">Khijarpur currently has no agriculture shop. Use the verified nearby-shop section for farming needs.</p>
          <Link to="/kisan-sahayata-kendra" className="btn-primary mt-5">Nearby Agriculture Shops</Link>
        </div>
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
              Open E-Mitra <ExternalLink size={18} />
            </a>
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
        <PageHero eyebrow="Get directions" title="Contact Us – संपर्क करें" subtitle="Use the village map or official services for verified information." />
        <section className="page-shell">
          <div className="card">
            <MapPin className="text-village-700" />
            <h2 className="mt-4 text-xl font-bold text-village-900">Khijarpur location</h2>
            <p className="mt-3 whitespace-pre-line text-slate-600">
              {settings.contactInfoText ||
                "No personal or office phone number has been supplied for this portal."}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              {settings.contactPhone && (
                <a href={`tel:${settings.contactPhone}`} className="btn-secondary">
                  <Phone size={18} /> {settings.contactPhone}
                </a>
              )}
              <a
                href={mapUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
              >
                Google Maps <ExternalLink size={18} />
              </a>
            </div>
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
