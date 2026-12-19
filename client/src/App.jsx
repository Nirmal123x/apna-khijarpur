import { Route, Routes } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";
import { SiteSettingsProvider } from "./context/SiteSettingsContext";
import { GeminiAssistantProvider } from "./components/GeminiAssistant";
import { LookStudioProvider } from "./components/LookStudio";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import VillageInformation from "./pages/VillageInformation";
import VillageSchool from "./pages/VillageSchool";
import SchoolDashboard from "./pages/SchoolDashboard";
import VillagePhotos from "./pages/VillagePhotos";
import KisanSahayata from "./pages/KisanSahayata";
import FarmerDashboard from "./pages/FarmerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AiAssistant from "./pages/AiAssistant";
import OtherPages from "./pages/OtherPages";

export default function App() {
  return (
    <LanguageProvider>
      <SiteSettingsProvider>
        <ThemeProvider>
          <GeminiAssistantProvider>
            <LookStudioProvider>
              <Routes>
                <Route element={<Layout />}>
                  <Route index element={<Home />} />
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
            </LookStudioProvider>
          </GeminiAssistantProvider>
        </ThemeProvider>
      </SiteSettingsProvider>
    </LanguageProvider>
  );
}
