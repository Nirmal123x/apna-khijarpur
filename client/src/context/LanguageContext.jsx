import { createContext, useContext, useEffect, useState } from "react";

const LanguageContext = createContext({
  language: "hi",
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
  aiAssistant: { en: "AI Assistant", hi: "AI सहायक" },
  geminiTitle: { en: "Khijarpur AI Assistant", hi: "खिजरपुर AI सहायक" },
  geminiEyebrow: { en: "Powered by Google Gemini • Backend API", hi: "Google Gemini • बैकएंड AI" },
  geminiPageTitle: { en: "Ask your village portal with", hi: "अपने गांव के पोर्टल से पूछें" },
  geminiAskBtn: { en: "Ask Gemini AI", hi: "Gemini AI से पूछें" },
  geminiOpen: { en: "Open Gemini AI assistant", hi: "Gemini AI सहायक खोलें" },
  geminiChecking: { en: "Checking backend...", hi: "बैकएंड जांच रहे हैं..." },
  geminiReady: { en: "Gemini Live", hi: "Gemini चालू है" },
  geminiSetupNeeded: { en: "API key needed on server", hi: "सर्वर पर API की जोड़ें" },
  geminiConfigHint: {
    en: "Add GEMINI_API_KEY in your backend .env / Render environment variables to activate live Gemini responses.",
    hi: "लाइव Gemini उत्तर चालू करने के लिए अपने बैकएंड .env / Render सेटिंग्स में GEMINI_API_KEY जोड़ें।",
  },
  geminiSafetyShort: {
    en: "Never guesses pesticide names, doses, or unverified village contacts. Crop photo notes are preliminary — consult KVK/agriculture officers before chemical use.",
    hi: "यह कीटनाशक के नाम, मात्रा या अपुष्ट नंबर नहीं बताता। फोटो सुझाव शुरुआती हैं — दवा से पहले KVK या कृषि अधिकारी से सलाह लें।",
  },
  geminiWelcomeTitle: {
    en: "Namaste! I am your Khijarpur Gemini assistant.",
    hi: "नमस्ते! मैं आपका खिजरपुर Gemini सहायक हूं।",
  },
  geminiWelcomeText: {
    en: "Ask about verified village details, school notices, official farmer portals, or upload a crop photo for safe preliminary guidance in Hindi or English.",
    hi: "सत्यापित गांव जानकारी, स्कूल नोटिस, सरकारी किसान पोर्टल के बारे में पूछें या सुरक्षित मार्गदर्शन के लिए फसल की फोटो भेजें।",
  },
  geminiSuggestions: { en: "Try asking", hi: "यह पूछकर देखें" },
  geminiPlaceholder: {
    en: "Ask in English or हिंदी...",
    hi: "हिंदी या English में सवाल लिखें...",
  },
  geminiSend: { en: "Send message", hi: "संदेश भेजें" },
  geminiAttachPhoto: { en: "Attach crop photo", hi: "फसल की फोटो जोड़ें" },
  geminiThinking: { en: "Thinking...", hi: "उत्तर तैयार हो रहा है..." },
  clearChat: { en: "Clear chat", hi: "चैट साफ करें" },
  geminiTrustTitle: { en: "Verified-First & Farmer-Safe", hi: "सत्यापित व किसान-सुरक्षित" },
  geminiBilingualNote: { en: "Supports English, Hindi & Hinglish", hi: "हिंदी, English और Hinglish समर्थित" },
  geminiDisabledTitle: {
    en: "AI Assistant is currently paused",
    hi: "AI सहायक अभी बंद है",
  },
  geminiDisabledText: {
    en: "The portal administrator can re-enable Gemini AI from Admin Dashboard → Portal Controls.",
    hi: "एडमिन डैशबोर्ड → Portal Controls से इसे फिर से चालू किया जा सकता है।",
  },
  looksBtn: { en: "Looks", hi: "लुक" },
  openLookStudio: { en: "Open Look & Outline Studio", hi: "लुक और आउटलाइन स्टूडियो खोलें" },
  lookStudioTitle: { en: "Look & Outline Studio", hi: "लुक और आउटलाइन स्टूडियो" },
  lookStudioSubtitle: {
    en: "Transform the entire website layout, borders, palette & fonts live",
    hi: "पूरी वेबसाइट का लेआउट, बॉर्डर, रंग और फॉन्ट तुरंत बदलें",
  },
  fullLookPresets: { en: "Full Website Looks (1-Click)", hi: "पूरा वेबसाइट लुक (1-क्लिक)" },
  websiteOutlineLabel: { en: "Website Outline / Layout", hi: "वेबसाइट आउटलाइन / लेआउट" },
  borderStyleLabel: { en: "Border / Outline Finish", hi: "बॉर्डर / आउटलाइन स्टाइल" },
  colorPaletteLabel: { en: "Color Palette", hi: "कलर पैलेट" },
  typographyLabel: { en: "Typography Style", hi: "फॉन्ट स्टाइल" },
  resetLook: { en: "Reset", hi: "रीसेट" },
  geminiMicStart: { en: "Speak with microphone", hi: "माइक से बोलें" },
  geminiMicStop: { en: "Stop listening", hi: "सुनना बंद करें" },
  geminiListening: { en: "Listening...", hi: "सुन रहे हैं..." },
  geminiMicUnsupported: {
    en: "Voice input is not supported in this browser. Try Chrome, Edge, or Safari.",
    hi: "इस ब्राउज़र में माइक से बोलने की सुविधा नहीं है। Chrome, Edge, या Safari का उपयोग करें।",
  },
  geminiMicDenied: {
    en: "Microphone permission was denied. Please allow mic access in browser settings.",
    hi: "माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र सेटिंग्स में माइक चालू करें।",
  },
  geminiMicNoSpeech: {
    en: "No speech detected. Tap the mic and speak clearly.",
    hi: "आवाज़ सुनाई नहीं दी। माइक दबाएं और साफ बोलें।",
  },
  geminiMicError: {
    en: "Could not access the microphone. Please check your device mic and try again.",
    hi: "माइक्रोफ़ोन काम नहीं कर सका। कृपया माइक जांचकर फिर से कोशिश करें।",
  },
  geminiSpeak: { en: "Read aloud", hi: "सुनें" },
  geminiStopSpeak: { en: "Stop audio", hi: "रोकें" },
  geminiVoiceLangHint: { en: "Voice language", hi: "बोलने की भाषा" },
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "hi";
    } catch {
      return "hi";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Storage can be unavailable in restricted browsing modes.
    }
    document.documentElement.lang = language === "en" ? "en" : "hi";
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
