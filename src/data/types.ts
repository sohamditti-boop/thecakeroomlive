export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  subcategory: string;
  tags?: string[]; // 'Bestseller', 'New', 'Early Bird', etc.
  isVeg?: boolean;
  weights?: string[];
  description?: string;
  images?: string[];
  is_active?: boolean;
}

export interface Flavor {
  id: string;
  name: string;
  group_name: string;
  base_price?: number;
  is_active: boolean;
  image_url?: string;
  is_popular?: boolean;
  // Format: Record<location, Record<size, price>>
  // e.g. { 'barbil': { 'bento': 220, 'half': 370 } }
  prices?: Record<string, Record<string, number>>;
  created_at?: string;
}

export interface Category {
  id: string;
  label: string;
  image?: string;
  sort_order?: number;
  is_active?: boolean;
  subcategories: SubCategoryGroup[];
}

export interface SubCategoryGroup {
  id?: string;
  label: string;
  sort_order?: number;
  items: SubCategoryItem[];
}

export interface SubCategoryItem {
  id: string;
  label: string;
  sort_order?: number;
  is_active?: boolean;
}

export interface Decorative {
  id: string;
  name: string;
  image: string;
  type: 'fixed' | 'range';
  base_price?: number;
  prices?: number[];
  is_active: boolean;
  created_at?: string;
}

// E-Commerce types

export interface CartItem {
  id: string; // unique cart item id
  productId: string;
  productName: string;
  productImage: string;
  flavour: string;
  weight: string; // e.g. 'half', 'one', 'bento'
  weightLabel: string; // display label e.g. '1/2 kg'
  quantity: number;
  cakeMessage: string;
  unitPrice: number;
  category: string;
  subcategory: string;
}

export type OrderStatus = 'new' | 'accepted' | 'baking' | 'out_for_delivery' | 'delivered' | 'cancelled';

export interface OrderRecord {
  id: string;
  created_at: string;
  customer_name: string;
  customer_contact: string;
  delivery_address: string;
  delivery_pincode: string;
  delivery_date: string;
  delivery_time: string;
  delivery_type: string; // 'Pickup' or 'Home Delivery'
  delivery_location: 'barbil' | 'bhubaneswar';
  cake_message: string;
  items: CartItem[];
  total_amount: number;
  status: OrderStatus;
  whatsapp_message: string;
  image_url?: string;
}
