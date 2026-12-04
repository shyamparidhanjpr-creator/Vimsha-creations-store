import { useState } from 'react'
import ImageUploadButton from './ImageUploadButton'
import { newVariantId } from '../../utils/variants'

// Quick-add shortcuts for the admin only. The storefront shows exactly the variants saved here.
const PRESETS = [
  { name: 'Red', hex: '#d32f2f' }, { name: 'Maroon', hex: '#800000' }, { name: 'Rani Pink', hex: '#ff1493' },
  { name: 'Pink', hex: '#e91e63' }, { name: 'Peach', hex: '#ffab91' }, { name: 'Orange', hex: '#f57c00' },
  { name: 'Yellow', hex: '#ffd600' }, { name: 'Gold', hex: '#ffd700' }, { name: 'Green', hex: '#388e3c' },
  { name: 'Teal', hex: '#00897b' }, { name: 'Sky Blue', hex: '#03a9f4' }, { name: 'Blue', hex: '#1976d2' },
  { name: 'Navy', hex: '#0d47a1' }, { name: 'Purple', hex: '#7b1fa2' }, { name: 'Black', hex: '#212121' },
  { name: 'White', hex: '#ffffff' }, { name: 'Cream', hex: '#fffdd0' }, { name: 'Beige', hex: '#f5f5dc' }, { name: 'Grey', hex: '#9e9e9e' },
]

const blankVariant = (name = '', hex = '#d32f2f') => ({ id: newVariantId(), name, hex, image: '', images: [], stock: '', active: true, isDefault: false })

const thumb = { width: 54, height: 54, objectFit: 'cover', borderRadius: 6, display: 'block', border: '1px solid #e0e0e0' }
const tinyBtn = (bg) => ({ position: 'absolute', top: -6, right: -6, width: 18, height: 18, borderRadius: '50%', border: 'none', background: bg, color: '#fff', fontSize: 10, cursor: 'pointer', lineHeight: '18px', padding: 0 })

