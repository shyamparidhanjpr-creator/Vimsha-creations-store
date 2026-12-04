// ============================================================
// Category helpers: static defaults (fallback + bundled images),
// and user-friendly URL helpers (/rajputi-poshak)
// ============================================================
import rajputiPoshak from '../assets/images/bar/rajputi_poshak.jpeg'
import odhni from '../assets/images/bar/odhni.jpeg'
import cottonSuit from '../assets/images/bar/cotton_suit.jpeg'
import gottaLaffa from '../assets/images/bar/gotta_laffajpeg.jpeg'
import kotaDoriya from '../assets/images/bar/kota_doriya.jpeg'
import banarsiSuit from '../assets/images/bar/banarsi_suit.jpg'
import workSuit from '../assets/images/bar/work_suit.jpeg'
import hamraiPure from '../assets/images/bar/hamrai_pure.jpeg'
import jewellery from '../assets/images/bar/jewellery.jpeg'
import bangles from '../assets/images/bar/bangles2.jpeg'
import girlsAccessory from '../assets/images/bar/girls_accesary.jpeg'
import makeup from '../assets/images/bar/makeup.jpeg'

export const STATIC_CATEGORIES = [
  { name: 'Rajputi Poshak', slug: 'rajputi_poshak', image: rajputiPoshak },
  { name: 'Odhni', slug: 'odhni', image: odhni },
  { name: 'Cotton Suit', slug: 'cotton_suit', image: cottonSuit },
  { name: 'Gotta Laffa', slug: 'gotta_laffa', image: gottaLaffa },
  { name: 'Kota Doriya', slug: 'kota_doriya', image: kotaDoriya },
  { name: 'Banarasi Suit', slug: 'banarasi_suit', image: banarsiSuit },
  { name: 'Work Suit', slug: 'work_suit', image: workSuit },
  { name: 'Hamrai Pure', slug: 'hamrai_pure', image: hamraiPure },
  { name: 'Jewellery', slug: 'jewellery', image: jewellery },
  { name: 'Bangles', slug: 'bangles', image: bangles },
  { name: 'Girls Accessory', slug: 'girls_accessory', image: girlsAccessory },
  { name: 'Makeup', slug: 'makeup', image: makeup },
]

const STATIC_IMAGE_BY_SLUG = Object.fromEntries(STATIC_CATEGORIES.map(c => [c.slug, c.image]))

// URL rules live in seoShared.js so the Vercel middleware applies exactly the same ones.
export { slugToUrl, sameSlug, isReservedSlug, nameToSlug } from './seoShared'
import { slugToUrl } from './seoShared'

export const categoryPath = (slug) => `/${slugToUrl(slug)}`

// Merge a DB category row with bundled image fallback.
// SEO columns (description, banner_url, seo_title, …) exist after supabase-seo-variants-migration.sql.
export function normalizeCategory(c) {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    image: c.image_url || STATIC_IMAGE_BY_SLUG[c.slug] || '',
    order: c.display_order ?? 0,
    description: c.description || '',
    banner: c.banner_url || '',
    seoTitle: c.seo_title || '',
    metaDescription: c.meta_description || '',
    metaKeywords: c.meta_keywords || '',
    oldSlugs: Array.isArray(c.old_slugs) ? c.old_slugs : [],
    raw: c,
  }
}