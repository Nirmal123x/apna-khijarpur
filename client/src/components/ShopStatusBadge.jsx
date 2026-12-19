import { useLanguage } from "../context/LanguageContext";
import { getShopStatus } from "../utils/shopStatus";

export default function ShopStatusBadge({ shop, className = "" }) {
  const { language } = useLanguage();
  const status = getShopStatus(shop);

  const badgeClasses =
    status.state === "open"
      ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/45 dark:bg-emerald-950/60 dark:text-emerald-200"
      : status.state === "closed"
      ? "border-red-300 bg-red-50 text-red-800 dark:border-red-500/45 dark:bg-red-950/60 dark:text-red-200"
      : "border-slate-300 bg-slate-100 text-slate-600 dark:border-luxury-gold/25 dark:bg-white/5 dark:text-luxury-muted";

  const dotClass =
    status.state === "open"
      ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.65)]"
      : status.state === "closed"
      ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.55)]"
      : "bg-slate-400";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${badgeClasses} ${className}`}
    >
      <span className={`h-2 w-2 rounded-full ${dotClass}`} aria-hidden="true" />
      {language === "hi" ? status.labelHi : status.labelEn}
    </span>
  );
}
