const mongoose = require("mongoose");
const SiteSettings = require("../models/SiteSettings");
const School = require("../models/School");
const Teacher = require("../models/Teacher");
const SchoolNotice = require("../models/SchoolNotice");
const Crop = require("../models/Crop");
const CropProblem = require("../models/CropProblem");
const AgricultureShop = require("../models/AgricultureShop");
const VillageShop = require("../models/VillageShop");
const Announcement = require("../models/Announcement");

const CONTEXT_CACHE_TTL_MS = 30_000;
let cachedContext = "";
let cachedAt = 0;

function truncate(value, limit = 240) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  return text.length > limit ? `${text.slice(0, limit)}...` : text;
}

async function loadVillageContext() {
  if (mongoose.connection.readyState !== 1) {
    return "";
  }

  const now = Date.now();
  if (cachedContext && now - cachedAt < CONTEXT_CACHE_TTL_MS) {
    return cachedContext;
  }

  try {
    const [settings, school, teachers, notices, crops, problems, agriShops, villageShops, announcements] =
      await Promise.all([
        SiteSettings.findOne().lean(),
        School.findOne().lean(),
        Teacher.find().sort({ name: 1 }).limit(15).lean(),
        SchoolNotice.find({ publish: true }).sort({ date: -1 }).limit(8).lean(),
        Crop.find({ published: true }).sort({ name: 1 }).limit(12).lean(),
        CropProblem.find({ published: true, verified: true }).sort({ cropName: 1 }).limit(12).lean(),
        AgricultureShop.find({ verified: true }).sort({ name: 1 }).limit(10).lean(),
        VillageShop.find({ verified: true }).sort({ name: 1 }).limit(12).lean(),
        Announcement.find({ publish: true }).sort({ createdAt: -1 }).limit(8).lean(),
      ]);

    const sections = [];

    if (settings) {
      const lines = [
        settings.aboutVillageText && `About: ${truncate(settings.aboutVillageText, 400)}`,
        settings.chavaliRiverText && `Chavali River: ${truncate(settings.chavaliRiverText, 300)}`,
        settings.templeInfoText && `Temple: ${truncate(settings.templeInfoText, 300)}`,
        settings.communityInfoText && `Community: ${truncate(settings.communityInfoText, 250)}`,
        settings.contactInfoText && `Contact info: ${truncate(settings.contactInfoText, 200)}`,
        settings.liveUpdateNote && `Live update: ${truncate(settings.liveUpdateNote, 200)}`,
        settings.showAdminContact !== false && settings.adminName
          ? `Portal admin: ${settings.adminName}`
          : "",
        settings.showAdminContact !== false && settings.contactPhone
          ? `Admin/Helpline phone (can call for details): ${settings.contactPhone}`
          : "",
        settings.showAnnouncementBanner && settings.announcementBanner
          ? `Active banner: ${truncate(settings.announcementBanner, 200)}`
          : "",
      ].filter(Boolean);
      if (lines.length) sections.push(`Portal info:\n- ${lines.join("\n- ")}`);
    }

    if (school) {
      const schoolInfo = [
        school.name && `Name: ${school.name}`,
        school.classes && `Classes: ${school.classes}`,
        school.timings && `Timings: ${school.timings}`,
        school.address && `Address: ${school.address}`,
        school.contactNumber && `Phone: ${school.contactNumber}`,
      ].filter(Boolean);
      if (schoolInfo.length) sections.push(`School:\n- ${schoolInfo.join("\n- ")}`);
    }

    if (teachers.length) {
      const teacherLines = teachers.map((teacher) => {
        const phonePart =
          teacher.permissionToDisplayPhone && teacher.contactNumber
            ? `, phone: ${teacher.contactNumber}`
            : "";
        return `${teacher.name} (${teacher.subject || "Subject not listed"}${phonePart})`;
      });
      sections.push(`Teachers:\n- ${teacherLines.join("\n- ")}`);
    }

    if (notices.length) {
      sections.push(
        `School notices:\n- ${notices
          .map((n) => `${n.title}: ${truncate(n.message, 140)}`)
          .join("\n- ")}`
      );
    }

    if (crops.length) {
      sections.push(
        `Published crops:\n- ${crops
          .map((c) => `${c.name}${c.hindiName ? ` (${c.hindiName})` : ""}${c.sowingSeason ? ` - Sowing: ${truncate(c.sowingSeason, 100)}` : ""}`)
          .join("\n- ")}`
      );
    }

    if (problems.length) {
      sections.push(
        `Verified crop problems:\n- ${problems
          .map((p) => `${p.cropName} / ${p.problemName}: ${truncate(p.prevention || p.symptoms, 120)}`)
          .join("\n- ")}`
      );
    }

    if (agriShops.length) {
      sections.push(
        `Verified nearby agriculture shops:\n- ${agriShops
          .map((s) => `${s.name} (${s.shopType}, status: ${s.openStatus || "auto"}${s.statusNote ? ` - ${truncate(s.statusNote, 60)}` : ""}) - ${truncate(s.address, 100)}${s.phone ? `, phone: ${s.phone}` : ""}`)
          .join("\n- ")}`
      );
    }

    if (villageShops.length) {
      sections.push(
        `Verified village shops:\n- ${villageShops
          .map((s) => `${s.name} (${s.shopType}, status: ${s.openStatus || "auto"}${s.statusNote ? ` - ${truncate(s.statusNote, 60)}` : ""}) - ${truncate(s.address, 100)}${s.phone ? `, phone: ${s.phone}` : ""}`)
          .join("\n- ")}`
      );
    }

    if (announcements.length) {
      sections.push(
        `Announcements:\n- ${announcements
          .map((a) => `[${a.category}] ${a.title}: ${truncate(a.message, 140)}`)
          .join("\n- ")}`
      );
    }

    const context = sections.join("\n\n");
    if (context) {
      cachedContext = context;
      cachedAt = now;
    }
    return context;
  } catch (error) {
    console.warn("Could not load live village context for Gemini:", error.message);
    return "";
  }
}

function clearVillageContextCache() {
  cachedContext = "";
  cachedAt = 0;
}

module.exports = { loadVillageContext, clearVillageContextCache };
