import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import type { Product, LocalCartItem } from '../types';

interface CartContextValue {
  items: LocalCartItem[];
  loading: boolean;
  addItem: (product: Product, quantity: number, size: string, color: string) => Promise<void>;
  removeItem: (productId: string, size: string, color: string) => Promise<void>;
  updateQuantity: (productId: string, size: string, color: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

const STORAGE_KEY = 'rumah-butik-cart';

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<LocalCartItem[]>([]);
  const [loading, setLoading] = useState(false);

  const loadLocalCart = useCallback(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch {
      setItems([]);
    }
  }, []);

  const loadRemoteCart = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('cart_items')
      .select('*, product:products(*)')
      .eq('user_id', user.id);
    if (error) {
      console.error('Error loading cart:', error);
      setLoading(false);
      return;
    }
    const cartItems: LocalCartItem[] = (data || []).map((item) => ({
      product_id: item.product_id,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
      product: item.product as unknown as Product,
    }));
    setItems(cartItems);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (user) {
      loadRemoteCart();
    } else {
      loadLocalCart();
    }
  }, [user, loadRemoteCart, loadLocalCart]);

  const saveLocalCart = (cart: LocalCartItem[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  };

  const addItem = async (product: Product, quantity: number, size: string, color: string) => {
    if (user) {
      const existing = items.find(
        (i) => i.product_id === product.id && i.size === size && i.color === color
      );
      if (existing) {
        await updateQuantity(product.id, size, color, existing.quantity + quantity);
      } else {
        const { error } = await supabase
          .from('cart_items')
          .insert({
            user_id: user.id,
            product_id: product.id,
            quantity,
            size,
            color,
          });
        if (error) throw error;
        await loadRemoteCart();
      }
    } else {
      const existing = items.find(
        (i) => i.product_id === product.id && i.size === size && i.color === color
      );
      let newItems: LocalCartItem[];
      if (existing) {
        newItems = items.map((i) =>
          i.product_id === product.id && i.size === size && i.color === color
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      } else {
        newItems = [...items, { product_id: product.id, quantity, size, color, product }];
      }
      setItems(newItems);
      saveLocalCart(newItems);
    }
  };

  const removeItem = async (productId: string, size: string, color: string) => {
    if (user) {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('product_id', productId)
        .eq('size', size)
        .eq('color', color)
        .eq('user_id', user.id);
      if (error) throw error;
      await loadRemoteCart();
    } else {
      const newItems = items.filter(
        (i) => !(i.product_id === productId && i.size === size && i.color === color)
      );
      setItems(newItems);
      saveLocalCart(newItems);
    }
  };

  const updateQuantity = async (productId: string, size: string, color: string, quantity: number) => {
    if (quantity < 1) return;
    if (user) {
      const { error } = await supabase
        .from('cart_items')
        .update({ quantity })
        .eq('product_id', productId)
        .eq('size', size)
        .eq('color', color)
        .eq('user_id', user.id);
      if (error) throw error;
      await loadRemoteCart();
    } else {
      const newItems = items.map((i) =>
        i.product_id === productId && i.size === size && i.color === color
          ? { ...i, quantity }
          : i
      );
      setItems(newItems);
      saveLocalCart(newItems);
    }
  };

  const clearCart = async () => {
    if (user) {
      const { error } = await supabase.from('cart_items').delete().eq('user_id', user.id);
      if (error) throw error;
    }
    setItems([]);
    saveLocalCart([]);
  };

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => {
    const price = i.product?.sale_price ?? i.product?.price ?? 0;
    return sum + price * i.quantity;
  }, 0);

  return (
    <CartContext.Provider
      value={{ items, loading, addItem, removeItem, updateQuantity, clearCart, totalItems, totalPrice }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
