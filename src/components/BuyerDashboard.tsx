import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';
import { Building2, Home, ChevronRight, Ruler, DoorOpen, ArrowLeft } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

type Apartment = Database['public']['Tables']['apartments']['Row'];
type Building = Database['public']['Tables']['buildings']['Row'];

interface ApartmentWithBuilding extends Apartment {
  building: Building;
}

interface BuyerDashboardProps {
  apartmentId?: string;
  onBack?: () => void;
}

export function BuyerDashboard({ apartmentId, onBack }: BuyerDashboardProps) {
  const { t, language, formatNumber, formatFloor, getBuildingName, getBuildingCardDescription } = useLanguage();
  const [apartments, setApartments] = useState<ApartmentWithBuilding[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApartments();
  }, [apartmentId]);

  const fetchApartments = async () => {
    if (apartmentId) {
      const { data, error } = await supabase
        .from('apartments')
        .select(`
          *,
          building:buildings(*)
        `)
        .eq('id', apartmentId)
        .order('apartment_number');

      if (error) {
        console.error('Error fetching apartments:', error);
      } else if (data) {
        setApartments(data as ApartmentWithBuilding[]);
      }
    } else {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data: userApartments, error: uaError } = await supabase
        .from('user_apartments')
        .select('apartment_id')
        .eq('user_id', user.id);

      if (uaError) {
        console.error('Error fetching user apartments:', uaError);
        setLoading(false);
        return;
      }

      if (!userApartments || userApartments.length === 0) {
        setApartments([]);
        setLoading(false);
        return;
      }

      const apartmentIds = userApartments.map(ua => ua.apartment_id);

      const { data, error } = await supabase
        .from('apartments')
        .select(`
          *,
          building:buildings(*)
        `)
        .in('id', apartmentIds)
        .order('apartment_number');

      if (error) {
        console.error('Error fetching apartments:', error);
      } else if (data) {
        setApartments(data as ApartmentWithBuilding[]);
      }
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#8D784A] border-t-transparent"></div>
      </div>
    );
  }

  if (apartments.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-[#CCBBA1]/10 border border-[#CCBBA1] rounded-2xl p-8 text-center">
          <Home className="w-12 h-12 text-[#8D784A] mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-[#8D784A] mb-2">{t('buyer.noApartments')}</h2>
          <p className="text-[#8D784A]">
            {t('buyer.noApartmentsDesc')}
          </p>
        </div>
      </div>
    );
  }

  const apartment = apartments[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {onBack && (
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-[#8D784A] hover:text-[#6d5e3a] mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">{t('buyer.backToBuildings')}</span>
        </button>
      )}

      <div className="mb-12">
        <h1 className="text-4xl font-bold text-[#8D784A] mb-3">{t('buyer.welcome')}</h1>
        <p className="text-lg text-[#8D784A]">{t('buyer.subtitle')}</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 mb-12">
        <button
          onClick={() => {
            window.history.pushState({}, '', `/building/${apartment.building.id}`);
          }}
          className="group relative bg-white rounded-2xl shadow-lg border border-[#CCBBA1] overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left w-full"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#CCBBA1]/20 to-transparent rounded-bl-full"></div>
          <div className="p-8">
            <div className="flex items-start justify-between mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-[#8D784A] to-[#6d5e3a] rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Building2 className="w-8 h-8 text-[#FEFEFE]" />
              </div>
              <ChevronRight className="w-6 h-6 text-[#CCBBA1] group-hover:text-[#8D784A] group-hover:translate-x-1 transition-all duration-300" />
            </div>
            <h2 className="text-2xl font-bold text-[#8D784A] mb-3">{getBuildingName(apartment.building.name)}</h2>
            <p className="text-[#8D784A] mb-6 leading-relaxed">{getBuildingCardDescription(apartment.building.description || '')}</p>
            <div className="flex items-center gap-2 text-[#8D784A] font-semibold">
              <span>{t('buyer.viewProgress')}</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
            </div>
          </div>
        </button>

        <button
          onClick={() => {
            window.history.pushState({}, '', `/apartment/${apartment.id}`);
          }}
          className="group relative bg-gradient-to-br from-[#8D784A] to-[#6d5e3a] rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left w-full"
        >
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-bl-full"></div>
          <div className="p-8 relative">
            <div className="flex items-start justify-between mb-6">
              <div className="w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <DoorOpen className="w-8 h-8 text-[#FEFEFE]" />
              </div>
              <ChevronRight className="w-6 h-6 text-[#FEFEFE]/60 group-hover:text-[#FEFEFE] group-hover:translate-x-1 transition-all duration-300" />
            </div>
            <h2 className="text-2xl font-bold text-[#FEFEFE] mb-3">
              {t('buyer.apartment')} {apartment.apartment_number}
            </h2>
            <div className="space-y-2 mb-6">
              <div className="flex items-center gap-2 text-[#FEFEFE]/80">
                <Ruler className="w-4 h-4" />
                <span>{formatNumber(apartment.wohnflache)} m²</span>
              </div>
              <div className="flex items-center gap-2 text-[#FEFEFE]/80">
                <DoorOpen className="w-4 h-4" />
                <span>{apartment.anzahl_zimmer} {t('buyer.rooms')}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[#FEFEFE] font-semibold">
              <span>{t('buyer.viewApartment')}</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
            </div>
          </div>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-[#CCBBA1] p-8">
        <h3 className="text-2xl font-bold text-[#8D784A] mb-6">{t('buyer.propertyDetails')}</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="group p-4 bg-gradient-to-br from-[#CCBBA1]/10 to-[#CCBBA1]/20 rounded-lg border border-[#CCBBA1]">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 bg-[#8D784A]/10 rounded-lg flex items-center justify-center">
                <Building2 className="w-4 h-4 text-[#8D784A]" />
              </div>
              <p className="text-xs font-medium text-[#8D784A]">{t('buyer.building')}</p>
            </div>
            <p className="text-lg font-bold text-[#8D784A]">{getBuildingName(apartment.building.name)}</p>
          </div>
          <div className="group p-4 bg-gradient-to-br from-[#CCBBA1]/10 to-[#CCBBA1]/20 rounded-lg border border-[#CCBBA1]">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 bg-[#8D784A]/10 rounded-lg flex items-center justify-center">
                <DoorOpen className="w-4 h-4 text-[#8D784A]" />
              </div>
              <p className="text-xs font-medium text-[#8D784A]">{t('buyer.apartment')}</p>
            </div>
            <p className="text-lg font-bold text-[#8D784A]">{apartment.apartment_number}</p>
          </div>
          <div className="group p-4 bg-gradient-to-br from-[#CCBBA1]/10 to-[#CCBBA1]/20 rounded-lg border border-[#CCBBA1]">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 bg-[#8D784A]/10 rounded-lg flex items-center justify-center">
                <Ruler className="w-4 h-4 text-[#8D784A]" />
              </div>
              <p className="text-xs font-medium text-[#8D784A]">{t('buyer.floor')}</p>
            </div>
            <p className="text-lg font-bold text-[#8D784A]">{formatFloor(apartment.etage || apartment.floor)}</p>
          </div>
          <div className="group p-4 bg-gradient-to-br from-[#CCBBA1]/10 to-[#CCBBA1]/20 rounded-lg border border-[#CCBBA1]">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 bg-[#8D784A]/10 rounded-lg flex items-center justify-center">
                <Ruler className="w-4 h-4 text-[#8D784A]" />
              </div>
              <p className="text-xs font-medium text-[#8D784A]">{t('buyer.area')}</p>
            </div>
            <p className="text-lg font-bold text-[#8D784A]">
              {formatNumber(apartment.wohnflache)} m²
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          {apartment.wohnflache === 60.23 ? (
            <>
              <div className="overflow-hidden rounded-lg">
                <img
                  src="/screenshot_2025-11-15_at_20.50.34.png"
                  alt="WE 2 Apartment Details"
                  className="w-full h-auto"
                />
              </div>
              <div className="overflow-hidden rounded-lg">
                <img
                  src="/screenshot_2025-11-15_at_20.50.41.png"
                  alt="WE 2 Floor Plan"
                  className="w-full h-auto"
                />
              </div>
            </>
          ) : (
            <div className="overflow-hidden rounded-lg">
              <img
                src="/ZOS_251106_Visu_1.jpg"
                alt={t('buyer.projectViewAlt')}
                className="w-full h-auto"
              />
            </div>
          )}
        </div>
      </div>

      <div className="mt-12">
        <h3 className="text-xl font-bold text-[#8D784A] mb-2">{t('buyer.projectTitle')}</h3>
        <p className="text-[#8D784A] text-sm mb-6">{t('buyer.projectAddress')}</p>
        <div className="grid md:grid-cols-2 gap-x-12 gap-y-4 text-[#8D784A] leading-relaxed text-sm">
          <div className="space-y-4">
            <p>
              {t('buyer.projectDesc1')}
            </p>

            <p>
              {t('buyer.projectDesc2')}
            </p>
          </div>

          <div className="space-y-4">
            <p>
              {t('buyer.projectDesc3')}
            </p>

            <p>
              {t('buyer.projectDesc4')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
