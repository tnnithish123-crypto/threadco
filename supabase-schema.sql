-- ============================================================
-- ThreadCo — Supabase Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- PRODUCTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  original_price NUMERIC(10,2),
  category TEXT NOT NULL CHECK (category IN ('men', 'women', 'kids')),
  images TEXT[] DEFAULT '{}',
  sizes TEXT[] DEFAULT '{}',
  description TEXT,
  stock INTEGER DEFAULT 0,
  featured BOOLEAN DEFAULT false,
  tags TEXT[] DEFAULT '{}',
  rating NUMERIC(3,2) DEFAULT 0,
  reviews_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- CART TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS cart (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER DEFAULT 1 CHECK (quantity > 0),
  size TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ORDERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  products JSONB NOT NULL DEFAULT '[]',
  total_price NUMERIC(10,2) NOT NULL,
  status TEXT DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  payment_id TEXT,
  shipping_address JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- REVIEWS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS reviews (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Products: public read, admin write
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Products are publicly viewable" ON products FOR SELECT USING (true);
CREATE POLICY "Authenticated users can modify products" ON products FOR ALL USING (auth.role() = 'authenticated');

-- Cart: users can only see/modify their own cart
ALTER TABLE cart ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own cart" ON cart FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert to own cart" ON cart FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own cart" ON cart FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete from own cart" ON cart FOR DELETE USING (auth.uid() = user_id);

-- Orders: users can see their own orders
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own orders" ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create orders" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Reviews: public read, auth write
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Reviews are publicly viewable" ON reviews FOR SELECT USING (true);
CREATE POLICY "Authenticated users can add reviews" ON reviews FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- STORAGE BUCKET for product images
-- ============================================================
-- Create a storage bucket named "product-images" in Supabase Storage
-- Set it to public access
-- INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', true);

-- ============================================================
-- SAMPLE DATA (optional)
-- ============================================================
INSERT INTO products (name, price, original_price, category, images, sizes, description, stock, featured, tags, rating, reviews_count) VALUES
  ('Linen Relaxed Shirt', 1899, 2499, 'men', ARRAY['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80'], ARRAY['S','M','L','XL','XXL'], 'A breathable linen shirt perfect for warm days.', 25, true, ARRAY['summer','linen','casual'], 4.5, 48),
  ('Cotton Wrap Dress', 2299, 3199, 'women', ARRAY['https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&q=80'], ARRAY['XS','S','M','L','XL'], 'Elegant wrap dress in soft cotton.', 15, true, ARRAY['elegant','cotton','dress'], 4.8, 72),
  ('Kids Cartoon Tee', 699, 999, 'kids', ARRAY['https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=600&q=80'], ARRAY['2Y','4Y','6Y','8Y','10Y'], 'Soft and playful tee for kids.', 50, true, ARRAY['kids','cotton','casual'], 4.6, 33),
  ('Slim Chino Pants', 1699, 2199, 'men', ARRAY['https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80'], ARRAY['28','30','32','34','36'], 'Classic slim chinos with a modern cut.', 30, false, ARRAY['chino','slim','smart'], 4.3, 61);
