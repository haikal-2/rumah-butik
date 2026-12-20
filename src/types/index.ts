export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  sale_price: number | null;
  images: string[];
  category_id: string | null;
  stock: number;
  sizes: string[];
  colors: string[];
  status: 'active' | 'inactive';
  featured: boolean;
  created_at: string;
  category?: Category;
}

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  postal_code: string | null;
  is_admin: boolean;
  created_at: string;
}

export interface CartItem {
  id: string;
  user_id: string | null;
  product_id: string;
  quantity: number;
  size: string;
  color: string;
  product?: Product;
}

export interface Order {
  id: string;
  user_id: string;
  total: number;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  shipping_name: string;
  shipping_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_postal_code: string;
  payment_method: string;
  created_at: string;
  order_items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
  image_url: string;
}

export interface LocalCartItem {
  product_id: string;
  quantity: number;
  size: string;
  color: string;
  product?: Product;
}
