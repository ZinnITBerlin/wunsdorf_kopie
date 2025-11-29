import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';
import { Save, X, Edit2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

type Apartment = Database['public']['Tables']['apartments']['Row'];
type Building = Database['public']['Tables']['buildings']['Row'];

interface ApartmentWithBuilding extends Apartment {
  building: Building;
}

export function ApartmentManager() {
  const { t } = useLanguage();
  const [apartments, setApartments] = useState<ApartmentWithBuilding[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<Apartment>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApartments();
  }, []);

  const fetchApartments = async () => {
    const { data, error } = await supabase
      .from('apartments')
      .select('*, building:buildings(*)')
      .order('haus')
      .order('apartment_number');

    if (error) {
      console.error('Error fetching apartments:', error);
    } else if (data) {
      setApartments(data as ApartmentWithBuilding[]);
    }
    setLoading(false);
  };

  const startEdit = (apartment: ApartmentWithBuilding) => {
    setEditingId(apartment.id);
    setEditData(apartment);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  const handleInputChange = (field: keyof Apartment, value: string) => {
    let processedValue: string | number | boolean = value;

    if (field === 'wohnflache' || field.includes('_area')) {
      processedValue = value.replace(',', '.');
    }

    setEditData({ ...editData, [field]: processedValue });
  };

  const saveEdit = async () => {
    if (!editingId) return;

    const updateData: any = { ...editData };
    delete updateData.id;
    delete updateData.building;
    delete updateData.building_id;
    delete updateData.created_at;
    delete updateData.buyer_id;

    const { error } = await supabase
      .from('apartments')
      .update(updateData)
      .eq('id', editingId);

    if (error) {
      alert('Error updating apartment: ' + error.message);
      console.error('Error:', error);
    } else {
      alert('Apartment updated successfully');
      setEditingId(null);
      setEditData({});
      fetchApartments();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#8D784A] border-t-transparent"></div>
      </div>
    );
  }

  const haus13Apartments = apartments.filter(apt => apt.haus === 13);

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-[#CCBBA1] p-8">
      <h2 className="text-2xl font-bold text-[#8D784A] mb-8">Manage Apartments - Haus 13</h2>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#CCBBA1]/10 border-b-2 border-[#CCBBA1]">
            <tr>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Wohnung Nr.</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Haus</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Etage</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Anzahl Zimmer</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Wohnfläche (m²)</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Wohnen/Küche</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Wohnen/Essen</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Küche</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Zimmer</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Zimmer 2</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Flur (Diele)</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Bad</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Gäste WC</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Ankleide</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Abstellraum</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Terrasse</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Garten</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Loggia</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Dachterrasse</th>
              <th className="px-3 py-3 text-left font-semibold text-[#8D784A] whitespace-nowrap">Kellerabteil</th>
              <th className="px-3 py-3 text-center font-semibold text-[#8D784A] whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#CCBBA1]">
            {haus13Apartments.map((apartment) => {
              const isEditing = editingId === apartment.id;
              const data = isEditing ? editData : apartment;

              return (
                <tr key={apartment.id} className="hover:bg-[#CCBBA1]/5">
                  <td className="px-3 py-3">{apartment.apartment_number}</td>
                  <td className="px-3 py-3">{apartment.haus}</td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={data.etage || ''}
                        onChange={(e) => handleInputChange('etage', e.target.value)}
                        className="w-20 px-2 py-1 border border-[#CCBBA1] rounded"
                      />
                    ) : (
                      apartment.etage
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="number"
                        value={data.anzahl_zimmer || ''}
                        onChange={(e) => handleInputChange('anzahl_zimmer', e.target.value)}
                        className="w-20 px-2 py-1 border border-[#CCBBA1] rounded"
                      />
                    ) : (
                      apartment.anzahl_zimmer
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={data.wohnflache || ''}
                        onChange={(e) => handleInputChange('wohnflache', e.target.value)}
                        className="w-24 px-2 py-1 border border-[#CCBBA1] rounded"
                        placeholder="00,00"
                      />
                    ) : (
                      apartment.wohnflache
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={data.wohnen_kuche_area || ''}
                        onChange={(e) => handleInputChange('wohnen_kuche_area', e.target.value)}
                        className="w-20 px-2 py-1 border border-[#CCBBA1] rounded"
                      />
                    ) : (
                      apartment.wohnen_kuche_area || '-'
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={data.wohnen_essen_area || ''}
                        onChange={(e) => handleInputChange('wohnen_essen_area', e.target.value)}
                        className="w-20 px-2 py-1 border border-[#CCBBA1] rounded"
                      />
                    ) : (
                      apartment.wohnen_essen_area || '-'
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={data.kuche_area || ''}
                        onChange={(e) => handleInputChange('kuche_area', e.target.value)}
                        className="w-20 px-2 py-1 border border-[#CCBBA1] rounded"
                      />
                    ) : (
                      apartment.kuche_area || '-'
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={data.zimmer_area || ''}
                        onChange={(e) => handleInputChange('zimmer_area', e.target.value)}
                        className="w-20 px-2 py-1 border border-[#CCBBA1] rounded"
                      />
                    ) : (
                      apartment.zimmer_area || '-'
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={data.zimmer_2_area || ''}
                        onChange={(e) => handleInputChange('zimmer_2_area', e.target.value)}
                        className="w-20 px-2 py-1 border border-[#CCBBA1] rounded"
                      />
                    ) : (
                      apartment.zimmer_2_area || '-'
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={data.flur_area || ''}
                        onChange={(e) => handleInputChange('flur_area', e.target.value)}
                        className="w-20 px-2 py-1 border border-[#CCBBA1] rounded"
                      />
                    ) : (
                      apartment.flur_area || '-'
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={data.bad_area || ''}
                        onChange={(e) => handleInputChange('bad_area', e.target.value)}
                        className="w-20 px-2 py-1 border border-[#CCBBA1] rounded"
                      />
                    ) : (
                      apartment.bad_area || '-'
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={data.gaeste_wc_area || ''}
                        onChange={(e) => handleInputChange('gaeste_wc_area', e.target.value)}
                        className="w-20 px-2 py-1 border border-[#CCBBA1] rounded"
                      />
                    ) : (
                      apartment.gaeste_wc_area || '-'
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={data.ankleide_area || ''}
                        onChange={(e) => handleInputChange('ankleide_area', e.target.value)}
                        className="w-20 px-2 py-1 border border-[#CCBBA1] rounded"
                      />
                    ) : (
                      apartment.ankleide_area || '-'
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={data.abstellraum_area || ''}
                        onChange={(e) => handleInputChange('abstellraum_area', e.target.value)}
                        className="w-20 px-2 py-1 border border-[#CCBBA1] rounded"
                      />
                    ) : (
                      apartment.abstellraum_area || '-'
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={data.terrasse_area || ''}
                        onChange={(e) => handleInputChange('terrasse_area', e.target.value)}
                        className="w-20 px-2 py-1 border border-[#CCBBA1] rounded"
                      />
                    ) : (
                      apartment.terrasse_area || '-'
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={data.garten_area || ''}
                        onChange={(e) => handleInputChange('garten_area', e.target.value)}
                        className="w-20 px-2 py-1 border border-[#CCBBA1] rounded"
                      />
                    ) : (
                      apartment.garten_area || '-'
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={data.loggia_area || ''}
                        onChange={(e) => handleInputChange('loggia_area', e.target.value)}
                        className="w-20 px-2 py-1 border border-[#CCBBA1] rounded"
                      />
                    ) : (
                      apartment.loggia_area || '-'
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={data.dachterrasse_area || ''}
                        onChange={(e) => handleInputChange('dachterrasse_area', e.target.value)}
                        className="w-20 px-2 py-1 border border-[#CCBBA1] rounded"
                      />
                    ) : (
                      apartment.dachterrasse_area || '-'
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="text"
                        value={data.kellerabteil_area || ''}
                        onChange={(e) => handleInputChange('kellerabteil_area', e.target.value)}
                        className="w-20 px-2 py-1 border border-[#CCBBA1] rounded"
                      />
                    ) : (
                      apartment.kellerabteil_area || '-'
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={saveEdit}
                          className="p-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                          title="Save"
                        >
                          <Save className="w-4 h-4" />
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="p-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                          title="Cancel"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex justify-center">
                        <button
                          onClick={() => startEdit(apartment)}
                          className="p-2 bg-[#8D784A] text-white rounded hover:bg-[#6d5e3a] transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
