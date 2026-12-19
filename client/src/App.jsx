import { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { AccessibilityProvider } from "./context/AccessibilityContext";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";
import { SiteSettingsProvider } from "./context/SiteSettingsContext";
import { GeminiAssistantProvider } from "./components/GeminiAssistant";
import { LookStudioProvider } from "./components/LookStudio";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import PadhaiPage from "./pages/PadhaiPage";
import MadadPage from "./pages/MadadPage";
import VillageInformation from "./pages/VillageInformation";
import OtherPages from "./pages/OtherPages";

// Lazy-load secondary/heavy routes so initial 360px Slow-3G load stays very small and fast
const VillagePhotos = lazy(() => import("./pages/VillagePhotos"));
const VillageSchool = lazy(() => import("./pages/VillageSchool"));
const SchoolDashboard = lazy(() => import("./pages/SchoolDashboard"));
const KisanSahayata = lazy(() => import("./pages/KisanSahayata"));
const FarmerDashboard = lazy(() => import("./pages/FarmerDashboard"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AiAssistant = lazy(() => import("./pages/AiAssistant"));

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
