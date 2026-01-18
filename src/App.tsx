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
  const { user, profile, loading, signOut } = useAuth();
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

  console.log('App Content State:', { user, profile, loading });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  if (!profile) {
    // Give it one more try after a delay
    setTimeout(() => window.location.reload(), 2000);
    
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Setting Up Your Profile</h2>
          <p className="text-gray-600 mb-6">
            Your account is being configured. This will only take a moment...
          </p>
          <div className="animate-pulse">
            <div className="h-2 bg-gray-200 rounded mb-4"></div>
            <div className="h-2 bg-gray-200 rounded mb-4"></div>
          </div>
          <p className="mt-6 text-sm text-gray-500">
            Page will refresh automatically
          </p>
        </div>
      </div>
    );
  }

  // Determine which view to show
  let content;
  
  switch (profile.role) {
    case 'admin':
      content = <AdminDashboard />;
      break;
    case 'viewer':
      content = <MasterViewerDashboard />;
      break;
    case 'buyer':
    default:
      if (currentPage.page === 'dashboard') {
        content = <BuyerDashboard />;
      } else if (currentPage.page === 'building' && currentPage.id) {
        content = <BuildingProgress buildingId={currentPage.id} />;
      } else if (currentPage.page === 'apartment' && currentPage.id) {
        content = <ApartmentDetail apartmentId={currentPage.id} />;
      } else {
        content = <BuyerDashboard />;
      }
      break;
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>{content}</main>
      <Footer />
    </div>
  );
}

// This is the wrapper that provides all contexts
export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </AuthProvider>
  );
}
