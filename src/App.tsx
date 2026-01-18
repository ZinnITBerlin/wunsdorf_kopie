import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { LoginPage } from './components/LoginPage';
import { BuyerDashboard } from './components/BuyerDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { MasterViewerDashboard } from './components/MasterViewerDashboard';
import { BuildingProgress } from './components/BuildingProgress';
import { ApartmentDetail } from './components/ApartmentDetail';
import { LanguageProvider } from './contexts/LanguageContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// This is the main content that uses auth
function AppContent() {
  const { user, profile, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<{
    page: 'dashboard' | 'building' | 'apartment';
    id?: string;
  }>({ page: 'dashboard' });

  useEffect(() => {
    const handleNavigation = () => {
      const path = window.location.pathname;

      if (path.startsWith('/building/')) {
        const id = path.split('/building/')[1];
        if (id) setCurrentPage({ page: 'building', id });
      } else if (path.startsWith('/apartment/')) {
        const id = path.split('/apartment/')[1];
        if (id) setCurrentPage({ page: 'apartment', id });
      } else {
        setCurrentPage({ page: 'dashboard' });
      }
    };

    handleNavigation();
    window.addEventListener('popstate', handleNavigation);
    return () => window.removeEventListener('popstate', handleNavigation);
  }, []);

  useEffect(() => {
    const originalPushState = window.history.pushState;
    window.history.pushState = function (...args) {
      originalPushState.apply(window.history, args);
      window.dispatchEvent(new Event('popstate'));
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <LoginPage />
      </div>
    );
  }

  // Determine which dashboard to show based on role
  const renderDashboard = () => {
    if (!profile) return <BuyerDashboard />;
    
    switch (profile.role) {
      case 'admin':
        return <AdminDashboard />;
      case 'viewer':
        return <MasterViewerDashboard />;
      case 'buyer':
      default:
        return (
          <>
            {currentPage.page === 'dashboard' && <BuyerDashboard />}
            {currentPage.page === 'building' && currentPage.id && (
              <BuildingProgress buildingId={currentPage.id} />
            )}
            {currentPage.page === 'apartment' && currentPage.id && (
              <ApartmentDetail apartmentId={currentPage.id} />
            )}
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        {renderDashboard()}
      </main>
      <Footer />
    </div>
  );
}

// This is the wrapper that provides all contexts
function AppWithProviders() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </AuthProvider>
  );
}

export default AppWithProviders;
