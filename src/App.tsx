import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { BuyerDashboard } from './components/BuyerDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { MasterViewerDashboard } from './components/MasterViewerDashboard';
import { BuildingProgress } from './components/BuildingProgress';
import { ApartmentDetail } from './components/ApartmentDetail';
import { BuildingSelection } from './components/BuildingSelection';
import { ApartmentSelection } from './components/ApartmentSelection';
import { LoginPage } from './components/LoginPage';
import { useAuth } from './contexts/AuthContext';

function App() {
  const { user, profile, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<{
    page: 'dashboard' | 'building' | 'apartment';
    id?: string;
  }>({ page: 'dashboard' });
  const [viewMode, setViewMode] = useState<'buyer' | 'admin' | 'viewer'>('buyer');
  const [buyerNavState, setBuyerNavState] = useState<{
    stage: 'buildings' | 'apartments' | 'dashboard';
    selectedBuildingId?: string;
    selectedApartmentId?: string;
  }>({ stage: 'buildings' });

  useEffect(() => {
    if (profile?.role) {
      if (profile.role === 'admin') {
        setViewMode('admin');
      } else if (profile.role === 'viewer') {
        setViewMode('viewer');
      } else {
        setViewMode('buyer');
        setBuyerNavState({ stage: 'dashboard' });
      }
    }
  }, [profile]);

  const handleViewModeChange = (mode: 'buyer' | 'admin' | 'viewer') => {
    setViewMode(mode);
    if (mode === 'buyer' && profile?.role === 'admin') {
      setBuyerNavState({ stage: 'buildings' });
    } else if (mode === 'buyer' && profile?.role === 'buyer') {
      setBuyerNavState({ stage: 'dashboard' });
    }
    setCurrentPage({ page: 'dashboard' });
  };

  const handleBuildingSelect = (buildingId: string) => {
    setBuyerNavState({ stage: 'apartments', selectedBuildingId: buildingId });
  };

  const handleApartmentSelect = (apartmentId: string) => {
    setBuyerNavState({
      stage: 'dashboard',
      selectedBuildingId: buyerNavState.selectedBuildingId,
      selectedApartmentId: apartmentId
    });
  };

  const handleBackToBuildings = () => {
    setBuyerNavState({ stage: 'buildings' });
    setCurrentPage({ page: 'dashboard' });
  };

  const handleBackToApartmentDashboard = () => {
    setCurrentPage({ page: 'dashboard' });
  };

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
      <Header viewMode={viewMode} onViewModeChange={handleViewModeChange} />
      <main>
        {viewMode === 'admin' ? (
          <AdminDashboard />
        ) : viewMode === 'viewer' ? (
          <MasterViewerDashboard />
        ) : (
          <>
            {profile?.role === 'admin' ? (
              <>
                {buyerNavState.stage === 'buildings' && (
                  <BuildingSelection onBuildingSelect={handleBuildingSelect} />
                )}
                {buyerNavState.stage === 'apartments' && buyerNavState.selectedBuildingId && (
                  <ApartmentSelection
                    buildingId={buyerNavState.selectedBuildingId}
                    onApartmentSelect={handleApartmentSelect}
                    onBack={handleBackToBuildings}
                  />
                )}
                {buyerNavState.stage === 'dashboard' && buyerNavState.selectedApartmentId && (
                  <>
                    {currentPage.page === 'dashboard' && (
                      <BuyerDashboard
                        apartmentId={buyerNavState.selectedApartmentId}
                        onBack={handleBackToBuildings}
                      />
                    )}
                    {currentPage.page === 'building' && currentPage.id && (
                      <BuildingProgress
                        buildingId={currentPage.id}
                      />
                    )}
                    {currentPage.page === 'apartment' && currentPage.id && (
                      <ApartmentDetail
                        apartmentId={currentPage.id}
                      />
                    )}
                  </>
                )}
              </>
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
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default App;
