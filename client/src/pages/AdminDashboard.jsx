import { useEffect, useState } from "react";
import { ArrowLeft, ChevronRight, LogOut, Sliders, Sparkles, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { apiFetch, assetUrl } from "../api";
import { EmptyState, ErrorState, LoadingState } from "../components/Common";
import ShopStatusBadge from "../components/ShopStatusBadge";
import {
  FONT_PRESET_OPTIONS,
  LAYOUT_STYLE_OPTIONS,
  OUTLINE_STYLE_OPTIONS,
  THEME_TEMPLATE_OPTIONS,
} from "../context/ThemeContext";
import {
  CrudSection,
  FormFields,
  SchoolSection,
  makeInitial,
  noticeFields,
  payloadFromForm,
  teacherFields,
} from "../components/ManagementForms";
import { useSiteSettings } from "../context/SiteSettingsContext";

const tabs = [
  "Portal Controls",
  "Village Photos",
  "School",
  "Teachers",
  "School Notices",
  "Crops",
  "Crop Problems",
  "Farmer Questions",
  "Expert Responses",
  "Nearby Shops",
  "Village Shops",
  "Announcements",
  "Farmers",
];

const villagePhotoFields = [
  { name: "title", label: "Photo title", required: true },
  {
    name: "category",
    label: "Category",
    type: "select",
    options: ["Village Life", "Farming & Crops", "Temple", "Chavali River", "School", "Festival", "Other"],
  },
  { name: "uploadedBy", label: "Uploaded by (Name)" },
  { name: "photoUrl", label: "Photograph", type: "photo", required: true },
  { name: "caption", label: "Caption / Description", type: "textarea" },
  { name: "approved", label: "Approved (visible to all villagers)", type: "checkbox", defaultValue: true },
];

const cropFields = [
  { name: "name", label: "Crop name", required: true },
  { name: "hindiName", label: "Hindi name" },
  { name: "cropCalendar", label: "Crop calendar", type: "textarea" },
  { name: "sowingSeason", label: "Sowing season", type: "textarea" },
  { name: "irrigationGuidance", label: "Irrigation guidance", type: "textarea" },
  { name: "fertilizerInformation", label: "Fertilizer information", type: "textarea" },
  { name: "soilHealth", label: "Soil health", type: "textarea" },
  { name: "governmentSchemes", label: "Government schemes", type: "textarea" },
  { name: "published", label: "Publish crop information", type: "checkbox", defaultValue: true },
];

const problemFields = [
  { name: "cropName", label: "Crop name", required: true },
  { name: "problemName", label: "Problem name", required: true },
  { name: "problemNameHindi", label: "Problem name in Hindi" },
  { name: "possibleDiseaseOrPest", label: "Possible disease or pest", type: "textarea" },
  { name: "symptoms", label: "Symptoms", type: "textarea" },
  { name: "prevention", label: "Prevention methods", type: "textarea" },
  { name: "treatmentInformation", label: "Treatment information", type: "textarea" },
  { name: "activeIngredient", label: "Active ingredient (where verified)" },
  { name: "approvedPesticideInformation", label: "Approved pesticide information", type: "textarea" },
  { name: "safetyPrecautions", label: "Safety precautions", type: "textarea" },
  { name: "applicationInstructions", label: "Application instructions", type: "textarea" },
  { name: "waitingPeriod", label: "Waiting period before harvesting" },
  { name: "expertConsultation", label: "Expert consultation recommendation", type: "textarea" },
  { name: "verifiedSourceUrls", label: "Verified source URLs", type: "array" },
  { name: "verified", label: "Verified by authorized source", type: "checkbox" },
  { name: "published", label: "Publish recommendation", type: "checkbox", defaultValue: true },
];

const shopStatusOptions = [
  { value: "auto", label: "Auto (use timings / समय के अनुसार)" },
  { value: "open", label: "Open (खुला है)" },
  { value: "closed", label: "Closed (बंद है)" },
];

const shopFields = [
  { name: "name", label: "Shop name", required: true },
  { name: "shopType", label: "Shop type", type: "select", options: ["Fertilizer", "Pesticide", "Seed", "All", "Other"] },
  { name: "address", label: "Address", type: "textarea", required: true },
  { name: "phone", label: "Phone number" },
  { name: "openingHours", label: "Opening hours" },
  { name: "openStatus", label: "Shop open / closed status", type: "select", defaultValue: "auto", options: shopStatusOptions },
  { name: "statusNote", label: "Status note (optional, e.g. Closed for festival)" },
  { name: "mapUrl", label: "Google Maps URL" },
  { name: "distanceFromKhijarpur", label: "Distance from Khijarpur" },
  { name: "verified", label: "Verified shop details", type: "checkbox" },
];

const villageShopFields = [
  { name: "name", label: "Shop name", required: true },
  {
    name: "shopType",
    label: "Shop type",
    type: "select",
    options: ["Kirana", "General", "Medical", "Hardware", "Clothing", "Other"],
  },
  { name: "address", label: "Address", type: "textarea", required: true },
  { name: "phone", label: "Phone number" },
  { name: "openingTime", label: "Shop opens at", type: "time" },
  { name: "closingTime", label: "Shop closes at", type: "time" },
  { name: "openStatus", label: "Shop open / closed status", type: "select", defaultValue: "auto", options: shopStatusOptions },
  { name: "statusNote", label: "Status note (optional, e.g. Reopens at 4 PM)" },
  { name: "mapUrl", label: "Google Maps URL" },
  { name: "verified", label: "Verified shop details", type: "checkbox" },
];

function ShopQuickStatusControls({ token, endpoint, item, reload, setError, setStatus }) {
  const [updating, setUpdating] = useState(false);

  async function changeStatus(nextStatus) {
    setUpdating(true);
    setError("");
    setStatus("");
    try {
      await apiFetch(
        `/admin/${endpoint}/${item._id}`,
        { method: "PUT", body: JSON.stringify({ openStatus: nextStatus }) },
        token
      );
      setStatus(
        `${item.name} marked as ${
          nextStatus === "open" ? "Open" : nextStatus === "closed" ? "Closed" : "Auto (by timing)"
        }.`
      );
      await reload();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUpdating(false);
    }
  }

  const current = item.openStatus || "auto";
  const buttons = [
    { value: "open", label: "Open / खुला", activeClass: "bg-emerald-600 text-white border-emerald-600" },
    { value: "closed", label: "Closed / बंद", activeClass: "bg-red-600 text-white border-red-600" },
    { value: "auto", label: "Auto", activeClass: "bg-village-700 text-white border-village-700 dark:bg-luxury-gold dark:text-[#11100d]" },
  ];

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <ShopStatusBadge shop={item} />
        {item.statusNote && (
          <span className="text-xs text-slate-500 dark:text-luxury-muted">{item.statusNote}</span>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {buttons.map((btn) => {
          const active = current === btn.value;
          return (
            <button
              key={btn.value}
              type="button"
              disabled={updating || active}
              onClick={() => changeStatus(btn.value)}
              className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition disabled:cursor-default ${
                active
                  ? btn.activeClass
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-luxury-gold/25 dark:bg-luxury-surface dark:text-luxury-ivory dark:hover:bg-white/5"
              }`}
            >
              {btn.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const announcementFields = [
  { name: "title", label: "Announcement title", required: true },
  { name: "category", label: "Category", type: "select", options: ["Agriculture", "Weather", "Scheme", "Mandi", "General"] },
  { name: "message", label: "Announcement message", type: "textarea", required: true },
  { name: "sourceUrl", label: "Official source URL" },
  { name: "publish", label: "Publish announcement", type: "checkbox", defaultValue: true },
];

const portalControlFields = [
  { name: "portalTitle", label: "Portal Title", required: true },
  { name: "defaultTheme", label: "Default Theme", type: "select", options: ["dark", "light"] },
  {
    name: "themeTemplate",
    label: "Default Color Palette",
    type: "select",
    defaultValue: "classic",
    options: THEME_TEMPLATE_OPTIONS,
  },
  {
    name: "layoutStyle",
    label: "Default Website Outline / Layout",
    type: "select",
    defaultValue: "classic",
    options: LAYOUT_STYLE_OPTIONS,
  },
  {
    name: "outlineStyle",
    label: "Default Border / Outline Finish",
    type: "select",
    defaultValue: "soft",
    options: OUTLINE_STYLE_OPTIONS,
  },
  {
    name: "fontPreset",
    label: "Default Typography Style",
    type: "select",
    defaultValue: "heritage",
    options: FONT_PRESET_OPTIONS,
  },
  { name: "portalTagline", label: "Portal Tagline", type: "textarea" },
  { name: "showAnnouncementBanner", label: "Show Top Announcement Banner", type: "checkbox", defaultValue: false },
  { name: "announcementBanner", label: "Top Announcement Banner Text" },
  { name: "allowVillagerPhotoUploads", label: "Allow All Villagers to Upload Photos", type: "checkbox", defaultValue: true },
  { name: "autoApproveVillagePhotos", label: "Auto-Approve Villager Photos Immediately", type: "checkbox", defaultValue: true },
  { name: "enableSchoolDashboard", label: "Enable School Dashboard Access", type: "checkbox", defaultValue: true },
  { name: "enableFarmerQuestions", label: "Enable Farmer Crop Questions", type: "checkbox", defaultValue: true },
  { name: "enableFarmerRegistration", label: "Enable New Farmer Registrations", type: "checkbox", defaultValue: true },
  { name: "enableGeminiAssistant", label: "Enable Gemini AI Village Assistant", type: "checkbox", defaultValue: true },
  { name: "showFarmerServices", label: "Show 6 Official Farmer Portals (PM-KISAN, Weather, etc.)", type: "checkbox", defaultValue: true },
  { name: "showVillagePhotos", label: "Show Village Photos Gallery", type: "checkbox", defaultValue: true },
  { name: "showVillageShops", label: "Show All Shops Section", type: "checkbox", defaultValue: true },
  { name: "showCommunityPage", label: "Show Village Community Section", type: "checkbox", defaultValue: true },
  { name: "showAdminContact", label: "Show Admin Contact / Call Button on Website", type: "checkbox", defaultValue: true },
  { name: "adminName", label: "Admin Name (displayed for helpline)" },
  { name: "contactPhone", label: "Admin / Helpline Phone Number" },
  { name: "liveUpdateNote", label: "Live Update Message (shown on Home Live Updates card)", type: "textarea" },
  { name: "mapUrl", label: "Village Google Maps URL" },
  { name: "aboutVillageText", label: "About Village Page Custom Info", type: "textarea" },
  { name: "chavaliRiverText", label: "Chavali River Page Custom Info", type: "textarea" },
  { name: "templeInfoText", label: "Temple Page Custom Info", type: "textarea" },
  { name: "communityInfoText", label: "Village Community Custom Info", type: "textarea" },
  { name: "contactInfoText", label: "Contact Us Custom Info", type: "textarea" },
];

function PortalControlsSection({ token }) {
  const { refreshSettings } = useSiteSettings();
  const [form, setForm] = useState(() => makeInitial(portalControlFields));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    apiFetch("/admin/site-settings", {}, token)
      .then((data) => setForm(makeInitial(portalControlFields, data.settings || {})))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [token]);

  async function save(event) {
    event.preventDefault();
    setError("");
    setStatus("");
    try {
      await apiFetch(
        "/admin/site-settings",
        { method: "PUT", body: JSON.stringify(payloadFromForm(form, portalControlFields)) },
        token
      );
      await refreshSettings();
      setStatus("All portal controls and options saved.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (loading) return <LoadingState text="Loading portal controls..." />;

  return (
    <div>
      <div className="flex items-center gap-3">
        <Sliders className="text-village-700" />
        <div>
          <h2 className="text-2xl font-bold text-village-900">Control All Portal Options</h2>
          <p className="text-sm text-slate-600">
            Enable or disable village photos, school dashboard, farmer portals, registrations, and edit village page info.
          </p>
        </div>
      </div>

      {error && <div className="mt-5"><ErrorState error={error} /></div>}
      {status && (
        <p className="mt-5 rounded-xl bg-green-50 p-4 text-sm font-medium text-green-800 dark:bg-emerald-950/40 dark:text-emerald-200">
          {status}
        </p>
      )}

      <form className="card mt-6" onSubmit={save}>
        <FormFields fields={portalControlFields} form={form} setForm={setForm} token={token} />
        <button type="submit" className="btn-primary mt-6">
          Save All Portal Controls
        </button>
      </form>
    </div>
  );
}

function FarmersSection({ token }) {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/admin/farmers", {}, token);
      setFarmers(data.farmers || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [token]);

  async function removeFarmer(id) {
    if (!window.confirm("Remove this farmer account?")) return;
    setStatus("");
    try {
      await apiFetch(`/admin/farmers/${id}`, { method: "DELETE" }, token);
      setStatus("Farmer account removed.");
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (loading) return <LoadingState text="Loading registered farmers..." />;

  return (
    <div>
      <h2 className="text-2xl font-bold text-village-900">Manage Registered Farmers</h2>
      {error && <div className="mt-5"><ErrorState error={error} /></div>}
      {status && (
        <p className="mt-5 rounded-xl bg-green-50 p-4 text-sm font-medium text-green-800 dark:bg-emerald-950/40 dark:text-emerald-200">
          {status}
        </p>
      )}
      {farmers.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No registered farmers yet" text="Registered farmer accounts will appear here." />
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {farmers.map((farmer) => (
            <article key={farmer._id} className="card flex items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-village-900">{farmer.name}</h3>
                <p className="text-sm text-slate-600">{farmer.phone}</p>
                <p className="mt-1 text-xs text-slate-500">
                  Joined {new Date(farmer.createdAt).toLocaleDateString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeFarmer(farmer._id)}
                className="btn-secondary text-red-600 dark:text-red-300"
              >
                <Trash2 size={16} /> Remove
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function FarmerQuestionsSection({ token }) {
  const [questions, setQuestions] = useState([]);
  const [selected, setSelected] = useState("");
  const [answer, setAnswer] = useState({ expertName: "", answer: "", sourceUrls: "", published: true });
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [drafting, setDrafting] = useState(false);

  async function draftWithGemini(language = "en") {
    if (!selected) return;
    setDrafting(true);
    setError("");
    setStatus("");
    try {
      const data = await apiFetch(
        "/admin/ai/draft-response",
        {
          method: "POST",
          body: JSON.stringify({ questionId: selected, language }),
        },
        token
      );
      setAnswer((prev) => ({
        ...prev,
        expertName: prev.expertName || "Gemini Draft (Admin Review Required)",
        answer: data.draft || prev.answer,
        published: false,
      }));
      setStatus("AI draft created. Review carefully before publishing.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDrafting(false);
    }
  }

  async function load() {
    try {
      const data = await apiFetch("/admin/farmer-questions", {}, token);
      setQuestions(data.questions || []);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  useEffect(() => { load(); }, [token]);

  async function updateStatus(id, statusValue) {
    try {
      await apiFetch(`/admin/farmer-questions/${id}`, { method: "PATCH", body: JSON.stringify({ status: statusValue }) }, token);
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function submitAnswer(event) {
    event.preventDefault();
    setError("");
    setStatus("");
    try {
      await apiFetch("/admin/expert-responses", {
        method: "POST",
        body: JSON.stringify({
          question: selected,
          expertName: answer.expertName,
          answer: answer.answer,
          sourceUrls: answer.sourceUrls.split(",").map((url) => url.trim()).filter(Boolean),
          published: answer.published,
        }),
      }, token);
      setStatus("Expert response added.");
      setSelected("");
      setAnswer({ expertName: "", answer: "", sourceUrls: "", published: true });
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-village-900">Manage Farmer Questions</h2>
      {error && <div className="mt-5"><ErrorState error={error} /></div>}
      {status && (
        <p className="mt-5 rounded-xl bg-green-50 p-4 text-green-800 dark:bg-emerald-950/40 dark:text-emerald-200">
          {status}
        </p>
      )}
      {questions.length ? (
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          {questions.map((question) => (
            <article key={question._id} className="card">
              <p className="text-xs font-bold uppercase text-village-700">{question.status}</p>
              <h3 className="mt-2 text-lg font-bold text-village-900">{question.cropName}</h3>
              <p className="mt-2 text-sm text-slate-600">{question.problemDescription}</p>
              {question.contactNumber && <p className="mt-2 text-sm"><strong>Contact:</strong> {question.contactNumber}</p>}
              {question.callbackRequested && <p className="mt-1 text-sm"><strong>Callback requested</strong></p>}
              {question.photoUrl && <img src={assetUrl(question.photoUrl)} alt="किसान द्वारा भेजी गई फसल की फोटो" loading="lazy" decoding="async" width="400" height="192" className="mt-3 h-48 w-full rounded-xl object-cover" />}
              <select className="field mt-4" value={question.status} onChange={(event) => updateStatus(question._id, event.target.value)}>
                {["New", "In review", "Answered", "Closed"].map((item) => <option key={item}>{item}</option>)}
              </select>
              <button type="button" onClick={() => setSelected(question._id)} className="btn-primary mt-4">Add expert answer</button>
            </article>
          ))}
        </div>
      ) : <div className="mt-6"><EmptyState title="No farmer questions" text="Questions submitted by farmers will appear here." /></div>}

      {selected && (
        <form className="card mt-8" onSubmit={submitAnswer}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xl font-bold text-village-900">Add Expert Response</h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={drafting}
                onClick={() => draftWithGemini("en")}
                className="btn-secondary text-xs"
              >
                <Sparkles size={15} /> {drafting ? "Drafting..." : "Draft with Gemini (EN)"}
              </button>
              <button
                type="button"
                disabled={drafting}
                onClick={() => draftWithGemini("hi")}
                className="btn-secondary text-xs"
              >
                <Sparkles size={15} /> {drafting ? "तैयार..." : "Draft with Gemini (हिंदी)"}
              </button>
            </div>
          </div>
          <div className="mt-5 grid gap-4">
            <div><label className="label" htmlFor="expertName">Expert name</label><input id="expertName" className="field" value={answer.expertName} onChange={(event) => setAnswer({ ...answer, expertName: event.target.value })} /></div>
            <div><label className="label" htmlFor="expertAnswer">Answer</label><textarea id="expertAnswer" required className="field min-h-32" value={answer.answer} onChange={(event) => setAnswer({ ...answer, answer: event.target.value })} /></div>
            <div><label className="label" htmlFor="responseSources">Verified source URLs</label><input id="responseSources" className="field" value={answer.sourceUrls} onChange={(event) => setAnswer({ ...answer, sourceUrls: event.target.value })} /></div>
            <label className="flex items-center gap-2"><input type="checkbox" checked={answer.published} onChange={(event) => setAnswer({ ...answer, published: event.target.checked })} /> Publish response</label>
          </div>
          <button type="submit" className="btn-primary mt-5">Save expert response</button>
        </form>
      )}
    </div>
  );
}

function ExpertResponsesSection({ token }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/admin/farmer-questions", {}, token)
      .then((data) => setQuestions(data.questions || []))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <LoadingState text="Loading questions..." />;
  const fields = [
    { name: "question", label: "Farmer question", type: "select", required: true, options: questions.map((item) => ({ value: item._id, label: `${item.cropName} – ${item.problemDescription.slice(0, 60)}` })) },
    { name: "expertName", label: "Expert name" },
    { name: "answer", label: "Expert answer", type: "textarea", required: true },
    { name: "sourceUrls", label: "Verified source URLs", type: "array" },
    { name: "published", label: "Publish response", type: "checkbox", defaultValue: true },
  ];
  return (
    <CrudSection
      token={token}
      endpoint="expert-responses"
      title="Manage Expert Responses"
      fields={fields}
      itemName={(item) => item.expertName || "Expert response"}
      itemSubtitle={(item) => item.answer}
    />
  );
}

export default function AdminDashboard() {
  const [token, setToken] = useState(() => localStorage.getItem("adminToken") || "");
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState("Portal Controls");
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    apiFetch("/admin/stats", {}, token).then((data) => setStats(data.stats)).catch((requestError) => setError(requestError.message));
  }, [token]);

  async function login(event) {
    event.preventDefault();
    setError("");
    try {
      const data = await apiFetch("/auth/admin/login", { method: "POST", body: JSON.stringify({ password }) });
      localStorage.setItem("adminToken", data.token);
      setToken(data.token);
      setPassword("");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function logout() {
    localStorage.removeItem("adminToken");
    setToken("");
  }

  if (!token) {
    return (
      <main className="grid min-h-screen place-items-center bg-village-900 px-4 dark:bg-[#0e0d0a]">
        <form onSubmit={login} className="card w-full max-w-md p-7">
          <h1 className="text-2xl font-bold text-village-900">Admin Dashboard</h1>
          <p className="mt-2 text-sm text-slate-600">Enter the administrator password configured on the server.</p>
          <label className="label mt-5" htmlFor="adminPassword">Admin password</label>
          <input id="adminPassword" type="password" className="field" value={password} onChange={(event) => setPassword(event.target.value)} />
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="submit" className="btn-primary flex-1">Login</button>
            <Link to="/" className="btn-secondary">Back to App</Link>
          </div>
          {error && <div className="mt-5"><ErrorState error={error} /></div>}
        </form>
      </main>
    );
  }

  const resource = {
    "Village Photos": (
      <CrudSection
        token={token}
        endpoint="village-photos"
        title="Manage Village Photos"
        fields={villagePhotoFields}
        itemName={(item) => item.title}
        itemSubtitle={(item) =>
          `${item.category} • ${item.uploadedBy || "Villager"} • ${item.approved ? "Approved" : "Pending approval"}`
        }
        itemImage={(item) => item.photoUrl}
      />
    ),
    Teachers: (
      <CrudSection
        token={token}
        endpoint="teachers"
        title="Manage Teachers"
        fields={teacherFields}
        itemName={(item) => item.name}
        itemSubtitle={(item) => `${item.subject} • ${item.classesTaught?.join(", ") || "No classes added"}`}
        itemImage={(item) => item.photoUrl}
      />
    ),
    "School Notices": (
      <CrudSection
        token={token}
        endpoint="school-notices"
        title="Manage School Notices"
        fields={noticeFields}
        itemName={(item) => item.title}
        itemSubtitle={(item) => `${item.category} • ${item.message}`}
      />
    ),
    Crops: (
      <CrudSection
        token={token}
        endpoint="crops"
        title="Manage Crops"
        fields={cropFields}
        itemName={(item) => item.name}
        itemSubtitle={(item) => item.hindiName || item.sowingSeason || "Crop information"}
      />
    ),
    "Crop Problems": (
      <CrudSection
        token={token}
        endpoint="crop-problems"
        title="Manage Crop Problems"
        fields={problemFields}
        itemName={(item) => `${item.cropName} – ${item.problemName}`}
        itemSubtitle={(item) => (item.verified ? "Verified" : "Awaiting verification")}
      />
    ),
    "Nearby Shops": (
      <CrudSection
        token={token}
        endpoint="agriculture-shops"
        title="Manage Nearby Agriculture Shops"
        fields={shopFields}
        itemName={(item) => item.name}
        itemSubtitle={(item) => `${item.shopType} • ${item.address}`}
        renderItemExtra={(item, helpers) => (
          <ShopQuickStatusControls
            token={token}
            endpoint="agriculture-shops"
            item={item}
            {...helpers}
          />
        )}
      />
    ),
    "Village Shops": (
      <CrudSection
        token={token}
        endpoint="village-shops"
        title="Manage Village Shops"
        fields={villageShopFields}
        itemName={(item) => item.name}
        itemSubtitle={(item) => `${item.shopType} • ${item.address}`}
        renderItemExtra={(item, helpers) => (
          <ShopQuickStatusControls
            token={token}
            endpoint="village-shops"
            item={item}
            {...helpers}
          />
        )}
      />
    ),
    Announcements: (
      <CrudSection
        token={token}
        endpoint="announcements"
        title="Manage Farmer Announcements"
        fields={announcementFields}
        itemName={(item) => item.title}
        itemSubtitle={(item) => `${item.category} • ${item.message}`}
      />
    ),
  };

  return (
    <main className="min-h-screen bg-village-50 dark:bg-[#0e0d0a]">
      <header className="bg-village-900 px-4 py-4 text-white dark:border-b dark:border-luxury-gold/25 dark:bg-[#14120e]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold dark:text-luxury-ivory">Apna Khijarpur Admin</h1>
            <p className="text-xs text-village-100 dark:text-luxury-muted">Control all options & verified village content</p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/" className="inline-flex items-center gap-1.5 rounded-lg border border-village-100/40 px-3 py-2 text-xs font-semibold hover:bg-white/10">
              <ArrowLeft size={15} /> Portal
            </Link>
            <button type="button" onClick={logout} className="inline-flex items-center gap-1.5 rounded-lg border border-village-100/40 px-3 py-2 text-xs font-semibold hover:bg-white/10">
              <LogOut size={15} /> Logout
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {stats && (
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {Object.entries(stats).map(([name, count]) => (
              <div key={name} className="card p-3 text-center">
                <strong className="text-xl text-village-900">{count}</strong>
                <p className="text-[11px] uppercase text-slate-500">{name}</p>
              </div>
            ))}
          </div>
        )}

        {/* Mobile horizontal tab bar */}
        <div className="mb-5 flex gap-2 overflow-x-auto pb-2 lg:hidden">
          {tabs.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                tab === item
                  ? "bg-village-700 text-white dark:bg-luxury-gold dark:text-[#11100d]"
                  : "border border-slate-200 bg-white text-slate-700 dark:border-luxury-gold/25 dark:bg-luxury-surface dark:text-luxury-ivory"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
          <aside className="card hidden h-fit lg:block">
            <nav className="grid gap-1">
              {tabs.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTab(item)}
                  className={`flex items-center justify-between rounded-lg px-3 py-3 text-left text-sm font-semibold transition ${
                    tab === item
                      ? "bg-village-700 text-white dark:bg-luxury-gold dark:text-[#11100d]"
                      : "hover:bg-village-50 dark:text-luxury-ivory dark:hover:bg-white/5"
                  }`}
                >
                  {item}
                  <ChevronRight size={16} />
                </button>
              ))}
            </nav>
          </aside>
          <section>
            {tab === "Portal Controls" && <PortalControlsSection token={token} />}
            {tab === "School" && <SchoolSection token={token} />}
            {tab === "Farmer Questions" && <FarmerQuestionsSection token={token} />}
            {tab === "Expert Responses" && <ExpertResponsesSection token={token} />}
            {tab === "Farmers" && <FarmersSection token={token} />}
            {resource[tab]}
          </section>
        </div>
      </div>
    </main>
  );
}
