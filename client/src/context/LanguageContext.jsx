import { createContext, useContext, useEffect, useState } from "react";

const LanguageContext = createContext({
  language: "en",
  toggleLanguage: () => {},
  t: (key) => key,
});

const STORAGE_KEY = "apna-khijarpur-language";

const translations = {
  home: { en: "Home", hi: "होम" },
  aboutVillage: { en: "About Village", hi: "गांव के बारे में" },
  villagePhotos: { en: "Village Photos", hi: "गांव की तस्वीरें" },
  chavaliRiver: { en: "Chavali River", hi: "चवाली नदी" },
  temple: { en: "Temple", hi: "मंदिर" },
  villageSchool: { en: "Village School", hi: "गांव का स्कूल" },
  schoolDashboard: { en: "School Dashboard", hi: "स्कूल डैशबॉर्ड" },
  emitra: { en: "E-Mitra", hi: "ई-मित्र" },
  allShops: { en: "All Shops", hi: "सभी दुकानें" },
  kisanKendra: { en: "Kisan Sahayata Kendra", hi: "किसान सहायता केंद्र" },
  villageCommunity: { en: "Village Community", hi: "गांव का समुदाय" },
  farmerDashboard: { en: "Farmer Dashboard", hi: "किसान डैशबॉर्ड" },
  contactUs: { en: "Contact Us", hi: "संपर्क करें" },
  admin: { en: "Admin", hi: "एडमिन" },
  kisan: { en: "Kisan", hi: "किसान" },
  school: { en: "School", hi: "स्कूल" },
  photos: { en: "Photos", hi: "तस्वीरें" },
  dashboard: { en: "Dashboard", hi: "डैशबॉर्ड" },
  more: { en: "More", hi: "और" },
  installApp: { en: "Install App", hi: "ऐप इंस्टॉल करें" },
  app: { en: "App", hi: "ऐप" },
  close: { en: "Close", hi: "बंद करें" },
  openMenu: { en: "Open menu", hi: "मेन्यू खोलें" },
  closeMenu: { en: "Close menu", hi: "मेन्यू बंद करें" },
  mobileMenu: { en: "Mobile navigation", hi: "मोबाइल मेन्यू" },
  bottomTabs: { en: "Mobile bottom tab bar", hi: "मोबाइल नीचे का मेन्यू" },
  footerDashboards: { en: "Dashboards", hi: "डैशबॉर्ड" },
  footerSchoolDashboard: { en: "School dashboard", hi: "स्कूल डैशबॉर्ड" },
  footerAdminDashboard: { en: "Admin dashboard (Control All Options)", hi: "एडमिन डैशबॉर्ड (सभी विकल्प)" },
  schoolManagement: { en: "School Management", hi: "स्कूल प्रबंधन" },
  schoolDashboardTitle: { en: "School Dashboard – विद्यालय डैशबॉर्ड", hi: "स्कूल डैशबॉर्ड – विद्यालय डैशबॉर्ड" },
  schoolLoginSubtitle: {
    en: "Sign in with the school or administrator password to update school details, teachers, and notices.",
    hi: "स्कूल की जानकारी, शिक्षक और नोटिस बदलने के लिए स्कूल या एडमिन पासवर्ड से लॉगिन करें।",
  },
  schoolStaffSignIn: { en: "School Staff Sign In", hi: "स्कूल स्टाफ लॉगिन" },
  schoolPasswordHelp: { en: "Uses SCHOOL_PASSWORD or ADMIN_PASSWORD", hi: "SCHOOL_PASSWORD या ADMIN_PASSWORD का उपयोग करें" },
  schoolPassword: { en: "School password", hi: "स्कूल पासवर्ड" },
  signingIn: { en: "Signing in...", hi: "लॉगिन हो रहा है..." },
  openSchoolDashboard: { en: "Open School Dashboard", hi: "स्कूल डैशबॉर्ड खोलें" },
  schoolInfo: { en: "School Info", hi: "स्कूल जानकारी" },
  teachers: { en: "Teachers", hi: "शिक्षक" },
  schoolNotices: { en: "School Notices", hi: "स्कूल नोटिस" },
  manageTeachers: { en: "Manage Teachers", hi: "शिक्षक प्रबंधित करें" },
  manageSchoolNotices: { en: "Manage School Notices", hi: "स्कूल नोटिस प्रबंधित करें" },
  schoolDashboardSubtitle: {
    en: "Add or update school details, teachers, timings, subjects, facilities, and school notices.",
    hi: "स्कूल की जानकारी, शिक्षक, समय, विषय, सुविधाएं और स्कूल नोटिस जोड़ें या बदलें।",
  },
  viewPublicSchool: { en: "View Public School Page", hi: "पब्लिक स्कूल पेज देखें" },
  logout: { en: "Logout", hi: "लॉगआउट" },
  addRecord: { en: "Add record", hi: "जानकारी जोड़ें" },
  editRecord: { en: "Edit record", hi: "जानकारी बदलें" },
  saveChanges: { en: "Save changes", hi: "बदलाव सेव करें" },
  cancelEdit: { en: "Cancel edit", hi: "बदलाव रद्द करें" },
  edit: { en: "Edit", hi: "बदलें" },
  delete: { en: "Delete", hi: "हटाएं" },
  choose: { en: "Choose", hi: "चुनें" },
  uploading: { en: "Uploading...", hi: "अपलोड हो रहा है..." },
  uploadPhotograph: { en: "Upload photograph", hi: "फोटो अपलोड करें" },
  separateComma: { en: "Separate values with commas.", hi: "कई मानों को कॉमा से अलग करें।" },
  enterCommaNumbers: { en: "Enter numbers separated by commas.", hi: "संख्याओं को कॉमा से अलग करके लिखें।" },
  saveSchoolInfo: { en: "Save school information", hi: "स्कूल की जानकारी सेव करें" },
  clearInfo: { en: "Clear information", hi: "जानकारी हटाएं" },
  manageSchoolInfo: { en: "Manage School Information", hi: "स्कूल की जानकारी प्रबंधित करें" },
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === "hi" ? "hi" : "en";
    } catch {
      return "en";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Storage can be unavailable in restricted browsing modes.
    }
    document.documentElement.lang = language === "hi" ? "hi" : "en";
  }, [language]);

  function toggleLanguage() {
    setLanguage((current) => (current === "en" ? "hi" : "en"));
  }

  function t(key) {
    return translations[key]?.[language] || translations[key]?.en || key;
  }

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
