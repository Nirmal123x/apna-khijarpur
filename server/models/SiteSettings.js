const mongoose = require("mongoose");

const {
  DEFAULT_ADMIN_NAME,
  DEFAULT_CONTACT_PHONE,
  ALLOWED_THEMES,
  ALLOWED_THEME_TEMPLATES,
  ALLOWED_LAYOUT_STYLES,
  ALLOWED_OUTLINE_STYLES,
  ALLOWED_FONT_PRESETS,
} = require("../utils/siteSettings");

const siteSettingsSchema = new mongoose.Schema(
  {
    portalTitle: { type: String, trim: true, default: "Apna Khijarpur – अपना खिजरपुर" },
    portalTagline: {
      type: String,
      trim: true,
      default: "A digital village portal for students, families, teachers, and farmers.",
    },
    announcementBanner: { type: String, trim: true, default: "" },
    showAnnouncementBanner: { type: Boolean, default: false },
    defaultTheme: { type: String, enum: ALLOWED_THEMES, default: "dark" },
    themeTemplate: {
      type: String,
      enum: ALLOWED_THEME_TEMPLATES,
      default: "classic",
    },
    layoutStyle: {
      type: String,
      enum: ALLOWED_LAYOUT_STYLES,
      default: "classic",
    },
    outlineStyle: {
      type: String,
      enum: ALLOWED_OUTLINE_STYLES,
      default: "soft",
    },
    fontPreset: {
      type: String,
      enum: ALLOWED_FONT_PRESETS,
      default: "heritage",
    },
    allowVillagerPhotoUploads: { type: Boolean, default: true },
    autoApproveVillagePhotos: { type: Boolean, default: true },
    enableSchoolDashboard: { type: Boolean, default: true },
    enableFarmerQuestions: { type: Boolean, default: true },
    enableFarmerRegistration: { type: Boolean, default: true },
    enableGeminiAssistant: { type: Boolean, default: true },
    showFarmerServices: { type: Boolean, default: true },
    showVillagePhotos: { type: Boolean, default: true },
    showVillageShops: { type: Boolean, default: true },
    showCommunityPage: { type: Boolean, default: true },
    aboutVillageText: { type: String, trim: true, default: "" },
    chavaliRiverText: { type: String, trim: true, default: "" },
    templeInfoText: { type: String, trim: true, default: "" },
    communityInfoText: { type: String, trim: true, default: "" },
    contactInfoText: { type: String, trim: true, default: "" },
    adminName: { type: String, trim: true, default: DEFAULT_ADMIN_NAME },
    contactPhone: { type: String, trim: true, default: DEFAULT_CONTACT_PHONE },
    showAdminContact: { type: Boolean, default: true },
    liveUpdateNote: { type: String, trim: true, default: "" },
    mapUrl: {
      type: String,
      trim: true,
      default:
        "https://www.google.com/maps/search/?api=1&query=Khijarpur%2C%20Jhalawar%2C%20Rajasthan%20326036",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SiteSettings", siteSettingsSchema);
