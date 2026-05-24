import { useState, useEffect } from 'react';
import { db, storage } from '@/lib/firebase';
import { collection, getDocs, doc, updateDoc, deleteDoc, setDoc, query, orderBy } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { fixImageUrl } from '@/lib/utils';
import type { Decorative } from '@/data/types';
import { Plus, Trash2, Edit2, Loader2, Image as ImageIcon, X } from 'lucide-react';

const AdminDecoratives = () => {
  const [decoratives, setDecoratives] = useState<Decorative[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Decorative | null>(null);
  
  // Form State
  const [formData, setFormData] = useState<Partial<Decorative>>({
    name: '',
    type: 'fixed',
    base_price: 0,
    prices: [],
    is_active: true,
  });
  
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  
  // Dynamic ranges
  const [rangePricesInput, setRangePricesInput] = useState<string>('');

  const fetchDecoratives = async () => {
    try {
      setLoading(true);
      const q = query(collection(db, 'decoratives'), orderBy('created_at', 'desc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() }));

      setDecoratives(data as Decorative[] || []);
    } catch (error) {
      console.error('Error fetching decoratives:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDecoratives();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      type: 'fixed',
      base_price: 0,
      prices: [],
      is_active: true,
    });
    setRangePricesInput('');
    setPhotoPreview(null);
    setPhotoFile(null);
    setIsModalOpen(true);
  };

  const openEditModal = (item: Decorative) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      type: item.type,
      base_price: item.base_price || 0,
      prices: item.prices || [],
      is_active: item.is_active,
    });
    setRangePricesInput(item.prices ? item.prices.join(', ') : '');
    setPhotoPreview(item.image);
    setPhotoFile(null);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;
    
    try {
      await deleteDoc(doc(db, 'decoratives', id));
      setDecoratives(prev => prev.filter(d => d.id !== id));
    } catch (error) {
      console.error('Error deleting decorative:', error);
      alert('Failed to delete decorative');
    }
  };

  const toggleActive = async (id: string, currentStatus: boolean) => {
    try {
      await updateDoc(doc(db, 'decoratives', id), { is_active: !currentStatus });
      setDecoratives(prev => prev.map(d => 
        d.id === id ? { ...d, is_active: !currentStatus } : d
      ));
    } catch (error) {
      console.error('Error toggling active status:', error);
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

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) {
           handleIncomingFile(file);
        }
        break; 
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let finalImageUrl = editingItem?.image || '';

      if (photoFile) {
        const fileName = `decorative-${Date.now()}-${Math.random().toString(36).substring(7)}`;
        const storageRef = ref(storage, `gallery/decoratives/${fileName}`);
        await uploadBytes(storageRef, photoFile);
        finalImageUrl = await getDownloadURL(storageRef);
      }

      if (!finalImageUrl) {
        throw new Error("An image is required!");
      }

      // Parse range prices
      let parsedPrices: number[] = [];
      if (formData.type === 'range') {
         parsedPrices = rangePricesInput.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
         if (parsedPrices.length === 0) {
             throw new Error("Range type requires at least one valid price");
         }
      }

      const payload = {
          name: formData.name,
          image: finalImageUrl,
          type: formData.type,
          base_price: formData.type === 'fixed' ? formData.base_price : null,
          prices: formData.type === 'range' ? parsedPrices : null,
          is_active: formData.is_active
      };

      if (editingItem) {
        await updateDoc(doc(db, 'decoratives', editingItem.id), payload);
      } else {
        const newDocRef = doc(collection(db, 'decoratives'));
        await setDoc(newDocRef, { ...payload, created_at: new Date().toISOString() });
      }

      await fetchDecoratives();
      setIsModalOpen(false);

    } catch (error) {
      console.error('Submission error:', error);
      alert((error as Error).message);
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Decoratives Management</h2>
          <p className="text-gray-500">Manage upsell items shown after location selection.</p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-[#FF4081] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#F50057] transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Add Item
        </button>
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
                  <th className="p-4 text-sm font-semibold text-gray-600">Name</th>
                  <th className="p-4 text-sm font-semibold text-gray-600">Type</th>
                  <th className="p-4 text-sm font-semibold text-gray-600">Pricing</th>
                  <th className="p-4 text-sm font-semibold text-gray-600">Status</th>
                  <th className="p-4 text-sm font-semibold text-gray-600 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {decoratives.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-500">
                      No decoratives found. Add one to get started!
                    </td>
                  </tr>
                ) : (
                  decoratives.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4">
                        <div className="w-12 h-12 rounded-lg overflow-hidden border border-gray-200">
                          <img src={fixImageUrl(item.image)} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                      </td>
                      <td className="p-4 font-medium text-gray-900">{item.name}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium uppercase ${item.type === 'fixed' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                          {item.type}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-gray-600">
                        {item.type === 'fixed' ? (
                          <span className="font-semibold text-gray-900">₹{item.base_price}</span>
                        ) : (
                          <span>Options: <span className="font-semibold text-gray-900">{item.prices?.map(p => `₹${p}`).join(', ')}</span></span>
                        )}
                      </td>
                      <td className="p-4">
                        <button 
                          onClick={() => toggleActive(item.id, item.is_active)}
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
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">{editingItem ? 'Edit Decorative' : 'Add New Decorative'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Item Image *</label>
                <div 
                  className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:bg-gray-50 transition-colors cursor-pointer relative"
                  onPaste={handlePaste}
                  tabIndex={0}
                >
                  <label className="cursor-pointer flex flex-col items-center justify-center min-h-[120px]">
                    {photoPreview ? (
                      <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-gray-200">
                         <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                         <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100">
                            <span className="text-white text-xs font-semibold">Change</span>
                         </div>
                      </div>
                    ) : (
                      <>
                        <ImageIcon className="w-8 h-8 text-gray-400 mb-2" />
                        <span className="text-sm font-medium text-gray-600">Click to upload</span>
                        <span className="text-xs text-gray-400 mt-1">or Paste (Ctrl+V) an image here</span>
                      </>
                    )}
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Item Name *</label>
                <input 
                  required
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none"
                  placeholder="e.g. Birthday Cap"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pricing Type *</label>
                <select 
                  value={formData.type}
                  onChange={e => setFormData({ ...formData, type: e.target.value as 'fixed' | 'range' })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none bg-white"
                >
                  <option value="fixed">Fixed Price (User selects quantity)</option>
                  <option value="range">Range Options (User selects size/variant price)</option>
                </select>
              </div>

              {formData.type === 'fixed' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Base Price (₹) *</label>
                  <input 
                    required
                    type="number" 
                    min="1"
                    value={formData.base_price || ''}
                    onChange={e => setFormData({ ...formData, base_price: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none"
                    placeholder="e.g. 50"
                  />
                  <p className="text-xs text-gray-500 mt-1">Users will be able to add multiple quantities of this price.</p>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price Options (₹) *</label>
                  <input 
                    required
                    type="text" 
                    value={rangePricesInput}
                    onChange={e => setRangePricesInput(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none"
                    placeholder="e.g. 15, 20, 30, 40"
                  />
                  <p className="text-xs text-gray-500 mt-1">Enter a comma-separated list of available prices.</p>
                </div>
              )}

              <div className="flex items-center gap-2 mt-4">
                 <input 
                    type="checkbox" 
                    id="isActive"
                    checked={formData.is_active}
                    onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
                    className="w-4 h-4 text-pink-500 focus:ring-pink-500 border-gray-300 rounded"
                 />
                 <label htmlFor="isActive" className="text-sm font-medium text-gray-700">Set as Active immediately</label>
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-100 mt-6">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 bg-[#FF4081] text-white font-bold rounded-lg hover:bg-[#F50057] transition-colors disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Item'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDecoratives;


