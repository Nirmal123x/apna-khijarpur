import { useEffect, useState } from "react";
import { Bookmark, LogOut, MessageSquareText, Upload } from "lucide-react";
import { apiFetch, assetUrl } from "../api";
import { EmptyState, ErrorState, LoadingState, PageHero } from "../components/Common";

const cropOptions = ["Soybean", "Wheat", "Mustard", "Gram", "Maize", "Coriander", "Other"];

export default function FarmerDashboard() {
  const [token, setToken] = useState(() => localStorage.getItem("farmerToken") || "");
  const [farmer, setFarmer] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("farmerInfo") || "null");
    } catch {
      return null;
    }
  });
  const [mode, setMode] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", phone: "", password: "" });
  const [questionForm, setQuestionForm] = useState({ cropName: "", customCrop: "", problemDescription: "" });
  const [photo, setPhoto] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [responses, setResponses] = useState({});
  const [announcements, setAnnouncements] = useState([]);
  const [savedTreatments, setSavedTreatments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  async function loadDashboard(authToken) {
    setLoading(true);
    setError("");
    try {
      const [questionData, announcementData, problemData] = await Promise.all([
        apiFetch("/farmer-questions/mine", {}, authToken),
        apiFetch("/announcements"),
        apiFetch("/crop-problems"),
      ]);
      const savedIds = JSON.parse(localStorage.getItem("savedTreatments") || "[]");
      setQuestions(questionData.questions || []);
      setAnnouncements(announcementData.announcements || []);
      setSavedTreatments((problemData.problems || []).filter((item) => savedIds.includes(item._id)));
      const responseEntries = await Promise.all(
        (questionData.questions || []).map(async (question) => {
          try {
            const result = await apiFetch(`/expert-responses/question/${question._id}`);
            return [question._id, result.responses || []];
          } catch {
            return [question._id, []];
          }
        })
      );
      setResponses(Object.fromEntries(responseEntries));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) loadDashboard(token);
  }, [token]);

  async function authenticate(event) {
    event.preventDefault();
    setError("");
    setStatus("");
    try {
      const path = mode === "register" ? "/auth/farmer/register" : "/auth/farmer/login";
      const body =
        mode === "register"
          ? { name: authForm.name, phone: authForm.phone, password: authForm.password }
          : { phone: authForm.phone, password: authForm.password };
      const data = await apiFetch(path, { method: "POST", body: JSON.stringify(body) });
      localStorage.setItem("farmerToken", data.token);
      localStorage.setItem("farmerInfo", JSON.stringify(data.farmer));
      setToken(data.token);
      setFarmer(data.farmer);
      setStatus(mode === "register" ? "Registration complete." : "Login complete.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function logout() {
    localStorage.removeItem("farmerToken");
    localStorage.removeItem("farmerInfo");
    setToken("");
    setFarmer(null);
    setQuestions([]);
  }

  async function submitQuestion(event) {
    event.preventDefault();
    setStatus("");
    setError("");
    const cropName = questionForm.cropName === "Other" ? questionForm.customCrop.trim() : questionForm.cropName;
    if (!cropName || !questionForm.problemDescription.trim()) {
      setError("Select a crop and describe the problem.");
      return;
    }
    const body = new FormData();
    body.set("cropName", cropName);
    body.set("problemDescription", questionForm.problemDescription);
    if (photo) body.set("photo", photo);
    try {
      await apiFetch("/farmer-questions/mine", { method: "POST", body }, token);
      setQuestionForm({ cropName: "", customCrop: "", problemDescription: "" });
      setPhoto(null);
      setStatus("Question submitted.");
      await loadDashboard(token);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (!token) {
    return (
      <>
        <PageHero eyebrow="Farmer dashboard" title="Registered farmer access" subtitle="Register or sign in to submit crop questions and view expert responses." />
        <section className="page-shell">
          <div className="mx-auto max-w-lg card">
            <div className="mb-5 flex gap-2">
              <button type="button" onClick={() => setMode("login")} className={`rounded-lg px-4 py-2 font-semibold ${mode === "login" ? "bg-village-700 text-white" : "bg-village-50"}`}>Login</button>
              <button type="button" onClick={() => setMode("register")} className={`rounded-lg px-4 py-2 font-semibold ${mode === "register" ? "bg-village-700 text-white" : "bg-village-50"}`}>Register</button>
            </div>
            <form className="space-y-4" onSubmit={authenticate}>
              {mode === "register" && (
                <div><label className="label" htmlFor="name">Name</label><input id="name" className="field" value={authForm.name} onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })} /></div>
              )}
              <div><label className="label" htmlFor="phone">Phone number</label><input id="phone" className="field" inputMode="tel" value={authForm.phone} onChange={(event) => setAuthForm({ ...authForm, phone: event.target.value })} /></div>
              <div><label className="label" htmlFor="password">Password</label><input id="password" type="password" className="field" value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} /></div>
              <button type="submit" className="btn-primary">{mode === "register" ? "Create farmer account" : "Login"}</button>
              {error && <ErrorState error={error} />}
              {status && <p className="text-sm text-village-700">{status}</p>}
            </form>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHero eyebrow="Farmer dashboard" title={`Namaste${farmer?.name ? `, ${farmer.name}` : ""}`} subtitle="Submit crop problems, view expert responses, and review saved farming information." />
      <section className="page-shell">
        <div className="mb-6 flex justify-end">
          <button type="button" onClick={logout} className="btn-secondary"><LogOut size={18} /> Logout</button>
        </div>
        {loading && <LoadingState text="Loading farmer dashboard..." />}
        {error && <ErrorState error={error} />}
        {status && <p className="mb-5 rounded-xl bg-green-50 p-4 text-green-800">{status}</p>}

        {!loading && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card">
              <h2 className="text-xl font-bold text-village-900">Submit crop problem</h2>
              <form className="mt-5 space-y-4" onSubmit={submitQuestion}>
                <div><label className="label" htmlFor="dashboardCrop">Crop</label><select id="dashboardCrop" className="field" value={questionForm.cropName} onChange={(event) => setQuestionForm({ ...questionForm, cropName: event.target.value })}><option value="">Choose crop</option>{cropOptions.map((crop) => <option key={crop}>{crop}</option>)}</select></div>
                {questionForm.cropName === "Other" && <div><label className="label" htmlFor="dashboardCustomCrop">Other crop</label><input id="dashboardCustomCrop" className="field" value={questionForm.customCrop} onChange={(event) => setQuestionForm({ ...questionForm, customCrop: event.target.value })} /></div>}
                <div><label className="label" htmlFor="dashboardProblem">Problem description</label><textarea id="dashboardProblem" className="field min-h-28" value={questionForm.problemDescription} onChange={(event) => setQuestionForm({ ...questionForm, problemDescription: event.target.value })} /></div>
                <div><label className="label" htmlFor="dashboardPhoto"><Upload size={16} className="inline" /> Photograph</label><input id="dashboardPhoto" type="file" accept="image/jpeg,image/png,image/webp" className="field" onChange={(event) => setPhoto(event.target.files?.[0] || null)} /></div>
                <button type="submit" className="btn-primary">Submit question</button>
              </form>
            </div>

            <div className="card">
              <h2 className="text-xl font-bold text-village-900">Previous questions</h2>
              {questions.length ? (
                <div className="mt-5 space-y-4">
                  {questions.map((question) => (
                    <article key={question._id} className="rounded-xl bg-village-50 p-4">
                      <p className="text-xs font-bold uppercase text-village-700">{question.status}</p>
                      <h3 className="mt-1 font-bold text-village-900">{question.cropName}</h3>
                      <p className="mt-2 text-sm text-slate-600">{question.problemDescription}</p>
                      {question.photoUrl && <img src={assetUrl(question.photoUrl)} alt="किसान द्वारा भेजी गई फसल की फोटो" loading="lazy" decoding="async" width="400" height="160" className="mt-3 h-40 w-full rounded-xl object-cover" />}
                      {responses[question._id]?.length ? (
                        <div className="mt-3 space-y-2">
                          {responses[question._id].map((response) => (
                            <div key={response._id} className="rounded-lg bg-white p-3">
                              <p className="text-xs font-bold text-village-700"><MessageSquareText size={14} className="inline" /> Expert response</p>
                              <p className="mt-2 text-sm">{response.answer}</p>
                            </div>
                          ))}
                        </div>
                      ) : <p className="mt-3 text-sm text-slate-500">No expert response yet.</p>}
                    </article>
                  ))}
                </div>
              ) : <div className="mt-5"><EmptyState title="No previous questions" text="Submit a crop problem to see it here." /></div>}
            </div>
          </div>
        )}

        <section className="mt-10">
          <h2 className="section-title">Saved treatment information</h2>
          {savedTreatments.length ? (
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {savedTreatments.map((item) => (
                <article key={item._id} className="card">
                  <Bookmark className="text-village-700" />
                  <h3 className="mt-3 font-bold text-village-900">{item.cropName} – {item.problemName}</h3>
                  {item.treatmentInformation && <p className="mt-2 text-sm">{item.treatmentInformation}</p>}
                  <p className="mt-3 text-xs text-amber-800">Consult a qualified agriculture officer or KVK expert before chemical application.</p>
                </article>
              ))}
            </div>
          ) : <div className="mt-5"><EmptyState title="No saved information" text="Save verified treatment information from the Kisan Sahayata Kendra." /></div>}
        </section>

        {announcements.length > 0 && (
          <section className="mt-10">
            <h2 className="section-title">Agriculture announcements</h2>
            <div className="mt-5 space-y-3">
              {announcements.map((announcement) => (
                <article key={announcement._id} className="card">
                  <p className="text-xs font-bold uppercase text-village-700">{announcement.category}</p>
                  <h3 className="mt-2 font-bold text-village-900">{announcement.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{announcement.message}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </section>
    </>
  );
}
