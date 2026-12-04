// ============================================================
// SEO + URL rules shared by the React app and the Vercel middleware (middleware.js).
// Keep this file free of browser/Vite-only imports.
// ============================================================

export const SITE_URL = 'https://vimshacollection.com'
export const SITE_NAME = 'Vimsha Collection'
export const DEFAULT_OG_IMAGE = 'https://res.cloudinary.com/dlfwmixyq/image/upload/v1784648151/sp-1_om6bln.png'

// First path segments owned by the app. A category can never use one of these slugs.
export const RESERVED_SLUGS = [
  'shop', 'about', 'contact', 'product', 'products', 'faq', 'admin', 'category', 'categories',
  'api', 'assets', 'cart', 'checkout', 'login', 'register', 'account', 'search', 'wishlist',
  'sitemap.xml', 'robots.txt', 'index.html', 'favicon.ico', '404',
]

// Category URL segment: lowercase, underscores → hyphens ("cotton_suit" → "cotton-suit").
export const slugToUrl = (slug = '') => String(slug).trim().toLowerCase().replace(/_/g, '-')
export const sameSlug = (a, b) => slugToUrl(a) === slugToUrl(b)
export const isReservedSlug = (slug) => RESERVED_SLUGS.includes(slugToUrl(slug))
// Slug for a new category name: "Chanderi Suits" → "chanderi-suits"
export const nameToSlug = (name = '') => String(name).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
export const isValidSlug = (slug) => /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(String(slug))
export const categoryUrl = (slug) => `${SITE_URL}/${slugToUrl(slug)}`

const clip = (s, n) => {
  const t = String(s || '').replace(/\s+/g, ' ').trim()
  return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t
}

// Title / description / keywords for a category page. `cat` uses DB column names.
export function categorySeo(cat) {
  const name = cat.name
  const title = cat.seo_title?.trim() || `${name} Online – Buy Authentic ${name} | ${SITE_NAME}`
  const description = clip(
    cat.meta_description?.trim() ||
    cat.description?.trim() ||
    `Shop authentic ${name} online at ${SITE_NAME}. Handcrafted Rajasthani ethnic wear from Jaipur with prepaid orders and Pan India delivery.`,
    160
  )
  const keywords = cat.meta_keywords?.trim() || `${name.toLowerCase()}, buy ${name.toLowerCase()} online, ${name.toLowerCase()} jaipur, rajasthani ethnic wear, ${SITE_NAME.toLowerCase()}`
  return {
    title,
    description,
    keywords,
    canonical: categoryUrl(cat.slug),
    image: cat.banner_url || cat.image_url || DEFAULT_OG_IMAGE,
  }
}

export const categoryIntro = (cat) =>
  cat.description?.trim() ||
  `Explore our ${cat.name} collection – handpicked, authentic Rajasthani craftsmanship from Jaipur, delivered across India.`

export function breadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
  }
}

const productUrl = (id) => `${SITE_URL}/product?id=${encodeURIComponent(id)}`

// products: [{ id, name, image, price, stock }]
export function categoryJsonLd(cat, products = []) {
  const seo = categorySeo(cat)
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: cat.name,
    url: seo.canonical,
    description: seo.description,
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: products.length,
      itemListElement: products.slice(0, 30).map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: productUrl(p.id),
        name: p.name,
      })),
    },
  }
}

export function productJsonLd(p, { colorName, image } = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    image: [image || p.image, ...(p.images || [])].filter(Boolean).slice(0, 6),
    description: clip(p.description || p.name, 300),
    sku: `SP-${String(p.id).slice(0, 8)}`,
    brand: { '@type': 'Brand', name: SITE_NAME },
    ...(colorName ? { color: colorName } : {}),
    ...(p.reviews > 0 && p.rating > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.reviews } } : {}),
    offers: {
      '@type': 'Offer',
      url: productUrl(p.id),
      priceCurrency: 'INR',
      price: Number(p.price).toFixed(2),
      availability: (p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'),
      seller: { '@type': 'Organization', name: SITE_NAME },
    },
  }
}
