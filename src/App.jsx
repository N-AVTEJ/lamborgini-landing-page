import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import HeroStage from './components/HeroStage';
import ModelLineupSection from './components/ModelLineupSection';
import ShowroomSpotlightStage from './components/ShowroomSpotlightStage';
import StoryGridSection from './components/StoryGridSection';
import FullBleedEditorialImage from './components/FullBleedEditorialImage';
import EventBannerSection from './components/EventBannerSection';
import Footer from './components/Footer';
import { AuthProvider } from './auth/authContext';
import ProtectedRoute from './auth/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import DashboardLayout from './dashboard/DashboardLayout';
import OverviewPage from './dashboard/OverviewPage';
import GaragePage from './dashboard/GaragePage';
import TestDrivesPage from './dashboard/TestDrivesPage';
import OrdersPage from './dashboard/OrdersPage';
import MyVehiclePage from './dashboard/MyVehiclePage';
import ProfilePage from './dashboard/ProfilePage';
import BookingConfiguratorPage from './dashboard/BookingConfiguratorPage';

function ShowroomPage() {
  const [selectedModelId, setSelectedModelId] = useState('defender-octa');

  return (
    <div className="defender-app" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <a href="#main-content" className="skip-to-content">
        SKIP TO MAIN CONTENT
      </a>

      {/* 1. Primary Site Navigation Bar (Fixed 64px, Carbony Black #202020) */}
      <Navbar onSelectModel={setSelectedModelId} />

      <main id="main-content" tabIndex={-1} style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* 2. Hero Stage: Full-bleed cinematic opener, dark canvas #202020 */}
        <HeroStage />

        {/* 3. Light Editorial Band: #ffffff Page Canvas with Models Grid */}
        <ModelLineupSection onSelectModel={setSelectedModelId} />

        {/* 4. Flagship Dark Product Showcase: "Showroom black with one yellow car under spotlights" */}
        <ShowroomSpotlightStage selectedModelId={selectedModelId} />

        {/* 5. Light Editorial Section: Canvas White #ffffff Three-Column Story Grid */}
        <StoryGridSection />

        {/* 6. Full-Bleed Editorial Image: 100% width, 0px radius, no caption overlay */}
        <FullBleedEditorialImage
          image="/images/defender-rally-expedition.jpg"
          alt="Land Rover Defender OCTA rally raid conquering extreme desert sand dunes at high speed"
        />

        {/* 7. Event Banner Band: Lighter photographic background, white headline, Giallo CTA button, 40px padding */}
        <EventBannerSection />
      </main>

      {/* 8. Full-width Dark Footer: Carbon Deep #181818 */}
      <Footer onSelectModel={setSelectedModelId} />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<ShowroomPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<OverviewPage />} />
          <Route path="garage" element={<GaragePage />} />
          <Route path="test-drives" element={<TestDrivesPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="my-vehicle" element={<MyVehiclePage />} />
          <Route path="vehicle" element={<Navigate to="/dashboard/my-vehicle" replace />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="book" element={<BookingConfiguratorPage />} />
          <Route path="*" element={<Navigate to="/dashboard/overview" replace />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
