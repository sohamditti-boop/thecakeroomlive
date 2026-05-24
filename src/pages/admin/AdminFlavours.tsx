import { useState, useEffect } from 'react';
import { db, storage } from '@/lib/firebase';
import { collection, getDocs, doc, updateDoc, deleteDoc, addDoc, query } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { fixImageUrl } from '@/lib/utils';
import type { Flavor } from '@/data/types';
import { Plus, Trash2, Edit2, Loader2, Image as ImageIcon, X, Save, Star, Upload } from 'lucide-react';

const AdminFlavours = () => {
  const [flavours, setFlavours] = useState<Flavor[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Flavor | null>(null);
  
  // Form State
  const [formData, setFormData] = useState<Partial<Flavor>>({
    name: '',
    group_name: 'Everyday Classics',
    is_active: true,
    is_popular: false,
  });

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  // Bulk Upload State
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');



  const fetchFlavours = async () => {
    try {
      setLoading(true);
      const q = query(collection(db, 'flavors'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() })) as Flavor[];
      data.sort((a, b) => {
        if (a.group_name === b.group_name) return (a.name || '').localeCompare(b.name || '');
        return (a.group_name || '').localeCompare(b.group_name || '');
      });

      setFlavours(data);
    } catch (error) {
      console.error('Error fetching flavours:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlavours();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      group_name: 'Everyday Classics',
      is_active: true,
      is_popular: false,
    });
    setPhotoPreview(null);
    setPhotoFile(null);
    setIsModalOpen(true);
  };

  const openEditModal = async (item: Flavor) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      group_name: item.group_name,
      is_active: item.is_active,
      is_popular: item.is_popular || false,
    });
    setPhotoPreview(item.image_url || null);
    setPhotoFile(null);

    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;
    
    try {
      await deleteDoc(doc(db, 'flavors', id));
      setFlavours(prev => prev.filter(f => f.id !== id));
    } catch (error) {
      console.error('Error deleting flavour:', error);
      alert('Failed to delete flavour');
    }
  };

  const toggleActive = async (id: string, currentStatus: boolean, field: 'is_active' | 'is_popular' = 'is_active') => {
    try {
      await updateDoc(doc(db, 'flavors', id), { [field]: !currentStatus });
      setFlavours(prev => prev.map(f => 
        f.id === id ? { ...f, [field]: !currentStatus } : f
      ));
    } catch (error) {
      console.error(`Error toggling ${field}:`, error);
      alert('Failed to update status');
    }
  };

  // Image Upload Logic
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    handleIncomingFile(file);
  };

  const handleIncomingFile = (file?: File) => {
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setPhotoPreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let finalImageUrl = editingItem?.image_url || null;

      if (photoFile) {
        const fileName = `flavour-${Date.now()}-${Math.random().toString(36).substring(7)}`;
        const storageRef = ref(storage, `gallery/flavours/${fileName}`);
        await uploadBytes(storageRef, photoFile);
        finalImageUrl = await getDownloadURL(storageRef);
      }

      const id = formData.name?.toLowerCase().replace(/[^a-z0-9]/g, '-');
      
      const payload = {
          id: editingItem?.id || id,
          name: formData.name,
          group_name: formData.group_name,
          is_active: formData.is_active,
          is_popular: formData.is_popular,
          image_url: finalImageUrl
      };

      if (editingItem) {
        await updateDoc(doc(db, 'flavors', editingItem.id), payload);
      } else {
        await addDoc(collection(db, 'flavors'), payload);
      }



      await fetchFlavours();
      setIsModalOpen(false);

    } catch (error) {
      console.error('Submission error:', error);
      alert((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const lines = bulkText.split('\n').map(l => l.trim()).filter(Boolean);
      
      const flavorPromises = lines.map(async line => {
        const parts = line.split(',');
        const name = parts[0]?.trim();
        if (!name) return;

        let group_name = 'Everyday Classics';
        if (parts[1] && parts[1].trim()) {
            const rawGroup = parts[1].trim();
            const matchedGroup = groups.find(g => g.toLowerCase() === rawGroup.toLowerCase());
            group_name = matchedGroup || rawGroup;
        }

        const id = name.toLowerCase().replace(/[^a-z0-9]/g, '-');
        const payload = { id, name, group_name, is_active: true, is_popular: false, image_url: null };

        const docRef = await addDoc(collection(db, 'flavors'), payload);

        // Upload Prices if provided
        const sizes = ['bento', 'mini', 'half_kg', 'one_kg'];
        const cities = ['barbil', 'bhubaneswar']; // apply globally for both cities
        const pricePromises: Promise<any>[] = [];

        for (let i = 0; i < sizes.length; i++) {
          const price = parseInt(parts[2 + i]?.trim() || '');
          if (price && !isNaN(price)) {
            cities.forEach(city => {
              pricePromises.push(addDoc(collection(db, 'flavor_prices'), {
                flavour_id: docRef.id,
                city,
                size: sizes[i],
                price
              }));
            });
          }
        }
        await Promise.all(pricePromises);
      });

      await Promise.all(flavorPromises);
      await fetchFlavours();
      setIsBulkModalOpen(false);
      setBulkText('');
      alert(`Successfully added ${lines.length} flavours!`);
    } catch (error) {
      console.error('Bulk submission error:', error);
      alert('Failed to upload flavours in bulk');
    } finally {
      setLoading(false);
    }
  };

  const groups = [
    'Everyday Classics',
    'Speciality Cakes',
    'Seasonal Cakes',
    'Exotic Cakes',
    'The Cake Room Special'
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Flavour Management</h2>
          <p className="text-gray-500">Manage cake flavours, dynamic pricing lists, and product images.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsBulkModalOpen(true)}
            className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors flex items-center gap-2 shadow-sm"
          >
            <Upload className="w-5 h-5" />
            Bulk Upload
          </button>
          <button
            onClick={openAddModal}
            className="bg-[#FF4081] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#F50057] transition-colors flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-5 h-5" />
            Add Flavour
          </button>
        </div>
      </div>

      {loading && !isModalOpen ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-pink-500" />
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="p-4 text-sm font-semibold text-gray-600">Image</th>
                  <th className="p-4 text-sm font-semibold text-gray-600">Flavour Name</th>
                  <th className="p-4 text-sm font-semibold text-gray-600">Group</th>
                  <th className="p-4 text-sm font-semibold text-gray-600">Popular</th>
                  <th className="p-4 text-sm font-semibold text-gray-600">Status</th>
                  <th className="p-4 text-sm font-semibold text-gray-600 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {flavours.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-500">
                      No flavours found. Add one to get started!
                    </td>
                  </tr>
                ) : (
                  flavours.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4">
                        <div className="w-12 h-12 rounded-lg overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center">
                          {item.image_url ? (
                            <img src={fixImageUrl(item.image_url)} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <ImageIcon className="w-5 h-5 text-gray-300" />
                          )}
                        </div>
                      </td>
                      <td className="p-4 font-medium text-gray-900">{item.name}</td>
                      <td className="p-4">
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-pink-50 text-pink-700">
                          {item.group_name}
                        </span>
                      </td>
                      <td className="p-4">
                        <button 
                          onClick={() => toggleActive(item.id, item.is_popular || false, 'is_popular')}
                          className={`p-1.5 rounded-full transition-colors ${item.is_popular ? 'bg-amber-100 text-amber-500' : 'bg-gray-100 text-gray-400 hover:text-amber-500'}`}
                        >
                          <Star className={`w-4 h-4 ${item.is_popular ? 'fill-current' : ''}`} />
                        </button>
                      </td>
                      <td className="p-4">
                        <button 
                          onClick={() => toggleActive(item.id, item.is_active, 'is_active')}
                          className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${item.is_active ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'}`}
                        >
                          {item.is_active ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button 
                          onClick={() => openEditModal(item)}
                          className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(item.id, item.name)}
                          className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">{editingItem ? 'Edit Flavour' : 'Add New Flavour'}</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
                {/* Left Col: Core Details */}
                <div className="space-y-4">
                  {/* Image Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Flavour Image</label>
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:bg-gray-50 transition-colors cursor-pointer relative overflow-hidden h-40 flex flex-col items-center justify-center">
                      <label className="cursor-pointer flex flex-col items-center justify-center w-full h-full">
                        {photoPreview ? (
                          <div className="absolute inset-0 w-full h-full object-cover">
                             <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                             <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                <span className="text-white font-semibold">Change Image</span>
                             </div>
                          </div>
                        ) : (
                          <>
                            <ImageIcon className="w-8 h-8 text-gray-400 mb-2" />
                            <span className="text-sm font-medium text-gray-600">Click to upload image</span>
                          </>
                        )}
                        <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Flavour Name *</label>
                    <input 
                      required
                      type="text" 
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none"
                      placeholder="e.g. Creamy Vanilla"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Group *</label>
                    <select 
                      value={formData.group_name}
                      onChange={e => setFormData({ ...formData, group_name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none bg-white font-medium"
                    >
                      {groups.map(g => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="flex gap-4">
                    <div className="flex items-center gap-2">
                       <input 
                          type="checkbox" 
                          id="isActive"
                          checked={formData.is_active}
                          onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
                          className="w-4 h-4 text-pink-500 focus:ring-pink-500 border-gray-300 rounded"
                       />
                       <label htmlFor="isActive" className="text-sm font-medium text-gray-700">Active</label>
                    </div>
                    <div className="flex items-center gap-2">
                       <input 
                          type="checkbox" 
                          id="isPopular"
                          checked={formData.is_popular}
                          onChange={e => setFormData({ ...formData, is_popular: e.target.checked })}
                          className="w-4 h-4 text-pink-500 focus:ring-pink-500 border-gray-300 rounded"
                       />
                       <label htmlFor="isPopular" className="text-sm font-medium text-gray-700 flex items-center gap-1">Popular Bestseller <Star className="w-3 h-3 fill-amber-500 text-amber-500" /></label>
                    </div>
                  </div>
                </div>


              </div>

              <div className="flex gap-3 pt-6 border-t border-gray-100">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="w-32 py-2.5 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors border"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 bg-[#FF4081] text-white font-bold rounded-lg hover:bg-[#F50057] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {editingItem ? 'Save All Changes' : 'Create Flavour'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {isBulkModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">Bulk Add Flavours</h3>
              <button type="button" onClick={() => setIsBulkModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBulkSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Paste Flavours (One per line)
                </label>
                <div className="text-sm text-gray-600 mb-3 bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <p className="font-medium mb-1">Format: <code className="bg-white px-1 py-0.5 rounded border text-pink-600">Flavour Name, Group Name, Bento Price, Mini Price, Half Kg Price, 1 Kg Price</code></p>
                  <ul className="list-disc pl-5 text-gray-500 space-y-1">
                    <li>Group Name and Prices are optional. Leave empty spaces between commas to skip prices.</li>
                    <li>If Group Name is missing or empty, defaults to <b>Everyday Classics</b>.</li>
                    <li>Prices will automatically be mapped to Barbil and Bhubaneswar locations.</li>
                  </ul>
                  <p className="mt-2 font-medium text-gray-500">Examples:</p>
                  <pre className="mt-1 text-gray-700 bg-white border border-gray-200 p-2 rounded text-xs whitespace-pre-wrap">
Chocolate Truffle, Everyday Classics, 220, 250, 370, 700
Red Velvet, Speciality Cakes, 250, , 450, 850
Strawberry, , , , 350, 650
Vanilla
                  </pre>
                </div>
                <textarea 
                  required
                  rows={8}
                  value={bulkText}
                  onChange={e => setBulkText(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none font-mono text-sm"
                  placeholder="Paste your flavours here..."
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button 
                  type="button" 
                  onClick={() => setIsBulkModalOpen(false)}
                  className="w-32 py-2.5 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors border"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={loading || !bulkText.trim()}
                  className="flex-1 py-2.5 bg-[#FF4081] text-white font-bold rounded-lg hover:bg-[#F50057] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  Upload Flavours
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFlavours;
