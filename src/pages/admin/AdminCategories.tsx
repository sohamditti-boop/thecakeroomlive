import { useState } from 'react';
import { useCategories } from '@/hooks/useCategories';
import { Plus, Trash2, SwitchCamera, Loader2, Image as ImageIcon, X } from 'lucide-react';
import { db, storage } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { fixImageUrl } from '@/lib/utils';

export default function AdminCategories() {
  const { 
    categories, 
    allCategories,
    loading, 
    addCategory, 
    deleteCategory, 
    addSubcategory, 
    deleteSubcategory 
  } = useCategories();

  const [migrating, setMigrating] = useState(false);
  const [isAddCatOpen, setIsAddCatOpen] = useState(false);
  const [isAddSubCatOpen, setIsAddSubCatOpen] = useState(false);
  const [selectedCatId, setSelectedCatId] = useState<string | null>(null);

  // New Category State
  const [newCatLabel, setNewCatLabel] = useState('');
  const [newCatImage, setNewCatImage] = useState<File | null>(null);
  const [newCatPreview, setNewCatPreview] = useState<string>('');

  // New SubCategory State
  const [newSubGroupLabel, setNewSubGroupLabel] = useState('');
  const [newSubLabel, setNewSubLabel] = useState('');

  const [saving, setSaving] = useState(false);

  const handleMigration = async () => {
    if (!confirm('This will insert all static categories from categories.ts into Supabase. Ensure you have run the categories_schema.sql script first. Proceed?')) return;
    
    setMigrating(true);
    try {
        let catOrder = 1;
        for (const cat of allCategories) {
            // Check if exists
            const catRef = doc(db, 'categories', cat.id);
            const existingCatSnap = await getDoc(catRef);
            if (!existingCatSnap.exists()) {
                await addCategory({
                    id: cat.id,
                    label: cat.label,
                    image: cat.image,
                    sort_order: catOrder,
                    is_active: true
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                } as any);
            }

            let subOrder = 1;
            for (const group of cat.subcategories) {
                for (const item of group.items) {
                    const subRef = doc(db, 'subcategories', item.id);
                    const existingSubSnap = await getDoc(subRef);
                    if (!existingSubSnap.exists()) {
                        await addSubcategory({
                            id: item.id,
                            category_id: cat.id,
                            group_label: group.label,
                            label: item.label,
                            sort_order: subOrder,
                            is_active: true
                        });
                        subOrder++;
                    }
                }
            }
            catOrder++;
        }
        alert('Migration complete! Refresh the page to see changes.');
    } catch (err) {
        console.error(err);
        alert('Migration encountered an error. See console.');
    } finally {
        setMigrating(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatLabel) return;
    setSaving(true);
    try {
      const id = newCatLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      let imageUrl = '';

      if (newCatImage) {
        const fileExt = newCatImage.name.split('.').pop();
        const fileName = `cat-${id}-${Math.random()}.${fileExt}`;
        const storageRef = ref(storage, `gallery/categories/${fileName}`);
        await uploadBytes(storageRef, newCatImage);
        imageUrl = await getDownloadURL(storageRef);
      }

      await addCategory({
        id,
        label: newCatLabel,
        image: imageUrl || '/images/category-classic.jpg',
        sort_order: categories.length + 1,
        is_active: true
      });

      setIsAddCatOpen(false);
      setNewCatLabel('');
      setNewCatImage(null);
      setNewCatPreview('');
      
      // Force reload or state update logic would depend on useCategories implementation
      // for now, a manual refresh will do, or the user can just see it if we update state in the hook
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert('Failed to add category');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category? All subcategories under it will also be deleted.')) return;
    try {
      await deleteCategory(id);
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert('Failed to delete category');
    }
  };

  const handleAddSubcategory = async (e: React.FormEvent) => {
     e.preventDefault();
     if (!selectedCatId || !newSubGroupLabel || !newSubLabel) return;
     setSaving(true);
     try {
       const id = newSubLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-');
       
       await addSubcategory({
           id,
           category_id: selectedCatId,
           group_label: newSubGroupLabel,
           label: newSubLabel,
           sort_order: 99, // default to bottom
           is_active: true
       });
       
       setIsAddSubCatOpen(false);
       setNewSubGroupLabel('');
       setNewSubLabel('');
       window.location.reload();
     } catch (err) {
         console.error(err);
         alert('Failed to add subcategory');
     } finally {
         setSaving(false);
     }
  };

  const handleDeleteSubcategory = async (id: string, label: string) => {
      if (!confirm(`Are you sure you want to delete ${label}?`)) return;
      try {
          await deleteSubcategory(id);
          window.location.reload();
      } catch(err) {
          console.error(err);
          alert('Failed to delete subcategory');
      }
  };


  if (loading) {
     return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-pink-500 animate-spin" /></div>;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-xl font-bold">Category Management</h3>
          <p className="text-sm text-gray-500 mt-1">Create and manage your categories and subcategories</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleMigration}
            disabled={migrating}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
          >
            {migrating ? <Loader2 className="w-4 h-4 animate-spin" /> : <SwitchCamera className="w-4 h-4" />}
            Run DB Migration
          </button>
          <button
            onClick={() => setIsAddCatOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-sm font-bold transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Category
          </button>
        </div>
      </div>

      {categories.length === 0 && (
         <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-xl mb-6">
             <p className="text-gray-500 mb-4">No categories found in database.</p>
             <button onClick={handleMigration} className="text-pink-500 font-bold hover:underline">Click here to migrate default data</button>
         </div>
      )}

      <div className="space-y-6">
        {categories.map(cat => (
          <div key={cat.id} className="border border-gray-200 rounded-xl overflow-hidden p-0">
            <div className="bg-gray-50 p-4 border-b border-gray-200 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gray-200 rounded overflow-hidden">
                   {cat.image ? <img src={fixImageUrl(cat.image)} className="w-full h-full object-cover" alt="" /> : <ImageIcon className="w-6 h-6 m-3 text-gray-400" />}
                </div>
                <div>
                   <h4 className="font-bold text-lg text-gray-900">{cat.label}</h4>
                   <p className="text-xs text-gray-500">ID: {cat.id}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                 <button 
                   onClick={() => {
                       setSelectedCatId(cat.id);
                       setIsAddSubCatOpen(true);
                   }}
                   className="px-3 py-1.5 bg-white border border-gray-300 rounded text-sm font-medium hover:bg-gray-50 flex items-center gap-1"
                 >
                   <Plus className="w-3 h-3" /> Subcategory
                 </button>
                 <button 
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                 >
                    <Trash2 className="w-5 h-5" />
                 </button>
              </div>
            </div>
            
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {cat.subcategories.map(group => (
                    <div key={group.label} className="bg-white">
                        <h5 className="text-xs font-bold text-pink-500 uppercase tracking-wider mb-3 pb-1 border-b border-gray-100">{group.label}</h5>
                        <ul className="space-y-1">
                            {group.items.map(item => (
                                <li key={item.id} className="flex items-center justify-between py-1 px-2 hover:bg-gray-50 rounded group/item">
                                    <span className="text-sm text-gray-700">{item.label}</span>
                                    <button 
                                        onClick={() => handleDeleteSubcategory(item.id, item.label)} 
                                        className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-1 rounded transition-colors"
                                    >
                                        <Trash2 className="w-3 h-3" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
          </div>
        ))}
      </div>

      {/* Add Category Modal */}
      {isAddCatOpen && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4">
             <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
                 <div className="flex justify-between items-center mb-6">
                     <h3 className="text-xl font-bold">Add New Category</h3>
                     <button onClick={() => setIsAddCatOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                 </div>
                 
                 <form onSubmit={handleAddCategory} className="space-y-4">
                     <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Category Name</label>
                         <input 
                           type="text" 
                           value={newCatLabel}
                           onChange={e => setNewCatLabel(e.target.value)}
                           className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none"
                           placeholder="e.g. Wedding Cakes"
                           required
                         />
                     </div>
                     <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Cover Image (Optional)</label>
                         <input 
                           type="file"
                           accept="image/*"
                           onChange={e => {
                               const file = e.target.files?.[0];
                               if (file) {
                                   setNewCatImage(file);
                                   setNewCatPreview(URL.createObjectURL(file));
                               }
                           }}
                           className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none"
                         />
                         {newCatPreview && (
                            <div className="mt-2 w-full h-32 rounded-lg overflow-hidden border border-gray-200">
                                <img src={newCatPreview} alt="Preview" className="w-full h-full object-cover" />
                            </div>
                         )}
                     </div>

                     <div className="pt-4 flex justify-end gap-2">
                        <button type="button" onClick={() => setIsAddCatOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium">Cancel</button>
                        <button type="submit" disabled={saving} className="px-4 py-2 bg-pink-500 text-white rounded-lg font-bold flex items-center gap-2">
                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Category'}
                        </button>
                     </div>
                 </form>
             </div>
          </div>
      )}

      {/* Add Subcategory Modal */}
      {isAddSubCatOpen && selectedCatId && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4">
             <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
                 <div className="flex justify-between items-center mb-6">
                     <h3 className="text-xl font-bold">Add Subcategory</h3>
                     <button onClick={() => setIsAddSubCatOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                 </div>
                 
                 <form onSubmit={handleAddSubcategory} className="space-y-4">
                     <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Group Label</label>
                         <input 
                           type="text" 
                           value={newSubGroupLabel}
                           onChange={e => setNewSubGroupLabel(e.target.value)}
                           className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none"
                           placeholder="e.g. By Flavour"
                           required
                         />
                     </div>
                     <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Subcategory Name</label>
                         <input 
                           type="text" 
                           value={newSubLabel}
                           onChange={e => setNewSubLabel(e.target.value)}
                           className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none"
                           placeholder="e.g. Red Velvet Cake"
                           required
                         />
                     </div>

                     <div className="pt-4 flex justify-end gap-2">
                        <button type="button" onClick={() => setIsAddSubCatOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium">Cancel</button>
                        <button type="submit" disabled={saving} className="px-4 py-2 bg-pink-500 text-white rounded-lg font-bold flex items-center gap-2">
                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create'}
                        </button>
                     </div>
                 </form>
             </div>
          </div>
      )}

    </div>
  );
}
