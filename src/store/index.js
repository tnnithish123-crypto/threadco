import { create } from "zustand";
import { persist } from "zustand/middleware";
import { supabase, getCart, addToCart, updateCartItem, removeFromCart, clearCart } from "../lib/supabase";

// Auth Store
export const useAuthStore = create((set, get) => ({
  user: null,
  loading: true,
  isAdmin: false,

  setUser: (user) => {
    const isAdmin = user?.user_metadata?.role === "admin" || user?.email === import.meta.env.VITE_ADMIN_EMAIL;
    set({ user, isAdmin, loading: false });
  },
  setLoading: (loading) => set({ loading }),

  init: async () => {
    set({ loading: true });
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const isAdmin = session.user.user_metadata?.role === "admin" || session.user.email === import.meta.env.VITE_ADMIN_EMAIL;
      set({ user: session.user, isAdmin, loading: false });
    } else {
      set({ user: null, isAdmin: false, loading: false });
    }
    supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const isAdmin = session.user.user_metadata?.role === "admin" || session.user.email === import.meta.env.VITE_ADMIN_EMAIL;
        set({ user: session.user, isAdmin, loading: false });
        get().cartStore?.fetchCart(session.user.id);
      } else {
        set({ user: null, isAdmin: false, loading: false });
        useCartStore.getState().setCart([]);
      }
    });
  },
}));

// Cart Store
export const useCartStore = create((set, get) => ({
  items: [],
  loading: false,

  setCart: (items) => set({ items }),

  fetchCart: async (userId) => {
    if (!userId) return;
    set({ loading: true });
    const { data } = await getCart(userId);
    set({ items: data || [], loading: false });
  },

  addItem: async (userId, productId, quantity, size) => {
    if (!userId) return { error: "Please login to add items to cart" };
    const { data, error } = await addToCart(userId, productId, quantity, size);
    if (!error) await get().fetchCart(userId);
    return { data, error };
  },

  updateItem: async (cartId, quantity, userId) => {
    const { error } = await updateCartItem(cartId, quantity);
    if (!error) await get().fetchCart(userId);
    return { error };
  },

  removeItem: async (cartId, userId) => {
    const { error } = await removeFromCart(cartId);
    if (!error) await get().fetchCart(userId);
    return { error };
  },

  clearAll: async (userId) => {
    const { error } = await clearCart(userId);
    if (!error) set({ items: [] });
    return { error };
  },

  getTotal: () => {
    return get().items.reduce((total, item) => {
      return total + (item.products?.price || 0) * item.quantity;
    }, 0);
  },

  getCount: () => {
    return get().items.reduce((count, item) => count + item.quantity, 0);
  },
}));

// UI Store
export const useUIStore = create((set) => ({
  mobileMenuOpen: false,
  cartOpen: false,
  searchOpen: false,

  toggleMobileMenu: () => set((s) => ({ mobileMenuOpen: !s.mobileMenuOpen })),
  setMobileMenuOpen: (val) => set({ mobileMenuOpen: val }),
  toggleCart: () => set((s) => ({ cartOpen: !s.cartOpen })),
  setCartOpen: (val) => set({ cartOpen: val }),
  toggleSearch: () => set((s) => ({ searchOpen: !s.searchOpen })),
}));
