import { useEffect } from 'react'

// Sets per-page <head> tags (title, description, canonical, Open Graph, Twitter, robots, JSON-LD)
// and restores the original index.html values when the page unmounts.
// The Vercel middleware writes the same tags into the HTML for crawlers; this keeps them correct
// during client-side navigation.

const TAGS = {
  description: ['name', 'description'],
  keywords: ['name', 'keywords'],
  robots: ['name', 'robots'],
  ogTitle: ['property', 'og:title'],
  ogDescription: ['property', 'og:description'],
  ogUrl: ['property', 'og:url'],
  ogImage: ['property', 'og:image'],
  ogType: ['property', 'og:type'],
  twTitle: ['name', 'twitter:title'],
  twDescription: ['name', 'twitter:description'],
  twImage: ['name', 'twitter:image'],
  twUrl: ['name', 'twitter:url'],
}

function metaEl(attr, key) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    el.dataset.seoAdded = '1'
    document.head.appendChild(el)
  }
  return el
}

export function useSeo({ title, description, keywords, canonical, image, type = 'website', robots, jsonLd } = {}, deps = []) {
  useEffect(() => {
    if (!title) return undefined
    const restore = []
    const prevTitle = document.title
    document.title = title
    restore.push(() => { document.title = prevTitle })

    const values = {
      description, keywords, robots,
      ogTitle: title, ogDescription: description, ogUrl: canonical, ogImage: image, ogType: type,
      twTitle: title, twDescription: description, twImage: image, twUrl: canonical,
    }
    Object.entries(values).forEach(([k, v]) => {
      if (v === undefined || v === null) return
      const [attr, key] = TAGS[k]
      const el = metaEl(attr, key)
      const prev = el.getAttribute('content')
      const added = el.dataset.seoAdded === '1'
      el.setAttribute('content', v)
      restore.push(() => { if (added) el.remove(); else if (prev !== null) el.setAttribute('content', prev) })
    })

    if (canonical) {
      let link = document.head.querySelector('link[rel="canonical"]')
      const created = !link
      if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link) }
      const prev = link.getAttribute('href')
      link.setAttribute('href', canonical)
      restore.push(() => { if (created) link.remove(); else link.setAttribute('href', prev) })
    }

    const scripts = (Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : []).map(data => {
      const s = document.createElement('script')
      s.type = 'application/ld+json'
      s.dataset.pageSeo = '1'
      s.textContent = JSON.stringify(data)
      document.head.appendChild(s)
      return s
    })
    // Middleware-rendered JSON-LD for the first page is replaced by the live version.
    document.head.querySelectorAll('script[data-ssr-seo]').forEach(s => s.remove())
    restore.push(() => scripts.forEach(s => s.remove()))

    return () => restore.reverse().forEach(fn => fn())
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps
}
