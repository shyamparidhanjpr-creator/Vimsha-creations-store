-- ============================================================
-- VIMSHA CREATION - Complete Supabase Database Setup
-- Run this ENTIRE file in Supabase Dashboard > SQL Editor
-- After running, admin login will work directly
-- ============================================================

-- ============================================================
-- STEP 1: CREATE ALL TABLES
-- ============================================================

-- Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  image_url TEXT,
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Products Table
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  old_price DECIMAL(10,2),
  image_url TEXT,
  images TEXT[] DEFAULT '{}',
  colors TEXT[] DEFAULT '{}',
  tag TEXT DEFAULT 'new' CHECK (tag IN ('new','sale','trending')),
  stock INT DEFAULT 0,
  rating DECIMAL(2,1) DEFAULT 0,
  reviews_count INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Profiles (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer','admin')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Addresses
CREATE TABLE IF NOT EXISTS addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT NOT NULL,
  type TEXT DEFAULT 'home' CHECK (type IN ('home','work','other')),
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Cart Items
CREATE TABLE IF NOT EXISTS cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  session_id TEXT,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','confirmed','packed','shipped','delivered','cancelled')),
  payment_method TEXT NOT NULL,
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending','paid','failed')),
  subtotal DECIMAL(10,2) NOT NULL,
  shipping DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,
  shipping_address JSONB,
  customer_name TEXT,
  customer_phone TEXT,
  customer_email TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Order Items
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_image TEXT,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Wishlist
CREATE TABLE IF NOT EXISTS wishlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, product_id)
);

