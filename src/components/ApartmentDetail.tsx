import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';
import { ArrowLeft, Calendar, Image as ImageIcon, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

type Apartment = Database['public']['Tables']['apartments']['Row'];
type Building = Database['public']['Tables']['buildings']['Row'];
type RoomCategory = Database['public']['Tables']['room_categories']['Row'];
type Photo = Database['public']['Tables']['photos']['Row'];

interface ApartmentWithBuilding extends Apartment {
  building: Building;
}

interface RoomWithPhotos extends RoomCategory {
  photos: Photo[];
}

interface ApartmentDetailProps {
  apartmentId: string;
}

export function ApartmentDetail({ apartmentId }: ApartmentDetailProps) {
  const { t, language, formatNumber, formatFloor, getBuildingName } = useLanguage();
  const [apartment, setApartment] = useState<ApartmentWithBuilding | null>(null);
  const [rooms, setRooms] = useState<RoomWithPhotos[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

  useEffect(() => {
    fetchApartmentData();
  }, [apartmentId]);

  const fetchApartmentData = async () => {
    const [apartmentResult, roomsResult, photosResult] = await Promise.all([
      supabase
        .from('apartments')
        .select(`
          *,
          building:buildings(*)
        `)
        .eq('id', apartmentId)
        .maybeSingle(),
      supabase.from('room_categories').select('*').order('display_order'),
      supabase.from('photos').select('*').eq('apartment_id', apartmentId).order('upload_date', { ascending: false }),
    ]);

    if (apartmentResult.data) {
      setApartment(apartmentResult.data as ApartmentWithBuilding);
    }

    if (roomsResult.data && photosResult.data) {
      const roomsWithPhotos = roomsResult.data.map((room) => ({
        ...room,
        photos: photosResult.data.filter((photo) => photo.room_category_id === room.id),
      }));
      setRooms(roomsWithPhotos);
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

  if (!apartment) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
          <p className="text-red-700">Apartment not found</p>
        </div>
      </div>
    );
  }

  const visibleRooms = apartment.has_second_bedroom
    ? rooms
    : rooms.filter((room) => room.name !== 'Bedroom 2');

  const translateRoomName = (roomName: string): string => {
    if (language !== 'de') return roomName;

    const translations: Record<string, string> = {
      'Corridor': t('room.corridor'),
      'Bathroom': t('room.bathroom'),
      'Living room/Kitchen': t('room.livingDiningKitchen'),
      'Living/Dining/Kitchen': t('room.livingDiningKitchen'),
      'Bedroom 1': t('room.bedroom1'),
      'Bedroom 2': t('room.bedroom2'),
      'Balcony/Terrace': t('room.balconyTerrace'),
    };

    return translations[roomName] || roomName;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button
        onClick={() => {
          window.history.pushState({}, '', '/');
        }}
        className="inline-flex items-center gap-2 text-[#8D784A] hover:text-[#8D784A] mb-8 transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        {t('building.backToDashboard')}
      </button>

      <div className="mb-10">
        <h1 className="text-4xl font-bold text-[#8D784A] mb-3">{t('buyer.apartment')} {apartment.apartment_number}</h1>
        <p className="text-lg text-[#8D784A]">
          {getBuildingName(apartment.building.name)} • {language === 'de' ? t('buyer.floor') + ' ' : ''}{formatFloor(apartment.etage || apartment.floor)} • {formatNumber(apartment.wohnflache)} m² • {apartment.anzahl_zimmer} {t('buyer.rooms')}
        </p>
      </div>

      <div className="mb-10 space-y-6">
        <div className="bg-white rounded-2xl shadow-lg p-8 border border-[#CCBBA1]">
          <div className="max-w-2xl mx-auto space-y-6">
            {['2', '3', '12', '13', '22', '23', '32', '33', '42', '43'].includes(apartment.apartment_number) ? (
              <>
                <div className="flex justify-center">
                  <img
                    src="/screenshot_2025-11-15_at_20.50.41.png"
                    alt="Grundriss"
                    className="w-full max-w-md h-auto rounded-lg"
                  />
                </div>
                <div className="flex justify-center">
                  <img
                    src="/screenshot_2025-11-15_at_20.50.34.png"
                    alt="Flächenübersicht"
                    className="w-full max-w-2xl h-auto rounded-lg"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-center">
                  <img
                    src="/Screenshot%202025-11-29%20at%2015.54.38.png"
                    alt="Grundriss"
                    className="w-full max-w-md h-auto rounded-lg"
                  />
                </div>
                <div className="flex justify-center">
                  <img
                    src="/Screenshot%202025-11-29%20at%2015.54.48.png"
                    alt="Flächenübersicht"
                    className="w-full max-w-2xl h-auto rounded-lg"
                  />
                </div>
              </>
            )}
          </div>
        </div>
        <div className="bg-[#CCBBA1]/10 border border-[#CCBBA1] rounded-xl p-6">
          <p className="text-xs text-[#8D784A] leading-relaxed">
            {t('apartment.disclaimer')}
          </p>
        </div>
      </div>

      <div className="space-y-8">
        {visibleRooms.map((room) => (
          <div key={room.id} className="bg-white rounded-2xl shadow-lg border border-[#CCBBA1] overflow-hidden">
            <div className="bg-gradient-to-r from-[#8D784A] to-[#6d5e3a] px-8 py-6">
              <h2 className="text-2xl font-bold text-[#FEFEFE]">{translateRoomName(room.name)}</h2>
            </div>

            <div className="p-8">
              {room.photos.length === 0 ? (
                <div className="bg-[#CCBBA1]/10 border border-[#CCBBA1] rounded-xl p-12 text-center">
                  <ImageIcon className="w-12 h-12 text-[#8D784A] mx-auto mb-4" />
                  <p className="text-[#8D784A] font-medium">{t('apartment.noRooms')}</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {room.photos.map((photo) => (
                    <div
                      key={photo.id}
                      className="group bg-[#CCBBA1]/10 rounded-xl overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer border border-[#CCBBA1] transform hover:-translate-y-1"
                      onClick={() => setSelectedPhoto(photo)}
                    >
                      <div className="aspect-[4/3] bg-[#CCBBA1]/20 overflow-hidden">
                        <img
                          src={photo.file_url}
                          alt={photo.caption || room.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-4">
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
              )}
            </div>
          </div>
        ))}
      </div>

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
                alt={selectedPhoto.caption || t('apartment.progressAlt')}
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
