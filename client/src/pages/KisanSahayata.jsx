import { useEffect, useMemo, useState } from "react";
import { Bookmark, ExternalLink, MapPin, Search, ShieldAlert, Sparkles, Upload } from "lucide-react";
import { apiFetch, assetUrl } from "../api";
import { EmptyState, ErrorState, LoadingState, PageHero } from "../components/Common";
import FarmerServices from "../components/FarmerServices";
import { GeminiPromptButton } from "../components/GeminiAssistant";
import ShopStatusBadge from "../components/ShopStatusBadge";
import { useSiteSettings } from "../context/SiteSettingsContext";

const cropOptions = [
  "Soybean", "Wheat", "Mustard", "Gram", "Maize", "Coriander", "Other",
];
const problemOptions = [
  "Leaves turning yellow",
  "Insects attacking crops",
  "White spots on leaves",
  "Leaves drying",
  "Root damage",
  "Poor crop growth",
  "Fungus infection",
  "Weed problems",
  "Other crop disease",
];

export default function KisanSahayata() {
  const { settings } = useSiteSettings();
  const [crops, setCrops] = useState([]);
  const [problems, setProblems] = useState([]);
  const [shops, setShops] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCrop, setSelectedCrop] = useState("");
  const [selectedProblem, setSelectedProblem] = useState("");
  const [shopFilter, setShopFilter] = useState("All");
  const [customCrop, setCustomCrop] = useState("");
  const [customProblem, setCustomProblem] = useState("");
  const [form, setForm] = useState({
    name: "",
    contactNumber: "",
    problemDescription: "",
    callbackRequested: false,
  });
  const [photo, setPhoto] = useState(null);
  const [submitStatus, setSubmitStatus] = useState("");

  useEffect(() => {
    Promise.all([
      apiFetch("/crops"),
      apiFetch("/crop-problems"),
      apiFetch("/agriculture-shops"),
      apiFetch("/announcements"),
    ])
      .then(([cropData, problemData, shopData, announcementData]) => {
        setCrops(cropData.crops || []);
        setProblems(problemData.problems || []);
        setShops(shopData.shops || []);
        setAnnouncements(announcementData.announcements || []);
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  const effectiveCrop = selectedCrop === "Other" ? customCrop.trim() : selectedCrop;
  const effectiveProblem = selectedProblem === "Other crop disease" ? customProblem.trim() : selectedProblem;
  const filteredProblems = useMemo(
    () => problems.filter((item) => !effectiveCrop || item.cropName.toLowerCase() === effectiveCrop.toLowerCase()),
    [problems, effectiveCrop]
  );
  const filteredShops = useMemo(
    () => shops.filter((shop) => shopFilter === "All" || shop.shopType === shopFilter),
    [shops, shopFilter]
  );

  function saveTreatment(item) {
    const saved = JSON.parse(localStorage.getItem("savedTreatments") || "[]");
    const next = saved.includes(item._id) ? saved.filter((id) => id !== item._id) : [...saved, item._id];
    localStorage.setItem("savedTreatments", JSON.stringify(next));
    setSubmitStatus(saved.includes(item._id) ? "Treatment removed from saved items." : "Treatment saved for your farmer dashboard.");
  }

  async function submitQuestion(event) {
    event.preventDefault();
    setSubmitStatus("");
    if (!effectiveCrop || !form.problemDescription.trim()) {
      setSubmitStatus("Please select a crop and describe the problem.");
      return;
    }
    const body = new FormData();
    body.set("cropName", effectiveCrop);
    body.set("problemDescription", `${effectiveProblem ? `${effectiveProblem}: ` : ""}${form.problemDescription}`);
    body.set("name", form.name);
    body.set("contactNumber", form.contactNumber);
    body.set("callbackRequested", String(form.callbackRequested));
    if (photo) body.set("photo", photo);
    try {
      await apiFetch("/farmer-questions", { method: "POST", body });
      setSubmitStatus("Your question was submitted. An expert can review it.");
      setForm({ name: "", contactNumber: "", problemDescription: "", callbackRequested: false });
      setPhoto(null);
    } catch (requestError) {
      setSubmitStatus(requestError.message);
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Kisan Sahayata Kendra – किसान सहायता केंद्र"
        title="Crop help without needing a village agriculture shop"
        subtitle="Select a crop and problem, upload a photograph, and ask an agriculture expert."
      />
      <section className="page-shell">
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-100">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-1 shrink-0" />
            <div>
              <h2 className="font-bold">Important crop safety disclaimer</h2>
              <p className="mt-2 text-sm">
                Diagnosis from photographs is not always accurate. Never guess pesticide names or doses. Consult a qualified agriculture officer or KVK expert before chemical application. Follow Rajasthan and Indian pesticide regulations and use only approved, registered products.
              </p>
            </div>
          </div>
        </div>

        {settings.enableGeminiAssistant !== false && (
          <div className="shimmer-surface mt-6">
            <div className="shimmer-surface-inner flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-village-700 dark:text-luxury-gold">
                  <Sparkles size={14} /> Gemini AI • Preliminary Crop Assistant
                </p>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-luxury-muted">
                  Ask in Hindi or English or attach a crop photograph for safe preliminary observation tips before visiting KVK or an agriculture officer.
                </p>
              </div>
              <GeminiPromptButton
                prompt={
                  effectiveCrop || effectiveProblem
                    ? `For crop "${effectiveCrop || "my crop"}"${
                        effectiveProblem ? ` showing "${effectiveProblem}"` : ""
                      }, what are safe observation and preventive steps before consulting a KVK expert?`
                    : "My crop leaves look unhealthy. What safe preliminary steps should I take before consulting a KVK expert?"
                }
                label="Ask Gemini About Crop"
                className="shrink-0"
              />
            </div>
          </div>
        )}

        <div className="mt-8">
          <FarmerServices compact heading="Official Farmer Portals – सरकारी पोर्टल" />
        </div>

        {loading && <div className="mt-6"><LoadingState text="Loading farming information..." /></div>}
        {error && <div className="mt-6"><ErrorState error={error} /></div>}

        {!loading && !error && (
          <>
            <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.15fr]">
              <div className="card">
                <h2 className="text-xl font-bold text-village-900">1. Select crop and problem</h2>
                <div className="mt-5 space-y-4">
                  <div>
                    <label className="label" htmlFor="crop">Crop</label>
                    <select id="crop" className="field" value={selectedCrop} onChange={(event) => setSelectedCrop(event.target.value)}>
                      <option value="">Choose a crop</option>
                      {cropOptions.map((crop) => <option key={crop} value={crop}>{crop}</option>)}
                    </select>
                  </div>
                  {selectedCrop === "Other" && (
                    <div><label className="label" htmlFor="customCrop">Other crop name</label><input id="customCrop" className="field" value={customCrop} onChange={(event) => setCustomCrop(event.target.value)} /></div>
                  )}
                  <div>
                    <label className="label" htmlFor="problem">Problem</label>
                    <select id="problem" className="field" value={selectedProblem} onChange={(event) => setSelectedProblem(event.target.value)}>
                      <option value="">Choose a problem</option>
                      {problemOptions.map((problem) => <option key={problem} value={problem}>{problem}</option>)}
                    </select>
                  </div>
                  {selectedProblem === "Other crop disease" && (
                    <div><label className="label" htmlFor="customProblem">Describe the other problem</label><input id="customProblem" className="field" value={customProblem} onChange={(event) => setCustomProblem(event.target.value)} /></div>
                  )}
                </div>
              </div>

              <div className="card">
                <h2 className="text-xl font-bold text-village-900">2. Ask an agriculture expert</h2>
                <form className="mt-5 space-y-4" onSubmit={submitQuestion}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div><label className="label" htmlFor="farmerName">Name (optional)</label><input id="farmerName" className="field" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></div>
                    <div><label className="label" htmlFor="farmerPhone">Contact number (optional)</label><input id="farmerPhone" className="field" value={form.contactNumber} onChange={(event) => setForm({ ...form, contactNumber: event.target.value })} /></div>
                  </div>
                  <div><label className="label" htmlFor="description">Problem description</label><textarea id="description" className="field min-h-28" value={form.problemDescription} onChange={(event) => setForm({ ...form, problemDescription: event.target.value })} /></div>
                  <div>
                    <label className="label" htmlFor="photo"><Upload size={16} className="inline" /> Crop photograph</label>
                    <input id="photo" type="file" accept="image/jpeg,image/png,image/webp" className="field" onChange={(event) => setPhoto(event.target.files?.[0] || null)} />
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={form.callbackRequested} onChange={(event) => setForm({ ...form, callbackRequested: event.target.checked })} />
                    Request a callback
                  </label>
                  <button type="submit" className="btn-primary">Submit question</button>
                  {submitStatus && <p className="text-sm text-slate-700">{submitStatus}</p>}
                </form>
              </div>
            </div>

            <section className="mt-12">
              <h2 className="section-title">Verified crop treatment information</h2>
              <p className="mt-3 text-slate-600">Only records marked verified and published by an administrator appear here.</p>
              {filteredProblems.length ? (
                <div className="mt-5 grid gap-5 lg:grid-cols-2">
                  {filteredProblems.map((item) => (
                    <article key={item._id} className="card">
                      <p className="text-xs font-bold uppercase text-village-700">{item.cropName}</p>
                      <h3 className="mt-2 text-xl font-bold text-village-900">{item.problemName}</h3>
                      {item.possibleDiseaseOrPest && <p className="mt-3 text-sm"><strong>Possible disease/pest:</strong> {item.possibleDiseaseOrPest}</p>}
                      {item.symptoms && <p className="mt-2 text-sm"><strong>Symptoms:</strong> {item.symptoms}</p>}
                      {item.prevention && <p className="mt-2 text-sm"><strong>Prevention:</strong> {item.prevention}</p>}
                      {item.treatmentInformation && <p className="mt-2 text-sm"><strong>Treatment:</strong> {item.treatmentInformation}</p>}
                      {item.activeIngredient && <p className="mt-2 text-sm"><strong>Active ingredient:</strong> {item.activeIngredient}</p>}
                      {item.approvedPesticideInformation && <p className="mt-2 text-sm"><strong>Approved product information:</strong> {item.approvedPesticideInformation}</p>}
                      {item.safetyPrecautions && <p className="mt-2 text-sm"><strong>Safety:</strong> {item.safetyPrecautions}</p>}
                      {item.applicationInstructions && <p className="mt-2 text-sm"><strong>Application:</strong> {item.applicationInstructions}</p>}
                      {item.waitingPeriod && <p className="mt-2 text-sm"><strong>Harvest waiting period:</strong> {item.waitingPeriod}</p>}
                      {item.expertConsultation && <p className="mt-2 text-sm"><strong>Expert consultation:</strong> {item.expertConsultation}</p>}
                      {item.verifiedSourceUrls?.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {item.verifiedSourceUrls.map((url) => <a key={url} href={url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-village-700 underline">Verified source <ExternalLink size={13} className="inline" /></a>)}
                        </div>
                      )}
                      <button type="button" onClick={() => saveTreatment(item)} className="btn-secondary mt-5">
                        <Bookmark size={17} /> Save useful information
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="mt-5"><EmptyState title="No verified recommendation is available" text="An administrator must add and verify official information before it appears here." /></div>
              )}
            </section>

            <section className="mt-12">
              <h2 className="section-title">Nearby Agriculture Shops</h2>
              <p className="mt-3 text-slate-600">Khijarpur currently has no agriculture shop. Only verified nearby shops appear below.</p>
              <div className="mt-5 flex items-center gap-3 rounded-xl border bg-white p-3">
                <Search size={19} className="text-village-700" />
                <select className="w-full outline-none" value={shopFilter} onChange={(event) => setShopFilter(event.target.value)}>
                  <option value="All">All nearby agriculture shops</option>
                  <option value="Fertilizer">Fertilizer shops</option>
                  <option value="Pesticide">Pesticide shops</option>
                  <option value="Seed">Seed shops</option>
                </select>
              </div>
              {filteredShops.length ? (
                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  {filteredShops.map((shop) => (
                    <article key={shop._id} className="card">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-xl font-bold text-village-900">{shop.name}</h3>
                        <ShopStatusBadge shop={shop} />
                      </div>
                      <p className="mt-2 text-sm text-slate-600">{shop.shopType} • {shop.address}</p>
                      {shop.statusNote && (
                        <p className="mt-2 text-xs font-medium text-amber-800 dark:text-luxury-gold">{shop.statusNote}</p>
                      )}
                      {shop.openingHours && <p className="mt-2 text-sm">Opening hours: {shop.openingHours}</p>}
                      {shop.distanceFromKhijarpur && <p className="mt-2 text-sm">Distance: {shop.distanceFromKhijarpur}</p>}
                      <div className="mt-4 flex flex-wrap gap-3">
                        {shop.phone && <a href={`tel:${shop.phone}`} className="btn-primary">Call shop</a>}
                        {shop.mapUrl && <a href={shop.mapUrl} target="_blank" rel="noreferrer" className="btn-secondary"><MapPin size={17} /> Directions</a>}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="mt-5"><EmptyState title="No verified nearby shop has been added" text="Do not rely on an invented address or phone number." /></div>
              )}
            </section>

            <section className="mt-12">
              <h2 className="section-title">Farming information & official services</h2>
              <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                <div className="card"><h3 className="font-bold text-village-900">Crop calendar</h3><p className="mt-2 text-sm text-slate-600">Verified crop calendar information is added by the administrator.</p></div>
                <div className="card"><h3 className="font-bold text-village-900">PM-KISAN</h3><p className="mt-2 text-sm text-slate-600">Check official eligibility and beneficiary information.</p><a href="https://pmkisan.gov.in/" target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 font-semibold text-village-700">Official PM-KISAN <ExternalLink size={15} /></a></div>
                <div className="card"><h3 className="font-bold text-village-900">Rajasthan agriculture</h3><p className="mt-2 text-sm text-slate-600">Read official announcements and scheme information.</p><a href="https://agriculture.rajasthan.gov.in/" target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 font-semibold text-village-700">Official portal <ExternalLink size={15} /></a></div>
                <div className="card"><h3 className="font-bold text-village-900">Weather</h3><p className="mt-2 text-sm text-slate-600">Use the official India Meteorological Department for current forecasts.</p><a href="https://mausam.imd.gov.in/" target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 font-semibold text-village-700">IMD weather <ExternalLink size={15} /></a></div>
                <div className="card"><h3 className="font-bold text-village-900">Mandi prices</h3><p className="mt-2 text-sm text-slate-600">Use official Agmarknet data for verified live market prices.</p><a href="https://agmarknet.gov.in/" target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 font-semibold text-village-700">Agmarknet <ExternalLink size={15} /></a></div>
                <div className="card"><h3 className="font-bold text-village-900">Soil & irrigation</h3><p className="mt-2 text-sm text-slate-600">Soil health, irrigation, fertilizer, and sowing guidance should come from verified official sources.</p></div>
              </div>
            </section>

            {crops.length > 0 && (
              <section className="mt-12">
                <h2 className="section-title">Published crop information</h2>
                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  {crops.map((crop) => (
                    <article key={crop._id} className="card">
                      <h3 className="text-xl font-bold text-village-900">{crop.name} {crop.hindiName && `(${crop.hindiName})`}</h3>
                      {crop.cropCalendar && <p className="mt-3 text-sm"><strong>Calendar:</strong> {crop.cropCalendar}</p>}
                      {crop.sowingSeason && <p className="mt-2 text-sm"><strong>Sowing:</strong> {crop.sowingSeason}</p>}
                      {crop.irrigationGuidance && <p className="mt-2 text-sm"><strong>Irrigation:</strong> {crop.irrigationGuidance}</p>}
                      {crop.fertilizerInformation && <p className="mt-2 text-sm"><strong>Fertilizer:</strong> {crop.fertilizerInformation}</p>}
                      {crop.soilHealth && <p className="mt-2 text-sm"><strong>Soil health:</strong> {crop.soilHealth}</p>}
                      {crop.governmentSchemes && <p className="mt-2 text-sm"><strong>Government schemes:</strong> {crop.governmentSchemes}</p>}
                    </article>
                  ))}
                </div>
              </section>
            )}

            {announcements.length > 0 && (
              <section className="mt-12">
                <h2 className="section-title">Agriculture announcements</h2>
                <div className="mt-5 space-y-3">
                  {announcements.map((announcement) => (
                    <article key={announcement._id} className="card">
                      <p className="text-xs font-bold uppercase text-village-700">{announcement.category}</p>
                      <h3 className="mt-2 text-xl font-bold text-village-900">{announcement.title}</h3>
                      <p className="mt-2 text-slate-600">{announcement.message}</p>
                      {announcement.sourceUrl && <a href={announcement.sourceUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 font-semibold text-village-700">Official source <ExternalLink size={15} /></a>}
                    </article>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </section>
    </>
  );
}
