import React, { createContext, useState, useEffect } from 'react';
import type { Product } from '../data/types';
import { db } from '../lib/firebase';
import { collection, getDocs, doc, updateDoc, deleteDoc, addDoc, query } from 'firebase/firestore';

interface ProductContextType {
  products: Product[];
  addProduct: (product: Product) => Promise<void>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  loading: boolean;
  error: string | null;
}

// eslint-disable-next-line react-refresh/only-export-components
export const ProductContext = createContext<ProductContextType | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export const useProducts = () => {
  const context = React.useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};
export const ProductProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const cached = localStorage.getItem('cakeroom_products_cache');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  // If we have cached products, we don't need to block the UI with a loading state
  const [loading, setLoading] = useState(products.length === 0);
  const [error, setError] = useState<string | null>(null);

  // Fetch products from Supabase
  const fetchProducts = async () => {
    try {
      // Only show full loading spinner if we have NO data to show yet
      if (products.length === 0) {
        setLoading(true);
      }
      setError(null);
      const q = query(collection(db, 'gallery_items'));
      const snapshot = await getDocs(q);

      const mappedProducts: Product[] = snapshot.docs.map(docSnap => {
        const item = docSnap.data();
        return {
          id: docSnap.id,
          name: item.name || 'Untitled',
          price: item.price || 0,
          originalPrice: 0,
          image: item.image_url,
          category: item.category,
          subcategory: item.subcategory || '',
          tags: [],
          isVeg: item.is_veg,
          weights: item.weights || [],
          description: item.description || '',
          images: item.images || [],
          is_active: item.is_active !== false // default true
        };
      });
      // Sort newest first in-memory (avoids requiring a Firestore index)
      const withTimestamps = snapshot.docs.map((docSnap, i) => ({
        product: mappedProducts[i],
        created_at: docSnap.data().created_at || ''
      }));
      withTimestamps.sort((a, b) => b.created_at.localeCompare(a.created_at));
      setProducts(withTimestamps.map(x => x.product));
      // Cache the fresh data for instant next loads
      try {
        localStorage.setItem('cakeroom_products_cache', JSON.stringify(mappedProducts));
      } catch {
        // Ignore quota exceeded or restricted storage errors
      }
    } catch (err: unknown) {
      console.error('Error fetching products:', err);
      setError(err instanceof Error ? err.message : 'Failed to communicate with database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addProduct = async (product: Product) => {
    try {
      await addDoc(collection(db, 'gallery_items'), {
          name: product.name,
          image_url: product.image,
          category: product.category,
          subcategory: product.subcategory,
          is_veg: product.isVeg,
          price: product.price,
          weights: product.weights || [],
          description: product.description || '',
          images: product.images || [],
          is_active: product.is_active !== false,
          created_at: new Date().toISOString()
      });
      await fetchProducts(); // Refresh list to get the new ID
    } catch (error) {
      console.error('Error adding product:', error);
      alert('Failed to save to database');
    }
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    try {
      const dbUpdates: Record<string, string | number | boolean | string[] | null> = {};
      if (updates.name !== undefined) dbUpdates.name = updates.name;
      if (updates.price !== undefined) dbUpdates.price = updates.price;
      if (updates.category !== undefined) dbUpdates.category = updates.category;
      if (updates.subcategory !== undefined) dbUpdates.subcategory = updates.subcategory;
      if (updates.isVeg !== undefined) dbUpdates.is_veg = updates.isVeg;
      if (updates.weights !== undefined) dbUpdates.weights = updates.weights;
      if (updates.description !== undefined) dbUpdates.description = updates.description;
      if (updates.images !== undefined) dbUpdates.images = updates.images;
      if (updates.is_active !== undefined) dbUpdates.is_active = updates.is_active;

      await updateDoc(doc(db, 'gallery_items', id), dbUpdates);
      
      setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    } catch (error) {
      console.error('Error updating product:', error);
      alert('Failed to update design');
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'gallery_items', id));
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Failed to delete product');
    }
  };

  return (
    <ProductContext.Provider value={{ products, addProduct, updateProduct, deleteProduct, loading, error }}>
      {children}
    </ProductContext.Provider>
  );
};
