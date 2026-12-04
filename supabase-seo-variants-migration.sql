-- ============================================================
-- Vimsha Collection: category SEO pages + colour variants in orders
-- Run ONCE in Supabase Dashboard > SQL Editor (after supabase-setup.sql
-- and supabase-categories-migration.sql). Safe to re-run.
--
-- Only ADDS columns. No data is deleted or rewritten:
-- existing categories, products, colours and orders keep working as they are.
-- ============================================================

-- 1. Category page content and SEO (managed in Admin > Categories)
ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS description      TEXT,
  ADD COLUMN IF NOT EXISTS banner_url       TEXT,
  ADD COLUMN IF NOT EXISTS seo_title        TEXT,
  ADD COLUMN IF NOT EXISTS meta_description TEXT,
  ADD COLUMN IF NOT EXISTS meta_keywords    TEXT,
  -- Previous slugs: /old-slug permanently (301) redirects to the current URL
  ADD COLUMN IF NOT EXISTS old_slugs        TEXT[] NOT NULL DEFAULT '{}';

-- 2. Remember which colour was ordered
--    (colour variants themselves live in products.colors as JSON — no product schema change)
ALTER TABLE public.order_items
  ADD COLUMN IF NOT EXISTS variant_id TEXT,
  ADD COLUMN IF NOT EXISTS color_name TEXT,
  ADD COLUMN IF NOT EXISTS color_hex  TEXT;

-- Make PostgREST pick up the new columns immediately
NOTIFY pgrst, 'reload schema';
