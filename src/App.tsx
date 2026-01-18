import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { BuyerDashboard } from './components/BuyerDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { MasterViewerDashboard } from './components/MasterViewerDashboard';
import { BuildingProgress } from './components/BuildingProgress';
import { ApartmentDetail } from './components/ApartmentDetail';
import { LoginPage } from './components/LoginPage';
import { useAuth } from './contexts/AuthContext';

function App() {
  const { user, profile, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<{
    page: 'dashboard' | 'building' | 'apartment';
    id?: string;
  }>({ page: 'dashboard' });
  const [viewMode, setViewMode] = useState<'buyer' | 'admin' | 'viewer'>('buyer');

  useEffect(() => {
    if (profile?.role) {
      if (profile.role === 'admin') {
        setViewMode('admin');
      } else if (profile.role === 'viewer') {
        setViewMode('viewer');
      } else {
        setViewMode('buyer');
      }
    }
  }, [profile]);

  useEffect(() => {
    const handleNavigation = () => {
      const path = window.location.pathname;

      if (path.startsWith('/building/')) {
        const id = path.split('/building/')[1];
        setCurrentPage({ page: 'building', id });
      } else if (path.startsWith('/apartment/')) {
        const id = path.split('/apartment/')[1];
        setCurrentPage({ page: 'apartment', id });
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
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-[#8D784A] text-lg">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-white">
      <Header viewMode={viewMode} onViewModeChange={setViewMode} />
      <main>
        {viewMode === 'admin' ? (
          <AdminDashboard />
        ) : viewMode === 'viewer' ? (
          <MasterViewerDashboard />
        ) : (
          <>
            {currentPage.page === 'dashboard' && <BuyerDashboard />}
            {currentPage.page === 'building' && currentPage.id && (
              <BuildingProgress buildingId={currentPage.id} />
            )}
            {currentPage.page === 'apartment' && currentPage.id && (
              <ApartmentDetail apartmentId={currentPage.id} />
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default App;
