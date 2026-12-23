import { Suspense, lazy, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AccessibilityProvider } from "./context/AccessibilityContext";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";
import { SiteSettingsProvider } from "./context/SiteSettingsContext";
import { GeminiAssistantProvider } from "./components/GeminiAssistant";
import { LookStudioProvider } from "./components/LookStudio";
import Layout from "./components/Layout";
import Home from "./pages/Home";

// Lazy-load secondary routes including career/study (/padhai) and class 1-8 school (/village-school)
const PadhaiPage = lazy(() => import("./pages/PadhaiPage"));
const MadadPage = lazy(() => import("./pages/MadadPage"));
const VillageInformation = lazy(() => import("./pages/VillageInformation"));
const OtherPages = lazy(() => import("./pages/OtherPages"));
const VillagePhotos = lazy(() => import("./pages/VillagePhotos"));
const VillageSchool = lazy(() => import("./pages/VillageSchool"));
const SchoolDashboard = lazy(() => import("./pages/SchoolDashboard"));
const KisanSahayata = lazy(() => import("./pages/KisanSahayata"));
const FarmerDashboard = lazy(() => import("./pages/FarmerDashboard"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AiAssistant = lazy(() => import("./pages/AiAssistant"));

const SITE_ORIGIN = "https://apna-khijarpur.vercel.app";
const DEFAULT_TITLE = "अपना खिजरपुर – गाँव, पढ़ाई, किसान और मदद";
const DEFAULT_DESCRIPTION =
  "खिजरपुर गाँव (झालावाड़, राजस्थान – 326036) की पूरी जानकारी: स्कूल, मुफ़्त किताबें व YouTube पढ़ाई, किसान सहायता, खुली-बंद दुकानें और आपात मदद नंबर 112/108।";

const ROUTE_SEO = {
  "/": {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  "/about-village": {
    title: "खिजरपुर गाँव के बारे में – अपना खिजरपुर",
    description:
      "खिजरपुर गाँव (जिला झालावाड़, राजस्थान – 326036) का परिचय, पता, नक्शा, चवाली नदी और कक्षा 1 से 8 के स्कूल की सत्यापित जानकारी।",
  },
  "/padhai": {
    title: "पढ़ाई, मुफ़्त किताबें और YouTube क्लास – अपना खिजरपुर",
    description:
      "मुफ़्त सरकारी NCERT व RBSE किताबें (PDF), हिंदी YouTube पढ़ाई चैनल, छात्रवृत्ति पोर्टल और पढ़ाई के बाद करियर मार्गदर्शन सीधे खोलें।",
  },
  "/kisan-sahayata-kendra": {
    title: "किसान सहायता केंद्र – अपना खिजरपुर",
    description:
      "PM-KISAN, फसल बीमा, मंडी भाव (Agmarknet), e-NAM, मिट्टी जांच कार्ड, मौसम जानकारी और सुरक्षित फसल सलाह के सरकारी लिंक।",
  },
  "/madad": {
    title: "मदद और आपात नंबर (112, 108) – अपना खिजरपुर",
    description:
      "सीधे कॉल करने के लिए सरकारी आपात नंबर: 112 आपातकाल, 100 पुलिस, 101 आग, 108 एम्बुलेंस, 1098 चाइल्डलाइन और 181 महिला हेल्पलाइन।",
  },
  "/village-school": {
    title: "गाँव का स्कूल (कक्षा 1 से 8) – अपना खिजरपुर",
    description:
      "खिजरपुर गाँव के स्कूल की जानकारी, शिक्षक निर्देशिका, समय, प्रवेश विवरण और ताज़ा स्कूल नोटिस यहाँ देखें।",
  },
  "/village-photos": {
    title: "गाँव की फोटो गैलरी – अपना खिजरपुर",
    description:
      "खिजरपुर गाँव, खेत, त्योहार, स्कूल और चवाली नदी की फोटो देखें या अपनी फोटो सीधे गाँव पोर्टल पर साझा करें।",
  },
  "/all-shops": {
    title: "गाँव की दुकानें (खुली / बंद) – अपना खिजरपुर",
    description:
      "खिजरपुर गाँव की सत्यापित दुकानों की सूची, समय, संपर्क और अभी कौन-सी दुकान खुली या बंद है उसकी लाइव स्थिति।",
  },
  "/ai-assistant": {
    title: "बोलकर पूछने वाला हिंदी AI सहायक – अपना खिजरपुर",
    description:
      "माइक दबाकर हिंदी या अंग्रेज़ी में गाँव, स्कूल, किसान पोर्टल और फसल से जुड़े शुरुआती सवाल पूछें।",
  },
  "/chavali-river": {
    title: "चवाली नदी – अपना खिजरपुर",
    description:
      "खिजरपुर (झालावाड़, राजस्थान) के पास स्थित चवाली नदी से जुड़ी सत्यापित जानकारी और नक्शा यहाँ देखें।",
  },
  "/temple": {
    title: "गाँव का मंदिर – अपना खिजरपुर",
    description:
      "खिजरपुर गाँव के मंदिर से जुड़ी सत्यापित जानकारी; केवल जाँचे गए विवरण ही यहाँ प्रकाशित किए जाते हैं।",
  },
  "/e-mitra": {
    title: "ई-मित्र राजस्थान – अपना खिजरपुर",
    description:
      "सरकारी प्रमाणपत्र, फॉर्म और नागरिक सेवाओं के लिए आधिकारिक राजस्थान ई-मित्र पोर्टल का सीधा लिंक।",
  },
  "/village-community": {
    title: "गाँव समुदाय – अपना खिजरपुर",
    description:
      "खिजरपुर गाँव की सत्यापित सूचनाएँ, सामुदायिक अपडेट और फोटो गैलरी एक जगह देखें।",
  },
  "/contact": {
    title: "संपर्क करें – अपना खिजरपुर",
    description:
      "खिजरपुर (झालावाड़, राजस्थान – 326036) का पता, गूगल मैप और पोर्टल सहायता के लिए एडमिन संपर्क जानकारी।",
  },
};

const NOINDEX_ROUTES = new Set([
  "/admin",
  "/farmer-dashboard",
  "/school-dashboard",
]);

function setMetaContent(selector, value) {
  document.querySelector(selector)?.setAttribute("content", value);
}

function RouteSeoManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const cleanPath =
      pathname !== "/" ? pathname.replace(/\/+$/, "") || "/" : "/";
    const meta = ROUTE_SEO[cleanPath];
    const isKnownPublic = Boolean(meta);
    const shouldNoIndex = NOINDEX_ROUTES.has(cleanPath) || !isKnownPublic;
    const canonicalUrl = `${SITE_ORIGIN}${cleanPath}`;
    const title = meta?.title || DEFAULT_TITLE;
    const description = meta?.description || DEFAULT_DESCRIPTION;

    document.title = title;
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", canonicalUrl);
    setMetaContent('meta[property="og:url"]', canonicalUrl);
    setMetaContent('meta[property="og:title"]', title);
    setMetaContent('meta[name="twitter:title"]', title);
    setMetaContent('meta[name="description"]', description);
    setMetaContent('meta[property="og:description"]', description);
    setMetaContent('meta[name="twitter:description"]', description);

    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement("meta");
      robotsMeta.setAttribute("name", "robots");
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute(
      "content",
      shouldNoIndex ? "noindex, nofollow" : "index, follow"
    );
  }, [pathname]);

  return null;
}

