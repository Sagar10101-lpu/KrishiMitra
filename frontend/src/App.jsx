import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import CropRecommendationPage from './pages/CropRecommendationPage';
import MandiPricesPage from './pages/MandiPricesPage';
import PriceTrendsPage from './pages/PriceTrendsPage';
import PricePredictionPage from './pages/PricePredictionPage';
import NearbyMandisPage from './pages/NearbyMandisPage';
import BestTimeToSellPage from './pages/BestTimeToSellPage';
import ProfileSavedPage from './pages/ProfileSavedPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="crop-recommendation" element={<CropRecommendationPage />} />
            <Route path="mandi-prices" element={<MandiPricesPage />} />
            <Route path="price-trends" element={<PriceTrendsPage />} />
            <Route path="price-prediction" element={<PricePredictionPage />} />
            <Route path="nearby-mandis" element={<NearbyMandisPage />} />
            <Route path="best-time-to-sell" element={<BestTimeToSellPage />} />
            <Route path="profile" element={<ProfileSavedPage />} />
            <Route
              path="admin"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminPage />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
