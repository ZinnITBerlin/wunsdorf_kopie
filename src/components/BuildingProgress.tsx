import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';
import { ArrowLeft, Calendar, Image as ImageIcon, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

type Building = Database['public']['Tables']['buildings']['Row'];
type Photo = Database['public']['Tables']['photos']['Row'];

interface BuildingProgressProps {
  buildingId: string;
}

export function BuildingProgress({ buildingId }: BuildingProgressProps) {
  const { t, language, formatNumber } = useLanguage();
  const [building, setBuilding] = useState<Building | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

  useEffect(() => {
    fetchBuildingData();
  }, [buildingId]);

  const fetchBuildingData = async () => {
    const [buildingResult, photosResult] = await Promise.all([
      supabase.from('buildings').select('*').eq('id', buildingId).maybeSingle(),
      supabase
        .from('photos')
        .select('*')
        .eq('building_id', buildingId)
        .is('apartment_id', null)
        .order('upload_date', { ascending: false }),
    ]);

    if (buildingResult.data) setBuilding(buildingResult.data);
    if (photosResult.data) setPhotos(photosResult.data);

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#8D784A] border-t-transparent"></div>
      </div>
    );
  }

  if (!building) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <p className="text-red-700">Building not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <a
        href="/"
        className="inline-flex items-center gap-2 text-[#8D784A] hover:text-[#8D784A] mb-8 transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        {t('building.backToDashboard')}
      </a>

      <div className="mb-10">
        <h1 className="text-4xl font-bold text-[#8D784A] mb-3">{building.name}</h1>
        <p className="text-lg text-[#8D784A]">
          {language === 'de' && building.name.includes('11')
            ? t('building.description')
            : building.description}
        </p>
      </div>

      <div className="mb-10">
        <img
          src="/ZOS_251106_Visu_3.jpg"
          alt={t('building.viewAlt')}
          className="w-full h-auto rounded-2xl shadow-lg"
        />
      </div>

      {photos.length === 0 ? (
        <div className="bg-white border border-[#CCBBA1] rounded-2xl p-12 text-center shadow-sm">
          <ImageIcon className="w-16 h-16 text-[#8D784A] mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-[#8D784A] mb-2">{t('building.noPhotos')}</h3>
          <p className="text-[#8D784A]">{t('building.noPhotos')}</p>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-[#8D784A]">{t('building.title')}</h2>
            <div className="px-4 py-2 bg-[#8D784A]/10 rounded-full">
              <p className="text-sm font-semibold text-[#8D784A]">{photos.length} Foto{photos.length !== 1 ? 's' : ''}</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="group bg-white rounded-2xl shadow-lg border border-[#CCBBA1] overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
                onClick={() => setSelectedPhoto(photo)}
              >
                <div className="aspect-[4/3] bg-[#CCBBA1]/20 overflow-hidden">
                  <img
                    src={photo.file_url}
                    alt={photo.caption || t('building.progressAlt')}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div className="p-5">
                  {photo.caption && (
                    <p className="text-sm text-[#8D784A] line-clamp-2 mb-3">{photo.caption}</p>
                  )}
                  <div className="flex items-center gap-2 text-xs text-[#8D784A]/70">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(photo.upload_date).toLocaleDateString(language === 'de' ? 'de-DE' : 'en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedPhoto && (
        <div
          className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setSelectedPhoto(null)}
        >
          <button
            onClick={() => setSelectedPhoto(null)}
            className="absolute top-4 right-4 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-[#FEFEFE] transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="max-w-6xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="aspect-video bg-slate-900 flex items-center justify-center">
              <img
                src={selectedPhoto.file_url}
                alt={selectedPhoto.caption || t('building.progressAlt')}
                className="max-w-full max-h-full object-contain"
              />
            </div>
            <div className="p-8 bg-white">
              {selectedPhoto.caption && (
                <p className="text-lg text-[#8D784A] mb-4">{selectedPhoto.caption}</p>
              )}
              <div className="flex items-center gap-2 text-sm text-[#8D784A]/70">
                <Calendar className="w-4 h-4" />
                {new Date(selectedPhoto.upload_date).toLocaleDateString(language === 'de' ? 'de-DE' : 'en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
