import { useEffect, useState, FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';
import { Building2, DoorOpen, Upload, Trash2, Users, Settings, Image as ImageIcon, UserPlus, X, Edit2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

type Building = Database['public']['Tables']['buildings']['Row'];
type Apartment = Database['public']['Tables']['apartments']['Row'];
type RoomCategory = Database['public']['Tables']['room_categories']['Row'];
type Photo = Database['public']['Tables']['photos']['Row'];
type Profile = Database['public']['Tables']['profiles']['Row'];

interface ApartmentWithBuilding extends Apartment {
  building: Building;
}

interface UserWithApartments extends Profile {
  apartments?: ApartmentWithBuilding[];
}

export function AdminDashboard() {
  const { t, language, formatNumber, formatFloor, getBuildingName } = useLanguage();
  const [activeTab, setActiveTab] = useState<'upload' | 'manage' | 'users' | 'apartments'>('upload');
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [apartments, setApartments] = useState<ApartmentWithBuilding[]>([]);
  const [roomCategories, setRoomCategories] = useState<RoomCategory[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [profiles, setProfiles] = useState<UserWithApartments[]>([]);

  const [selectedBuilding, setSelectedBuilding] = useState<string>('');
  const [selectedApartment, setSelectedApartment] = useState<string>('');
  const [selectedRoom, setSelectedRoom] = useState<string>('');
  const [uploadType, setUploadType] = useState<'building' | 'apartment'>('building');
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);

  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<'buyer' | 'viewer' | 'admin'>('buyer');
  const [selectedApartments, setSelectedApartments] = useState<string[]>([]);
  const [selectedBuildingForUser, setSelectedBuildingForUser] = useState<string>('');
  const [creatingUser, setCreatingUser] = useState(false);

  const [showEditUser, setShowEditUser] = useState(false);
  const [editingUser, setEditingUser] = useState<UserWithApartments | null>(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserEmail, setEditUserEmail] = useState('');
  const [editUserPassword, setEditUserPassword] = useState('');
  const [editUserRole, setEditUserRole] = useState<'buyer' | 'viewer' | 'admin'>('buyer');
  const [editSelectedApartments, setEditSelectedApartments] = useState<string[]>([]);
  const [editSelectedBuilding, setEditSelectedBuilding] = useState<string>('');
  const [updatingUser, setUpdatingUser] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [buildingsRes, apartmentsRes, roomsRes, photosRes, profilesRes] = await Promise.all([
      supabase.from('buildings').select('*').order('display_order'),
      supabase.from('apartments').select('*, building:buildings(*)'),
      supabase.from('room_categories').select('*').order('display_order'),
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
    if (roomsRes.data) setRoomCategories(roomsRes.data);
    if (photosRes.data) setPhotos(photosRes.data);

    if (profilesRes.data) {
      const profilesWithApartments = await Promise.all(
        profilesRes.data.map(async (profile) => {
          const { data: userApts } = await supabase
            .from('user_apartments')
            .select('apartment_id')
            .eq('user_id', profile.id);

          if (userApts && apartmentsRes.data) {
            const aptIds = userApts.map(ua => ua.apartment_id);
            const apts = (apartmentsRes.data as ApartmentWithBuilding[]).filter(a => aptIds.includes(a.id));
            return { ...profile, apartments: apts };
          }
          return { ...profile, apartments: [] };
        })
      );
      setProfiles(profilesWithApartments);
    }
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
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) {
          console.error('Upload error:', uploadError);
          throw uploadError;
        }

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

        if (insertError) {
          console.error('Insert error:', insertError);
          throw insertError;
        }
      }

      alert(`Successfully uploaded ${files.length} photo${files.length > 1 ? 's' : ''}!`);
      setCaption('');
      (e.target as HTMLFormElement).reset();
      fetchData();
    } catch (error: any) {
      console.error('Upload error:', error);
      alert(`Upload failed: ${error.message || 'Unknown error'}`);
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

  const handleCreateUser = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCreatingUser(true);

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: newUserEmail,
        password: newUserPassword,
        options: {
          data: {
            full_name: newUserName,
            role: newUserRole,
          }
        }
      });

      if (authError) throw authError;

      if (authData.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
            id: authData.user.id,
            email: newUserEmail,
            full_name: newUserName,
            role: newUserRole,
          });

        if (profileError) throw profileError;

        if (selectedApartments.length > 0) {
          const assignments = selectedApartments.map(aptId => ({
            user_id: authData.user.id,
            apartment_id: aptId,
          }));

          const { error: assignError } = await supabase
            .from('user_apartments')
            .insert(assignments);

          if (assignError) throw assignError;
        }

        alert('User created successfully!');
        setShowAddUser(false);
        setNewUserEmail('');
        setNewUserName('');
        setNewUserPassword('');
        setNewUserRole('buyer');
        setSelectedApartments([]);
        setSelectedBuildingForUser('');
        fetchData();
      }
    } catch (error: any) {
      console.error('Create user error:', error);
      alert(`Failed to create user: ${error.message || 'Unknown error'}`);
    } finally {
      setCreatingUser(false);
    }
  };

  const handleToggleApartment = (aptId: string) => {
    setSelectedApartments(prev =>
      prev.includes(aptId)
        ? prev.filter(id => id !== aptId)
        : [...prev, aptId]
    );
  };

  const handleEditToggleApartment = (aptId: string) => {
    setEditSelectedApartments(prev =>
      prev.includes(aptId)
        ? prev.filter(id => id !== aptId)
        : [...prev, aptId]
    );
  };

  const handleEditUser = (profile: UserWithApartments) => {
    setEditingUser(profile);
    setEditUserName(profile.full_name);
    setEditUserEmail(profile.email);
    setEditUserPassword('');
    setEditUserRole(profile.role as 'buyer' | 'viewer' | 'admin');

    const apartmentIds = profile.apartments?.map(apt => apt.id) || [];
    setEditSelectedApartments(apartmentIds);

    if (apartmentIds.length > 0 && profile.apartments && profile.apartments.length > 0) {
      setEditSelectedBuilding(profile.apartments[0].building_id);
    } else {
      setEditSelectedBuilding('');
    }

    setShowEditUser(true);
  };

  const handleUpdateUser = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingUser) return;

    console.log('Attempting to update user:', editingUser.id);
    console.log('New values:', { name: editUserName, email: editUserEmail, role: editUserRole });

    setUpdatingUser(true);

    try {
      const updates: any = {
        full_name: editUserName,
        email: editUserEmail,
        role: editUserRole,
      };

      const { data: updatedProfile, error: profileError } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', editingUser.id)
        .select();

      if (profileError) {
        console.error('Profile update error:', profileError);
        throw new Error(`Failed to update profile: ${profileError.message}`);
      }

      console.log('Profile updated successfully:', updatedProfile);

      const { error: deleteError } = await supabase
        .from('user_apartments')
        .delete()
        .eq('user_id', editingUser.id);

      if (deleteError) {
        console.error('Delete apartments error:', deleteError);
        throw new Error(`Failed to update apartment assignments: ${deleteError.message}`);
      }

      if (editSelectedApartments.length > 0) {
        const assignments = editSelectedApartments.map(aptId => ({
          user_id: editingUser.id,
          apartment_id: aptId,
        }));

        const { error: assignError } = await supabase
          .from('user_apartments')
          .insert(assignments);

        if (assignError) {
          console.error('Assign apartments error:', assignError);
          throw new Error(`Failed to assign apartments: ${assignError.message}`);
        }
      }

      console.log('User update completed successfully');

      alert('User updated successfully!');
      setShowEditUser(false);
      setEditingUser(null);
      await fetchData();
    } catch (error: any) {
      console.error('Update user error:', error);
      alert(`Failed to update user: ${error.message || 'Unknown error'}`);
    } finally {
      setUpdatingUser(false);
    }
  };

  const handleDeleteUser = async (profile: UserWithApartments) => {
    if (!confirm(`Are you sure you want to delete user "${profile.full_name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const { error: deleteAssignmentsError } = await supabase
        .from('user_apartments')
        .delete()
        .eq('user_id', profile.id);

      if (deleteAssignmentsError) {
        console.error('Delete assignments error:', deleteAssignmentsError);
        throw new Error(`Failed to delete user apartment assignments: ${deleteAssignmentsError.message}`);
      }

      const { error: deleteProfileError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', profile.id);

      if (deleteProfileError) {
        console.error('Delete profile error:', deleteProfileError);
        throw new Error(`Failed to delete user profile: ${deleteProfileError.message}`);
      }

      alert('User profile deleted successfully! Note: The authentication account still exists but cannot login without a profile.');
      await fetchData();
    } catch (error: any) {
      console.error('Delete user error:', error);
      alert(`Failed to delete user: ${error.message || 'Unknown error'}`);
    }
  };

  const filteredApartments = selectedBuilding
    ? apartments.filter((apt) => apt.building_id === selectedBuilding)
    : apartments;

  const handleStatusChange = async (apartmentId: string, newStatus: 'available' | 'reserved' | 'sold') => {
    console.log('Attempting to update apartment:', apartmentId, 'to status:', newStatus);

    try {
      const { data, error } = await supabase
        .from('apartments')
        .update({ status: newStatus })
        .eq('id', apartmentId)
        .select();

      if (error) {
        console.error('Error updating apartment status:', error);
        alert(`Failed to update apartment status: ${error.message}`);
        return;
      }

      console.log('Update successful, returned data:', data);

      setApartments(apartments.map(apt =>
        apt.id === apartmentId ? { ...apt, status: newStatus } : apt
      ));

      console.log('Status updated successfully');
    } catch (error: any) {
      console.error('Unexpected error:', error);
      alert(`Failed to update apartment status: ${error.message || 'Unknown error'}`);
    }
  };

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
          <DoorOpen className="w-5 h-5" />
          <span className="hidden sm:inline">{t('viewer.apartments')}</span>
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

      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl shadow-lg border border-[#CCBBA1] p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-[#8D784A]">{t('admin.users')}</h2>
            <div className="flex items-center gap-4">
              <div className="px-4 py-2 bg-[#8D784A]/10 rounded-full">
                <p className="text-sm font-semibold text-[#8D784A]">{profiles.length} user{profiles.length !== 1 ? 's' : ''}</p>
              </div>
              <button
                onClick={() => setShowAddUser(true)}
                className="flex items-center gap-2 px-4 py-2 bg-[#8D784A] text-[#FEFEFE] rounded-lg hover:bg-[#6d5e3a] transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                {t('admin.addUser')}
              </button>
            </div>
          </div>

          {showAddUser && (
            <div className="mb-8 p-6 bg-[#CCBBA1]/10 border border-[#CCBBA1] rounded-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-[#8D784A]">{t('admin.createNewUser')}</h3>
                <button
                  onClick={() => setShowAddUser(false)}
                  className="p-1 hover:bg-[#CCBBA1]/20 rounded"
                >
                  <X className="w-5 h-5 text-[#8D784A]" />
                </button>
              </div>
              <form onSubmit={handleCreateUser} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#8D784A] mb-1">{t('admin.fullName')}</label>
                  <input
                    type="text"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#8D784A] mb-1">{t('admin.email')}</label>
                  <input
                    type="email"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#8D784A] mb-1">{t('admin.password')}</label>
                  <input
                    type="password"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    required
                    minLength={6}
                    className="w-full px-4 py-2 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#8D784A] mb-1">{t('admin.role')}</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as 'buyer' | 'viewer' | 'admin')}
                    className="w-full px-4 py-2 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
                  >
                    <option value="buyer">{t('admin.buyer')}</option>
                    <option value="viewer">{t('admin.viewer')}</option>
                    <option value="admin">{t('admin.adminRole')}</option>
                  </select>
                </div>
                {newUserRole === 'buyer' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-[#8D784A] mb-2">{t('buyer.building')}</label>
                      <select
                        value={selectedBuildingForUser}
                        onChange={(e) => {
                          setSelectedBuildingForUser(e.target.value);
                          setSelectedApartments([]);
                        }}
                        className="w-full px-4 py-2 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
                      >
                        <option value="">{t('admin.selectBuildingFirst')}</option>
                        {buildings.map((building) => (
                          <option key={building.id} value={building.id}>
                            {building.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {selectedBuildingForUser && (
                      <div>
                        <label className="block text-sm font-medium text-[#8D784A] mb-2">{t('admin.assignApartments')}</label>
                        <div className="max-h-60 overflow-y-auto border border-[#CCBBA1] rounded-lg p-3 space-y-2">
                          {apartments
                            .filter(apt => apt.building_id === selectedBuildingForUser)
                            .map((apt) => (
                              <label key={apt.id} className="flex items-center gap-2 p-2 hover:bg-[#CCBBA1]/10 rounded cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={selectedApartments.includes(apt.id)}
                                  onChange={() => handleToggleApartment(apt.id)}
                                  className="text-[#8D784A]"
                                />
                                <span className="text-sm text-[#8D784A]">
                                  {t('buyer.apartment')} {apt.apartment_number} - {formatFloor(apt.etage)} - {formatNumber(apt.wohnflache)}m²
                                </span>
                              </label>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={creatingUser}
                  className="w-full bg-[#8D784A] text-[#FEFEFE] py-3 rounded-lg font-semibold hover:bg-[#6d5e3a] transition-colors disabled:opacity-50"
                >
                  {creatingUser ? t('admin.creating') : t('admin.createUser')}
                </button>
              </form>
            </div>
          )}

          {showEditUser && editingUser && (
            <div className="mb-8 p-6 bg-[#CCBBA1]/10 border border-[#CCBBA1] rounded-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-[#8D784A]">Edit User</h3>
                <button
                  onClick={() => {
                    setShowEditUser(false);
                    setEditingUser(null);
                  }}
                  className="p-1 hover:bg-[#CCBBA1]/20 rounded"
                >
                  <X className="w-5 h-5 text-[#8D784A]" />
                </button>
              </div>
              <form onSubmit={handleUpdateUser} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#8D784A] mb-1">{t('admin.fullName')}</label>
                  <input
                    type="text"
                    value={editUserName}
                    onChange={(e) => setEditUserName(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#8D784A] mb-1">{t('admin.email')}</label>
                  <input
                    type="email"
                    value={editUserEmail}
                    onChange={(e) => setEditUserEmail(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#8D784A] mb-1">{t('admin.password')} (leave blank to keep current)</label>
                  <input
                    type="password"
                    value={editUserPassword}
                    onChange={(e) => setEditUserPassword(e.target.value)}
                    minLength={6}
                    className="w-full px-4 py-2 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#8D784A] mb-1">{t('admin.role')}</label>
                  <select
                    value={editUserRole}
                    onChange={(e) => setEditUserRole(e.target.value as 'buyer' | 'viewer' | 'admin')}
                    className="w-full px-4 py-2 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
                  >
                    <option value="buyer">{t('admin.buyer')}</option>
                    <option value="viewer">{t('admin.viewer')}</option>
                    <option value="admin">{t('admin.adminRole')}</option>
                  </select>
                </div>
                {editUserRole === 'buyer' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-[#8D784A] mb-2">{t('buyer.building')}</label>
                      <select
                        value={editSelectedBuilding}
                        onChange={(e) => {
                          setEditSelectedBuilding(e.target.value);
                          setEditSelectedApartments([]);
                        }}
                        className="w-full px-4 py-2 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
                      >
                        <option value="">{t('admin.selectBuildingFirst')}</option>
                        {buildings.map((building) => (
                          <option key={building.id} value={building.id}>
                            {building.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {editSelectedBuilding && (
                      <div>
                        <label className="block text-sm font-medium text-[#8D784A] mb-2">{t('admin.assignApartments')}</label>
                        <div className="max-h-60 overflow-y-auto border border-[#CCBBA1] rounded-lg p-3 space-y-2">
                          {apartments
                            .filter(apt => apt.building_id === editSelectedBuilding)
                            .map((apt) => (
                              <label key={apt.id} className="flex items-center gap-2 p-2 hover:bg-[#CCBBA1]/10 rounded cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={editSelectedApartments.includes(apt.id)}
                                  onChange={() => handleEditToggleApartment(apt.id)}
                                  className="text-[#8D784A]"
                                />
                                <span className="text-sm text-[#8D784A]">
                                  {t('buyer.apartment')} {apt.apartment_number} - {formatFloor(apt.etage)} - {formatNumber(apt.wohnflache)}m²
                                </span>
                              </label>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={updatingUser}
                  className="w-full bg-[#8D784A] text-[#FEFEFE] py-3 rounded-lg font-semibold hover:bg-[#6d5e3a] transition-colors disabled:opacity-50"
                >
                  {updatingUser ? 'Updating...' : 'Update User'}
                </button>
              </form>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#CCBBA1]/10 border-b border-[#CCBBA1]">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('admin.name')}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('admin.email')}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('admin.role')}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('admin.apartmentsColumn')}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">{t('admin.created')}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-[#8D784A]">Actions</th>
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
                        {language === 'de'
                          ? profile.role === 'buyer'
                            ? t('admin.buyer')
                            : profile.role === 'viewer'
                            ? t('admin.viewer')
                            : t('admin.adminRole')
                          : profile.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-[#8D784A]">
                      {profile.apartments && profile.apartments.length > 0
                        ? profile.apartments.map(a => `#${a.apartment_number}`).join(', ')
                        : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-[#8D784A]">
                      {new Date(profile.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditUser(profile)}
                          className="p-2 text-[#8D784A] hover:bg-[#CCBBA1]/20 rounded-lg transition-colors"
                          title="Edit user"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(profile)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete user"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
                        <select
                          value={currentStatus}
                          onChange={(e) => handleStatusChange(apt.id, e.target.value as 'available' | 'reserved' | 'sold')}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#CCBBA1]/20 text-[#8D784A] border border-[#CCBBA1] hover:bg-[#CCBBA1]/30 focus:outline-none focus:ring-2 focus:ring-[#8D784A] cursor-pointer"
                        >
                          <option value="available">{t('viewer.available')}</option>
                          <option value="reserved">{t('viewer.reserved')}</option>
                          <option value="sold">{t('viewer.sold')}</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
