import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { LoginPage } from './components/LoginPage';
import { BuyerDashboard } from './components/BuyerDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { MasterViewerDashboard } from './components/MasterViewerDashboard';
import { BuildingProgress } from './components/BuildingProgress';
import { ApartmentDetail } from './components/ApartmentDetail';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// This is the main content that uses auth
function AppContent() {
  const { user, profile, loading } = useAuth();
  const { t } = useLanguage();
  const [currentPage, setCurrentPage] = useState<{
    page: 'dashboard' | 'building' | 'apartment';
    id?: string;
  }>({ page: 'dashboard' });
  const [adminViewMode, setAdminViewMode] = useState<'admin' | 'buyer'>('admin');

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
        <div className="text-xl text-gray-600">{t('app.loading')}</div>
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

    // Handle navigation pages (building/apartment detail) for all roles
    if (currentPage.page === 'building' && currentPage.id) {
      return <BuildingProgress buildingId={currentPage.id} />;
    }

    if (currentPage.page === 'apartment' && currentPage.id) {
      return <ApartmentDetail apartmentId={currentPage.id} />;
    }

    // Show role-specific dashboard
    switch (profile.role) {
      case 'admin':
        // Admin can toggle between admin and buyer view
        return adminViewMode === 'admin' ? <AdminDashboard /> : <MasterViewerDashboard />;
      case 'viewer':
        return <MasterViewerDashboard />;
      case 'buyer':
      default:
        return <BuyerDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        {profile?.role === 'admin' && currentPage.page === 'dashboard' && (
          <div className="bg-gray-50 border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">{t('app.viewMode')}</span>
                <div className="flex rounded-lg overflow-hidden border border-gray-300">
                  <button
                    onClick={() => setAdminViewMode('admin')}
                    className={`px-4 py-2 text-sm font-medium transition-colors ${
                      adminViewMode === 'admin'
                        ? 'bg-[#8D784A] text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {t('app.adminDashboard')}
                  </button>
                  <button
                    onClick={() => setAdminViewMode('buyer')}
                    className={`px-4 py-2 text-sm font-medium transition-colors border-l border-gray-300 ${
                      adminViewMode === 'buyer'
                        ? 'bg-[#8D784A] text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {t('app.apartmentsView')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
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
