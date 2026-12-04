// Vercel Routing Middleware (runs before the SPA rewrite in vercel.json).
// Gives root-level category URLs real server responses for search engines:
//   /cotton-suit         → 200 HTML with category title/meta/canonical/OG/JSON-LD + crawlable H1 and product links
//   /Cotton_Suit         → 301 /cotton-suit            (one URL per category)
//   /old-slug            → 301 /new-slug               (admin renamed the slug)
//   /category/cotton-suit→ 301 /cotton-suit            (legacy URL)
//   /unknown, inactive   → 404 (the SPA still renders its "not found" page)
//   /sitemap.xml         → live sitemap of pages, active categories and products
// Everything else passes straight through to the static app.
import {
  resolveCategoryPath, renderCategoryHtml, renderNotFoundHtml, renderSitemap,
  fetchAllCategories, fetchCategoryProducts, fetchSitemapProducts,
} from './seo/render.js'
import { slugToUrl } from './src/utils/seoShared.js'

export const config = {
  // Skip static files (anything with an extension) and Vite assets; keep sitemap.xml.
  matcher: ['/sitemap.xml', '/((?!assets/|api/|_vercel/|.*\\.[a-zA-Z0-9]+$).+)'],
}

const passThrough = () => new Response(null, { headers: { 'x-middleware-next': '1' } })
const redirect = (to, request) => Response.redirect(new URL(to, request.url).toString(), 301)
const htmlHeaders = (maxAge) => ({
  'content-type': 'text/html; charset=utf-8',
  'cache-control': `public, max-age=0, s-maxage=${maxAge}, stale-while-revalidate=86400`,
})

async function indexHtml(request) {
  const res = await fetch(new URL('/index.html', request.url))
  return res.text()
}

export default async function middleware(request) {
  const url = new URL(request.url)
  const path = url.pathname

  try {
    if (path === '/sitemap.xml') {
      const [categories, products] = await Promise.all([fetchAllCategories(), fetchSitemapProducts()])
      return new Response(renderSitemap(categories, products), {
        headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400' },
      })
    }

    const segments = path.split('/').filter(Boolean).map(s => { try { return decodeURIComponent(s) } catch { return s } })

    if (segments[0] === 'category' && segments.length === 2) {
      return redirect(`/${slugToUrl(segments[1])}${url.search}`, request)
    }
    if (segments.length === 0) return passThrough()
    // The app has no other nested routes, so /x/y is always "not found"
    if (segments.length > 1) {
      return new Response(renderNotFoundHtml(await indexHtml(request)), { status: 404, headers: htmlHeaders(60) })
    }

    const categories = await fetchAllCategories()
    const result = resolveCategoryPath(segments[0], categories)

    if (result.type === 'pass') return passThrough()
    if (result.type === 'redirect') return redirect(result.to + url.search, request)
    if (result.type === 'notfound') {
      return new Response(renderNotFoundHtml(await indexHtml(request)), { status: 404, headers: htmlHeaders(60) })
    }
    const [html, products] = await Promise.all([indexHtml(request), fetchCategoryProducts(result.cat.id)])
    return new Response(renderCategoryHtml(html, result.cat, products), { status: 200, headers: htmlHeaders(300) })
  } catch {
    // Database unreachable: fall back to the normal SPA (still works, just without server SEO)
    return passThrough()
  }
}
