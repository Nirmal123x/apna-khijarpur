import { useEffect, useState } from "react";
import { ChevronRight, LogOut, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { apiFetch, assetUrl } from "../api";
import { EmptyState, ErrorState, LoadingState } from "../components/Common";

const tabs = [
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
];

function makeInitial(fields, item = {}) {
  const initial = {};
  fields.forEach((field) => {
    const value = item[field.name] ?? field.defaultValue ?? "";
    if (field.type === "array" || field.type === "numberArray") {
      initial[field.name] = Array.isArray(value) ? value.join(", ") : value;
    } else if (field.type === "date" && value) {
      initial[field.name] = new Date(value).toISOString().slice(0, 10);
    } else {
      initial[field.name] = value;
    }
  });
  return initial;
}

function payloadFromForm(form, fields) {
  const payload = {};
  fields.forEach((field) => {
    const value = form[field.name];
    if (field.type === "array") {
      payload[field.name] = String(value || "").split(",").map((item) => item.trim()).filter(Boolean);
    } else if (field.type === "numberArray") {
      payload[field.name] = String(value || "").split(",").map((item) => Number(item.trim())).filter(Number.isFinite);
    } else if (field.type === "checkbox") {
      payload[field.name] = Boolean(value);
    } else {
      payload[field.name] = value ?? "";
    }
  });
  return payload;
}

function FormFields({ fields, form, setForm, token, onUpload }) {
  const [uploading, setUploading] = useState("");

  async function uploadPhoto(event, fieldName) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(fieldName);
    const body = new FormData();
    body.set("photo", file);
    try {
      const data = await apiFetch("/admin/upload", { method: "POST", body }, token);
      setForm((current) => ({ ...current, [fieldName]: data.url }));
    } finally {
      setUploading("");
    }
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {fields.map((field) => (
        <div key={field.name} className={field.type === "textarea" ? "md:col-span-2" : ""}>
          <label className="label" htmlFor={field.name}>{field.label}</label>
          {field.type === "textarea" ? (
            <textarea
              id={field.name}
              className="field min-h-28"
              required={field.required}
              value={form[field.name] ?? ""}
              onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
            />
          ) : field.type === "select" ? (
            <select
              id={field.name}
              className="field"
              required={field.required}
              value={form[field.name] ?? ""}
              onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
            >
              <option value="">Choose</option>
              {field.options.map((option) => (
                <option key={option.value ?? option} value={option.value ?? option}>{option.label ?? option}</option>
              ))}
            </select>
          ) : field.type === "checkbox" ? (
            <label className="flex items-center gap-2 rounded-xl border p-3">
              <input
                type="checkbox"
                checked={Boolean(form[field.name])}
                onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.checked }))}
              />
              {field.help || field.label}
            </label>
          ) : field.type === "photo" ? (
            <div className="space-y-2">
              <input
                id={field.name}
                className="field"
                value={form[field.name] ?? ""}
                onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
                placeholder="Image URL or upload a photograph"
              />
              <label className="btn-secondary cursor-pointer">
                <Upload size={17} /> {uploading === field.name ? "Uploading..." : "Upload photograph"}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => uploadPhoto(event, field.name)} />
              </label>
              {form[field.name] && <img src={assetUrl(form[field.name])} alt="Preview" className="h-40 w-full rounded-xl object-cover" />}
            </div>
          ) : (
            <input
              id={field.name}
              type={
                field.type === "date" ||
                field.type === "time" ||
                field.type === "number"
                  ? field.type
                  : "text"
              }
              className="field"
              required={field.required}
              value={form[field.name] ?? ""}
              onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
              placeholder={field.help}
            />
          )}
          {field.type === "array" && <p className="mt-1 text-xs text-slate-500">Separate values with commas.</p>}
          {field.type === "numberArray" && <p className="mt-1 text-xs text-slate-500">Enter numbers separated by commas.</p>}
        </div>
      ))}
    </div>
  );
}

