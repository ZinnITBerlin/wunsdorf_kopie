import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { UserPlus, Trash2, Edit, Save, X, Building, Home } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { Database } from '../lib/database.types';

type Profile = Database['public']['Tables']['profiles']['Row'];
type Apartment = Database['public']['Tables']['apartments']['Row'];
type BuildingType = Database['public']['Tables']['buildings']['Row'];

interface UserWithApartments extends Profile {
  apartments: (Apartment & { building: BuildingType })[];
}

export function UserManagement() {
  const { t } = useLanguage();
  const [users, setUsers] = useState<UserWithApartments[]>([]);
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [buildings, setBuildings] = useState<BuildingType[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingData, setEditingData] = useState<{ role?: string; apartmentIds?: string[] }>({});
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showEditApartments, setShowEditApartments] = useState(false);
  const [newUser, setNewUser] = useState({
    email: '',
    password: '',
    full_name: '',
    role: 'buyer' as 'buyer' | 'admin' | 'viewer',
    apartmentIds: [] as string[],
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      const { data: usersData, error: usersError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (usersError) throw usersError;

      const usersWithApartments: UserWithApartments[] = await Promise.all(
        (usersData || []).map(async (user) => {
          const { data: userApts } = await supabase
            .from('user_apartments')
            .select('apartment_id')
            .eq('user_id', user.id);

          const apartmentIds = userApts?.map(ua => ua.apartment_id) || [];

          if (apartmentIds.length > 0) {
            const { data: apts } = await supabase
              .from('apartments')
              .select('*, building:buildings(*)')
              .in('id', apartmentIds);

            return { ...user, apartments: apts || [] };
          }

          return { ...user, apartments: [] };
        })
      );

      setUsers(usersWithApartments);

      const { data: apartmentsData, error: aptError } = await supabase
        .from('apartments')
        .select('*')
        .order('apartment_number');

      if (aptError) throw aptError;
      setApartments(apartmentsData || []);

      const { data: buildingsData, error: bldError } = await supabase
        .from('buildings')
        .select('*')
        .order('display_order');

      if (bldError) throw bldError;
      setBuildings(buildingsData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async () => {
    try {
      if (!newUser.email || !newUser.password || !newUser.full_name) {
        alert('Please fill in all required fields');
        return;
      }

      const { data: { session: currentSession } } = await supabase.auth.getSession();

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: newUser.email,
        password: newUser.password,
        options: {
          data: {
            full_name: newUser.full_name,
          },
        },
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('No user created');

      const { error: profileError } = await supabase
        .from('profiles')
        .insert([{
          id: authData.user.id,
          email: newUser.email,
          full_name: newUser.full_name,
          role: newUser.role,
        }]);

      if (profileError) throw profileError;

      if (newUser.role === 'buyer' && newUser.apartmentIds.length > 0) {
        const assignments = newUser.apartmentIds.map(aptId => ({
          user_id: authData.user.id,
          apartment_id: aptId,
        }));

        const { error: assignError } = await supabase
          .from('user_apartments')
          .insert(assignments);

        if (assignError) throw assignError;
      }

      if (currentSession) {
        await supabase.auth.setSession({
          access_token: currentSession.access_token,
          refresh_token: currentSession.refresh_token,
        });
      }

      setNewUser({
        email: '',
        password: '',
        full_name: '',
        role: 'buyer',
        apartmentIds: [],
      });
      setShowCreateForm(false);
      fetchData();

      alert('User created successfully!');
    } catch (error: any) {
      console.error('Error creating user:', error);
      alert(`Error: ${error.message}`);
    }
  };

  const handleUpdateUserRole = async (userId: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          role: editingData.role,
        })
        .eq('id', userId);

      if (error) throw error;

      setEditingUserId(null);
      setEditingData({});
      fetchData();
    } catch (error: any) {
      console.error('Error updating user:', error);
      alert(`Error: ${error.message}`);
    }
  };

  const handleUpdateApartments = async (userId: string) => {
    try {
      await supabase
        .from('user_apartments')
        .delete()
        .eq('user_id', userId);

      if (editingData.apartmentIds && editingData.apartmentIds.length > 0) {
        const assignments = editingData.apartmentIds.map(aptId => ({
          user_id: userId,
          apartment_id: aptId,
        }));

        const { error: assignError } = await supabase
          .from('user_apartments')
          .insert(assignments);

        if (assignError) throw assignError;
      }

      setShowEditApartments(false);
      setEditingUserId(null);
      setEditingData({});
      fetchData();
    } catch (error: any) {
      console.error('Error updating apartments:', error);
      alert(`Error: ${error.message}`);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      await supabase
        .from('user_apartments')
        .delete()
        .eq('user_id', userId);

      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId);

      if (error) throw error;

      fetchData();
      alert('User deleted successfully');
    } catch (error: any) {
      console.error('Error deleting user:', error);
      alert(`Error: ${error.message}`);
    }
  };

  const toggleApartmentSelection = (apartmentId: string, isNewUser: boolean = false) => {
    if (isNewUser) {
      setNewUser(prev => ({
        ...prev,
        apartmentIds: prev.apartmentIds.includes(apartmentId)
          ? prev.apartmentIds.filter(id => id !== apartmentId)
          : [...prev.apartmentIds, apartmentId]
      }));
    } else {
      setEditingData(prev => {
        const currentIds = prev.apartmentIds || [];
        return {
          ...prev,
          apartmentIds: currentIds.includes(apartmentId)
            ? currentIds.filter(id => id !== apartmentId)
            : [...currentIds, apartmentId]
        };
      });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-gray-600">Loading users...</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold text-gray-800">{t('admin.users')}</h2>
        <button
          onClick={() => setShowCreateForm(true)}
          className="inline-flex items-center px-4 py-2.5 bg-[#8D784A] text-white font-medium rounded-lg hover:bg-[#6b5d3a] transition-colors"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          {t('admin.addUser')}
        </button>
      </div>

      {showCreateForm && (
        <div className="mb-8 bg-gray-50 rounded-xl p-6 border border-gray-200">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">{t('admin.createNewUser')}</h3>
            <button
              onClick={() => setShowCreateForm(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('admin.fullName')} *
              </label>
              <input
                type="text"
                value={newUser.full_name}
                onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
                placeholder="John Doe"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('admin.email')} *
              </label>
              <input
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
                placeholder="user@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('admin.password')} *
              </label>
              <input
                type="password"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
                placeholder="Minimum 6 characters"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('admin.role')} *
              </label>
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value as any })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
              >
                <option value="buyer">{t('admin.buyer')}</option>
                <option value="admin">{t('admin.adminRole')}</option>
                <option value="viewer">{t('admin.viewer')}</option>
              </select>
            </div>

            {newUser.role === 'buyer' && (
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  {t('admin.assignApartments')} (Select one or more)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-h-60 overflow-y-auto p-3 border border-gray-200 rounded-lg bg-white">
                  {apartments.map((apt) => {
                    const building = buildings.find(b => b.id === apt.building_id);
                    const isSelected = newUser.apartmentIds.includes(apt.id);
                    return (
                      <button
                        key={apt.id}
                        type="button"
                        onClick={() => toggleApartmentSelection(apt.id, true)}
                        className={`p-3 rounded-lg border-2 transition-all text-left ${
                          isSelected
                            ? 'border-[#8D784A] bg-[#F5F1EA]'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="font-medium text-sm">{building?.name}</div>
                        <div className="text-xs text-gray-600">Apt {apt.apartment_number}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-4 mt-6">
            <button
              onClick={() => setShowCreateForm(false)}
              className="px-6 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
            >
              {t('admin.cancel', 'Cancel')}
            </button>
            <button
              onClick={handleCreateUser}
              className="px-6 py-2.5 bg-[#8D784A] text-white font-medium rounded-lg hover:bg-[#6b5d3a]"
            >
              {t('admin.createUser')}
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('admin.name')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('admin.email')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('admin.role')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('admin.apartmentsColumn')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('admin.actions')}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map((user) => (
              <tr key={user.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{user.full_name || 'N/A'}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{user.email}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {editingUserId === user.id && !showEditApartments ? (
                    <select
                      value={editingData.role || user.role}
                      onChange={(e) => setEditingData({ ...editingData, role: e.target.value })}
                      className="text-sm border border-gray-300 rounded px-2 py-1"
                    >
                      <option value="buyer">{t('admin.buyer')}</option>
                      <option value="admin">{t('admin.adminRole')}</option>
                      <option value="viewer">{t('admin.viewer')}</option>
                    </select>
                  ) : (
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      user.role === 'admin'
                        ? 'bg-red-100 text-red-800'
                        : user.role === 'viewer'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {user.role === 'admin' ? t('admin.adminRole') :
                       user.role === 'viewer' ? t('admin.viewer') : t('admin.buyer')}
                    </span>
                  )}
                </td>
                <td className="px-6 py-4">
                  {showEditApartments && editingUserId === user.id ? (
                    <div className="max-w-md">
                      <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto p-2 border border-gray-200 rounded-lg bg-gray-50">
                        {apartments.map((apt) => {
                          const building = buildings.find(b => b.id === apt.building_id);
                          const isSelected = (editingData.apartmentIds || []).includes(apt.id);
                          return (
                            <button
                              key={apt.id}
                              type="button"
                              onClick={() => toggleApartmentSelection(apt.id, false)}
                              className={`p-2 rounded border text-xs ${
                                isSelected
                                  ? 'border-[#8D784A] bg-[#F5F1EA]'
                                  : 'border-gray-200 hover:border-gray-300'
                              }`}
                            >
                              <div className="font-medium">{building?.name}</div>
                              <div className="text-gray-600">#{apt.apartment_number}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : user.apartments.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {user.apartments.map((apt) => (
                        <span key={apt.id} className="inline-flex items-center px-2 py-1 bg-gray-100 rounded text-xs">
                          <Building className="w-3 h-3 mr-1 text-gray-500" />
                          {apt.building.name}, #{apt.apartment_number}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-sm text-gray-500">Not assigned</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {editingUserId === user.id ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          if (showEditApartments) {
                            handleUpdateApartments(user.id);
                          } else {
                            handleUpdateUserRole(user.id);
                          }
                        }}
                        className="text-green-600 hover:text-green-900"
                        title="Save"
                      >
                        <Save className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setEditingUserId(null);
                          setEditingData({});
                          setShowEditApartments(false);
                        }}
                        className="text-gray-600 hover:text-gray-900"
                        title="Cancel"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingUserId(user.id);
                          setEditingData({
                            role: user.role,
                          });
                          setShowEditApartments(false);
                        }}
                        className="text-blue-600 hover:text-blue-900"
                        title="Edit Role"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setEditingUserId(user.id);
                          setEditingData({
                            apartmentIds: user.apartments.map(a => a.id),
                          });
                          setShowEditApartments(true);
                        }}
                        className="text-[#8D784A] hover:text-[#6b5d3a]"
                        title="Manage Apartments"
                      >
                        <Home className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="text-red-600 hover:text-red-900"
                        title="Delete User"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
