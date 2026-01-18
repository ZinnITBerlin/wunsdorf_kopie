import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { UserPlus, Trash2, Edit, Save, X, Building, Home } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { Database } from '../lib/database.types';

type Profile = Database['public']['Tables']['profiles']['Row'];
type Apartment = Database['public']['Tables']['apartments']['Row'];
type BuildingType = Database['public']['Tables']['buildings']['Row'];

export function UserManagement() {
  const { t } = useLanguage();
  const [users, setUsers] = useState<(Profile & { apartment?: Apartment & { building?: BuildingType } })[]>([]);
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [buildings, setBuildings] = useState<BuildingType[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingData, setEditingData] = useState<{ role?: string; apartment_id?: string | null }>({});
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newUser, setNewUser] = useState({
    email: '',
    password: '',
    full_name: '',
    role: 'buyer' as 'buyer' | 'admin' | 'viewer',
    apartment_id: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch users with their apartment and building info
      const { data: usersData, error: usersError } = await supabase
        .from('profiles')
        .select('*, apartment:apartments(*, building:buildings(*))');
        
      if (usersError) throw usersError;
      setUsers(usersData || []);
      
      // Fetch all apartments for assignment
      const { data: apartmentsData, error: aptError } = await supabase
        .from('apartments')
        .select('*')
        .order('apartment_number');
        
      if (aptError) throw aptError;
      setApartments(apartmentsData || []);
      
      // Fetch buildings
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
      // First create auth user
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
      
      // Create profile with role
      const { error: profileError } = await supabase
        .from('profiles')
        .insert([{
          id: authData.user.id,
          email: newUser.email,
          full_name: newUser.full_name,
          role: newUser.role,
          apartment_id: newUser.apartment_id || null,
        }]);
        
      if (profileError) throw profileError;
      
      // Reset form and refresh
      setNewUser({
        email: '',
        password: '',
        full_name: '',
        role: 'buyer',
        apartment_id: '',
      });
      setShowCreateForm(false);
      fetchData();
      
      alert('User created successfully! They will receive an email to confirm their account.');
    } catch (error: any) {
      console.error('Error creating user:', error);
      alert(`Error: ${error.message}`);
    }
  };

  const handleUpdateUser = async (userId: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          role: editingData.role,
          apartment_id: editingData.apartment_id,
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

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }
    
    try {
      // First delete from auth (you might need a Supabase Edge Function for this)
      // For now, just delete the profile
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

  const getBuildingName = (buildingId: string) => {
    const building = buildings.find(b => b.id === buildingId);
    return building?.name || 'Unknown';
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
          className="inline-flex items-center px-4 py-2.5 bg-[#8D784A] text-white font-medium rounded-lg hover:bg-[#005a7a] transition-colors"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          {t('admin.addUser')}
        </button>
      </div>

      {/* Create User Form */}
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
                {t('admin.fullName')}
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
                {t('admin.email')}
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
                {t('admin.password')}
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
                {t('admin.role')}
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
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('admin.assignApartments')}
                </label>
                <select
                  value={newUser.apartment_id}
                  onChange={(e) => setNewUser({ ...newUser, apartment_id: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent"
                >
                  <option value="">{t('admin.selectApartment')}</option>
                  {apartments.map((apt) => {
                    const building = buildings.find(b => b.id === apt.building_id);
                    return (
                      <option key={apt.id} value={apt.id}>
                        Building {building?.name || 'Unknown'}, Apartment {apt.apartment_number}
                      </option>
                    );
                  })}
                </select>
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
              className="px-6 py-2.5 bg-[#8D784A] text-white font-medium rounded-lg hover:bg-[#005a7a]"
            >
              {t('admin.createUser')}
            </button>
          </div>
        </div>
      )}

      {/* Users Table */}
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
                  <div className="text-sm font-medium text-gray-900">{user.full_name}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{user.email}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {editingUserId === user.id ? (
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
                        ? 'bg-purple-100 text-purple-800'
                        : user.role === 'viewer'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {user.role === 'admin' ? t('admin.adminRole') :
                       user.role === 'viewer' ? t('admin.viewer') : t('admin.buyer')}
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {editingUserId === user.id ? (
                    <select
                      value={editingData.apartment_id !== undefined ? editingData.apartment_id : user.apartment_id || ''}
                      onChange={(e) => setEditingData({ ...editingData, apartment_id: e.target.value || null })}
                      className="text-sm border border-gray-300 rounded px-2 py-1"
                    >
                      <option value="">None</option>
                      {apartments.map((apt) => {
                        const building = buildings.find(b => b.id === apt.building_id);
                        return (
                          <option key={apt.id} value={apt.id}>
                            Building {building?.name || 'Unknown'}, Apt {apt.apartment_number}
                          </option>
                        );
                      })}
                    </select>
                  ) : user.apartment ? (
                    <div className="flex items-center gap-2">
                      <Building className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-900">
                        {user.apartment.building?.name || 'Unknown'}, Apt {user.apartment.apartment_number}
                      </span>
                    </div>
                  ) : (
                    <span className="text-sm text-gray-500">Not assigned</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {editingUserId === user.id ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateUser(user.id)}
                        className="text-green-600 hover:text-green-900"
                      >
                        <Save className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setEditingUserId(null);
                          setEditingData({});
                        }}
                        className="text-gray-600 hover:text-gray-900"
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
                            apartment_id: user.apartment_id,
                          });
                        }}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="text-red-600 hover:text-red-900"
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
