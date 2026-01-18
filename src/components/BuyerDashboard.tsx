import { useEffect, useState } from 'react';
import { Building2, Home, Maximize2, ArrowRight, MapPin, Ruler, Bed } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type Building = Database['public']['Tables']['buildings']['Row'];
type Apartment = Database['public']['Tables']['apartments']['Row'];

export function BuyerDashboard() {
  const { t, formatNumber } = useLanguage();
  const { profile } = useAuth();
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [userApartment, setUserApartment] = useState<Apartment | null>(null);
  const [userBuilding, setUserBuilding] = useState<Building | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserData();
  }, [profile]);

  const fetchUserData = async () => {
    try {
      setLoading(true);

      if (profile?.role === 'buyer') {
        // Fetch user's apartments from the junction table
        const { data: userApts, error: userAptsError } = await supabase
          .from('user_apartments')
          .select('apartment_id')
          .eq('user_id', profile.id);

        if (userAptsError) throw userAptsError;

        if (userApts && userApts.length > 0) {
          const aptIds = userApts.map(ua => ua.apartment_id);

          // Fetch the apartments
          const { data: userApartments, error: aptError } = await supabase
            .from('apartments')
            .select('*')
            .in('id', aptIds);

          if (aptError) throw aptError;

          if (userApartments && userApartments.length > 0) {
            setApartments(userApartments);
            setUserApartment(userApartments[0]);

            // Get unique building IDs
            const buildingIds = [...new Set(userApartments.map(apt => apt.building_id))];

            // Fetch the buildings
            const { data: userBuildings, error: bldError } = await supabase
              .from('buildings')
              .select('*')
              .in('id', buildingIds);

            if (bldError) throw bldError;
            if (userBuildings && userBuildings.length > 0) {
              setBuildings(userBuildings);
              setUserBuilding(userBuildings[0]);
            }
          }
        }
      } else if (profile?.role === 'admin' || profile?.role === 'viewer') {
        // Admin/Viewer sees all buildings and apartments
        const { data: allBuildings, error: bldError } = await supabase
          .from('buildings')
          .select('*')
          .order('display_order');

        if (bldError) throw bldError;
        setBuildings(allBuildings || []);

        const { data: allApartments, error: aptError } = await supabase
          .from('apartments')
          .select('*');

        if (aptError) throw aptError;
        setApartments(allApartments || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewBuilding = (buildingId: string) => {
    window.history.pushState({}, '', `/building/${buildingId}`);
    window.dispatchEvent(new Event('popstate'));
  };

  const handleViewApartment = (apartmentId: string) => {
    window.history.pushState({}, '', `/apartment/${apartmentId}`);
    window.dispatchEvent(new Event('popstate'));
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-8 px-4">
        <div className="text-center py-12">
          <div className="text-gray-600">Loading your data...</div>
        </div>
      </div>
    );
  }

  // Show message if buyer has no apartments assigned
  if (profile?.role === 'buyer' && apartments.length === 0) {
    return (
      <div className="max-w-7xl mx-auto py-8 px-4">
        <div className="mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{t('buyer.welcome')}</h1>
          <p className="text-gray-600 text-lg">{t('buyer.subtitle')}</p>
        </div>
        <div className="bg-[#F5F1EA] border border-[#CCBBA1] rounded-xl p-8 text-center">
          <Home className="w-16 h-16 text-[#8D784A] mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-[#8D784A] mb-3">No Apartments Assigned</h2>
          <p className="text-gray-700 mb-2">You don't have any apartments assigned to your account yet.</p>
          <p className="text-gray-600">Please contact your administrator to assign apartments to your account.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      {/* Welcome Header */}
      <div className="mb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">{t('buyer.welcome')}</h1>
        <p className="text-gray-600 text-lg">{t('buyer.subtitle')}</p>
      </div>

      {/* Buildings Section */}
      {profile?.role === 'buyer' && userBuilding ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* User's Building Card */}
          <div className="bg-gradient-to-br from-[#FEFEFE] to-[#F5F1EA] rounded-2xl shadow-lg border border-[#CCBBA1]/30 overflow-hidden">
            <div className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-[#8D784A] to-[#005a7a] rounded-lg flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-[#FEFEFE]" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#8D784A]">{t('building.title')}</h2>
                  <p className="text-gray-600">{userBuilding.name}</p>
                </div>
              </div>
              
              <p className="text-gray-700 mb-8">{userBuilding.description}</p>
              
              <button
                onClick={() => handleViewBuilding(userBuilding.id)}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[#8D784A] to-[#005a7a] text-[#FEFEFE] font-medium rounded-lg hover:opacity-90 transition-all"
              >
                {t('buyer.viewProgress')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* User's Apartment Card */}
          {userApartment && (
            <div className="bg-gradient-to-br from-[#FEFEFE] to-[#F5F1EA] rounded-2xl shadow-lg border border-[#CCBBA1]/30 overflow-hidden">
              <div className="p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#8D784A] to-[#005a7a] rounded-lg flex items-center justify-center">
                    <Home className="w-6 h-6 text-[#FEFEFE]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#8D784A]">{t('apartment.title')}</h2>
                    <p className="text-gray-600">{t('buyer.apartment')} {userApartment.apartment_number}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-white/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-gray-600 mb-1">
                      <Ruler className="w-4 h-4" />
                      <span className="text-sm">{t('buyer.area')}</span>
                    </div>
                    <div className="text-lg font-semibold text-[#8D784A]">
                      {formatNumber(userApartment.wohnflache || 0)} m²
                    </div>
                  </div>
                  <div className="bg-white/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-gray-600 mb-1">
                      <Bed className="w-4 h-4" />
                      <span className="text-sm">{t('buyer.rooms')}</span>
                    </div>
                    <div className="text-lg font-semibold text-[#8D784A]">
                      {userApartment.anzahl_zimmer || 0}
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={() => handleViewApartment(userApartment.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[#8D784A] to-[#005a7a] text-[#FEFEFE] font-medium rounded-lg hover:opacity-90 transition-all"
                >
                  {t('buyer.viewApartment')}
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        // Admin/Viewer sees all buildings
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">{t('building.title')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {buildings.map((building) => (
              <div
                key={building.id}
                className="bg-gradient-to-br from-[#FEFEFE] to-[#F5F1EA] rounded-xl shadow-md border border-[#CCBBA1]/20 p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center gap-3 mb-4">
                  <Building2 className="w-5 h-5 text-[#8D784A]" />
                  <h3 className="text-lg font-semibold text-gray-800">{building.name}</h3>
                </div>
                <p className="text-gray-600 text-sm mb-6">{building.description}</p>
                <button
                  onClick={() => handleViewBuilding(building.id)}
                  className="w-full py-2.5 bg-[#8D784A] text-white text-sm font-medium rounded-lg hover:bg-[#005a7a] transition-colors"
                >
                  {t('buyer.viewProgress')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Property Details Section */}
      {profile?.role === 'buyer' && userApartment && userBuilding && (
        <div className="bg-gradient-to-br from-[#FEFEFE] to-[#F5F1EA] rounded-2xl shadow-lg border border-[#CCBBA1]/30 p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">{t('buyer.propertyDetails')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">{t('buyer.building')}</h3>
                <p className="text-lg font-semibold text-[#8D784A]">{userBuilding.name}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">{t('buyer.apartment')}</h3>
                <p className="text-lg font-semibold text-[#8D784A]">{userApartment.apartment_number}</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">{t('buyer.floor')}</h3>
                <p className="text-lg font-semibold text-[#8D784A]">{t(`floor.${userApartment.etage?.toLowerCase() || 'ground'}`)}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">{t('buyer.rooms')}</h3>
                <p className="text-lg font-semibold text-[#8D784A]">{userApartment.anzahl_zimmer || 0}</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">{t('buyer.area')}</h3>
                <p className="text-lg font-semibold text-[#8D784A]">{formatNumber(userApartment.wohnflache || 0)} m²</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">Haus</h3>
                <p className="text-lg font-semibold text-[#8D784A]">{userApartment.haus || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Project Description (only for buyer) */}
      {profile?.role === 'buyer' && (
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">{t('buyer.projectTitle')}</h2>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <div className="flex items-start gap-4 mb-6">
              <MapPin className="w-6 h-6 text-[#8D784A] mt-1" />
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{t('buyer.projectAddress')}</h3>
                <div className="prose prose-gray max-w-none">
                  <p className="text-gray-600 mb-4">{t('buyer.projectDesc1')}</p>
                  <p className="text-gray-600 mb-4">{t('buyer.projectDesc2')}</p>
                  <p className="text-gray-600 mb-4">{t('buyer.projectDesc3')}</p>
                  <p className="text-gray-600">{t('buyer.projectDesc4')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
