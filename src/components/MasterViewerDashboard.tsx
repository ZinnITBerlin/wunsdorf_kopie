import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';
import { Building2, DoorOpen, Users, Image as ImageIcon } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

type Building = Database['public']['Tables']['buildings']['Row'];
type Apartment = Database['public']['Tables']['apartments']['Row'];
type Photo = Database['public']['Tables']['photos']['Row'];
type Profile = Database['public']['Tables']['profiles']['Row'];

interface ApartmentWithBuilding extends Apartment {
  building: Building;
}

export function MasterViewerDashboard() {
  const { t, language, formatNumber, formatFloor, getBuildingName, getBuildingCardDescription } = useLanguage();
  const [activeTab, setActiveTab] = useState<'buildings' | 'apartments' | 'users'>('buildings');
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [apartments, setApartments] = useState<ApartmentWithBuilding[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (profile) {
        setCurrentUserRole(profile.role);
      }
    }

    const [buildingsRes, apartmentsRes, photosRes, profilesRes] = await Promise.all([
      supabase.from('buildings').select('*').order('display_order'),
      supabase.from('apartments').select('*, building:buildings(*)'),
      supabase.from('photos').select('*').order('upload_date', { ascending: false }),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    ]);

    if (buildingsRes.data) setBuildings(buildingsRes.data);
    if (apartmentsRes.data) {
      const sortedApartments = (apartmentsRes.data as ApartmentWithBuilding[]).sort((a, b) => {
        return parseInt(a.apartment_number) - parseInt(b.apartment_number);
      });
      setApartments(sortedApartments);
    }
    if (photosRes.data) setPhotos(photosRes.data);
    if (profilesRes.data) setProfiles(profilesRes.data);
    setLoading(false);
  };

  const handleStatusChange = async (apartmentId: string, newStatus: 'available' | 'reserved' | 'sold') => {
    const { error } = await supabase
      .from('apartments')
      .update({ status: newStatus })
      .eq('id', apartmentId);

    if (error) {
      console.error('Error updating apartment status:', error);
      return;
    }

    setApartments(apartments.map(apt =>
      apt.id === apartmentId ? { ...apt, status: newStatus } : apt
    ));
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
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-[#8D784A] mb-3">{t('viewer.title')}</h1>
        <p className="text-lg text-[#8D784A]">{t('viewer.subtitle')}</p>
      </div>

      <div className="flex gap-2 mb-8 bg-white rounded-xl p-2 shadow-sm border border-[#CCBBA1]">
        <button
          onClick={() => setActiveTab('buildings')}
          className={`flex items-center gap-2 px-6 py-3 font-medium transition-all duration-200 rounded-lg ${
            activeTab === 'buildings'
              ? 'bg-[#8D784A] text-[#FEFEFE] shadow-md'
              : 'text-[#8D784A] hover:bg-[#CCBBA1]/10'
          }`}
        >
          <Building2 className="w-5 h-5" />
          <span className="hidden sm:inline">{t('viewer.buildings')}</span>
        </button>
        <button
          onClick={() => setActiveTab('apartments')}
          className={`flex items-center gap-2 px-6 py-3 font-medium transition-all duration-200 rounded-lg ${
            activeTab === 'apartments'
              ? 'bg-[#8D784A] text-[#FEFEFE] shadow-md'
              : 'text-[#8D784A] hover:bg-[#CCBBA1]/10'
          }`}
        >
          <DoorOpen className="w-5 h-5" />
          <span className="hidden sm:inline">{t('viewer.apartments')}</span>
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-6 py-3 font-medium transition-all duration-200 rounded-lg ${
            activeTab === 'users'
              ? 'bg-[#8D784A] text-[#FEFEFE] shadow-md'
              : 'text-[#8D784A] hover:bg-[#CCBBA1]/10'
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="hidden sm:inline">{t('viewer.users')}</span>
        </button>
      </div>

      {activeTab === 'buildings' && (
        <div className="bg-white rounded-2xl shadow-lg border border-[#CCBBA1] p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-[#8D784A]">{t('viewer.buildingsPhotos')}</h2>
            <div className="px-4 py-2 bg-[#8D784A]/10 rounded-full">
              <p className="text-sm font-semibold text-[#8D784A]">{photos.length} {language === 'de' ? 'Foto' : 'photo'}{photos.length !== 1 ? 's' : ''}</p>
            </div>
          </div>

          <div className="space-y-8">
            {buildings.map((building) => {
              const buildingPhotos = photos.filter(p => p.building_id === building.id);
              return (
                <div key={building.id} className="border border-[#CCBBA1] rounded-xl p-6">
                  <h3 className="text-xl font-bold text-[#8D784A] mb-4">{getBuildingName(building.name)}</h3>
                  {building.description && (
                    <p className="text-[#8D784A] mb-4">{getBuildingCardDescription(building.description)}</p>
                  )}
                  {buildingPhotos.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {buildingPhotos.map((photo) => (
                        <div key={photo.id} className="bg-[#CCBBA1]/10 rounded-lg overflow-hidden">
                          <div className="aspect-[4/3] bg-[#CCBBA1]/20">
                            <img src={photo.file_url} alt={photo.caption} className="w-full h-full object-cover" />
                          </div>
                          {photo.caption && (
                            <div className="p-3">
                              <p className="text-sm text-[#8D784A]">{photo.caption}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-[#CCBBA1]/10 rounded-lg p-6 text-center">
                      <ImageIcon className="w-8 h-8 text-[#8D784A] mx-auto mb-2" />
                      <p className="text-sm text-[#8D784A]">{t('viewer.noPhotos')}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'apartments' && (
        <div className="bg-white rounded-2xl shadow-lg border border-[#CCBBA1] p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-[#8D784A]">{t('viewer.apartments')}</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#CCBBA1]/10 border-b border-[#CCBBA1]">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('buyer.building')}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('viewer.number')}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('viewer.floor')}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('viewer.rooms')}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('viewer.area')}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('viewer.status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#CCBBA1]">
                {apartments.map((apt) => {
                  const currentStatus = apt.status || 'available';

                  return (
                    <tr key={apt.id} className="hover:bg-[#CCBBA1]/10">
                      <td className="px-4 py-3 text-sm text-[#8D784A]">{getBuildingName(apt.building.name)}</td>
                      <td className="px-4 py-3 text-sm text-[#8D784A] font-semibold">{apt.apartment_number}</td>
                      <td className="px-4 py-3 text-sm text-[#8D784A]">{formatFloor(apt.etage)}</td>
                      <td className="px-4 py-3 text-sm text-[#8D784A]">{apt.anzahl_zimmer}</td>
                      <td className="px-4 py-3 text-sm text-[#8D784A]">{formatNumber(apt.wohnflache)} m²</td>
                      <td className="px-4 py-3 text-sm">
                        {currentUserRole === 'admin' || currentUserRole === 'super_admin' ? (
                          <select
                            value={currentStatus}
                            onChange={(e) => handleStatusChange(apt.id, e.target.value as 'available' | 'reserved' | 'sold')}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#CCBBA1]/20 text-[#8D784A] border border-[#CCBBA1] hover:bg-[#CCBBA1]/30 focus:outline-none focus:ring-2 focus:ring-[#8D784A] cursor-pointer"
                          >
                            <option value="available">{t('viewer.available')}</option>
                            <option value="reserved">{t('viewer.reserved')}</option>
                            <option value="sold">{t('viewer.sold')}</option>
                          </select>
                        ) : (
                          <span className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#CCBBA1]/20 text-[#8D784A]">
                            {currentStatus === 'available' ? t('viewer.available') :
                             currentStatus === 'reserved' ? t('viewer.reserved') :
                             t('viewer.sold')}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl shadow-lg border border-[#CCBBA1] p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-[#8D784A]">{t('viewer.users')}</h2>
            <div className="px-4 py-2 bg-[#8D784A]/10 rounded-full">
              <p className="text-sm font-semibold text-[#8D784A]">{profiles.length} {language === 'de' ? 'Benutzer' : 'user'}{language === 'en' && profiles.length !== 1 ? 's' : ''}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#CCBBA1]/10 border-b border-[#CCBBA1]">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('viewer.name')}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('viewer.email')}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('viewer.role')}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('viewer.created')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#CCBBA1]">
                {profiles.map((profile) => (
                  <tr key={profile.id} className="hover:bg-[#CCBBA1]/10">
                    <td className="px-4 py-3 text-sm text-[#8D784A]">{profile.full_name}</td>
                    <td className="px-4 py-3 text-sm text-[#8D784A]">{profile.email}</td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          profile.role === 'admin' || profile.role === 'super_admin'
                            ? 'bg-[#8D784A] text-[#FEFEFE]'
                            : profile.role === 'viewer'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-[#CCBBA1] text-[#8D784A]'
                        }`}
                      >
                        {profile.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-[#8D784A]">
                      {new Date(profile.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
