import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch } from "../api";

const DEFAULT_SETTINGS = {
  portalTitle: "Apna Khijarpur – अपना खिजरपुर",
  portalTagline: "A digital village portal for students, families, teachers, and farmers.",
  announcementBanner: "",
  showAnnouncementBanner: false,
  defaultTheme: "dark",
  themeTemplate: "classic",
  layoutStyle: "classic",
  outlineStyle: "soft",
  fontPreset: "heritage",
  allowVillagerPhotoUploads: true,
  autoApproveVillagePhotos: true,
  enableSchoolDashboard: true,
  enableFarmerQuestions: true,
  enableFarmerRegistration: true,
  enableGeminiAssistant: true,
  showFarmerServices: true,
  showVillagePhotos: true,
  showVillageShops: true,
  showCommunityPage: true,
  aboutVillageText: "",
  chavaliRiverText: "",
  templeInfoText: "",
  communityInfoText: "",
  contactInfoText: "",
  adminName: "Nirmal Dangi",
  contactPhone: "7568031559",
  showAdminContact: true,
  liveUpdateNote: "",
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=Khijarpur%2C%20Jhalawar%2C%20Rajasthan%20326036",
};

const SiteSettingsContext = createContext({
  settings: DEFAULT_SETTINGS,
  loading: true,
  refreshSettings: async () => {},
});

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const data = await apiFetch("/site-settings");
      if (data?.settings) {
        setSettings((prev) => ({ ...prev, ...data.settings }));
      }
    } catch {
      // Keep default settings if API is unreachable or offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SiteSettingsContext.Provider value={{ settings, loading, refreshSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
