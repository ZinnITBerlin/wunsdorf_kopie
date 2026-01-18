import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';
import { DoorOpen, ChevronRight, Ruler, ArrowLeft } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

type Building = Database['public']['Tables']['buildings']['Row'];
type Apartment = Database['public']['Tables']['apartments']['Row'];

interface ApartmentWithBuilding extends Apartment {
  building: Building;
}

interface ApartmentSelectionProps {
  buildingId: string;
  onApartmentSelect: (apartmentId: string) => void;
  onBack: () => void;
}

export function ApartmentSelection({ buildingId, onApartmentSelect, onBack }: ApartmentSelectionProps) {
  const { t, formatNumber, formatFloor, getBuildingName } = useLanguage();
  const [apartments, setApartments] = useState<ApartmentWithBuilding[]>([]);
  const [building, setBuilding] = useState<Building | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApartments();
  }, [buildingId]);

  const fetchApartments = async () => {
    const [apartmentsRes, buildingRes] = await Promise.all([
      supabase
        .from('apartments')
        .select('*, building:buildings(*)')
        .eq('building_id', buildingId)
        .order('apartment_number'),
      supabase
        .from('buildings')
        .select('*')
        .eq('id', buildingId)
        .maybeSingle()
    ]);

    if (apartmentsRes.error) {
      console.error('Error fetching apartments:', apartmentsRes.error);
    } else if (apartmentsRes.data) {
      const sortedApartments = (apartmentsRes.data as ApartmentWithBuilding[]).sort((a, b) => {
        return parseInt(a.apartment_number) - parseInt(b.apartment_number);
      });
      setApartments(sortedApartments);
    }

    if (buildingRes.data) {
      setBuilding(buildingRes.data);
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-[#8D784A] hover:text-[#6d5e3a] mb-8 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="font-medium">{t('buyer.backToBuildings')}</span>
      </button>

      <div className="mb-12">
        <h1 className="text-4xl font-bold text-[#8D784A] mb-3">
          {building ? getBuildingName(building.name) : ''}
        </h1>
        <p className="text-lg text-[#8D784A]">{t('buyer.selectApartmentDesc')}</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {apartments.map((apartment) => (
          <button
            key={apartment.id}
            onClick={() => onApartmentSelect(apartment.id)}
            className="group relative bg-gradient-to-br from-[#8D784A] to-[#6d5e3a] rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left"
          >
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-bl-full"></div>
            <div className="p-6 relative">
              <div className="flex items-start justify-between mb-6">
                <div className="w-14 h-14 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <DoorOpen className="w-7 h-7 text-[#FEFEFE]" />
                </div>
                <ChevronRight className="w-6 h-6 text-[#FEFEFE]/60 group-hover:text-[#FEFEFE] group-hover:translate-x-1 transition-all duration-300" />
              </div>
              <h2 className="text-2xl font-bold text-[#FEFEFE] mb-4">
                {t('buyer.apartment')} {apartment.apartment_number}
              </h2>
              <div className="space-y-2 mb-6">
                <div className="flex items-center gap-2 text-[#FEFEFE]/90 text-sm">
                  <Ruler className="w-4 h-4" />
                  <span>{formatFloor(apartment.etage)}</span>
                </div>
                <div className="flex items-center gap-2 text-[#FEFEFE]/90 text-sm">
                  <Ruler className="w-4 h-4" />
                  <span>{formatNumber(apartment.wohnflache)} m²</span>
                </div>
                <div className="flex items-center gap-2 text-[#FEFEFE]/90 text-sm">
                  <DoorOpen className="w-4 h-4" />
                  <span>{apartment.anzahl_zimmer} {t('buyer.rooms')}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-[#FEFEFE] font-semibold text-sm">
                <span>{t('buyer.viewDetails')}</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
