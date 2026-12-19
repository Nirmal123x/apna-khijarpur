/**
 * Computes whether a shop is Open, Closed, or has unknown hours.
 * Manual overrides (`open` / `closed`) take priority; `auto` evaluates
 * `openingTime` and `closingTime` (HH:MM) in India Standard Time (Asia/Kolkata).
 */

function parseTimeToMinutes(value) {
  const match = String(value || "").trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

function getCurrentMinutesIST(now = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(now);
    const hourPart = parts.find((p) => p.type === "hour")?.value;
    const minPart = parts.find((p) => p.type === "minute")?.value;
    const hours = Number(hourPart) % 24;
    const minutes = Number(minPart);
    if (Number.isFinite(hours) && Number.isFinite(minutes)) {
      return hours * 60 + minutes;
    }
  } catch {
    // Fallback to local clock if Intl timeZone is unavailable
  }
  return now.getHours() * 60 + now.getMinutes();
}

export function getShopStatus(shop = {}, now = new Date()) {
  const manual = String(shop?.openStatus || "auto").toLowerCase();

  if (manual === "open") {
    return {
      state: "open",
      isOpen: true,
      source: "manual",
      labelEn: "Open Now",
      labelHi: "खुला है",
    };
  }

  if (manual === "closed") {
    return {
      state: "closed",
      isOpen: false,
      source: "manual",
      labelEn: "Closed",
      labelHi: "बंद है",
    };
  }

  const openMinutes = parseTimeToMinutes(shop?.openingTime);
  const closeMinutes = parseTimeToMinutes(shop?.closingTime);

  if (openMinutes === null || closeMinutes === null || openMinutes === closeMinutes) {
    return {
      state: "unknown",
      isOpen: null,
      source: "none",
      labelEn: "Timing Not Set",
      labelHi: "समय नहीं जोड़ा",
    };
  }

  const currentMinutes = getCurrentMinutesIST(now);
  const isOpen =
    openMinutes < closeMinutes
      ? currentMinutes >= openMinutes && currentMinutes < closeMinutes
      : currentMinutes >= openMinutes || currentMinutes < closeMinutes;

  return {
    state: isOpen ? "open" : "closed",
    isOpen,
    source: "schedule",
    labelEn: isOpen ? "Open Now" : "Closed",
    labelHi: isOpen ? "खुला है" : "बंद है",
  };
}
