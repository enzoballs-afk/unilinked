import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';
import { AuthPage } from './pages/AuthPage';
import { CampusDiscoveryPage } from './pages/CampusDiscoveryPage';
import { CardTapPage } from './pages/CardTapPage';
import { DashboardPage } from './pages/DashboardPage';
import { FeedPage } from './pages/FeedPage';
import { LandingPage } from './pages/LandingPage';
import { NfcTapPage } from './pages/NfcTapPage';
import { ProfilePage } from './pages/ProfilePage';
import { PublicPortfolioPage } from './pages/PublicPortfolioPage';
import { UniversitiesPage } from './pages/UniversitiesPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/feed" element={<FeedPage />} />
          <Route path="/discover" element={<CampusDiscoveryPage />} />
          <Route path="/universities" element={<UniversitiesPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route
            path="/forgot-password"
            element={<AuthPage mode="forgot-password" />}
          />
          <Route
            path="/reset-password"
            element={<AuthPage mode="reset-password" />}
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/u/:username" element={<PublicPortfolioPage />} />
          <Route path="/c/:cardCode" element={<CardTapPage />} />
          <Route path="/card/:uid" element={<NfcTapPage />} />
          <Route path="/tap/:cardUid" element={<NfcTapPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