-- Contact Messages
CREATE TABLE IF NOT EXISTS contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  subject TEXT,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'new' CHECK (status IN ('new','read','replied')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Newsletter Subscribers
CREATE TABLE IF NOT EXISTS newsletter (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- STEP 2: ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter ENABLE ROW LEVEL SECURITY;

-- Drop existing policies (if re-running)
DO $$ 
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN 
    SELECT policyname, tablename FROM pg_policies 
    WHERE schemaname = 'public'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I', pol.policyname, pol.tablename);
  END LOOP;
END $$;

-- Public read for categories & products (everyone can see)
CREATE POLICY "categories_public_read" ON categories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "products_public_read" ON products FOR SELECT TO anon, authenticated USING (true);

-- Profiles: users can read/update own
CREATE POLICY "profiles_select_own" ON profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- Addresses: own only
CREATE POLICY "addresses_select_own" ON addresses FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "addresses_insert_own" ON addresses FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "addresses_update_own" ON addresses FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "addresses_delete_own" ON addresses FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Cart: authenticated users
CREATE POLICY "cart_auth_select" ON cart_items FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "cart_auth_insert" ON cart_items FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "cart_auth_update" ON cart_items FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "cart_auth_delete" ON cart_items FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Cart: anonymous users (session based)
CREATE POLICY "cart_anon_select" ON cart_items FOR SELECT TO anon USING (session_id IS NOT NULL);
CREATE POLICY "cart_anon_insert" ON cart_items FOR INSERT TO anon WITH CHECK (session_id IS NOT NULL AND user_id IS NULL);
CREATE POLICY "cart_anon_update" ON cart_items FOR UPDATE TO anon USING (session_id IS NOT NULL AND user_id IS NULL);
CREATE POLICY "cart_anon_delete" ON cart_items FOR DELETE TO anon USING (session_id IS NOT NULL AND user_id IS NULL);

-- Orders: own only
CREATE POLICY "orders_select_own" ON orders FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "orders_insert_auth" ON orders FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "orders_insert_anon" ON orders FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "order_items_select" ON order_items FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
);
CREATE POLICY "order_items_insert" ON order_items FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "order_items_insert_anon" ON order_items FOR INSERT TO anon WITH CHECK (true);

-- Wishlist: own only
CREATE POLICY "wishlist_select_own" ON wishlist FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "wishlist_insert_own" ON wishlist FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "wishlist_delete_own" ON wishlist FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Contact & Newsletter: anyone can insert
CREATE POLICY "contact_insert" ON contact_messages FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "newsletter_insert" ON newsletter FOR INSERT TO anon, authenticated WITH CHECK (true);

-- ============================================================
-- STEP 3: ADMIN POLICIES (admin can do everything)
-- ============================================================

CREATE POLICY "admin_all_products" ON products FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "admin_all_categories" ON categories FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "admin_all_orders" ON orders FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "admin_all_order_items" ON order_items FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "admin_all_contacts" ON contact_messages FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "admin_all_newsletter" ON newsletter FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "admin_read_profiles" ON profiles FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- ============================================================
-- STEP 4: FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone)
  VALUES (
    NEW.id, 
    NEW.email, 
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- STEP 5: SEED CATEGORIES
-- ============================================================

INSERT INTO categories (name, slug, display_order) VALUES
  ('Rajputi Poshak', 'rajputi_poshak', 1),
  ('Odhni', 'odhni', 2),
  ('Cotton Suit', 'cotton_suit', 3),
  ('Gotta Laffa', 'gotta_laffa', 4),
  ('Kota Doriya', 'kota_doriya', 5),
  ('Banarasi Suit', 'banarasi_suit', 6),
  ('Work Suit', 'work_suit', 7),
  ('Hamrai Pure', 'hamrai_pure', 8),
  ('Jewellery', 'jewellery', 9),
  ('Bangles', 'bangles', 10),
  ('Girls Accessory', 'girls_accessory', 11),
  ('Makeup', 'makeup', 12)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- STEP 6: SEED SAMPLE PRODUCTS
-- ============================================================

INSERT INTO products (name, slug, category_id, description, price, old_price, image_url, colors, tag, stock, rating, reviews_count) VALUES
  ('Premium Rajputi Poshak', 'premium-rajputi-poshak', (SELECT id FROM categories WHERE slug='rajputi_poshak'), 'Authentic handcrafted Rajputi Poshak with intricate embroidery. Perfect for weddings and festivals.', 4999, 7999, 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&h=500&fit=crop', ARRAY['#d32f2f','#1976d2','#388e3c'], 'new', 15, 4.5, 128),
  ('Designer Silk Odhni', 'designer-silk-odhni', (SELECT id FROM categories WHERE slug='odhni'), 'Elegant designer silk odhni with traditional motifs. Ideal for all occasions.', 2999, 5999, 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=400&h=500&fit=crop', ARRAY['#ff1744','#ffd600','#00e676'], 'sale', 20, 5, 256),
  ('Bridal Lehenga Choli', 'bridal-lehenga-choli', (SELECT id FROM categories WHERE slug='rajputi_poshak'), 'Exquisite bridal lehenga choli with heavy embroidery and mirror work.', 12999, 18999, 'https://images.unsplash.com/photo-1596783074918-c84cb06531ca?w=400&h=500&fit=crop', ARRAY['#d32f2f','#c2185b','#7b1fa2'], 'trending', 8, 5, 342),
  ('Designer Anarkali Suit', 'designer-anarkali-suit', (SELECT id FROM categories WHERE slug='work_suit'), 'Stylish designer Anarkali suit perfect for parties and festive occasions.', 3499, 5999, 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=400&h=500&fit=crop', ARRAY['#1976d2','#388e3c','#f57c00'], 'new', 25, 4.5, 189),
  ('Pure Cotton Suit Set', 'pure-cotton-suit-set', (SELECT id FROM categories WHERE slug='cotton_suit'), 'Comfortable pure cotton suit set, ideal for daily wear and summer season.', 1649, 2999, 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&h=500&fit=crop&q=80', ARRAY['#fff','#ffc107','#e91e63'], 'sale', 30, 4, 95),
  ('Banarasi Silk Saree', 'banarasi-silk-saree', (SELECT id FROM categories WHERE slug='banarasi_suit'), 'Authentic Banarasi silk saree with golden zari work. A timeless classic.', 8999, 14999, 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=400&h=500&fit=crop&q=80', ARRAY['#d32f2f','#1976d2','#388e3c'], 'trending', 12, 5, 412),
  ('Party Wear Gown', 'party-wear-gown', (SELECT id FROM categories WHERE slug='work_suit'), 'Glamorous party wear gown with beautiful embellishments and flowy silhouette.', 5499, 8999, 'https://images.unsplash.com/photo-1596783074918-c84cb06531ca?w=400&h=500&fit=crop&q=80', ARRAY['#000','#d32f2f','#1976d2'], 'new', 18, 4.5, 167),
  ('Designer Kurti Set', 'designer-kurti-set', (SELECT id FROM categories WHERE slug='cotton_suit'), 'Trendy designer kurti set with block print work. Perfect for casual and festive wear.', 899, 1999, 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=400&h=500&fit=crop&q=80', ARRAY['#e91e63','#9c27b0','#00bcd4'], 'sale', 40, 4, 203),
  ('Kota Doriya Suit', 'kota-doriya-suit', (SELECT id FROM categories WHERE slug='kota_doriya'), 'Genuine Kota Doriya suit with intricate check weave. Lightweight and breathable.', 3299, 5499, 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&h=600&fit=crop', ARRAY['#6a1b9a','#1976d2','#d32f2f'], 'trending', 22, 4.5, 178),
  ('Hamrai Pure Silk', 'hamrai-pure-silk', (SELECT id FROM categories WHERE slug='hamrai_pure'), 'Premium Hamrai pure silk fabric suit, perfect for all special occasions.', 6499, 9999, 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=500&h=600&fit=crop', ARRAY['#388e3c','#f57c00','#d32f2f'], 'new', 10, 5, 234),
  ('Gold Jhumka Set', 'gold-jhumka-set', (SELECT id FROM categories WHERE slug='jewellery'), 'Handcrafted gold-plated jhumka earring set with traditional Rajasthani design.', 1299, 2499, 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&h=500&fit=crop', ARRAY['#ffd700','#c0a840'], 'new', 35, 4.5, 98),
  ('Colorful Bangle Set', 'colorful-bangle-set', (SELECT id FROM categories WHERE slug='bangles'), 'Beautiful set of 12 colorful bangles, perfect for festive occasions and weddings.', 499, 999, 'https://images.unsplash.com/photo-1611085583191-a3b181a88558?w=400&h=500&fit=crop', ARRAY['#d32f2f','#1976d2','#388e3c','#f57c00'], 'sale', 50, 4, 145)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- STEP 7: CREATE ADMIN USER
-- ============================================================
-- This creates admin profile for any existing user with this email.
-- FIRST: Go to Supabase Dashboard > Authentication > Users > Add User
--   Email: admin@vimshacreation.com
--   Password: Admin@123456
--   Click "Create User" (with email confirmed)
-- THEN run this to set admin role:

-- Make the user admin (run AFTER creating user in Auth dashboard)
DO $$
BEGIN
  -- If user already exists in profiles, update role
  UPDATE profiles SET role = 'admin' WHERE email = 'admin@vimshacreation.com';
  
  -- If profile doesn't exist yet (trigger may not have fired), insert it
  IF NOT FOUND THEN
    INSERT INTO profiles (id, email, full_name, role)
    SELECT id, email, 'Admin', 'admin'
    FROM auth.users
    WHERE email = 'admin@vimshacreation.com'
    ON CONFLICT (id) DO UPDATE SET role = 'admin';
  END IF;
END $$;

-- ============================================================
-- DONE! 
-- ============================================================
-- Now login at: https://vimsha-creations-store.vercel.app/admin
-- Email: admin@vimshacreation.com
-- Password: Admin@123456
-- ============================================================