function CrudSection({ token, endpoint, title, fields, itemName, itemSubtitle }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(() => makeInitial(fields));
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch(`/admin/${endpoint}`, {}, token);
      setItems(data.items || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [endpoint, token]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setStatus("");
    try {
      const payload = payloadFromForm(form, fields);
      await apiFetch(
        `/admin/${endpoint}${editingId ? `/${editingId}` : ""}`,
        { method: editingId ? "PUT" : "POST", body: JSON.stringify(payload) },
        token
      );
      setStatus(editingId ? "Record updated." : "Record added.");
      setEditingId("");
      setForm(makeInitial(fields));
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this record?")) return;
    try {
      await apiFetch(`/admin/${endpoint}/${id}`, { method: "DELETE" }, token);
      setStatus("Record deleted.");
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function edit(item) {
    setEditingId(item._id);
    setForm(makeInitial(fields, item));
    setStatus("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-village-900">{title}</h2>
        {editingId && (
          <button type="button" onClick={() => { setEditingId(""); setForm(makeInitial(fields)); }} className="btn-secondary">
            Cancel edit
          </button>
        )}
      </div>
      {error && <div className="mb-5"><ErrorState error={error} /></div>}
      {status && <p className="mb-5 rounded-xl bg-green-50 p-4 text-green-800">{status}</p>}
      <form onSubmit={submit} className="card">
        <h3 className="mb-5 text-lg font-bold text-village-900">{editingId ? "Edit record" : "Add record"}</h3>
        <FormFields fields={fields} form={form} setForm={setForm} token={token} />
        <button type="submit" className="btn-primary mt-5"><Plus size={18} /> {editingId ? "Save changes" : "Add record"}</button>
      </form>

      <div className="mt-8">
        {loading ? <LoadingState text="Loading records..." /> : items.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {items.map((item) => (
              <article key={item._id} className="card">
                <h3 className="text-lg font-bold text-village-900">{itemName(item)}</h3>
                {itemSubtitle && <p className="mt-2 text-sm text-slate-600">{itemSubtitle(item)}</p>}
                <div className="mt-5 flex gap-3">
                  <button type="button" onClick={() => edit(item)} className="btn-secondary"><Pencil size={16} /> Edit</button>
                  <button type="button" onClick={() => remove(item._id)} className="btn-secondary text-red-700"><Trash2 size={16} /> Delete</button>
                </div>
              </article>
            ))}
          </div>
        ) : <EmptyState title={`No ${title.toLowerCase()} yet`} text="Use the form above to add the first record." />}
      </div>
    </div>
  );
}

const schoolFields = [
  { name: "name", label: "School name", required: true },
  { name: "photoUrl", label: "School photograph", type: "photo" },
  { name: "address", label: "School address", type: "textarea" },
  { name: "mapUrl", label: "Google Maps URL" },
  { name: "phone", label: "School phone" },
  { name: "whatsapp", label: "WhatsApp number" },
  { name: "principalName", label: "Principal name" },
  { name: "principalPhone", label: "Principal phone" },
  { name: "schoolType", label: "School type", type: "select", options: ["Government", "Private", "Other"] },
  { name: "classesAvailable", label: "Classes available", type: "numberArray", defaultValue: "1, 2, 3, 4, 5, 6, 7, 8" },
  { name: "openingTime", label: "Opening time" },
  { name: "closingTime", label: "Closing time" },
  { name: "admissionInfo", label: "Admission information", type: "textarea" },
  { name: "subjects", label: "Subjects", type: "array" },
  { name: "facilities", label: "Facilities", type: "array" },
  { name: "about", label: "About the school", type: "textarea" },
];

function SchoolSection({ token }) {
  const [form, setForm] = useState(() => makeInitial(schoolFields));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    apiFetch("/admin/school", {}, token)
      .then((data) => setForm(makeInitial(schoolFields, data.school || {})))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [token]);

  async function save(event) {
    event.preventDefault();
    setError("");
    setStatus("");
    try {
      await apiFetch("/admin/school", { method: "PUT", body: JSON.stringify(payloadFromForm(form, schoolFields)) }, token);
      setStatus("School information saved.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function clear() {
    if (!window.confirm("Clear all school information?")) return;
    try {
      await apiFetch("/admin/school", { method: "DELETE" }, token);
      setForm(makeInitial(schoolFields));
      setStatus("School information cleared.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (loading) return <LoadingState text="Loading school information..." />;
  return (
    <div>
      <h2 className="text-2xl font-bold text-village-900">Manage School Information</h2>
      {error && <div className="mt-5"><ErrorState error={error} /></div>}
      {status && <p className="mt-5 rounded-xl bg-green-50 p-4 text-green-800">{status}</p>}
      <form className="card mt-6" onSubmit={save}>
        <FormFields fields={schoolFields} form={form} setForm={setForm} token={token} />
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="submit" className="btn-primary">Save school information</button>
          <button type="button" onClick={clear} className="btn-secondary text-red-700"><Trash2 size={17} /> Clear information</button>
        </div>
      </form>
    </div>
  );
}

const teacherFields = [
  { name: "name", label: "Teacher name", required: true },
  { name: "photoUrl", label: "Teacher photograph", type: "photo" },
  { name: "subject", label: "Subject taught", required: true },
  { name: "classesTaught", label: "Classes taught", type: "array" },
  { name: "contactNumber", label: "Contact number" },
  { name: "permissionToDisplayPhone", label: "Permission to display phone", type: "checkbox" },
  { name: "experience", label: "Teaching experience" },
  { name: "availability", label: "Availability/contact information" },
];

const noticeFields = [
  { name: "title", label: "Notice title", required: true },
  { name: "category", label: "Category", type: "select", options: ["General", "Holiday", "Exam", "Admission", "Other"] },
  { name: "message", label: "Notice message", type: "textarea", required: true },
  { name: "date", label: "Notice date", type: "date" },
  { name: "publish", label: "Publish notice", type: "checkbox", defaultValue: true },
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

const shopFields = [
  { name: "name", label: "Shop name", required: true },
  { name: "shopType", label: "Shop type", type: "select", options: ["Fertilizer", "Pesticide", "Seed", "All", "Other"] },
  { name: "address", label: "Address", type: "textarea", required: true },
  { name: "phone", label: "Phone number" },
  { name: "openingHours", label: "Opening hours" },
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
  { name: "mapUrl", label: "Google Maps URL" },
  { name: "verified", label: "Verified shop details", type: "checkbox" },
];

const announcementFields = [
  { name: "title", label: "Announcement title", required: true },
  { name: "category", label: "Category", type: "select", options: ["Agriculture", "Weather", "Scheme", "Mandi", "General"] },
  { name: "message", label: "Announcement message", type: "textarea", required: true },
  { name: "sourceUrl", label: "Official source URL" },
  { name: "publish", label: "Publish announcement", type: "checkbox", defaultValue: true },
];

function FarmerQuestionsSection({ token }) {
  const [questions, setQuestions] = useState([]);
  const [selected, setSelected] = useState("");
  const [answer, setAnswer] = useState({ expertName: "", answer: "", sourceUrls: "", published: true });
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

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
      {status && <p className="mt-5 rounded-xl bg-green-50 p-4 text-green-800">{status}</p>}
      {questions.length ? (
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          {questions.map((question) => (
            <article key={question._id} className="card">
              <p className="text-xs font-bold uppercase text-village-700">{question.status}</p>
              <h3 className="mt-2 text-lg font-bold text-village-900">{question.cropName}</h3>
              <p className="mt-2 text-sm text-slate-600">{question.problemDescription}</p>
              {question.contactNumber && <p className="mt-2 text-sm"><strong>Contact:</strong> {question.contactNumber}</p>}
              {question.callbackRequested && <p className="mt-1 text-sm"><strong>Callback requested</strong></p>}
              {question.photoUrl && <img src={assetUrl(question.photoUrl)} alt="Farmer crop problem" className="mt-3 h-48 w-full rounded-xl object-cover" />}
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
          <h3 className="text-xl font-bold text-village-900">Add Expert Response</h3>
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
  const [tab, setTab] = useState("School");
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
      <main className="grid min-h-screen place-items-center bg-village-900 px-4">
        <form onSubmit={login} className="w-full max-w-md rounded-2xl bg-white p-7 shadow-soft">
          <h1 className="text-2xl font-bold text-village-900">Admin Dashboard</h1>
          <p className="mt-2 text-sm text-slate-600">Enter the administrator password configured on the server.</p>
          <label className="label mt-5" htmlFor="adminPassword">Admin password</label>
          <input id="adminPassword" type="password" className="field" value={password} onChange={(event) => setPassword(event.target.value)} />
          <button type="submit" className="btn-primary mt-5">Login</button>
          {error && <div className="mt-5"><ErrorState error={error} /></div>}
        </form>
      </main>
    );
  }

  const resource = {
    Teachers: <CrudSection token={token} endpoint="teachers" title="Manage Teachers" fields={teacherFields} itemName={(item) => item.name} itemSubtitle={(item) => `${item.subject} • ${item.classesTaught?.join(", ") || "No classes added"}`} />,
    "School Notices": <CrudSection token={token} endpoint="school-notices" title="Manage School Notices" fields={noticeFields} itemName={(item) => item.title} itemSubtitle={(item) => `${item.category} • ${item.message}`} />,
    Crops: <CrudSection token={token} endpoint="crops" title="Manage Crops" fields={cropFields} itemName={(item) => item.name} itemSubtitle={(item) => item.hindiName || item.sowingSeason || "Crop information"} />,
    "Crop Problems": <CrudSection token={token} endpoint="crop-problems" title="Manage Crop Problems" fields={problemFields} itemName={(item) => `${item.cropName} – ${item.problemName}`} itemSubtitle={(item) => item.verified ? "Verified" : "Awaiting verification"} />,
    "Nearby Shops": <CrudSection token={token} endpoint="agriculture-shops" title="Manage Nearby Agriculture Shops" fields={shopFields} itemName={(item) => item.name} itemSubtitle={(item) => `${item.shopType} • ${item.address}`} />,
    "Village Shops": <CrudSection token={token} endpoint="village-shops" title="Manage Village Shops" fields={villageShopFields} itemName={(item) => item.name} itemSubtitle={(item) => `${item.shopType} • ${item.address}`} />,
    Announcements: <CrudSection token={token} endpoint="announcements" title="Manage Farmer Announcements" fields={announcementFields} itemName={(item) => item.title} itemSubtitle={(item) => `${item.category} • ${item.message}`} />,
  };

  return (
    <main className="min-h-screen bg-village-50">
      <header className="bg-village-900 px-4 py-5 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div><h1 className="text-xl font-bold">Apna Khijarpur Admin</h1><p className="text-sm text-village-100">Verified content management</p></div>
          <button type="button" onClick={logout} className="inline-flex items-center gap-2 rounded-lg border border-village-100 px-4 py-2"><LogOut size={17} /> Logout</button>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {stats && (
          <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {Object.entries(stats).map(([name, count]) => <div key={name} className="card text-center"><strong className="text-2xl text-village-900">{count}</strong><p className="text-xs uppercase text-slate-500">{name}</p></div>)}
          </div>
        )}
        <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
          <aside className="card h-fit">
            <nav className="grid gap-1">
              {tabs.map((item) => (
                <button key={item} type="button" onClick={() => setTab(item)} className={`flex items-center justify-between rounded-lg px-3 py-3 text-left font-semibold ${tab === item ? "bg-village-700 text-white" : "hover:bg-village-50"}`}>
                  {item}<ChevronRight size={16} />
                </button>
              ))}
            </nav>
          </aside>
          <section>
            {tab === "School" && <SchoolSection token={token} />}
            {tab === "Farmer Questions" && <FarmerQuestionsSection token={token} />}
            {tab === "Expert Responses" && <ExpertResponsesSection token={token} />}
            {resource[tab]}
          </section>
        </div>
      </div>
    </main>
  );
}
