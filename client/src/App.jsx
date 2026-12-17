import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import VillageInformation from "./pages/VillageInformation";
import VillageSchool from "./pages/VillageSchool";
import KisanSahayata from "./pages/KisanSahayata";
import FarmerDashboard from "./pages/FarmerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import OtherPages from "./pages/OtherPages";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about-village" element={<VillageInformation type="about" />} />
        <Route path="chavali-river" element={<VillageInformation type="river" />} />
        <Route path="temple" element={<VillageInformation type="temple" />} />
        <Route path="village-school" element={<VillageSchool />} />
        <Route path="e-mitra" element={<OtherPages page="emitra" />} />
        <Route path="all-shops" element={<OtherPages page="shops" />} />
        <Route path="kisan-sahayata-kendra" element={<KisanSahayata />} />
        <Route path="village-community" element={<OtherPages page="community" />} />
        <Route path="contact" element={<OtherPages page="contact" />} />
        <Route path="farmer-dashboard" element={<FarmerDashboard />} />
      </Route>
      <Route path="admin" element={<AdminDashboard />} />
      <Route path="*" element={<OtherPages page="notfound" />} />
    </Routes>
  );
}
