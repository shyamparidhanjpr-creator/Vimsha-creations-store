// ============================================================
// Product colour variants
// Variants live in products.colors (TEXT[]), one JSON string per variant:
//   {"id","name","hex","image","images":[],"stock":number|null,"active":bool,"isDefault":bool}
// Older rows contain plain hex strings ("#d32f2f") or {"name","hex"} objects;
// those are read as active variants without their own image/stock.
// ============================================================

const HEX_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i

function parseEntry(raw) {
  if (raw && typeof raw === 'object') return raw
  if (typeof raw !== 'string') return null
  const s = raw.trim()
  if (!s) return null
  if (s.startsWith('{')) {
    try { return JSON.parse(s) } catch { return null }
  }
  return { hex: s }
}

const toInt = (v) => {
  if (v === null || v === undefined || v === '') return null
  const n = parseInt(v, 10)
  return Number.isFinite(n) ? Math.max(0, n) : null
}

// Normalise raw colors[] into variant objects. Never throws.
export function parseVariants(colors) {
  const list = Array.isArray(colors) ? colors : []
  const out = []
  const seen = new Set()
  list.forEach((raw, idx) => {
    const e = parseEntry(raw)
    if (!e) return
    const hex = typeof e.hex === 'string' && HEX_RE.test(e.hex.trim()) ? e.hex.trim().toLowerCase() : ''
    const name = typeof e.name === 'string' && e.name.trim() && !HEX_RE.test(e.name.trim()) ? e.name.trim() : ''
    if (!hex && !name) return
    let id = typeof e.id === 'string' && e.id ? e.id : `legacy-${idx}-${(hex || name).replace(/[^a-z0-9]/gi, '')}`
    if (seen.has(id)) id = `${id}-${idx}`
    seen.add(id)
    out.push({
      id,
      name: name || hex,
      hex: hex || '#cccccc',
      image: typeof e.image === 'string' ? e.image.trim() : '',
      images: Array.isArray(e.images) ? e.images.filter(u => typeof u === 'string' && u.trim()) : [],
      stock: toInt(e.stock),
      active: e.active !== false,
      isDefault: e.isDefault === true,
    })
  })
  return out
}

export function serializeVariants(variants) {
  return (variants || []).map(v => JSON.stringify({
    id: v.id,
    name: (v.name || '').trim(),
    hex: v.hex,
    image: v.image || '',
    images: (v.images || []).filter(Boolean),
    stock: toInt(v.stock),
    active: v.active !== false,
    isDefault: v.isDefault === true,
  }))
}

export function newVariantId() {
  return 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

// Variants for a frontend product object (cached products may predate .variants)
export function getVariants(product) {
  if (!product) return []
  return Array.isArray(product.variants) ? product.variants : parseVariants(product.colors)
}

export const getActiveVariants = (product) => getVariants(product).filter(v => v.active)

// Stock for a variant: its own stock if the admin set one, else the product's stock.
export function variantStock(product, variant) {
  const productStock = Math.max(0, parseInt(product?.stock, 10) || 0)
  if (!variant) return productStock
  return variant.stock === null || variant.stock === undefined ? productStock : variant.stock
}

export function isPurchasable(product, variant) {
  if (!product || product.isActive === false) return false
  if (variant && !variant.active) return false
  // Colours configured but none chosen/active: there is no valid option to buy.
  if (!variant && getVariants(product).length > 0) return false
  return variantStock(product, variant) > 0
}

// Default: admin-marked default (if active & in stock) → first in-stock active → first active.
export function getDefaultVariant(product) {
  const active = getActiveVariants(product)
  if (!active.length) return null
  const marked = active.find(v => v.isDefault)
  if (marked && isPurchasable(product, marked)) return marked
  return active.find(v => isPurchasable(product, v)) || marked || active[0]
}

export function findVariant(product, variantId) {
  if (!variantId) return null
  return getVariants(product).find(v => v.id === variantId) || null
}

// The variant a cart line refers to. Lines saved before variants existed have no
// variantId; they resolve to the product's default variant.
export function resolveLineVariant(product, variantId) {
  const v = findVariant(product, variantId)
  if (v) return v
  return variantId ? null : getDefaultVariant(product)
}

export const variantImage = (product, variant) => (variant && variant.image) || product?.image || ''

// Gallery for the selected colour: the variant's own images when it has any,
// otherwise the product's general gallery.
export function variantGallery(product, variant) {
  const own = variant ? [variant.image, ...(variant.images || [])].filter(Boolean) : []
  const base = own.length ? own : [product?.image, ...(product?.images || [])].filter(Boolean)
  return [...new Set(base)]
}

export const showSwatches = (product) => getActiveVariants(product).length > 1

export const isLightHex = (hex) => {
  const h = (hex || '').replace('#', '')
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h
  if (full.length !== 6) return false
  const [r, g, b] = [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16))
  return (r * 299 + g * 587 + b * 114) / 1000 > 215
}
