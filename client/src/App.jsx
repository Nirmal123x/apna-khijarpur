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

import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  NOINDEX_ROUTES,
  ROUTE_SEO,
  SITE_ORIGIN,
  buildStructuredData,
} from "./data/routeSeo";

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

    const schemaScript = document.querySelector(
      'script[type="application/ld+json"]'
    );
    if (schemaScript && isKnownPublic) {
      schemaScript.textContent = JSON.stringify(
        buildStructuredData(cleanPath, title, description)
      );
    }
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
