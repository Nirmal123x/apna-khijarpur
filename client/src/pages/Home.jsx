import { useRef } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  ExternalLink,
  MapPin,
  MessageCircle,
  School,
  Sprout,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { PageHero } from "../components/Common";

const mapUrl =
  "https://www.google.com/maps/search/?api=1&query=Khijarpur%2C%20Jhalawar%2C%20Rajasthan%20326036";

const cards = [
  { title: "About Village", text: "Village identity and location.", to: "/about-village", icon: MapPin },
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
  return (
    <>
      <PageHero
        eyebrow="Khijarpur • Jhalawar (झालावाड़) • Rajasthan"
        title="Apna Khijarpur – अपना खिजरपुर"
        subtitle="A digital village portal for students, families, teachers, and farmers."
        backgroundImage="/main-village.jpg"
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={mapUrl} target="_blank" rel="noreferrer" className="btn-primary">
            <MapPin size={19} /> View on Google Maps
          </a>
          <Link to="/kisan-sahayata-kendra" className="btn-secondary bg-white/10 text-white hover:bg-white/20">
            <Sprout size={19} /> Farmer Help
          </Link>
        </div>
      </PageHero>

      <section className="page-shell">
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

        <div className="mt-12">
          <h2 className="section-title">Explore Khijarpur</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((card, index) => {
              const Icon = card.icon;
              return (
                <TiltCard
                  key={card.to}
                  delay={index * 0.08}
                >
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

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <div className="card">
            <BookOpen className="text-village-700" />
            <h2 className="mt-4 text-xl font-bold text-village-900">Village School</h2>
            <p className="mt-2 text-slate-600">
              The village has one school providing education from Class 1 to Class 8. School details are shown only when an administrator adds and verifies them.
            </p>
            <Link to="/village-school" className="mt-5 inline-flex items-center gap-2 font-semibold text-village-700">
              Open school page <ExternalLink size={17} />
            </Link>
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
        </div>
      </section>
    </>
  );
}
