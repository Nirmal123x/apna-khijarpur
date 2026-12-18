import { useRef } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Camera,
  ExternalLink,
  MapPin,
  MessageCircle,
  PlayCircle,
  School,
  ShieldCheck,
  Sprout,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { PageHero } from "../components/Common";
import FarmerServices from "../components/FarmerServices";
import { useTheme } from "../context/ThemeContext";
import { useSiteSettings } from "../context/SiteSettingsContext";

const cards = [
  { title: "About Village", text: "Village identity and location.", to: "/about-village", icon: MapPin },
  { title: "Village Photos", text: "Share and view photos from all villagers.", to: "/village-photos", icon: Camera },
  { title: "Village School", text: "School, teachers, classes, and notices.", to: "/village-school", icon: School },
  { title: "Kisan Sahayata Kendra", text: "Crop problems, expert help, and verified information.", to: "/kisan-sahayata-kendra", icon: Sprout },
  { title: "Village Community", text: "A shared space for village information.", to: "/village-community", icon: Users },
];

function TiltCard({ children, className = "", delay = 0 }) {
  const cardRef = useRef(null);

  function tilt(event) {
    if (!cardRef.current || event.pointerType === "touch") return;
    const bounds = cardRef.current.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    cardRef.current.style.setProperty("--tilt-x", `${y * -8}deg`);
    cardRef.current.style.setProperty("--tilt-y", `${x * 8}deg`);
    cardRef.current.style.setProperty("--light-x", `${(x + 0.5) * 100}%`);
    cardRef.current.style.setProperty("--light-y", `${(y + 0.5) * 100}%`);
  }

  function resetTilt() {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty("--tilt-x", "0deg");
    cardRef.current.style.setProperty("--tilt-y", "0deg");
  }

  return (
    <motion.div
      ref={cardRef}
      className={`tilt-card ${className}`}
      onPointerMove={tilt}
      onPointerLeave={resetTilt}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

export default function Home() {
  const { isDark } = useTheme();
  const { settings } = useSiteSettings();
  const mapUrl =
    settings.mapUrl ||
    "https://www.google.com/maps/search/?api=1&query=Khijarpur%2C%20Jhalawar%2C%20Rajasthan%20326036";

  const visibleCards = cards.filter((card) => {
    if (card.to === "/village-photos" && settings.showVillagePhotos === false) return false;
    if (card.to === "/village-community" && settings.showCommunityPage === false) return false;
    return true;
  });

  return (
    <>
      {isDark ? (
        <section className="mx-auto max-w-7xl px-4 pt-8 pb-4 sm:px-6 lg:pt-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-luxury-gold sm:text-sm">
              K H I J A R P U R • JHALAWAR • RAJASTHAN
            </p>
            <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-luxury-ivory sm:text-6xl">
              {settings.portalTitle || "Apna Khijarpur – अपना खिजरपुर"}
            </h1>
            <p className="mt-4 max-w-2xl text-base text-luxury-muted sm:text-lg">
              {settings.portalTagline ||
                "A digital village portal for students, families, teachers, and farmers. Scroll to watch dusk settle over Khijarpur."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={mapUrl} target="_blank" rel="noreferrer" className="btn-primary">
                <MapPin size={18} /> View on Google Maps
              </a>
              <Link to="/kisan-sahayata-kendra" className="btn-secondary">
                <Sprout size={18} /> Farmer Help
              </Link>
              {settings.showVillagePhotos !== false && (
                <Link to="/village-photos" className="btn-secondary">
                  <Camera size={18} /> Village Photos
                </Link>
              )}
            </div>
          </motion.div>
        </section>
      ) : (
        <PageHero
          eyebrow="Khijarpur • Jhalawar (झालावाड़) • Rajasthan"
          title={settings.portalTitle || "Apna Khijarpur – अपना खिजरपुर"}
          subtitle={
            settings.portalTagline ||
            "A digital village portal for students, families, teachers, and farmers."
          }
          backgroundImage="/main-village.jpg"
        >
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={mapUrl} target="_blank" rel="noreferrer" className="btn-primary">
              <MapPin size={19} /> View on Google Maps
            </a>
            <Link to="/kisan-sahayata-kendra" className="btn-secondary bg-white/10 text-white hover:bg-white/20">
              <Sprout size={19} /> Farmer Help
            </Link>
            {settings.showVillagePhotos !== false && (
              <Link to="/village-photos" className="btn-secondary bg-white/10 text-white hover:bg-white/20">
                <Camera size={19} /> Village Photos
              </Link>
            )}
          </div>
        </PageHero>
      )}

      <section className="page-shell space-y-12">
        <div className="card overflow-hidden p-0">
          <div className="grid gap-0 md:grid-cols-[0.9fr_1.1fr]">
            <div className="p-6 sm:p-8">
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-village-700 dark:text-luxury-gold">
                <PlayCircle size={18} /> हिंदी वीडियो गाइड
              </p>
              <h2 className="mt-3 text-2xl font-bold text-village-900">
                इस साइट का उपयोग कैसे करें
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                वीडियो में मोबाइल मेन्यू, भाषा बदलना, गांव की तस्वीरें, किसान सहायता और स्कूल डैशबॉर्ड का उपयोग बताया गया है।
              </p>
            </div>
            <video
              controls
              playsInline
              preload="auto"
              poster="/main-village.jpg"
              className="h-full min-h-64 w-full bg-black object-cover"
              aria-label="अपना खिजरपुर वेबसाइट उपयोग करने की हिंदी वीडियो गाइड"
            >
              <source src="/how-to-use-hindi.mp4" type="video/mp4" />
              <source src="/how-to-use-hindi.webm" type="video/webm" />
              आपका ब्राउज़र वीडियो चलाने का समर्थन नहीं करता।
            </video>
          </div>
        </div>

        {settings.showFarmerServices !== false && <FarmerServices heading="Farmer Services" />}

        <div className="grid gap-5 md:grid-cols-3">
          <div className="card">
            <p className="text-sm font-semibold text-village-700">Village</p>
            <p className="mt-2 text-xl font-bold text-village-900">Khijarpur (खिजरपुर)</p>
          </div>
          <div className="card">
            <p className="text-sm font-semibold text-village-700">District & State</p>
            <p className="mt-2 text-xl font-bold text-village-900">Jhalawar (झालावाड़), Rajasthan</p>
          </div>
          <div className="card">
            <p className="text-sm font-semibold text-village-700">PIN & River</p>
            <p className="mt-2 text-xl font-bold text-village-900">326036 • Chavali River</p>
          </div>
        </div>

        <div>
          <h2 className="section-title">Explore Khijarpur</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {visibleCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <TiltCard key={card.to} delay={index * 0.08}>
                  <Link to={card.to} className="card tilt-card-surface block h-full">
                    <Icon className="text-village-700" />
                    <h3 className="mt-4 font-bold text-village-900">{card.title}</h3>
                    <p className="mt-2 text-sm text-slate-600">{card.text}</p>
                  </Link>
                </TiltCard>
              );
            })}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <div className="card">
            <BookOpen className="text-village-700" />
            <h2 className="mt-4 text-xl font-bold text-village-900">Village School</h2>
            <p className="mt-2 text-slate-600">
              The village has one school providing education from Class 1 to Class 8. School staff can add or update details in the School Dashboard.
            </p>
            <div className="mt-5 flex flex-wrap gap-4">
              <Link to="/village-school" className="inline-flex items-center gap-2 font-semibold text-village-700">
                Open school <ExternalLink size={17} />
              </Link>
              {settings.enableSchoolDashboard !== false && (
                <Link to="/school-dashboard" className="inline-flex items-center gap-2 font-semibold text-village-700">
                  School dashboard <ExternalLink size={17} />
                </Link>
              )}
            </div>
          </div>
          <div className="card">
            <MessageCircle className="text-village-700" />
            <h2 className="mt-4 text-xl font-bold text-village-900">Farmer assistance</h2>
            <p className="mt-2 text-slate-600">
              Submit crop problems, ask an agriculture expert, and review verified information. No pesticide names or doses are guessed.
            </p>
            <Link to="/farmer-dashboard" className="mt-5 inline-flex items-center gap-2 font-semibold text-village-700">
              Farmer dashboard <ExternalLink size={17} />
            </Link>
          </div>
          <div className="card">
            <ShieldCheck className="text-village-700" />
            <h2 className="mt-4 text-xl font-bold text-village-900">Admin control</h2>
            <p className="mt-2 text-slate-600">
              Administrators can control all portal options, approve villager photos, manage school info, crops, shops, and notices.
            </p>
            <Link to="/admin" className="mt-5 inline-flex items-center gap-2 font-semibold text-village-700">
              Open Admin Panel <ExternalLink size={17} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
