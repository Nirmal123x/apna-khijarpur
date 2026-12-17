import { ExternalLink, MapPin, Waves } from "lucide-react";
import { PageHero, EmptyState } from "../components/Common";

const mapUrl =
  "https://www.google.com/maps/search/?api=1&query=Khijarpur%2C%20Jhalawar%2C%20Rajasthan%20326036";

export default function VillageInformation({ type }) {
  if (type === "river") {
    return (
      <>
        <PageHero
          eyebrow="Village geography"
          title="Chavali River – चवाली नदी"
          subtitle="The river identified for Khijarpur."
        />
        <section className="page-shell">
          <div className="card">
            <Waves className="text-village-700" />
            <h2 className="mt-4 text-xl font-bold text-village-900">Chavali River (चवाली नदी)</h2>
            <p className="mt-3 text-slate-600">
              Detailed river information, photographs, and local guidance should be verified before publishing. This portal intentionally does not invent them.
            </p>
          </div>
        </section>
      </>
    );
  }

  if (type === "temple") {
    return (
      <>
        <PageHero
          eyebrow="Village places"
          title="Temple – मंदिर"
          subtitle="Temple information should be verified by the village community."
        />
        <section className="page-shell">
          <EmptyState
            title="Temple details are not available yet"
            text="Temple name, address, timings, photographs, and contact details have not been supplied."
          />
        </section>
      </>
    );
  }

  return (
    <>
      <PageHero
        eyebrow="About the village"
        title="Khijarpur – खिजरपुर"
        subtitle="Village information for residents and visitors."
      />
      <section className="page-shell">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="card">
            <h2 className="text-xl font-bold text-village-900">Village details</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Village</dt><dd className="font-semibold">Khijarpur (खिजरपुर)</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">District</dt><dd className="font-semibold">Jhalawar (झालावाड़)</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">State</dt><dd className="font-semibold">Rajasthan</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">PIN</dt><dd className="font-semibold">326036</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">River</dt><dd className="font-semibold">Chavali River (चवाली नदी)</dd></div>
            </dl>
          </div>
          <div className="card">
            <MapPin className="text-village-700" />
            <h2 className="mt-4 text-xl font-bold text-village-900">Location</h2>
            <p className="mt-3 text-slate-600">Open the Google Maps search for Khijarpur, Jhalawar (झालावाड़), Rajasthan 326036.</p>
            <a href={mapUrl} target="_blank" rel="noreferrer" className="btn-primary mt-5">
              Google Maps <ExternalLink size={18} />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
