// ============================================================
// Server-side SEO for root-level category URLs (used by /middleware.js on Vercel).
// Pure functions: given index.html + data, return the HTML / redirect / sitemap.
// ============================================================
import {
  SITE_URL, SITE_NAME, slugToUrl, isReservedSlug, categorySeo, categoryIntro,
  breadcrumbJsonLd, categoryJsonLd,
} from '../src/utils/seoShared.js'

export const SUPABASE_URL = 'https://ebuseurpojvgsnqlkeeo.supabase.co'
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVidXNldXJwb2p2Z3NucWxrZWVvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU0MDg1MTUsImV4cCI6MjEwMDk4NDUxNX0.puurvu6L04a8RhklbAS6qNEWcj2R0su32MKORIYHEJk'

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const jsonForScript = (o) => JSON.stringify(o).replace(/</g, '\\u003c')

// Decide what a single-segment path like "/cotton_suit" means.
// categories: all rows (active and inactive) from the categories table.
//  → { type: 'page', cat } | { type: 'redirect', to } | { type: 'notfound' } | { type: 'pass' }
export function resolveCategoryPath(segment, categories) {
  const seg = String(segment || '')
  if (!seg || isReservedSlug(seg) || seg.includes('.')) return { type: 'pass' }
  const want = slugToUrl(seg)
  const cat = categories.find(c => slugToUrl(c.slug) === want)
  if (cat) {
    if (cat.is_active === false) return { type: 'notfound' }
    // One canonical URL per category (lowercase, hyphens)
    if (seg !== slugToUrl(cat.slug)) return { type: 'redirect', to: `/${slugToUrl(cat.slug)}` }
    return { type: 'page', cat }
  }
  const renamed = categories.find(c => c.is_active !== false && (c.old_slugs || []).some(o => slugToUrl(o) === want))
  if (renamed) return { type: 'redirect', to: `/${slugToUrl(renamed.slug)}` }
  return { type: 'notfound' }
}

function setTag(html, re, tag) {
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `    ${tag}\n  </head>`)
}

function setHead(html, { title, description, keywords, canonical, image, robots, type = 'website' }) {
  let h = html
  h = setTag(h, /<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`)
  h = setTag(h, /<meta\s+name="title"[^>]*>/i, `<meta name="title" content="${esc(title)}">`)
  h = setTag(h, /<meta\s+name="description"[^>]*>/i, `<meta name="description" content="${esc(description)}">`)
  if (keywords !== undefined) h = setTag(h, /<meta\s+name="keywords"[^>]*>/i, `<meta name="keywords" content="${esc(keywords)}">`)
  h = setTag(h, /<meta\s+name="robots"[^>]*>/i, `<meta name="robots" content="${esc(robots || 'index, follow')}">`)
  if (canonical) h = setTag(h, /<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${esc(canonical)}">`)
  const og = { 'og:type': type, 'og:url': canonical, 'og:title': title, 'og:description': description, 'og:image': image }
  for (const [k, v] of Object.entries(og)) if (v) h = setTag(h, new RegExp(`<meta\\s+property="${k}"[^>]*>`, 'i'), `<meta property="${k}" content="${esc(v)}">`)
  const tw = { 'twitter:url': canonical, 'twitter:title': title, 'twitter:description': description, 'twitter:image': image }
  for (const [k, v] of Object.entries(tw)) if (v) h = setTag(h, new RegExp(`<meta\\s+name="${k}"[^>]*>`, 'i'), `<meta name="${k}" content="${esc(v)}">`)
  return h
}

const productUrl = (id) => `/product?id=${encodeURIComponent(id)}`

// HTML for a category page. products: active products of this category
// ({ id, name, image_url, price }).
export function renderCategoryHtml(indexHtml, cat, products = []) {
  const seo = categorySeo(cat)
  const crumbs = [
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Shop', url: `${SITE_URL}/shop` },
    { name: cat.name, url: seo.canonical },
  ]
  let html = setHead(indexHtml, { ...seo })
  const ld = [breadcrumbJsonLd(crumbs), categoryJsonLd(cat, products.map(p => ({ id: p.id, name: p.name })))]
  html = html.replace('</head>', ld.map(o => `    <script type="application/ld+json" data-ssr-seo>${jsonForScript(o)}</script>`).join('\n') + '\n  </head>')

  // Crawlable content; React replaces it when the app starts.
  const items = products.slice(0, 48).map(p =>
    `<li><a href="${productUrl(p.id)}">${p.image_url ? `<img src="${esc(p.image_url)}" alt="${esc(p.name)}" width="160" height="160" loading="lazy">` : ''}<span>${esc(p.name)}</span> <strong>₹${Number(p.price).toLocaleString('en-IN')}</strong></a></li>`
  ).join('')
  const body = `<main class="ssr-category">` +
    `<section class="page-header"><div class="container"><h1>${esc(cat.name)}</h1>` +
    `<nav class="breadcrumb-nav" aria-label="Breadcrumb"><a href="/">Home</a> <span>/</span> <a href="/shop">Shop</a> <span>/</span> <span aria-current="page">${esc(cat.name)}</span></nav>` +
    `<p class="category-intro">${esc(categoryIntro(cat))}</p></div></section>` +
    `<section class="container"><p>${products.length} product${products.length === 1 ? '' : 's'} in ${esc(cat.name)}</p><ul class="ssr-products">${items}</ul></section>` +
    `</main>`
  return html.replace(/<div id="root"><\/div>/, `<div id="root">${body}</div>`)
}

export function renderNotFoundHtml(indexHtml) {
  return setHead(indexHtml, {
    title: `Page not found | ${SITE_NAME}`,
    description: "The page you're looking for doesn't exist or has moved.",
    robots: 'noindex, follow',
  }).replace(/<link\s+rel="canonical"[^>]*>\s*/i, '')
}

const STATIC_PAGES = [
  { path: '/', priority: '1.0', changefreq: 'daily' },
  { path: '/shop', priority: '0.9', changefreq: 'daily' },
  { path: '/about', priority: '0.5', changefreq: 'monthly' },
  { path: '/contact', priority: '0.5', changefreq: 'monthly' },
  { path: '/faq', priority: '0.4', changefreq: 'monthly' },
]

const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : undefined)

export function renderSitemap(categories = [], products = []) {
  const urls = [
    ...STATIC_PAGES.map(p => ({ loc: SITE_URL + p.path, changefreq: p.changefreq, priority: p.priority })),
    ...categories.filter(c => c.is_active !== false && !isReservedSlug(c.slug)).map(c => ({
      loc: `${SITE_URL}/${slugToUrl(c.slug)}`, lastmod: day(c.updated_at || c.created_at), changefreq: 'weekly', priority: '0.8',
    })),
    ...products.filter(p => p.is_active !== false).map(p => ({
      loc: `${SITE_URL}${productUrl(p.id)}`, lastmod: day(p.updated_at || p.created_at), changefreq: 'weekly', priority: '0.6',
    })),
  ]
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(u => `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`).join('\n') +
    '\n</urlset>\n'
}

// ---------- Supabase REST (public anon key, read-only data) ----------
async function rest(path) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
  })
  if (!res.ok) throw new Error(`Supabase ${res.status}`)
  return res.json()
}

export const fetchAllCategories = () => rest('categories?select=*&order=display_order')
export const fetchCategoryProducts = (categoryId) =>
  rest(`products?select=id,name,image_url,price,stock&is_active=eq.true&category_id=eq.${encodeURIComponent(categoryId)}&order=created_at.desc`)
export const fetchSitemapProducts = () => rest('products?select=id,updated_at,created_at,is_active&is_active=eq.true')
