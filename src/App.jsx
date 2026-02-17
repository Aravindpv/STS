import React from "react";
import { Routes, Route } from "react-router-dom";
import Login from "./Pages/Login";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import CreateCampaignPage from "./Pages/CreateCampaignPage";
import AllCampaigns from "./Pages/AllCampaigns";
import CreateAudio from "./Pages/CreateAudio";
import Reports from "./Pages/Reports";
import ExcludeKeywords from "./Pages/ExcludeKeywords";
import DownloadMobileNos from "./Pages/DownloadMobileNos";
import MobileAttributes from "./Pages/MobileAttributes";
import UserManagement from "./Pages/UserManagement";
import DocumentAnalysis from "./Pages/DocumentAnalysis";

export default function App() {
  return (
    <Routes>
      {/* Public Route */}
      <Route path="/" element={<Login />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/layout" element={<CreateCampaignPage />} />
          <Route path="/getAllCampaigns" element={<AllCampaigns />} />
          <Route path="/createAudioFile" element={<CreateAudio />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/manage/exclude-keywords" element={<ExcludeKeywords />} />
          <Route path="/manage/download-mobile-numbers" element={<DownloadMobileNos />} />
          <Route path="/manage/mobile-attributes" element={<MobileAttributes />} />
          <Route path="/user-management" element={<UserManagement />} />
          <Route path="/docAnalysis" element={<DocumentAnalysis />} />
        </Route>
      </Route>
    </Routes>
  );
}
