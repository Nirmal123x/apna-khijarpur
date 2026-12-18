import { useState } from "react";
import { ArrowLeft, Bell, GraduationCap, LogOut, School, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api";
import { ErrorState, PageHero } from "../components/Common";
import {
  CrudSection,
  SchoolSection,
  noticeFields,
  teacherFields,
} from "../components/ManagementForms";
import { useSiteSettings } from "../context/SiteSettingsContext";

const SCHOOL_TABS = [
  { id: "school", label: "School Info", icon: School },
  { id: "teachers", label: "Teachers", icon: Users },
  { id: "notices", label: "School Notices", icon: Bell },
];

export default function SchoolDashboard() {
  const { settings } = useSiteSettings();
  const [token, setToken] = useState(
    () => localStorage.getItem("schoolToken") || localStorage.getItem("adminToken") || ""
  );
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState("school");
  const [error, setError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  async function login(event) {
    event.preventDefault();
    setError("");
    setLoggingIn(true);
    try {
      const data = await apiFetch("/auth/school/login", {
        method: "POST",
        body: JSON.stringify({ password }),
      });
      localStorage.setItem("schoolToken", data.token);
      setToken(data.token);
      setPassword("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoggingIn(false);
    }
  }

  function logout() {
    localStorage.removeItem("schoolToken");
    setToken("");
  }

  if (settings.enableSchoolDashboard === false) {
    return (
      <>
        <PageHero
          eyebrow="School Dashboard"
          title="School Dashboard Disabled"
          subtitle="School editing is currently turned off by the portal administrator."
        />
        <section className="page-shell">
          <Link to="/village-school" className="btn-primary">
            <ArrowLeft size={18} /> Back to Village School
          </Link>
        </section>
      </>
    );
  }

  if (!token) {
    return (
      <>
        <PageHero
          eyebrow="School Management"
          title="School Dashboard – विद्यालय डैशबोर्ड"
          subtitle="Sign in with the school or administrator password to update school details, teachers, and notices."
        />
        <section className="page-shell">
          <form onSubmit={login} className="card mx-auto max-w-md space-y-4">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-village-100 text-village-700 dark:bg-luxury-gold/15 dark:text-luxury-gold">
                <GraduationCap size={22} />
              </span>
              <div>
                <h2 className="text-xl font-bold text-village-900">School Staff Sign In</h2>
                <p className="text-xs text-slate-500">Uses SCHOOL_PASSWORD or ADMIN_PASSWORD</p>
              </div>
            </div>
            <div>
              <label className="label" htmlFor="schoolPassword">School password</label>
              <input
                id="schoolPassword"
                type="password"
                required
                className="field"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
            <button type="submit" disabled={loggingIn} className="btn-primary w-full">
              {loggingIn ? "Signing in..." : "Open School Dashboard"}
            </button>
            {error && <ErrorState error={error} />}
          </form>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHero
        eyebrow="School Management – विद्यालय प्रबंधन"
        title="School Dashboard"
        subtitle="Add or update school details, teachers, timings, subjects, facilities, and school notices."
      >
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/village-school" className="btn-secondary">
            <ArrowLeft size={17} /> View Public School Page
          </Link>
          <button type="button" onClick={logout} className="btn-secondary">
            <LogOut size={17} /> Logout
          </button>
        </div>
      </PageHero>

      <section className="page-shell space-y-6">
        <div className="flex flex-wrap gap-2">
          {SCHOOL_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-village-700 text-white dark:bg-luxury-gold dark:text-[#11100d]"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-village-50 dark:border-luxury-gold/25 dark:bg-luxury-surface dark:text-luxury-ivory"
                }`}
              >
                <Icon size={17} /> {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === "school" && (
          <SchoolSection token={token} apiPrefix="/school-dashboard" allowDelete={false} />
        )}
        {activeTab === "teachers" && (
          <CrudSection
            token={token}
            apiPrefix="/school-dashboard"
            endpoint="teachers"
            title="Manage Teachers"
            fields={teacherFields}
            itemName={(item) => item.name}
            itemSubtitle={(item) =>
              `${item.subject} • ${item.classesTaught?.join(", ") || "No classes added"}`
            }
            itemImage={(item) => item.photoUrl}
          />
        )}
        {activeTab === "notices" && (
          <CrudSection
            token={token}
            apiPrefix="/school-dashboard"
            endpoint="school-notices"
            title="Manage School Notices"
            fields={noticeFields}
            itemName={(item) => item.title}
            itemSubtitle={(item) => `${item.category} • ${item.message}`}
          />
        )}
      </section>
    </>
  );
}
