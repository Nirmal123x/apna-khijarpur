import { ExternalLink, MapPin, ShoppingBag, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHero, EmptyState } from "../components/Common";

export default function OtherPages({ page }) {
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
    return (
      <>
        <PageHero eyebrow="Village services" title="All Shops – सभी दुकानें" subtitle="Verified local shop details will appear here when supplied." />
        <section className="page-shell">
          <EmptyState title="No shop details have been added" text="The portal does not invent shop names, addresses, or contact numbers." />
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

  if (page === "community") {
    return (
      <>
        <PageHero eyebrow="Together" title="Village Community – गांव समुदाय" subtitle="A place for verified village notices and community information." />
        <section className="page-shell">
          <div className="card">
            <Users className="text-village-700" />
            <h2 className="mt-4 text-xl font-bold text-village-900">Community information</h2>
            <p className="mt-3 text-slate-600">Community contacts and group links should be added only with permission. No such details are currently supplied.</p>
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
            <p className="mt-3 text-slate-600">No personal or office phone number has been supplied for this portal.</p>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Khijarpur%2C%20Jhalawar%2C%20Rajasthan%20326036"
              target="_blank"
              rel="noreferrer"
              className="btn-primary mt-5"
            >
              Google Maps <ExternalLink size={18} />
            </a>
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
