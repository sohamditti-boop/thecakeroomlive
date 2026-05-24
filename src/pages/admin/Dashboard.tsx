import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCategories } from '@/hooks/useCategories';
import { useProducts } from '@/context/ProductContext';
import { LogOut, Plus, Trash2, Image as ImageIcon, X, Calendar, Upload, Loader2, Save, Edit2 } from 'lucide-react';
import { fixImageUrl, cn } from '@/lib/utils';
import { db, storage } from '@/lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import type { Product } from '@/data/types';
import AdminFlavours from './AdminFlavours';
import AdminCategories from './AdminCategories';
import AdminOrders from './AdminOrders';

interface OccasionState {
  isActive: boolean;
  title: string;
  description: string;
  date: string;
  imageUrl: string;
  specialDesigns?: string[];
}

const OccasionSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [state, setState] = useState<OccasionState>({
    isActive: false,
    title: '',
    description: '',
    date: '',
    imageUrl: '',
    specialDesigns: []
  });
  
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [pendingSpecialDesigns, setPendingSpecialDesigns] = useState<string[]>([]);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const docRef = doc(db, 'store_settings', 'upcoming_occasion');
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data && data.value) {
          setState({
            ...data.value,
            specialDesigns: data.value.specialDesigns || []
          } as OccasionState);
          setPhotoPreview(data.value.imageUrl);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onload = (event) => setPhotoPreview(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSpecialDesignsPaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
            const blob = items[i].getAsFile();
            if (blob) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    if (event.target?.result) {
                        setPendingSpecialDesigns(prev => [...prev, event.target!.result as string]);
                    }
                };
                reader.readAsDataURL(blob);
            }
        }
    }
  };

  const removePendingSpecialDesign = (index: number) => {
    setPendingSpecialDesigns(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingSpecialDesign = (index: number) => {
      setState(prev => ({
          ...prev,
          specialDesigns: prev.specialDesigns?.filter((_, i) => i !== index) || []
      }));
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      let finalImageUrl = state.imageUrl;
      const newSpecialDesignsUrls: string[] = [];

      // Upload banner image if changed
      if (photoFile) {
        const fileName = `occasion-${Date.now()}-${photoFile.name.replace(/[^a-zA-Z0-9.\-_]/g, '')}`;
        const storageRef = ref(storage, `gallery/events/${fileName}`);
        await uploadBytes(storageRef, photoFile);
        finalImageUrl = await getDownloadURL(storageRef);
      }

      // Upload pending special designs
      for (let i = 0; i < pendingSpecialDesigns.length; i++) {
        const imageData = pendingSpecialDesigns[i];
        // Convert base64 to blob
        const res = await fetch(imageData);
        const blob = await res.blob();
        
        const fileName = `special-design-${Date.now()}-${i}.png`; // Simple naming
        const storageRef = ref(storage, `gallery/events/designs/${fileName}`);
        await uploadBytes(storageRef, blob, { contentType: 'image/png' });
        newSpecialDesignsUrls.push(await getDownloadURL(storageRef));
      }

      const finalState = { 
          ...state, 
          imageUrl: finalImageUrl,
          specialDesigns: [...(state.specialDesigns || []), ...newSpecialDesignsUrls]
      };

      await updateDoc(doc(db, 'store_settings', 'upcoming_occasion'), {
        value: finalState,
        updated_at: new Date().toISOString()
      });
      
      setState(finalState);
      setPhotoFile(null);
      setPendingSpecialDesigns([]);
      alert('Occasion settings saved successfully!');
    } catch (error) {
      console.error("Save failed", error);
      alert('Failed to save settings. Please verify you created the store_settings table.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-[#FF4081] animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
        <h3 className="text-xl font-bold flex items-center gap-2">
           <Calendar className="w-5 h-5 text-pink-500" /> Occasion Event
        </h3>
        <label className="flex items-center gap-3 cursor-pointer">
          <span className="text-sm font-medium text-gray-700 select-none">Show on Homepage</span>
          <div className="relative">
            <input type="checkbox" className="sr-only" checked={state.isActive} onChange={e => setState({ ...state, isActive: e.target.checked })} />
            <div className={`block w-12 h-6 rounded-full transition-colors ${state.isActive ? 'bg-green-500' : 'bg-gray-300'}`}></div>
            <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${state.isActive ? 'transform translate-x-6' : ''}`}></div>
          </div>
        </label>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Occasion Title</label>
          <input 
            type="text" 
            value={state.title}
            onChange={(e) => setState({ ...state, title: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#FF4081] outline-none" 
            placeholder="e.g. Happy Women's Day"
          />
        </div>

        <div>
           <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
           <input 
             type="date"
             value={state.date}
             onChange={(e) => setState({ ...state, date: e.target.value })}
             className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#FF4081] outline-none" 
           />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Short Description</label>
          <textarea 
            value={state.description}
            onChange={(e) => setState({ ...state, description: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#FF4081] outline-none min-h-[80px]" 
            placeholder="Celebrate with our new exclusive flavours..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Banner Image</label>
          <div 
             className={cn(
               "relative group cursor-pointer border-2 border-dashed border-gray-300 bg-gray-50 rounded-xl overflow-hidden min-h-[160px] flex items-center justify-center transition-all",
               !photoPreview && "hover:bg-gray-100"
             )}
             onClick={() => fileInputRef.current?.click()}
          >
             {photoPreview ? (
               <>
                 <img src={fixImageUrl(photoPreview)} alt="Event Banner" className="w-full h-full object-cover max-h-[300px]" />
                 <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                   <span className="text-white font-medium flex items-center gap-2"><Upload className="w-4 h-4" /> Change Image</span>
                 </div>
               </>
             ) : (
               <div className="text-gray-500 font-medium flex flex-col items-center gap-2">
                 <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                   <ImageIcon className="w-6 h-6 text-gray-400" />
                 </div>
                 <span>Click to upload event banner graphic</span>
               </div>
             )}
          </div>
          <input 
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />
        </div>

        {/* Special Designs Upload */}
        <div className="pt-6 border-t border-gray-100 mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Special Designs (Images)</label>
          <p className="text-xs text-gray-500 mb-4">Paste images here to showcase special cake designs for this occasion.</p>
          
          <div 
              className="border-2 border-dashed border-gray-300 rounded-xl p-8 mb-4 text-center hover:bg-gray-50 focus-within:ring-2 focus-within:ring-[#FF4081] focus-within:border-transparent transition-all cursor-text"
              tabIndex={0}
              onPaste={handleSpecialDesignsPaste}
          >
              <p className="text-gray-500 font-medium">Click here and press <span className="text-gray-800 border px-1 rounded">Ctrl + V</span> to paste special designs</p>
          </div>

          {(state.specialDesigns?.length || 0) > 0 || pendingSpecialDesigns.length > 0 ? (
            <div className="space-y-4">
               {/* Existing Designs */}
               {(state.specialDesigns?.length || 0) > 0 && (
                   <div>
                       <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Saved Designs</p>
                       <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                           {state.specialDesigns?.map((url, idx) => (
                               <div key={`existing-${idx}`} className="relative group aspect-square bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                                   <img src={fixImageUrl(url)} alt={`Design ${idx}`} className="w-full h-full object-cover" />
                                   <button
                                       type="button"
                                       onClick={() => removeExistingSpecialDesign(idx)}
                                       className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                                   >
                                       <Trash2 className="w-3 h-3" />
                                   </button>
                               </div>
                           ))}
                       </div>
                   </div>
               )}

               {/* Pending Designs */}
               {pendingSpecialDesigns.length > 0 && (
                   <div>
                       <div className="flex items-center justify-between mb-2">
                           <p className="text-xs font-semibold text-pink-500 uppercase">To Be Uploaded</p>
                           <button 
                               type="button"
                               onClick={() => setPendingSpecialDesigns([])}
                               className="text-xs text-gray-500 hover:text-red-500 hover:underline"
                           >
                               Clear Pending
                           </button>
                       </div>
                       <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                           {pendingSpecialDesigns.map((src, idx) => (
                               <div key={`pending-${idx}`} className="relative group aspect-square bg-pink-50 rounded-lg overflow-hidden border border-pink-200">
                                   <img src={src} alt={`Pending ${idx}`} className="w-full h-full object-cover" />
                                   <button
                                       type="button"
                                       onClick={() => removePendingSpecialDesign(idx)}
                                       className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-pink-500"
                                   >
                                       <X className="w-3 h-3" />
                                   </button>
                               </div>
                           ))}
                       </div>
                   </div>
               )}
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-8 pt-4 border-t border-gray-100 flex justify-end">
         <button 
            onClick={saveSettings}
            disabled={saving}
            className="bg-[#FF4081] hover:bg-[#F50057] text-white px-6 py-2.5 rounded-lg font-bold transition-colors flex items-center gap-2 disabled:opacity-50"
         >
           {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Occasion Settings</>}
         </button>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { categories, flavours, loading: categoriesLoading, deleteSubcategory } = useCategories();
  const { products, addProduct, deleteProduct, loading: productsLoading } = useProducts();
  
  const [activeTab, setActiveTab] = useState('all');
  const [activeSubcategory, setActiveSubcategory] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  const [pendingImages, setPendingImages] = useState<string[]>([]);
  const [newImageName, setNewImageName] = useState('');
  const [newImagePrice, setNewImagePrice] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [tempPrice, setTempPrice] = useState<number>(0);
  const [editingDesignId, setEditingDesignId] = useState<string | null>(null);
  const [tempDesignData, setTempDesignData] = useState<Partial<Product>>({});
  const { updateProduct } = useProducts();

  const [newImageWeights, setNewImageWeights] = useState<string[]>([]);
  const [newImageDescription, setNewImageDescription] = useState('');
  const [newImageActive, setNewImageActive] = useState(true);

  const REGULAR_WEIGHT_CATEGORIES = [
    { id: 'bento-mini', label: 'Bento & Mini' },
    { id: 'standard', label: '1 Kg & 1.5 Kg' },
    { id: 'multi-tier', label: 'Multi-tier Cake' }
  ];

  const filteredProducts = useMemo(() => {
    if (activeTab === 'all') return products.filter((p: Product) => p.category !== 'regular-designs');
    let filtered = products.filter((p: Product) => p.category === activeTab);
    if (activeSubcategory) {
      filtered = filtered.filter((p: Product) => p.subcategory === activeSubcategory);
    }
    return filtered;
  }, [products, activeTab, activeSubcategory]);

  // Update price when subcategory changes
  useEffect(() => {
    if (isAddModalOpen && activeSubcategory && activeTab !== 'regular-designs') {
      const flavor = flavours.find(f => f.id === activeSubcategory);
      if (flavor) {
        setNewImagePrice(flavor.base_price || 0);
      }
    }
  }, [activeSubcategory, isAddModalOpen, flavours, activeTab]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/admin');
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
            const blob = items[i].getAsFile();
            if (blob) {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const MAX_WIDTH = 1200; // Optimal max width for gallery
                    let width = img.width;
                    let height = img.height;

                    if (width > MAX_WIDTH) {
                        height = Math.round((height * MAX_WIDTH) / width);
                        width = MAX_WIDTH;
                    }

                    canvas.width = width;
                    canvas.height = height;

                    const ctx = canvas.getContext('2d');
                    if (ctx) {
                        ctx.drawImage(img, 0, 0, width, height);
                        // Compress to WebP at 80% quality (usually < 200KB)
                        const compressedDataUrl = canvas.toDataURL('image/webp', 0.8);
                        setPendingImages(prev => [...prev, compressedDataUrl]);
                    }
                };
                img.src = URL.createObjectURL(blob);
            }
        }
    }
  };

  const removePendingImage = (index: number) => {
    setPendingImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddImages = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pendingImages.length === 0) return;
    setIsUploading(true);
    try {
        for (let i = 0; i < pendingImages.length; i++) {
            const imageData = pendingImages[i];
            const name = newImageName ? `${newImageName} - ${i + 1}` : `Image ${i + 1}`;
            
            let finalImageUrl = imageData;
            const match = imageData.match(/^data:(image\/\w+);base64,(.+)$/);
            
            if (match) {
               const mimeType = match[1];
               const extension = mimeType.split('/')[1] || 'png';
               
               // Convert base64 to blob
               const res = await fetch(imageData);
               const blob = await res.blob();
               
               const fileName = `design-${Date.now()}-${i}.${extension}`;
               
               const storageRef = ref(storage, `gallery/cakes/${fileName}`);
               await uploadBytes(storageRef, blob, { contentType: mimeType });
               finalImageUrl = await getDownloadURL(storageRef);
            }

            await addProduct({
                id: '',
                price: newImagePrice,
                subcategory: activeSubcategory || '',
                name,
                category: activeTab === 'all' ? (categories[0]?.id || 'uncategorized') : activeTab,
                image: finalImageUrl,
                weights: newImageWeights,
                description: newImageDescription,
                is_active: newImageActive,
            } as Product);
        }
        setIsAddModalOpen(false);
        setPendingImages([]);
        setNewImageName('');
        setNewImageWeights([]);
        setNewImageDescription('');
        setNewImageActive(true);
    } catch (error) {
        console.error('Error uploading images', error);
        alert('Failed to upload images');
    } finally {
        setIsUploading(false);
    }
  };

  const isLoading = categoriesLoading || productsLoading;

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shrink-0">
        <div className="p-6 border-b border-gray-100 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-pink-500 flex items-center justify-center">
            <ImageIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-gray-900 border-none m-0 leading-tight">CakeRoom</h1>
            <p className="text-xs text-pink-500 font-medium tracking-wide uppercase">Admin Gallery</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-1">
          <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Categories</p>

          <button
            onClick={() => setActiveTab('all')}
            className={`w-full text-left px-4 py-2.5 rounded-xl transition-all font-medium text-sm flex items-center justify-between group ${
              activeTab === 'all' 
                ? 'bg-[#FF4081] text-white shadow-md shadow-pink-500/20' 
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <span>All Images</span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              activeTab === 'all' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
            }`}>
              {products.filter(p => p.category !== 'regular-designs').length}
            </span>
          </button>
          
          {categories.map((category) => {
            const count = products.filter(p => p.category === category.id).length;
            const isActive = activeTab === category.id;
            
            return (
              <div key={category.id} className="space-y-1">
                <button
                  onClick={() => {
                    setActiveTab(category.id);
                    setActiveSubcategory(null);
                  }}
                  className={`w-full text-left px-4 py-2.5 rounded-xl transition-all font-medium text-sm flex items-center justify-between group flex-wrap ${
                    isActive && !activeSubcategory
                      ? 'bg-[#FF4081] text-white shadow-md shadow-pink-500/20' 
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                   <span className="truncate flex-1">{category.label}</span>
                   <span className={`text-xs px-2 py-0.5 mt-1 sm:mt-0 rounded-full ${
                     isActive && !activeSubcategory ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
                   }`}>
                    {count}
                   </span>
                </button>

                {isActive && category.subcategories.length > 0 && (
                  <div className="ml-4 pl-2 border-l-2 border-pink-100 space-y-1 py-1">
                    {category.subcategories.map(group => (
                      <div key={group.label} className="py-1">
                        <p className="px-2 text-[10px] font-bold text-gray-400 uppercase tracking-tighter mb-1 mt-1">{group.label}</p>
                        {group.items.map(item => {
                          const subCount = products.filter(p => p.category === category.id && p.subcategory === item.id).length;
                          const isSubActive = activeSubcategory === item.id;
                          return (
                            <button
                              key={item.id}
                              onClick={() => setActiveSubcategory(item.id)}
                              className={`w-full text-left px-2 py-1.5 rounded-lg transition-all text-xs flex items-center justify-between group/sub ${
                                isSubActive
                                  ? 'bg-pink-50 text-pink-600 font-bold'
                                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
                              }`}
                            >
                              <span className="truncate flex-1">{item.label}</span>
                              <div className="flex items-center gap-1">
                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                                  isSubActive ? 'bg-pink-100 text-pink-600' : 'bg-gray-100 text-gray-400'
                                }`}>
                                  {subCount}
                                </span>
                                <span
                                  role="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (window.confirm(`Delete "${item.label}"?`)) {
                                      deleteSubcategory(item.id).then(() => window.location.reload());
                                    }
                                  }}
                                  className="p-0.5 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                                  title="Delete subcategory"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
          
           <div className="pt-4 mt-4 mb-2 border-t border-gray-100">
              <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Website Settings</p>
              
              <button
                onClick={() => { setActiveTab('flavours'); setActiveSubcategory(null); }}
                className={`w-full text-left px-4 py-2.5 rounded-xl transition-all font-medium text-sm flex items-center justify-between group mb-1 ${
                  activeTab === 'flavours' 
                    ? 'bg-[#FF4081] text-white shadow-md shadow-pink-500/20' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <span className="flex items-center gap-2">🍰 Flavours & Pricing</span>
              </button>

              <button
                onClick={() => { setActiveTab('regular-designs'); setActiveSubcategory(null); }}
                className={`w-full text-left px-4 py-2.5 rounded-xl transition-all font-medium text-sm flex items-center justify-between group mb-1 ${
                  activeTab === 'regular-designs' 
                    ? 'bg-[#FF4081] text-white shadow-md shadow-pink-500/20' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <span className="flex items-center gap-2">🎂 Regular Designs</span>
              </button>

              <button
                onClick={() => { setActiveTab('occasion'); setActiveSubcategory(null); }}
                className={`w-full text-left px-4 py-2.5 rounded-xl transition-all font-medium text-sm flex items-center justify-between group mb-1 ${
                  activeTab === 'occasion' 
                    ? 'bg-[#FF4081] text-white shadow-md shadow-pink-500/20' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <span className="flex items-center gap-2"><Calendar className="w-4 h-4" /> Occasion Event</span>
              </button>

              <button
                onClick={() => { setActiveTab('orders'); setActiveSubcategory(null); }}
                className={`w-full text-left px-4 py-2.5 rounded-xl transition-all font-medium text-sm flex items-center justify-between group ${
                  activeTab === 'orders' 
                    ? 'bg-[#FF4081] text-white shadow-md shadow-pink-500/20' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <span className="flex items-center gap-2">📦 Orders</span>
              </button>
           </div>
        </div>

        <div className="p-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-gray-500 hover:text-red-600 transition-colors w-full px-4 py-2 rounded-lg hover:bg-red-50 text-sm font-medium"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-8 bg-gray-50/50">
         <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
             <div>
                 <h2 className="text-2xl font-bold text-gray-900 capitalize flex items-center gap-2">
                     {activeTab === 'all' ? 'All Images' : activeTab === 'occasion' ? 'Upcoming Occasion' : activeTab === 'flavours' ? 'Flavours Management' : activeTab === 'regular-designs' ? 'Regular Designs' : activeTab === 'orders' ? 'Order Management' : categories.find(c => c.id === activeTab)?.label || activeTab}
                     {activeSubcategory && activeTab !== 'regular-designs' && (
                       <>
                         <span className="text-gray-300 font-light">/</span>
                         <span className="text-pink-500 text-lg font-medium">
                           {categories.find(c => c.id === activeTab)?.subcategories.flatMap(g => g.items).find(i => i.id === activeSubcategory)?.label || activeSubcategory}
                         </span>
                       </>
                     )}
                     {activeTab === 'regular-designs' && (
                         <select
                           value={activeSubcategory || ''}
                           onChange={e => setActiveSubcategory(e.target.value || null)}
                           className="ml-4 text-sm font-normal border border-gray-200 rounded px-2 py-1 bg-white outline-none focus:ring-1 focus:ring-pink-500 text-gray-600 cursor-pointer"
                         >
                           <option value="">All Weights</option>
                           {REGULAR_WEIGHT_CATEGORIES.map(cat => <option key={cat.id} value={cat.id}>{cat.label}</option>)}
                         </select>
                     )}
                 </h2>
                 <p className="text-gray-500 text-sm mt-1">Manage gallery images and content</p>
             </div>
         </div>

         {activeTab === 'occasion' ? (
             <OccasionSettings />
         ) : activeTab === 'flavours' ? (
             <AdminFlavours />
         ) : activeTab === 'manage-categories' ? (
             <AdminCategories />
         ) : activeTab === 'orders' ? (
             <AdminOrders />

         ) : isLoading ? (
             <div className="flex items-center justify-center py-20">
                 <div className="w-8 h-8 border-4 border-pink-500 border-t-transparent flex items-center justify-center border-double rounded-full animate-spin"></div>
             </div>
         ) : (
             <>
                 <div className="flex items-center justify-between mb-6">
                   <p className="text-gray-500">{filteredProducts.length} images found</p>
                   <button
                     onClick={() => setIsAddModalOpen(true)}
                     className="bg-[#FF4081] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#F50057] transition-colors flex items-center gap-2"
                   >
                     <Plus className="w-5 h-5" />
                     Add Images
                   </button>
                 </div>

                 <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                   {filteredProducts.map((product) => (
                     <div key={product.id} className="group relative bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                       <div className="aspect-square">
                         <img 
                           src={fixImageUrl(product.image, 400)} 
                           alt={product.name}
                           className="w-full h-full object-cover"
                         />
                       </div>
                       <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                           <button
                             onClick={() => {
                               setEditingDesignId(product.id);
                               setTempDesignData({
                                   name: product.name,
                                   price: product.price,
                                   weights: product.weights || [],
                                   description: product.description || '',
                                   is_active: product.is_active !== false
                               });
                             }}
                             className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600 transition-colors"
                             title="Edit Details"
                           >
                             <Edit2 className="w-5 h-5" />
                           </button>
                          <button
                            onClick={() => deleteProduct(product.id)}
                            className="bg-pink-500 text-white p-2 rounded-full hover:bg-pink-600 transition-colors"
                            title="Delete Image"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                       </div>
                        <div className="p-2 space-y-1">
                            <p className="text-xs text-gray-500 truncate font-medium">{product.name}</p>
                             <div className="flex items-center justify-between">
                                {editingPriceId === product.id ? (
                                 <div className="flex items-center gap-1">
                                   <input 
                                     type="number"
                                     value={tempPrice}
                                     onChange={(e) => setTempPrice(parseInt(e.target.value) || 0)}
                                     className="w-16 px-1 py-0.5 text-[10px] border border-pink-300 rounded focus:ring-1 focus:ring-pink-500 outline-none"
                                     autoFocus
                                     onKeyDown={(e) => {
                                         if (e.key === 'Enter') {
                                             updateProduct(product.id, { price: tempPrice });
                                             setEditingPriceId(null);
                                         } else if (e.key === 'Escape') {
                                             setEditingPriceId(null);
                                         }
                                     }}
                                   />
                                   <button 
                                     onClick={() => {
                                         updateProduct(product.id, { price: tempPrice });
                                         setEditingPriceId(null);
                                     }}
                                     className="p-1 bg-green-500 text-white rounded hover:bg-green-600"
                                   >
                                     <Save className="w-3 h-3" />
                                   </button>
                                 </div>
                               ) : (
                                 <div className="flex items-center">
                                   <span className="text-[10px] font-bold text-pink-500 bg-pink-50 px-1.5 py-0.5 rounded">₹{product.price}</span>
                                   {!product.is_active && <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-bold ml-1">Hidden</span>}
                                 </div>
                               )}
                               <span className="text-[9px] text-gray-400 truncate max-w-[60px]">{activeTab === 'regular-designs' ? REGULAR_WEIGHT_CATEGORIES.find(c => c.id === product.subcategory)?.label || product.subcategory : activeTab === 'all' && ['bento-mini','standard','multi-tier'].includes(product.subcategory) ? REGULAR_WEIGHT_CATEGORIES.find(c => c.id === product.subcategory)?.label || product.subcategory : product.subcategory}</span>
                             </div>
                        </div>
                     </div>
                   ))}
                 </div>
                 
                 {filteredProducts.length === 0 && (
                     <div className="text-center py-12 text-gray-400">
                         <p>No images in this category yet.</p>
                     </div>
                 )}
             </>
         )}
      </main>

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl p-6 h-[80vh] flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">Add New Images</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            
            <form onSubmit={handleAddImages} className="flex-1 flex flex-col min-h-0 space-y-4">

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Paste Images Here</label>
                <div 
                    className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:bg-gray-50 focus-within:ring-2 focus-within:ring-[#FF4081] focus-within:border-transparent transition-all cursor-text"
                    tabIndex={0}
                    onPaste={handlePaste}
                >
                    <p className="text-gray-500 font-medium">Click here and press <span className="text-gray-800 border px-1 rounded">Ctrl + V</span> to paste images</p>
                    <p className="text-xs text-gray-400 mt-2">You can paste multiple images at once from your clipboard</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cake Name / Title Prefix (Optional)</label>
                <input 
                  type="text" 
                  value={newImageName}
                  onChange={(e) => setNewImageName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none"
                  placeholder="e.g. Blue Cricket Theme Cake"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
                  <input 
                    type="number" 
                    value={newImagePrice}
                    onChange={(e) => setNewImagePrice(parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none"
                    placeholder="e.g. 450"
                  />
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">
                      {activeTab === 'regular-designs' ? 'Target Weight' : 'Target Subcategory'}
                   </label>
                   {activeTab === 'regular-designs' ? (
                       <select 
                          value={activeSubcategory || ''}
                          onChange={e => setActiveSubcategory(e.target.value)}
                          className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 outline-none focus:ring-2 focus:ring-[#FF4081] cursor-pointer"
                          required
                       >
                          <option value="" disabled>Select a Weight</option>
                          {REGULAR_WEIGHT_CATEGORIES.map(cat => <option key={cat.id} value={cat.id}>{cat.label}</option>)}
                       </select>
                   ) : (
                       <div className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 flex items-center h-[42px]">
                          {activeSubcategory ? categories.find(c => c.id === activeTab)?.subcategories.flatMap(g => g.items).find(i => i.id === activeSubcategory)?.label || activeSubcategory : 'None selected'}
                       </div>
                   )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                <textarea 
                  value={newImageDescription}
                  onChange={(e) => setNewImageDescription(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none max-h-24"
                  placeholder="e.g. A beautiful two-tier cake perfect for..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Available Weights (Comma separated)</label>
                    <input 
                      type="text" 
                      value={newImageWeights.join(', ')}
                      onChange={(e) => setNewImageWeights(e.target.value.split(',').map(w => w.trim()).filter(Boolean))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none"
                      placeholder="e.g. 0.5kg, 1kg, 2kg"
                    />
                  </div>
                  <div className="flex items-center mt-6">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <span className="text-sm font-medium text-gray-700 select-none">Show to Customers</span>
                      <div className="relative">
                        <input type="checkbox" className="sr-only" checked={newImageActive} onChange={e => setNewImageActive(e.target.checked)} />
                        <div className={`block w-12 h-6 rounded-full transition-colors ${newImageActive ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                        <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${newImageActive ? 'transform translate-x-6' : ''}`}></div>
                      </div>
                    </label>
                  </div>
              </div>
              {pendingImages.length > 0 && (
                <div className="flex-1 flex flex-col min-h-0">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-gray-700">Preview ({pendingImages.length} images)</p>
                        <button 
                            type="button"
                            onClick={() => setPendingImages([])}
                            className="text-xs text-pink-500 hover:underline"
                        >
                            Clear All
                        </button>
                    </div>
                    <div className="flex-1 overflow-y-auto border border-gray-200 rounded-lg p-2 bg-gray-50">
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                            {pendingImages.map((src, idx) => (
                                <div key={idx} className="relative group aspect-square bg-white rounded-lg overflow-hidden border border-gray-200">
                                    <img src={src} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={() => removePendingImage(idx)}
                                        className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-pink-500"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
              )}
              
              <div className="flex gap-3 pt-4 border-t border-gray-100 mt-auto">
                <button 
                  type="button" 
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-3 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                 <button 
                   type="submit"
                   disabled={pendingImages.length === 0 || isUploading}
                   className="flex-1 py-3 bg-[#FF4081] text-white font-bold rounded-lg hover:bg-[#F50057] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                 >
                   {isUploading ? 'Uploading...' : `Add ${pendingImages.length} to ${activeSubcategory ? categories.find(c => c.id === activeTab)?.subcategories.flatMap(g => g.items).find(i => i.id === activeSubcategory)?.label : categories.find(c => c.id === activeTab)?.label || 'Gallery'}`}
                 </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Design Modal */}
      {editingDesignId && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-gray-900">Edit Design</h3>
                  <button onClick={() => setEditingDesignId(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                        <input type="text" value={tempDesignData.name || ''} onChange={e => setTempDesignData({...tempDesignData, name: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
                        <input type="number" value={tempDesignData.price || 0} onChange={e => setTempDesignData({...tempDesignData, price: parseInt(e.target.value) || 0})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Weights (Comma separated)</label>
                        <input type="text" value={(tempDesignData.weights || []).join(', ')} onChange={e => setTempDesignData({...tempDesignData, weights: e.target.value.split(',').map(w => w.trim()).filter(Boolean)})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none" placeholder="0.5kg, 1kg" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea value={tempDesignData.description || ''} onChange={e => setTempDesignData({...tempDesignData, description: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none min-h-[80px]" />
                    </div>
                    <div className="flex items-center gap-2">
                        <label className="flex items-center gap-3 cursor-pointer mt-2">
                          <span className="text-sm font-medium text-gray-700">Active (Show to customers)</span>
                          <div className="relative">
                            <input type="checkbox" className="sr-only" checked={tempDesignData.is_active !== false} onChange={e => setTempDesignData({...tempDesignData, is_active: e.target.checked})} />
                            <div className={`block w-12 h-6 rounded-full transition-colors ${tempDesignData.is_active !== false ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                            <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${tempDesignData.is_active !== false ? 'transform translate-x-6' : ''}`}></div>
                          </div>
                        </label>
                    </div>
                </div>

                <div className="flex justify-end gap-3 mt-8">
                     <button onClick={() => setEditingDesignId(null)} className="px-5 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                     <button onClick={() => {
                         if (editingDesignId) {
                             updateProduct(editingDesignId, tempDesignData);
                         }
                         setEditingDesignId(null);
                     }} className="px-5 py-2 bg-[#FF4081] text-white rounded-lg hover:bg-[#F50057] transition-colors font-medium">Save Changes</button>
                </div>
            </div>
          </div>
      )}
    </div>
  );
};

export default AdminDashboard;
