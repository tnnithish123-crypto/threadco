import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://your-project.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "your-anon-key";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Auth helpers
export const signUp = async (email, password, fullName) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
  return { data, error };
};

export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { data, error };
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};

// Products
export const getProducts = async (filters = {}) => {
  let query = supabase.from("products").select("*");
  if (filters.category) query = query.eq("category", filters.category);
  if (filters.minPrice) query = query.gte("price", filters.minPrice);
  if (filters.maxPrice) query = query.lte("price", filters.maxPrice);
  if (filters.search) query = query.ilike("name", `%${filters.search}%`);
  if (filters.featured) query = query.eq("featured", true);
  const { data, error } = await query.order("created_at", { ascending: false });
  return { data, error };
};

export const getProduct = async (id) => {
  const { data, error } = await supabase.from("products").select("*").eq("id", id).single();
  return { data, error };
};

export const createProduct = async (product) => {
  const { data, error } = await supabase.from("products").insert(product).select().single();
  return { data, error };
};

export const updateProduct = async (id, updates) => {
  const { data, error } = await supabase.from("products").update(updates).eq("id", id).select().single();
  return { data, error };
};

export const deleteProduct = async (id) => {
  const { error } = await supabase.from("products").delete().eq("id", id);
  return { error };
};

// Cart
export const getCart = async (userId) => {
  const { data, error } = await supabase
    .from("cart")
    .select("*, products(*)")
    .eq("user_id", userId);
  return { data, error };
};

export const addToCart = async (userId, productId, quantity = 1, size) => {
  const { data: existing } = await supabase
    .from("cart")
    .select("*")
    .eq("user_id", userId)
    .eq("product_id", productId)
    .eq("size", size)
    .single();

  if (existing) {
    const { data, error } = await supabase
      .from("cart")
      .update({ quantity: existing.quantity + quantity })
      .eq("id", existing.id)
      .select()
      .single();
    return { data, error };
  }
  const { data, error } = await supabase
    .from("cart")
    .insert({ user_id: userId, product_id: productId, quantity, size })
    .select()
    .single();
  return { data, error };
};

export const updateCartItem = async (cartId, quantity) => {
  const { data, error } = await supabase
    .from("cart")
    .update({ quantity })
    .eq("id", cartId)
    .select()
    .single();
  return { data, error };
};

export const removeFromCart = async (cartId) => {
  const { error } = await supabase.from("cart").delete().eq("id", cartId);
  return { error };
};

export const clearCart = async (userId) => {
  const { error } = await supabase.from("cart").delete().eq("user_id", userId);
  return { error };
};

// Orders
export const createOrder = async (order) => {
  const { data, error } = await supabase.from("orders").insert(order).select().single();
  return { data, error };
};

export const getUserOrders = async (userId) => {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return { data, error };
};

export const getAllOrders = async () => {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });
  return { data, error };
};

export const updateOrderStatus = async (orderId, status) => {
  const { data, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId)
    .select()
    .single();
  return { data, error };
};

// Reviews
export const getReviews = async (productId) => {
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("product_id", productId)
    .order("created_at", { ascending: false });
  return { data, error };
};

export const addReview = async (review) => {
  const { data, error } = await supabase.from("reviews").insert(review).select().single();
  return { data, error };
};

// Storage
export const uploadProductImage = async (file, path) => {
  const { data, error } = await supabase.storage
    .from("product-images")
    .upload(path, file, { upsert: true });
  if (data) {
    const { data: urlData } = supabase.storage.from("product-images").getPublicUrl(path);
    return { url: urlData.publicUrl, error: null };
  }
  return { url: null, error };
};
