import { db } from './firebase';
import { collection, query, where, getDocs, getDoc, doc } from 'firebase/firestore';
import type { Product } from '../data/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapDatabaseItem = (docSnap: any): Product => {
  const item = docSnap.data();
  return {
    id: docSnap.id, // Use Firestore document ID
    name: item.name || 'Untitled',
    price: item.price || 0,
    originalPrice: 0,
    image: item.image_url,
    category: item.category,
    subcategory: item.subcategory,
    tags: [],
    isVeg: item.is_veg,
    weights: item.weights || [],
    description: item.description || '',
    images: item.images || [],
    is_active: item.is_active !== false // default true
  };
};

/**
 * Fetch a paginated list of cakes from Firestore for a given category.
 * Note: Firestore doesn't support numeric offset natively without cursors.
 * To keep the signature the same, we fetch `(page + 1) * limit` items and slice.
 */
export async function getPaginatedCakes(
  category: string | null,
  subcategory: string | null,
  page: number = 0,
  pageSize: number = 20,
  searchQuery: string = ''
): Promise<Product[]> {
  try {
    const collRef = collection(db, 'gallery_items');
    // We fetch all and filter in JS to avoid missing field index issues
    const q = query(collRef);
    const snapshot = await getDocs(q);
    let items = snapshot.docs.map(mapDatabaseItem).filter(item => item.is_active);

    if (category && category !== 'all') {
      items = items.filter(item => item.category === category);
    } else if (category === 'all') {
      items = items.filter(item => item.category !== 'regular-designs');
    }

    if (subcategory && subcategory !== 'all') {
      items = items.filter(item => item.subcategory === subcategory);
    }

    if (searchQuery && searchQuery.trim() !== '') {
      const lowerQuery = searchQuery.toLowerCase();
      items = items.filter(item => item.name.toLowerCase().includes(lowerQuery));
    }

    // Sort by created_at descending (mocking this as Firestore order)
    items.sort(() => {
      // If we don't have created_at mapped, we can't sort properly, assume order from snapshot is fine
      return 0; 
    });

    const from = page * pageSize;
    return items.slice(from, from + pageSize);
  } catch (error) {
    console.error('Error fetching cakes:', error);
    throw new Error('Failed to fetch');
  }
}

/**
 * Fetch a paginated list of cakes matching a specific search query.
 */
export async function searchCakes(
  searchQuery: string,
  page: number = 0,
  pageSize: number = 20
): Promise<Product[]> {
  try {
    const collRef = collection(db, 'gallery_items');
    const q = query(collRef);
    const snapshot = await getDocs(q);

    let items = snapshot.docs.map(mapDatabaseItem).filter(item => item.is_active);

    const lowerQuery = searchQuery.toLowerCase();
    items = items.filter(
      item =>
        item.name.toLowerCase().includes(lowerQuery) ||
        (item.subcategory && item.subcategory.toLowerCase().includes(lowerQuery)) ||
        (item.category && item.category.toLowerCase().includes(lowerQuery))
    );

    const from = page * pageSize;
    return items.slice(from, from + pageSize);
  } catch (error) {
    console.error('Error searching cakes:', error);
    throw new Error('Failed to fetch');
  }
}

/**
 * Fetch a single cake details by its ID
 */
export async function getCakeById(id: string): Promise<Product | null> {
  try {
    const docRef = doc(db, 'gallery_items', id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }
    return mapDatabaseItem(docSnap);
  } catch (error) {
    console.error('Error fetching cake by ID:', error);
    return null;
  }
}

/**
 * Fetch paginated cakes for a specific flavor (subcategory) with optional weight filter
 */
export async function getFlavourCakes(
  flavourId: string,
  weightFilter: string | null,
  page: number = 0,
  pageSize: number = 20
): Promise<Product[]> {
  try {
    const collRef = collection(db, 'gallery_items');
    let q = query(collRef, where('subcategory', '==', flavourId));
    
    if (weightFilter && weightFilter !== 'all') {
      q = query(q, where('weights', 'array-contains', weightFilter));
    }

    const snapshot = await getDocs(q);
    let items = snapshot.docs.map(mapDatabaseItem).filter(item => item.is_active);

    const from = page * pageSize;
    return items.slice(from, from + pageSize);
  } catch (error) {
    console.error('Error fetching flavour cakes:', error);
    throw new Error('Failed to fetch');
  }
}

/**
 * Fetch all available distinct weights for a specific flavor to populate filters
 */
export async function getFlavourWeights(flavourId: string): Promise<string[]> {
  try {
    const collRef = collection(db, 'gallery_items');
    const q = query(collRef, where('subcategory', '==', flavourId));
    const snapshot = await getDocs(q);
    
    const weights = new Set<string>();
    snapshot.docs.forEach(docSnap => {
      const data = docSnap.data();
      if (data.is_active !== false && data.weights && Array.isArray(data.weights)) {
        data.weights.forEach((w: string) => weights.add(w));
      }
    });

    return Array.from(weights).sort();
  } catch (error) {
    console.error('Error fetching flavour weights:', error);
    return [];
  }
}

/**
 * Fetch active flavours grouped for selection
 */
export async function getActiveFlavors() {
  try {
    const collRef = collection(db, 'flavors');
    const q = query(collRef, where('is_active', '==', true));
    const snapshot = await getDocs(q);
    
    const data = snapshot.docs.map(docSnap => {
      const item = docSnap.data();
      return {
        id: docSnap.id,
        name: item.name,
        group_name: item.group_name
      };
    });

    // Sort manually
    data.sort((a, b) => {
      if (a.group_name === b.group_name) {
        return (a.name || '').localeCompare(b.name || '');
      }
      return (a.group_name || '').localeCompare(b.group_name || '');
    });

    return data;
  } catch (error) {
    console.error('Error fetching active flavors:', error);
    return [];
  }
}

/**
 * Fetch dynamic location-based prices
 */
export async function getFlavorPrices(flavourId: string, city: string) {
  try {
    const collRef = collection(db, 'flavor_prices');
    const q = query(collRef, where('flavour_id', '==', flavourId), where('city', '==', city));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(docSnap => {
      const item = docSnap.data();
      return {
        size: item.size,
        price: item.price
      };
    });
  } catch (error) {
    console.error('Error fetching flavor prices:', error);
    return [];
  }
}
