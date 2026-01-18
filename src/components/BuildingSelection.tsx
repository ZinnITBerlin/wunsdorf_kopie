import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';
import { Building2, ChevronRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

type Building = Database['public']['Tables']['buildings']['Row'];

interface BuildingSelectionProps {
  onBuildingSelect: (buildingId: string) => void;
}

export function BuildingSelection({ onBuildingSelect }: BuildingSelectionProps) {
  const { t, getBuildingName, getBuildingCardDescription } = useLanguage();
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBuildings();
  }, []);

  const fetchBuildings = async () => {
    const { data, error } = await supabase
      .from('buildings')
      .select('*')
      .order('display_order');

    if (error) {
      console.error('Error fetching buildings:', error);
    } else if (data) {
      setBuildings(data);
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
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-[#8D784A] mb-3">{t('buyer.selectBuilding')}</h1>
        <p className="text-lg text-[#8D784A]">{t('buyer.selectBuildingDesc')}</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {buildings.map((building) => (
          <button
            key={building.id}
            onClick={() => onBuildingSelect(building.id)}
            className="group relative bg-white rounded-2xl shadow-lg border border-[#CCBBA1] overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#CCBBA1]/20 to-transparent rounded-bl-full"></div>
            <div className="p-8">
              <div className="flex items-start justify-between mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-[#8D784A] to-[#6d5e3a] rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Building2 className="w-8 h-8 text-[#FEFEFE]" />
                </div>
                <ChevronRight className="w-6 h-6 text-[#CCBBA1] group-hover:text-[#8D784A] group-hover:translate-x-1 transition-all duration-300" />
              </div>
              <h2 className="text-2xl font-bold text-[#8D784A] mb-3">{getBuildingName(building.name)}</h2>
              <p className="text-[#8D784A] mb-6 leading-relaxed">{getBuildingCardDescription(building.description || '')}</p>
              <div className="flex items-center gap-2 text-[#8D784A] font-semibold">
                <span>{t('buyer.viewApartments')}</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