export default function VariantEditor({ variants, onChange, productStock }) {
  const [galleryUrl, setGalleryUrl] = useState({})
  const update = (id, patch) => onChange(variants.map(v => v.id === id ? { ...v, ...patch } : v))
  const remove = (id) => onChange(variants.filter(v => v.id !== id))
  const add = (name, hex) => onChange([...variants, { ...blankVariant(name, hex), isDefault: variants.length === 0 }])
  const setDefault = (id) => onChange(variants.map(v => ({ ...v, isDefault: v.id === id })))
  const move = (idx, dir) => {
    const next = [...variants]
    const j = idx + dir
    if (j < 0 || j >= next.length) return
    ;[next[idx], next[j]] = [next[j], next[idx]]
    onChange(next)
  }
  const addGallery = (id, urls) => {
    const v = variants.find(x => x.id === id)
    update(id, { images: [...(v.images || []), ...urls.filter(Boolean)] })
  }

  return (
    <div className="admin-form-group">
      <label><i className="fas fa-palette" style={{ marginRight: 6 }}></i>Colour Variants</label>
      <p style={{ fontSize: 12, color: '#777', margin: '0 0 10px' }}>
        Each colour can have its own image, gallery and stock. Customers see colour swatches only when 2 or more active colours exist.
        Leave stock empty to use the product stock ({productStock || 0}).
      </p>

      {variants.map((v, idx) => (
        <div key={v.id} className="variant-row" style={{ border: `1.5px solid ${v.isDefault ? '#e74c3c' : '#e0e0e0'}`, borderRadius: 10, padding: 12, marginBottom: 10, background: v.active ? '#fff' : '#f7f7f7' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <input type="color" value={v.hex} onChange={(e) => update(v.id, { hex: e.target.value })} title="Colour code" style={{ width: 38, height: 38, border: 'none', padding: 0, cursor: 'pointer', borderRadius: 6 }} />
            <input value={v.hex} onChange={(e) => update(v.id, { hex: e.target.value.trim() })} placeholder="#hex" style={{ width: 90 }} aria-label="HEX code" />
            <input value={v.name} onChange={(e) => update(v.id, { name: e.target.value })} placeholder="Colour name (e.g. Rani Pink)" required style={{ flex: 1, minWidth: 150 }} aria-label="Colour name" />
            <input type="number" min="0" value={v.stock ?? ''} onChange={(e) => update(v.id, { stock: e.target.value })} placeholder="Stock" title="Stock for this colour (empty = product stock)" style={{ width: 90 }} aria-label="Stock" />
          </div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap', marginTop: 10, fontSize: 13 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 5, margin: 0, fontWeight: 500 }}>
              <input type="checkbox" checked={v.active} onChange={(e) => update(v.id, { active: e.target.checked })} style={{ width: 'auto' }} /> Active
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 5, margin: 0, fontWeight: 500 }}>
              <input type="radio" name="default-variant" checked={v.isDefault} onChange={() => setDefault(v.id)} style={{ width: 'auto' }} /> Default colour
            </label>
            <span style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
              <button type="button" className="admin-btn secondary small" onClick={() => move(idx, -1)} disabled={idx === 0} title="Move up"><i className="fas fa-arrow-up"></i></button>
              <button type="button" className="admin-btn secondary small" onClick={() => move(idx, 1)} disabled={idx === variants.length - 1} title="Move down"><i className="fas fa-arrow-down"></i></button>
              <button type="button" className="admin-btn danger small" onClick={() => remove(v.id)} title="Remove colour"><i className="fas fa-trash"></i></button>
            </span>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 10 }}>
            <input type="url" value={v.image} onChange={(e) => update(v.id, { image: e.target.value })} placeholder="Image for this colour (URL or upload)" style={{ flex: 1 }} aria-label="Colour image" />
            <ImageUploadButton folder="variants" onUploaded={(urls) => update(v.id, { image: urls[0] })} />
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}>
            <input type="url" value={galleryUrl[v.id] || ''} onChange={(e) => setGalleryUrl(g => ({ ...g, [v.id]: e.target.value }))} placeholder="Extra gallery image URL for this colour (optional)" style={{ flex: 1 }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addGallery(v.id, [galleryUrl[v.id]]); setGalleryUrl(g => ({ ...g, [v.id]: '' })) } }} />
            <button type="button" className="admin-btn secondary small" onClick={() => { addGallery(v.id, [galleryUrl[v.id]]); setGalleryUrl(g => ({ ...g, [v.id]: '' })) }}><i className="fas fa-plus"></i></button>
            <ImageUploadButton multiple label="Gallery" folder="variants" onUploaded={(urls) => addGallery(v.id, urls)} />
          </div>

          {(v.image || v.images.length > 0) && (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
              {v.image && (
                <div style={{ position: 'relative' }}>
                  <img src={v.image} alt={`${v.name} main`} style={{ ...thumb, border: '2px solid #e74c3c' }} />
                  <button type="button" onClick={() => update(v.id, { image: '' })} style={tinyBtn('#e74c3c')} title="Remove">×</button>
                </div>
              )}
              {v.images.map((img, i) => (
                <div key={img + i} style={{ position: 'relative' }}>
                  <img src={img} alt={`${v.name} ${i + 1}`} style={thumb} />
                  <button type="button" onClick={() => update(v.id, { images: v.images.filter((_, k) => k !== i) })} style={tinyBtn('#e74c3c')} title="Remove">×</button>
                  <button type="button" onClick={() => update(v.id, { image: img, images: [v.image, ...v.images.filter((_, k) => k !== i)].filter(Boolean) })} style={{ ...tinyBtn('#1976d2'), right: 14 }} title="Use as main image for this colour">★</button>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      <div style={{ marginTop: 6 }}>
        <span style={{ fontSize: 12, color: '#666', fontWeight: 500 }}>Add colour:</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6, alignItems: 'center' }}>
          {PRESETS.map(c => {
            const used = variants.some(v => v.hex.toLowerCase() === c.hex)
            return (
              <button key={c.hex} type="button" title={c.name} disabled={used} onClick={() => add(c.name, c.hex)}
                style={{ width: 26, height: 26, borderRadius: '50%', background: c.hex, border: used ? '3px solid #333' : '2px solid #ddd', opacity: used ? 0.45 : 1, cursor: used ? 'default' : 'pointer', padding: 0 }} />
            )
          })}
          <button type="button" className="admin-btn secondary small" onClick={() => add('', '#888888')}><i className="fas fa-plus"></i> Custom colour</button>
        </div>
      </div>
    </div>
  )
}
