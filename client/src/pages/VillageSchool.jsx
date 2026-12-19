import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  ExternalLink,
  GraduationCap,
  MapPin,
  MessageCircle,
  Phone,
  UserRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import { apiFetch, assetUrl } from "../api";
import { EmptyState, ErrorState, LoadingState, PageHero } from "../components/Common";
import { SectionActionBar } from "../components/AccessibleActions";
import LazySection from "../components/LazySection";
import { useSiteSettings } from "../context/SiteSettingsContext";

function cleanPhone(value) {
  return String(value || "").replace(/[^\d+]/g, "");
}

export default function VillageSchool() {
  const { settings } = useSiteSettings();
  const [school, setSchool] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      apiFetch("/school"),
      apiFetch("/teachers"),
      apiFetch("/school-notices"),
    ])
      .then(([schoolData, teacherData, noticeData]) => {
        setSchool(schoolData.school);
        setTeachers(teacherData.teachers || []);
        setNotices(noticeData.notices || []);
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  const phone = cleanPhone(school?.phone);
  const whatsapp = cleanPhone(school?.whatsapp);
  const classes = school?.classesAvailable?.length ? school.classesAvailable : [1, 2, 3, 4, 5, 6, 7, 8];

  return (
    <>
      <PageHero
        eyebrow="Education"
        title="Village School – हमारा विद्यालय"
        subtitle="The village has one school providing education from Class 1 to Class 8."
      >
        {settings.enableSchoolDashboard !== false && (
          <div className="mt-6">
            <Link to="/school-dashboard" className="btn-primary">
              <GraduationCap size={18} /> स्कूल डैशबोर्ड (जोड़ें / बदलें)
            </Link>
          </div>
        )}
        <SectionActionBar
          text={
            school?.name
              ? `${school.name}। कक्षा 1 से 8। ${school.about || ""}`
              : "खिजरपुर गाँव में कक्षा 1 से 8 तक का एक स्कूल है।"
          }
          shareMessage="अपना खिजरपुर – गाँव के स्कूल, शिक्षक और नोटिस की जानकारी:"
          path="/village-school"
        />
      </PageHero>
      <section className="page-shell">
        {loading && <LoadingState text="Loading school information..." />}
        {error && <ErrorState error={error} />}
        {!loading && !error && (
          <>
            <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
              <div className="card">
                {school?.photoUrl && (
                  <img
                    src={assetUrl(school.photoUrl)}
                    alt={school.name ? `${school.name} की फोटो` : "खिजरपुर गाँव के स्कूल की फोटो"}
                    loading="lazy"
                    decoding="async"
                    width="640"
                    height="288"
                    className="mb-5 h-72 w-full rounded-xl object-cover"
                  />
                )}
                <h2 className="text-2xl font-bold text-village-900">{school?.name || "School name not yet added"}</h2>
                <p className="mt-3 text-slate-600">{school?.about || "School information has not been supplied yet."}</p>
                <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                  <div><dt className="text-slate-500">School type</dt><dd className="font-semibold">{school?.schoolType || "Not yet verified"}</dd></div>
                  <div><dt className="text-slate-500">Address</dt><dd className="font-semibold">{school?.address || "Not yet added"}</dd></div>
                  <div><dt className="text-slate-500">Opening time</dt><dd className="font-semibold">{school?.openingTime || "Not yet added"}</dd></div>
                  <div><dt className="text-slate-500">Closing time</dt><dd className="font-semibold">{school?.closingTime || "Not yet added"}</dd></div>
                </dl>
                <div className="mt-5 flex flex-wrap gap-3">
                  {phone && <a href={`tel:${phone}`} className="btn-primary"><Phone size={18} /> Call School</a>}
                  {whatsapp && (
                    <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="btn-secondary">
                      <MessageCircle size={18} /> WhatsApp
                    </a>
                  )}
                  {school?.mapUrl && (
                    <a href={school.mapUrl} target="_blank" rel="noreferrer" className="btn-secondary">
                      <MapPin size={18} /> Google Maps
                    </a>
                  )}
                </div>
              </div>

              <div className="space-y-5">
                <div className="card">
                  <UserRound className="text-village-700" />
                  <h2 className="mt-4 text-xl font-bold text-village-900">Principal</h2>
                  <p className="mt-2 text-slate-600">{school?.principalName || "Principal name not yet added"}</p>
                  {school?.principalPhone && (
                    <a href={`tel:${cleanPhone(school.principalPhone)}`} className="mt-4 inline-flex items-center gap-2 font-semibold text-village-700">
                      <Phone size={17} /> Principal contact
                    </a>
                  )}
                </div>
                <div className="card">
                  <Clock className="text-village-700" />
                  <h2 className="mt-4 text-xl font-bold text-village-900">School timings</h2>
                  <p className="mt-2 text-slate-600">
                    {school?.openingTime && school?.closingTime
                      ? `${school.openingTime} – ${school.closingTime}`
                      : "Opening and closing times have not been supplied."}
                  </p>
                </div>
                <div className="card">
                  <GraduationCap className="text-village-700" />
                  <h2 className="mt-4 text-xl font-bold text-village-900">Admission</h2>
                  <p className="mt-2 text-slate-600">{school?.admissionInfo || "Admission details have not been supplied."}</p>
                </div>
              </div>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-2">
              <div className="card">
                <h2 className="text-xl font-bold text-village-900">Facilities</h2>
                {school?.facilities?.length ? (
                  <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-600">
                    {school.facilities.map((facility) => <li key={facility}>{facility}</li>)}
                  </ul>
                ) : (
                  <p className="mt-3 text-slate-600">Facilities have not been supplied.</p>
                )}
              </div>
              <div className="card">
                <h2 className="text-xl font-bold text-village-900">Classes available</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {classes.map((item) => (
                    <span key={item} className="rounded-lg bg-village-100 px-3 py-2 font-semibold text-village-900">Class {item}</span>
                  ))}
                </div>
                <h3 className="mt-5 font-bold text-village-900">Subjects</h3>
                {school?.subjects?.length ? (
                  <p className="mt-2 text-slate-600">{school.subjects.join(", ")}</p>
                ) : (
                  <p className="mt-2 text-slate-600">Subject details have not been supplied.</p>
                )}
              </div>
            </div>

            <section className="mt-12">
              <h2 className="section-title">Teacher Directory</h2>
              {teachers.length ? (
                <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {teachers.map((teacher) => (
                    <article key={teacher._id} className="card">
                      {teacher.photoUrl && (
                        <img
                          src={assetUrl(teacher.photoUrl)}
                          alt={teacher.name ? `शिक्षक ${teacher.name} की फोटो` : "शिक्षक की फोटो"}
                          loading="lazy"
                          decoding="async"
                          width="320"
                          height="160"
                          className="h-40 w-full rounded-xl object-cover"
                        />
                      )}
                      <h3 className="mt-4 text-lg font-bold text-village-900">{teacher.name}</h3>
                      <p className="mt-2 text-sm text-slate-600">Subject: {teacher.subject}</p>
                      <p className="mt-1 text-sm text-slate-600">Classes: {teacher.classesTaught?.join(", ") || "Not added"}</p>
                      {teacher.experience && <p className="mt-1 text-sm text-slate-600">Experience: {teacher.experience}</p>}
                      {teacher.availability && <p className="mt-1 text-sm text-slate-600">Availability: {teacher.availability}</p>}
                      {teacher.contactNumber && (
                        <a href={`tel:${cleanPhone(teacher.contactNumber)}`} className="mt-4 inline-flex items-center gap-2 font-semibold text-village-700">
                          <Phone size={17} /> Call teacher
                        </a>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <div className="mt-5"><EmptyState title="No teachers have been added" text="Teacher names and contacts are shown only when supplied by the administrator." /></div>
              )}
            </section>

            <LazySection minHeight={280}>
              <section className="mt-12">
                <h2 className="section-title">Class Information & Notices</h2>
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <div className="card">
                  <CalendarDays className="text-village-700" />
                  <h3 className="mt-4 text-xl font-bold text-village-900">Classes 1–8</h3>
                  <p className="mt-3 text-slate-600">Subject details and class-wise admission information are published by the school administrator.</p>
                  <div className="mt-4 grid grid-cols-4 gap-2">
                    {classes.map((item) => <span key={item} className="rounded-lg bg-village-50 p-3 text-center font-bold text-village-900">{item}</span>)}
                  </div>
                </div>
                <div className="card">
                  <h3 className="text-xl font-bold text-village-900">School notices</h3>
                  {notices.length ? (
                    <div className="mt-4 space-y-3">
                      {notices.map((notice) => (
                        <article key={notice._id} className="rounded-xl bg-village-50 p-4">
                          <p className="text-xs font-bold uppercase text-village-700">{notice.category}</p>
                          <h4 className="mt-1 font-bold text-village-900">{notice.title}</h4>
                          <p className="mt-2 text-sm text-slate-600">{notice.message}</p>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-slate-600">No notices have been published.</p>
                  )}
                </div>
              </div>
              </section>
            </LazySection>

            {school?.mapUrl && (
              <a href={school.mapUrl} target="_blank" rel="noreferrer" className="mt-10 inline-flex items-center gap-2 font-semibold text-village-700">
                <ExternalLink size={18} /> Open school location in Google Maps
              </a>
            )}
          </>
        )}
      </section>
    </>
  );
}
