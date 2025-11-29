import { useEffect, useState, FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';
import { Building2, DoorOpen, Upload, Trash2, Users, Settings, Image as ImageIcon, Home } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { ApartmentManager } from './ApartmentManager';

type Building = Database['public']['Tables']['buildings']['Row'];
type Apartment = Database['public']['Tables']['apartments']['Row'];
type RoomCategory = Database['public']['Tables']['room_categories']['Row'];
type Photo = Database['public']['Tables']['photos']['Row'];
type Profile = Database['public']['Tables']['profiles']['Row'];

interface ApartmentWithBuilding extends Apartment {
  building: Building;
}

export function AdminDashboard() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'upload' | 'manage' | 'users' | 'apartments'>('upload');
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [apartments, setApartments] = useState<ApartmentWithBuilding[]>([]);
  const [roomCategories, setRoomCategories] = useState<RoomCategory[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);

  const [selectedBuilding, setSelectedBuilding] = useState<string>('');
  const [selectedApartment, setSelectedApartment] = useState<string>('');
  const [selectedRoom, setSelectedRoom] = useState<string>('');
  const [uploadType, setUploadType] = useState<'building' | 'apartment'>('building');
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [buildingsRes, apartmentsRes, roomsRes, photosRes, profilesRes] = await Promise.all([
      supabase.from('buildings').select('*').order('display_order'),
      supabase.from('apartments').select('*, building:buildings(*)').order('apartment_number'),
      supabase.from('room_categories').select('*').order('display_order'),
      supabase.from('photos').select('*').order('upload_date', { ascending: false }),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    ]);

    if (buildingsRes.data) setBuildings(buildingsRes.data);
    if (apartmentsRes.data) setApartments(apartmentsRes.data as ApartmentWithBuilding[]);
    if (roomsRes.data) setRoomCategories(roomsRes.data);
    if (photosRes.data) setPhotos(photosRes.data);
    if (profilesRes.data) setProfiles(profilesRes.data);
  };

  const handleFileUpload = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const files = formData.getAll('photos') as File[];

    if (files.length === 0) {
      alert(t('admin.selectFile'));
      return;
    }

    if (uploadType === 'building' && !selectedBuilding) {
      alert(t('admin.selectBuilding'));
      return;
    }

    if (uploadType === 'apartment') {
      if (!selectedApartment) {
        alert(t('admin.selectApartment'));
        return;
      }
      if (!selectedRoom) {
        alert(t('admin.selectRoom'));
        return;
      }
    }

    setUploading(true);

    try {
      for (const file of files) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('construction-photos')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage.from('construction-photos').getPublicUrl(filePath);

        const photoData: Database['public']['Tables']['photos']['Insert'] = {
          file_path: filePath,
          file_url: urlData.publicUrl,
          caption: caption,
          uploaded_by: null,
          building_id: uploadType === 'building' ? selectedBuilding : null,
          apartment_id: uploadType === 'apartment' ? selectedApartment : null,
          room_category_id: uploadType === 'apartment' ? selectedRoom : null,
        };

        const { error: insertError } = await supabase.from('photos').insert(photoData);

        if (insertError) throw insertError;
      }

      alert(`${t('admin.uploadSuccess')} ${files.length} photo${files.length > 1 ? 's' : ''}`);
      setCaption('');
      (e.target as HTMLFormElement).reset();
      fetchData();
    } catch (error) {
      console.error('Upload error:', error);
      alert(t('admin.uploadError'));
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePhoto = async (photo: Photo) => {
    if (!confirm(t('admin.deleteConfirm'))) return;

    const { error: storageError } = await supabase.storage
      .from('construction-photos')
      .remove([photo.file_path]);

    if (storageError) {
      console.error('Storage delete error:', storageError);
    }

    const { error: dbError } = await supabase.from('photos').delete().eq('id', photo.id);

    if (dbError) {
      alert(t('admin.deleteError'));
      return;
    }

    alert(t('admin.deleteSuccess'));
    fetchData();
  };

  const filteredApartments = selectedBuilding
    ? apartments.filter((apt) => apt.building_id === selectedBuilding)
    : apartments;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-[#8D784A] mb-3">{t('admin.title')}</h1>
        <p className="text-lg text-[#8D784A]">{t('admin.subtitle')}</p>
      </div>

      <div className="flex gap-2 mb-8 bg-white rounded-xl p-2 shadow-sm border border-[#CCBBA1]">
        <button
          onClick={() => setActiveTab('upload')}
          className={`flex items-center gap-2 px-6 py-3 font-medium transition-all duration-200 rounded-lg ${
            activeTab === 'upload'
              ? 'bg-[#8D784A] text-[#FEFEFE] shadow-md'
              : 'text-[#8D784A] hover:bg-[#CCBBA1]/10'
          }`}
        >
          <Upload className="w-5 h-5" />
          <span className="hidden sm:inline">{t('admin.uploadPhotos')}</span>
        </button>
        <button
          onClick={() => setActiveTab('manage')}
          className={`flex items-center gap-2 px-6 py-3 font-medium transition-all duration-200 rounded-lg ${
            activeTab === 'manage'
              ? 'bg-[#8D784A] text-[#FEFEFE] shadow-md'
              : 'text-[#8D784A] hover:bg-[#CCBBA1]/10'
          }`}
        >
          <Settings className="w-5 h-5" />
          <span className="hidden sm:inline">{t('admin.managePhotos')}</span>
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
          <span className="hidden sm:inline">{t('admin.users')}</span>
        </button>
        <button
          onClick={() => setActiveTab('apartments')}
          className={`flex items-center gap-2 px-6 py-3 font-medium transition-all duration-200 rounded-lg ${
            activeTab === 'apartments'
              ? 'bg-[#8D784A] text-[#FEFEFE] shadow-md'
              : 'text-[#8D784A] hover:bg-[#CCBBA1]/10'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="hidden sm:inline">Apartments</span>
        </button>
      </div>

      {activeTab === 'upload' && (
        <div className="bg-white rounded-2xl shadow-lg border border-[#CCBBA1] p-8">
          <h2 className="text-2xl font-bold text-[#8D784A] mb-8">{t('admin.uploadTitle')}</h2>

          <form onSubmit={handleFileUpload} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-[#8D784A] mb-2">{t('admin.uploadType')}</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    value="building"
                    checked={uploadType === 'building'}
                    onChange={(e) => setUploadType(e.target.value as 'building' | 'apartment')}
                    className="text-[#8D784A]"
                  />
                  <Building2 className="w-4 h-4" />
                  {t('admin.buildingProgress')}
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    value="apartment"
                    checked={uploadType === 'apartment'}
                    onChange={(e) => setUploadType(e.target.value as 'building' | 'apartment')}
                    className="text-[#8D784A]"
                  />
                  <DoorOpen className="w-4 h-4" />
                  {t('admin.apartmentRoom')}
                </label>
              </div>
            </div>

            {uploadType === 'building' && (
              <div>
                <label htmlFor="building" className="block text-sm font-medium text-[#8D784A] mb-2">
                  {t('buyer.building')}
                </label>
                <select
                  id="building"
                  value={selectedBuilding}
                  onChange={(e) => {
                    setSelectedBuilding(e.target.value);
                    setSelectedApartment('');
                  }}
                  className="w-full px-4 py-2 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
                  required
                >
                  <option value="">{t('admin.selectBuilding')}</option>
                  {buildings.map((building) => (
                    <option key={building.id} value={building.id}>
                      {building.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {uploadType === 'apartment' && (
              <>
                <div>
                  <label htmlFor="building-apt" className="block text-sm font-medium text-[#8D784A] mb-2">
                    {t('buyer.building')}
                  </label>
                  <select
                    id="building-apt"
                    value={selectedBuilding}
                    onChange={(e) => {
                      setSelectedBuilding(e.target.value);
                      setSelectedApartment('');
                    }}
                    className="w-full px-4 py-2 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
                    required
                  >
                    <option value="">{t('admin.selectBuilding')}</option>
                    {buildings.map((building) => (
                      <option key={building.id} value={building.id}>
                        {building.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="apartment" className="block text-sm font-medium text-[#8D784A] mb-2">
                    {t('buyer.apartment')}
                  </label>
                  <select
                    id="apartment"
                    value={selectedApartment}
                    onChange={(e) => setSelectedApartment(e.target.value)}
                    className="w-full px-4 py-3 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent transition-all"
                    required
                    disabled={!selectedBuilding}
                  >
                    <option value="">{t('admin.selectApartment')}</option>
                    {filteredApartments.map((apartment) => (
                      <option key={apartment.id} value={apartment.id}>
                        Apartment {apartment.apartment_number} - Floor {apartment.floor}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="room" className="block text-sm font-medium text-[#8D784A] mb-2">
                    Room
                  </label>
                  <select
                    id="room"
                    value={selectedRoom}
                    onChange={(e) => setSelectedRoom(e.target.value)}
                    className="w-full px-4 py-3 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent transition-all"
                    required
                  >
                    <option value="">{t('admin.selectRoom')}</option>
                    {roomCategories.map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.name}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div>
              <label htmlFor="caption" className="block text-sm font-medium text-[#8D784A] mb-2">
                {t('admin.caption')}
              </label>
              <textarea
                id="caption"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
                placeholder={t('admin.captionPlaceholder')}
              />
            </div>

            <div>
              <label htmlFor="photos" className="block text-sm font-medium text-[#8D784A] mb-2">
                {t('admin.photos')}
              </label>
              <input
                type="file"
                id="photos"
                name="photos"
                accept="image/*"
                multiple
                required
                className="w-full px-4 py-2 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="w-full bg-gradient-to-r from-[#8D784A] to-[#6d5e3a] text-[#FEFEFE] py-4 rounded-lg font-semibold hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
            >
              {uploading ? t('admin.uploading') : t('admin.uploadButton')}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'manage' && (
        <div className="bg-white rounded-2xl shadow-lg border border-[#CCBBA1] p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-[#8D784A]">{t('admin.managePhotos')}</h2>
            <div className="px-4 py-2 bg-[#8D784A]/10 rounded-full">
              <p className="text-sm font-semibold text-[#8D784A]">{photos.length} photo{photos.length !== 1 ? 's' : ''}</p>
            </div>
          </div>

          {photos.length === 0 ? (
            <div className="bg-[#CCBBA1]/10 border border-[#CCBBA1] rounded-xl p-12 text-center">
              <ImageIcon className="w-12 h-12 text-[#8D784A] mx-auto mb-4" />
              <p className="text-[#8D784A] font-medium">{t('admin.noPhotos')}</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {photos.map((photo) => (
                <div key={photo.id} className="bg-[#CCBBA1]/10 rounded-lg overflow-hidden border border-[#CCBBA1]">
                  <div className="aspect-[4/3] bg-[#CCBBA1]/20">
                    <img src={photo.file_url} alt={photo.caption} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-3">
                    {photo.caption && <p className="text-sm text-[#8D784A] mb-2 line-clamp-2">{photo.caption}</p>}
                    <div className="text-xs text-[#8D784A]/70 mb-2">
                      {new Date(photo.upload_date).toLocaleDateString()}
                    </div>
                    <button
                      onClick={() => handleDeletePhoto(photo)}
                      className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors text-sm"
                    >
                      <Trash2 className="w-4 h-4" />
                      {t('admin.delete')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'apartments' && <ApartmentManager />}

      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl shadow-lg border border-[#CCBBA1] p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-[#8D784A]">{t('admin.users')}</h2>
            <div className="px-4 py-2 bg-[#8D784A]/10 rounded-full">
              <p className="text-sm font-semibold text-[#8D784A]">{profiles.length} user{profiles.length !== 1 ? 's' : ''}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#CCBBA1]/10 border-b border-[#CCBBA1]">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('admin.name')}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('admin.email')}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('admin.role')}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('admin.created')}</th>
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
                          profile.role === 'admin'
                            ? 'bg-[#8D784A] text-[#FEFEFE]'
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
