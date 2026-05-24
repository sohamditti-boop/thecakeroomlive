import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, doc, setDoc, deleteDoc, addDoc, updateDoc } from 'firebase/firestore';
import { categories as defaultCategories } from '@/data/categories';
import type { Category, Flavor, SubCategoryGroup, SubCategoryItem } from '@/data/types';

export const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>(defaultCategories);
  const [flavours, setFlavours] = useState<Flavor[]>([]);
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch from Firebase on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [hiddenRes, flavorsRes, dbCategoriesRes, dbSubcategoriesRes] = await Promise.all([
          getDocs(collection(db, 'hidden_subcategories')),
          getDocs(query(collection(db, 'flavors'), where('is_active', '==', true))),
          getDocs(collection(db, 'categories')),
          getDocs(collection(db, 'subcategories'))
        ]);
        
        const freshHiddenIds = hiddenRes.docs.map(docSnap => docSnap.id);
        setHiddenIds(freshHiddenIds);

        let flavorsData = flavorsRes.docs.map(d => ({ id: d.id, ...d.data() } as Flavor));
        flavorsData.sort((a, b) => {
          if (a.group_name === b.group_name) return (a.name || '').localeCompare(b.name || '');
          return (a.group_name || '').localeCompare(b.group_name || '');
        });
        setFlavours(flavorsData);

        // Assembly of Categories from DB
        let baseCategories = defaultCategories;
        
        const dbCatData = dbCategoriesRes.docs.map(d => ({ id: d.id, ...d.data() } as any));
        const dbSubData = dbSubcategoriesRes.docs.map(d => ({ id: d.id, ...d.data() } as any));

        if (dbCatData.length > 0) {
          baseCategories = dbCatData.map(dbCat => {
            const catSubcategories = dbSubData.filter(sub => sub.category_id === dbCat.id);
            
            // Group the subcategories by group_label
            const groupsMap = new Map<string, SubCategoryItem[]>();
            catSubcategories.forEach(sub => {
              const groupLabel = sub.group_label || 'Other';
              if (!groupsMap.has(groupLabel)) {
                groupsMap.set(groupLabel, []);
              }
              groupsMap.get(groupLabel)!.push({
                id: sub.id,
                label: sub.label,
                sort_order: sub.sort_order,
                is_active: sub.is_active
              });
            });

            const subcategories: SubCategoryGroup[] = Array.from(groupsMap.entries()).map(([label, items]) => ({
              label,
              items: items.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
            }));

            return {
              id: dbCat.id,
              label: dbCat.label,
              image: dbCat.image,
              sort_order: dbCat.sort_order,
              is_active: dbCat.is_active,
              subcategories
            } as Category;
          }).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
        }

        // Apply filters & dynamize flavors based on the active baseCategories
        const finalCategories = baseCategories.map(cat => {
          let subcategories = cat.subcategories.map(group => ({
            ...group,
            items: group.items.filter(item => !freshHiddenIds.includes(item.id))
          })).filter(group => group.items.length > 0);

          // Inject dynamic weight categories into "Cakes"
          if (cat.id === 'cakes') {
              const weightGroups: SubCategoryGroup = {
                label: 'Browse by Weight',
                items: [
                  { id: 'bento-mini', label: 'Bento & Mini' },
                  { id: 'standard', label: '1 Kg & 1.5 Kg' },
                  { id: 'multi-tier', label: 'Multi-tier Cakes' }
                ]
              };

              // Remove existing "By Flavors" or "Browse by Weight" to avoid duplicates
              subcategories = subcategories.filter(g => g.label !== 'By Flavors' && g.label !== 'Browse by Weight');
              subcategories = [weightGroups, ...subcategories];
          }

          return {
            ...cat,
            subcategories
          };
        }).filter(cat => cat.subcategories.length > 0);

        setCategories(finalCategories);

      } catch (err) {
        console.error('Failed to fetch data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const hideSubcategory = async (id: string) => {
    try {
      await setDoc(doc(db, 'hidden_subcategories', id), { id });
      setHiddenIds(prev => [...prev, id]);
    } catch (error) {
      console.error('Error hiding subcategory:', error);
      alert('Failed to hide subcategory');
    }
  };

  const restoreSubcategory = async (id: string) => {
     try {
      await deleteDoc(doc(db, 'hidden_subcategories', id));
      setHiddenIds(prev => prev.filter(hid => hid !== id));
    } catch (error) {
      console.error('Error restoring subcategory:', error);
      alert('Failed to restore subcategory');
    }
  };

  // Admin Methods for DB CRUD
  const addCategory = async (categoryData: Partial<Category>) => {
    const docRef = await addDoc(collection(db, 'categories'), categoryData);
    return { id: docRef.id, ...categoryData };
  };

  const updateCategory = async (id: string, updates: Partial<Category>) => {
    await updateDoc(doc(db, 'categories', id), updates as any);
    return { id, ...updates };
  };

  const deleteCategory = async (id: string) => {
    await deleteDoc(doc(db, 'categories', id));
  };

  const addSubcategory = async (subcatData: Record<string, unknown>) => {
    const docRef = await addDoc(collection(db, 'subcategories'), subcatData);
    return { id: docRef.id, ...subcatData };
  };

  const updateSubcategory = async (id: string, updates: Record<string, unknown>) => {
     await updateDoc(doc(db, 'subcategories', id), updates);
     return { id, ...updates };
  };

  const deleteSubcategory = async (id: string) => {
    await deleteDoc(doc(db, 'subcategories', id));
  };

  return { 
    categories, 
    flavours, 
    loading, 
    hideSubcategory, 
    restoreSubcategory, 
    allCategories: defaultCategories, 
    hiddenIds,
    addCategory,
    updateCategory,
    deleteCategory,
    addSubcategory,
    updateSubcategory,
    deleteSubcategory
  };
};
