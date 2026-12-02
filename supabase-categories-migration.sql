-- ============================================================
-- Run this ONCE in Supabase Dashboard > SQL Editor
-- (after supabase-setup.sql). Safe to re-run.
-- Enables: image uploads from the admin dashboard and live updates
-- of category/product pages.
-- ============================================================

-- 1. Public storage bucket for product and category images
INSERT INTO storage.buckets (id, name, public)
VALUES ('site-images', 'site-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "site_images_public_read" ON storage.objects;
DROP POLICY IF EXISTS "site_images_admin_insert" ON storage.objects;
DROP POLICY IF EXISTS "site_images_admin_update" ON storage.objects;
DROP POLICY IF EXISTS "site_images_admin_delete" ON storage.objects;

CREATE POLICY "site_images_public_read" ON storage.objects FOR SELECT
  TO anon, authenticated USING (bucket_id = 'site-images');

CREATE POLICY "site_images_admin_insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'site-images' AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "site_images_admin_update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'site-images' AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "site_images_admin_delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'site-images' AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- 2. Realtime: pages update as soon as admin changes products/categories
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND tablename='products') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.products;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND tablename='categories') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.categories;
  END IF;
END $$;
