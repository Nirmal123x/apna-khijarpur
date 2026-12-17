import { motion } from "framer-motion";
import { AlertCircle, LoaderCircle } from "lucide-react";

export function PageHero({ eyebrow, title, subtitle, children, backgroundImage }) {
  return (
    <section
      className={`relative overflow-hidden text-white ${
        backgroundImage
          ? "bg-cover bg-center"
          : "bg-gradient-to-br from-village-900 via-village-700 to-village-500"
      }`}
      style={backgroundImage ? { backgroundImage: `url("${backgroundImage}")` } : undefined}
    >
      {backgroundImage && <div className="absolute inset-0 bg-village-900/70" />}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20"
      >
        {eyebrow && <p className="mb-3 text-sm font-bold uppercase tracking-widest text-village-100">{eyebrow}</p>}
        <h1 className="max-w-4xl text-4xl font-black sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-5 max-w-3xl text-lg text-village-100">{subtitle}</p>}
        {children}
      </motion.div>
    </section>
  );
}

export function LoadingState({ text = "Loading..." }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white p-5 text-slate-600">
      <LoaderCircle className="animate-spin" size={20} />
      {text}
    </div>
  );
}

export function ErrorState({ error }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
      <AlertCircle className="mt-0.5 shrink-0" size={20} />
      <span>{error}</span>
    </div>
  );
}

export function EmptyState({ title, text }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <h3 className="font-bold text-village-900">{title}</h3>
      {text && <p className="mt-2 text-sm text-slate-600">{text}</p>}
    </div>
  );
}
