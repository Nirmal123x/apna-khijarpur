import { useRef } from "react";
import { motion } from "framer-motion";
import { AlertCircle, LoaderCircle } from "lucide-react";

const SPHERE_COLUMNS = 8;
const SPHERE_ROWS = 4;
const spherePanels = Array.from(
  { length: SPHERE_COLUMNS * SPHERE_ROWS },
  (_, index) => {
    const column = index % SPHERE_COLUMNS;
    const row = Math.floor(index / SPHERE_COLUMNS);
    return {
      column,
      row,
      longitude: column * (360 / SPHERE_COLUMNS) - 180,
      latitude: row * (120 / (SPHERE_ROWS - 1)) - 60,
      backgroundX: (column / (SPHERE_COLUMNS - 1)) * 100,
      backgroundY: (row / (SPHERE_ROWS - 1)) * 100,
    };
  }
);

function PhotoSphere() {
  return (
    <div className="hero-sphere" aria-hidden="true">
      {spherePanels.map((panel) => (
        <span
          key={`${panel.row}-${panel.column}`}
          className="hero-sphere-panel"
          style={{
            "--sphere-longitude": `${panel.longitude}deg`,
            "--sphere-latitude": `${panel.latitude}deg`,
            backgroundPosition: `${panel.backgroundX}% ${panel.backgroundY}%`,
          }}
        />
      ))}
    </div>
  );
}

export function PageHero({ eyebrow, title, subtitle, children, backgroundImage }) {
  const heroRef = useRef(null);

  function moveScene(event) {
    if (!heroRef.current || event.pointerType === "touch") return;
    const bounds = heroRef.current.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    heroRef.current.style.setProperty("--scene-x", `${x * 14}deg`);
    heroRef.current.style.setProperty("--scene-y", `${y * -14}deg`);
  }

  function resetScene() {
    heroRef.current?.style.setProperty("--scene-x", "0deg");
    heroRef.current?.style.setProperty("--scene-y", "0deg");
  }

  return (
    <section
      ref={heroRef}
      className={`relative overflow-hidden text-white ${
        backgroundImage
          ? "bg-cover bg-center"
          : "bg-gradient-to-br from-village-900 via-village-700 to-village-500 dark:from-[#15120d] dark:via-[#1b160f] dark:to-[#241b11]"
      }`}
      style={backgroundImage ? { backgroundImage: `url("${backgroundImage}")` } : undefined}
      onPointerMove={moveScene}
      onPointerLeave={resetScene}
    >
      {backgroundImage && <div className="absolute inset-0 bg-village-900/70 dark:bg-[#0e0d0a]/75" />}
      {backgroundImage && (
        <div className="hero-3d-stage" aria-hidden="true">
          <div className="hero-sphere-shadow" />
          <PhotoSphere />
        </div>
      )}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-20 ${
          backgroundImage ? "xl:pr-[470px]" : ""
        }`}
      >
        {eyebrow && (
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-village-100 dark:text-luxury-gold sm:text-sm">
            {eyebrow}
          </p>
        )}
        <h1 className="max-w-4xl font-serif text-3xl font-bold tracking-tight sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-3xl text-base text-village-100 dark:text-luxury-muted sm:text-lg">{subtitle}</p>}
        {children}
      </motion.div>
    </section>
  );
}

export function LoadingState({ text = "Loading..." }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white p-5 text-slate-600 dark:border dark:border-luxury-border dark:bg-luxury-surface dark:text-luxury-muted">
      <LoaderCircle className="animate-spin" size={20} />
      {text}
    </div>
  );
}

export function ErrorState({ error }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
      <AlertCircle className="mt-0.5 shrink-0" size={20} />
      <span>{error}</span>
    </div>
  );
}

export function EmptyState({ title, text }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-luxury-gold/30 dark:bg-luxury-surface">
      <h3 className="font-bold text-village-900 dark:text-luxury-ivory">{title}</h3>
      {text && <p className="mt-2 text-sm text-slate-600 dark:text-luxury-muted">{text}</p>}
    </div>
  );
}
