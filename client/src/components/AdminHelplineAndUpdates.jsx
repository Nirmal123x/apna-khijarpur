import { memo, useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  Megaphone,
  MessageCircle,
  PhoneCall,
  RefreshCw,
  Store,
  UserCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api";
import { useLanguage } from "../context/LanguageContext";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { getShopStatus } from "../utils/shopStatus";
import { SpotlightCard } from "./CreativeTemplate";

function formatWhatsAppUrl(phone, adminName, language) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  const fullNumber = digits.length === 10 ? `91${digits}` : digits;
  const text =
    language === "hi"
      ? `नमस्ते ${adminName || "जी"}, मुझे अपना खिजरपुर पोर्टल के बारे में जानकारी चाहिए।`
      : `Namaste ${adminName || ""}, I would like details about Apna Khijarpur portal.`;
  return `https://wa.me/${fullNumber}?text=${encodeURIComponent(text)}`;
}

function AdminContactCardInner({ compact = false, className = "" }) {
  const { settings } = useSiteSettings();
  const { language } = useLanguage();
  const [copied, setCopied] = useState(false);

  if (settings.showAdminContact === false) return null;

  const adminName = String(settings.adminName || "Nirmal Dangi").trim() || "Nirmal Dangi";
  const phone = String(settings.contactPhone || "7568031559").trim() || "7568031559";
  const telHref = `tel:${phone.replace(/\s+/g, "")}`;
  const waHref = formatWhatsAppUrl(phone, adminName, language);

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(phone);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable on non-HTTPS or restricted contexts
    }
  }

  return (
    <SpotlightCard className={`${compact ? "p-4 sm:p-5" : "p-6"} ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <UserCheck size={22} />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-village-700 dark:text-luxury-gold">
              {language === "hi" ? "एडमिन संपर्क • कॉल करें" : "Admin Helpline • Call for Details"}
            </p>
            <h3 className="mt-1 font-serif text-2xl font-bold text-village-900 dark:text-luxury-ivory">
              {adminName}
            </h3>
            <p className="mt-0.5 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-700 dark:text-luxury-muted">
              <span className="tabular-nums">{phone}</span>
              <button
                type="button"
                onClick={copyNumber}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium transition hover:bg-slate-100 dark:border-luxury-gold/25 dark:hover:bg-white/10"
                aria-label={
                  language === "hi"
                    ? `${copied ? "कॉपी हुआ" : "कॉपी"} – फोन नंबर`
                    : `${copied ? "Copied" : "Copy"} phone number`
                }
              >
                {copied ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
                {copied ? (language === "hi" ? "कॉपी हुआ" : "Copied") : (language === "hi" ? "कॉपी" : "Copy")}
              </button>
            </p>
            {!compact && (
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-luxury-muted">
                {language === "hi"
                  ? "दुकान खुलने/बंद होने, गाँव की जानकारी या पोर्टल मदद के लिए कॉल करें। पढ़ाई की किताबों और YouTube वीडियो के लिए ‘📚 पढ़ाई’ पेज देखें।"
                  : "Call for village details, shop Open/Closed updates, or portal help. For free books and YouTube videos, open the Study (/padhai) page directly."}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <a href={telHref} className="btn-primary text-sm">
            <PhoneCall size={16} />
            {language === "hi" ? "कॉल करें" : "Call Now"}
          </a>
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary text-sm"
            >
              <MessageCircle size={16} />
              WhatsApp
            </a>
          )}
        </div>
      </div>
    </SpotlightCard>
  );
}

export const AdminContactCard = memo(AdminContactCardInner);

function LiveUpdatesSectionInner() {
  const { settings } = useSiteSettings();
  const { language } = useLanguage();
  const [liveData, setLiveData] = useState({
    openShops: 0,
    totalShops: 0,
    latestAnnouncement: null,
    latestNotice: null,
    lastUpdated: null,
    refreshing: false,
  });

  const refresh = useCallback(async () => {
    setLiveData((prev) => ({ ...prev, refreshing: true }));
    try {
      const [shopsRes, announcementsRes, noticesRes] = await Promise.all([
        apiFetch("/village-shops").catch(() => ({ shops: [] })),
        apiFetch("/announcements").catch(() => ({ announcements: [] })),
        apiFetch("/school-notices").catch(() => ({ notices: [] })),
      ]);

      const shops = shopsRes.shops || [];
      const openShops = shops.filter((shop) => getShopStatus(shop).state === "open").length;

      setLiveData({
        openShops,
        totalShops: shops.length,
        latestAnnouncement: announcementsRes.announcements?.[0] || null,
        latestNotice: noticesRes.notices?.[0] || null,
        lastUpdated: new Date(),
        refreshing: false,
      });
    } catch {
      setLiveData((prev) => ({ ...prev, refreshing: false }));
    }
  }, []);

  useEffect(() => {
    refresh();
    const timer = window.setInterval(() => {
      if (!document.hidden && navigator.onLine) refresh();
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const activeNote = settings.liveUpdateNote || settings.announcementBanner || "";

  return (
    <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
      <SpotlightCard className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
              {language === "hi" ? "लाइव अपडेट" : "Live Updates"}
            </span>
            {liveData.lastUpdated && (
              <span className="text-[11px] text-slate-500 dark:text-luxury-muted">
                {liveData.lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={refresh}
            disabled={liveData.refreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-village-900 transition hover:bg-slate-50 dark:border-luxury-gold/25 dark:text-luxury-gold dark:hover:bg-white/5"
          >
            <RefreshCw size={13} className={liveData.refreshing ? "animate-spin" : ""} />
            {language === "hi" ? "ताज़ा करें" : "Refresh"}
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link
            to="/all-shops"
            className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 transition hover:border-village-500 dark:border-luxury-gold/20 dark:bg-white/5 dark:hover:border-luxury-gold/50"
          >
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-village-700 dark:text-luxury-gold">
              <Store size={14} /> {language === "hi" ? "गांव की दुकानें" : "Village Shops"}
            </p>
            <p className="mt-1.5 text-lg font-bold text-village-900 dark:text-luxury-ivory">
              {liveData.totalShops > 0
                ? language === "hi"
                  ? `${liveData.openShops} / ${liveData.totalShops} अभी खुली`
                  : `${liveData.openShops} / ${liveData.totalShops} Open Now`
                : language === "hi"
                ? "स्थिति देखें"
                : "View Open / Closed"}
            </p>
          </Link>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-luxury-gold/20 dark:bg-white/5">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-village-700 dark:text-luxury-gold">
              <Megaphone size={14} /> {language === "hi" ? "ताज़ा सूचना" : "Latest Update"}
            </p>
            <p className="mt-1.5 line-clamp-2 text-sm font-medium text-village-900 dark:text-luxury-ivory">
              {activeNote ||
                liveData.latestAnnouncement?.title ||
                liveData.latestNotice?.title ||
                (language === "hi"
                  ? "किसी भी जानकारी के लिए एडमिन से संपर्क करें।"
                  : "No new notice right now. Call admin for details.")}
            </p>
          </div>
        </div>
      </SpotlightCard>

      <AdminContactCard />
    </div>
  );
}

export const LiveUpdatesSection = memo(LiveUpdatesSectionInner);