function PageFallback() {
  return (
    <div className="page-shell">
      <div className="card text-center text-lg font-semibold text-village-900 dark:text-luxury-ivory">
        ⏳ पेज खुल रहा है...
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AccessibilityProvider>
      <LanguageProvider>
        <SiteSettingsProvider>
          <ThemeProvider>
            <GeminiAssistantProvider>
              <LookStudioProvider>
                <RouteSeoManager />
                <Suspense fallback={<PageFallback />}>
                  <Routes>
                    <Route element={<Layout />}>
                      <Route index element={<Home />} />
                      <Route path="padhai" element={<PadhaiPage />} />
                      <Route path="madad" element={<MadadPage />} />
                      <Route path="about-village" element={<VillageInformation type="about" />} />
                      <Route path="chavali-river" element={<VillageInformation type="river" />} />
                      <Route path="temple" element={<VillageInformation type="temple" />} />
                      <Route path="village-photos" element={<VillagePhotos />} />
                      <Route path="village-school" element={<VillageSchool />} />
                      <Route path="school-dashboard" element={<SchoolDashboard />} />
                      <Route path="e-mitra" element={<OtherPages page="emitra" />} />
                      <Route path="all-shops" element={<OtherPages page="shops" />} />
                      <Route path="kisan-sahayata-kendra" element={<KisanSahayata />} />
                      <Route path="ai-assistant" element={<AiAssistant />} />
                      <Route path="village-community" element={<OtherPages page="community" />} />
                      <Route path="contact" element={<OtherPages page="contact" />} />
                      <Route path="farmer-dashboard" element={<FarmerDashboard />} />
                    </Route>
                    <Route path="admin" element={<AdminDashboard />} />
                    <Route path="*" element={<OtherPages page="notfound" />} />
                  </Routes>
                </Suspense>
              </LookStudioProvider>
            </GeminiAssistantProvider>
          </ThemeProvider>
        </SiteSettingsProvider>
      </LanguageProvider>
    </AccessibilityProvider>
  );
}
