import { useState, useEffect } from 'react'
import { adminGetCategories, adminAddCategory, adminUpdateCategory, adminDeleteCategory } from '../../lib/supabase'
import { STATIC_CATEGORIES } from '../../utils/categories'
import { slugToUrl, nameToSlug, isReservedSlug, isValidSlug, categorySeo, SITE_URL } from '../../utils/seoShared'
import ImageUploadButton from './ImageUploadButton'

const SEO_FIELDS = ['description', 'banner_url', 'seo_title', 'meta_description', 'meta_keywords']
const EMPTY = { name: '', slug: '', image_url: '', display_order: 0, is_active: true, description: '', banner_url: '', seo_title: '', meta_description: '', meta_keywords: '' }
const fallbackImage = (slug) => STATIC_CATEGORIES.find(c => c.slug === slug)?.image || ''

export default function AdminCategories({ openAddSignal = 0 }) {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [created, setCreated] = useState(null)

  // SEO columns exist only after supabase-seo-variants-migration.sql has been run.
  const hasSeoColumns = categories.length === 0 || 'seo_title' in categories[0]
  const hasOldSlugs = categories.length > 0 && 'old_slugs' in categories[0]

  const load = async () => {
    setLoading(true)
    setCategories(await adminGetCategories())
    setLoading(false)
  }
  useEffect(() => { load() }, [])
  // "New Page" button anywhere in admin opens the form here
  useEffect(() => { if (openAddSignal > 0 && !loading) openAdd() }, [openAddSignal, loading])

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const openAdd = () => {
    setEditing(null)
    setForm({ ...EMPTY, display_order: categories.length + 1 })
    setShowModal(true)
  }
  const openEdit = (c) => {
    setEditing(c)
    setForm({
      name: c.name, slug: c.slug, image_url: c.image_url || '', display_order: c.display_order || 0, is_active: c.is_active !== false,
      ...Object.fromEntries(SEO_FIELDS.map(f => [f, c[f] || ''])),
    })
    setShowModal(true)
  }

  const slug = (form.slug || nameToSlug(form.name)).trim().toLowerCase()
  const slugError = !slug ? 'Slug is required'
    : !isValidSlug(slug) ? 'Use only lowercase letters, numbers and hyphens (e.g. chanderi-suits)'
    : isReservedSlug(slug) ? `"/${slugToUrl(slug)}" is used by another page of the website`
    : categories.some(c => c.id !== editing?.id && (slugToUrl(c.slug) === slugToUrl(slug) || (c.old_slugs || []).some(o => slugToUrl(o) === slugToUrl(slug))))
      ? `Another category already uses /${slugToUrl(slug)}` : ''

  const handleSave = async (e) => {
    e.preventDefault()
    if (slugError) { alert(slugError); return }
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      slug,
      image_url: form.image_url || null,
      display_order: parseInt(form.display_order) || 0,
      is_active: form.is_active,
    }
    if (hasSeoColumns) SEO_FIELDS.forEach(f => { payload[f] = form[f]?.trim() || null })
    // Renamed slug: keep the old one so /old-url permanently redirects to the new URL.
    if (editing && hasOldSlugs && slugToUrl(editing.slug) !== slugToUrl(slug)) {
      payload.old_slugs = [...new Set([...(editing.old_slugs || []), editing.slug])].filter(o => slugToUrl(o) !== slugToUrl(slug))
    }
    const { error } = editing ? await adminUpdateCategory(editing.id, payload) : await adminAddCategory(payload)
    setSaving(false)
    if (error) { alert('Error: ' + error.message); return }
    setShowModal(false)
    if (!editing) setCreated({ name: payload.name, path: `/${slugToUrl(payload.slug)}` })
    load()
  }

  const toggleActive = async (c) => {
    const { error } = await adminUpdateCategory(c.id, { is_active: !c.is_active })
    if (error) { alert('Error: ' + error.message); return }
    load()
  }

  const handleDelete = async (c) => {
    if (!confirm(`Delete category "${c.name}"? Its products will stay but become uncategorised, and /${slugToUrl(c.slug)} will show "not found". To only hide it, use the eye button instead.`)) return
    const { error } = await adminDeleteCategory(c.id)
    if (error) { alert('Error: ' + error.message); return }
    load()
  }

  if (loading) {
    return (
      <div className="admin-empty">
        <i className="fas fa-spinner fa-spin" style={{ fontSize: '32px', color: '#e74c3c' }}></i>
        <p>Loading categories...</p>
      </div>
    )
  }

  const preview = categorySeo({ ...form, slug: slug || 'your-category', name: form.name || 'Category' })

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <p style={{ color: '#666', fontSize: 13 }}>Each active category automatically gets its own page at <code>{SITE_URL.replace('https://', '')}/&lt;slug&gt;</code>, appears on the homepage, menu and sitemap.</p>
        <button className="admin-btn primary" onClick={openAdd}><i className="fas fa-plus"></i> Add Category</button>
      </div>

      {!hasSeoColumns && (
        <div style={{ background: '#fff8e1', color: '#8d6e00', padding: '12px 16px', borderRadius: 8, marginBottom: 16, fontSize: 13 }}>
          <i className="fas fa-exclamation-triangle"></i> Category description, banner and SEO fields need a one-time database update.
          Run <code>supabase-seo-variants-migration.sql</code> in Supabase → SQL Editor, then reload this page.
        </div>
      )}

      {created && (
        <div style={{ background: '#e8f5e9', color: '#2e7d32', padding: '12px 16px', borderRadius: 8, marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span><i className="fas fa-check-circle"></i> New page "{created.name}" is live at <code>{created.path}</code>. Add products to it from the Products tab.</span>
          <span>
            <a href={created.path} target="_blank" rel="noreferrer" className="admin-btn primary small" style={{ marginRight: 6 }}>View Page</a>
            <button className="admin-btn secondary small" onClick={() => setCreated(null)}>Dismiss</button>
          </span>
        </div>
      )}

      <div className="admin-table-container">
        <div className="admin-table-header"><h3>Categories ({categories.length})</h3></div>
        {categories.length ? (
          <table className="admin-table">
            <thead><tr><th>Category</th><th>Page URL</th><th>SEO</th><th>Order</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {categories.map(c => (
                <tr key={c.id}>
                  <td>
                    <div className="product-cell">
                      {(c.image_url || fallbackImage(c.slug)) && <img src={c.image_url || fallbackImage(c.slug)} alt={c.name} />}
                      <span>{c.name}</span>
                    </div>
                  </td>
                  <td>
                    <a href={`/${slugToUrl(c.slug)}`} target="_blank" rel="noreferrer"><code>/{slugToUrl(c.slug)}</code></a>
                    {(c.old_slugs || []).length > 0 && <div style={{ fontSize: 11, color: '#888' }}>redirects from {(c.old_slugs || []).map(o => `/${slugToUrl(o)}`).join(', ')}</div>}
                  </td>
                  <td style={{ fontSize: 12 }}>{hasSeoColumns ? (c.seo_title || c.meta_description ? <span style={{ color: '#2e7d32' }}>Custom</span> : <span style={{ color: '#888' }}>Auto</span>) : '–'}</td>
                  <td>{c.display_order}</td>
                  <td><span className={`status-badge ${c.is_active ? 'delivered' : 'cancelled'}`}>{c.is_active ? 'Visible' : 'Hidden'}</span></td>
                  <td>
                    <button className="admin-btn secondary small" onClick={() => openEdit(c)} style={{ marginRight: 6 }} title="Edit"><i className="fas fa-pen"></i></button>
                    <button className="admin-btn secondary small" onClick={() => toggleActive(c)} style={{ marginRight: 6 }} title={c.is_active ? 'Hide' : 'Show'}><i className={`fas ${c.is_active ? 'fa-eye-slash' : 'fa-eye'}`}></i></button>
                    <button className="admin-btn danger small" onClick={() => handleDelete(c)} title="Delete"><i className="fas fa-trash"></i></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="admin-empty"><i className="fas fa-tags"></i><p>No categories yet.</p></div>
        )}
      </div>

      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editing ? 'Edit Category' : 'Add Category'}</h3>
              <button className="admin-modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label>Name *</label>
                  <input value={form.name} onChange={(e) => set('name', e.target.value)} required placeholder="e.g. Chanderi Suits" />
                </div>
                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label>Slug (URL)</label>
                    <input value={form.slug} onChange={(e) => set('slug', e.target.value.toLowerCase())} placeholder={nameToSlug(form.name) || 'auto-generated'} />
                    <small style={{ display: 'block', marginTop: 4, color: slugError ? '#c62828' : '#2e7d32', fontSize: 12 }}>
                      {slugError || <>Page: <code>{SITE_URL}/{slugToUrl(slug)}</code></>}
                    </small>
                    {editing && slug && slugToUrl(editing.slug) !== slugToUrl(slug) && !slugError && (
                      <small style={{ display: 'block', marginTop: 2, color: '#8d6e00', fontSize: 12 }}>
                        {hasOldSlugs ? `/${slugToUrl(editing.slug)} will permanently redirect (301) to the new URL.` : 'Run the database migration first so the old URL can redirect to the new one.'}
                      </small>
                    )}
                  </div>
                  <div className="admin-form-group">
                    <label>Display Order</label>
                    <input type="number" value={form.display_order} onChange={(e) => set('display_order', e.target.value)} />
                  </div>
                </div>
                <div className="admin-form-group">
                  <label>Category Image (homepage circle)</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input type="url" value={form.image_url} onChange={(e) => set('image_url', e.target.value)} placeholder="https://... or upload" style={{ flex: 1 }} />
                    <ImageUploadButton folder="categories" onUploaded={(urls) => set('image_url', urls[0])} />
                  </div>
                  {(form.image_url || fallbackImage(form.slug)) && (
                    <img src={form.image_url || fallbackImage(form.slug)} alt="Preview" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: '50%', marginTop: 8, border: '2px solid #e0e0e0' }} />
                  )}
                </div>

                <fieldset disabled={!hasSeoColumns} style={{ border: '1px solid #eee', borderRadius: 10, padding: '12px 14px', margin: '6px 0 12px', opacity: hasSeoColumns ? 1 : 0.55 }}>
                  <legend style={{ fontSize: 13, fontWeight: 600, padding: '0 6px' }}>Category page & SEO {!hasSeoColumns && '(needs database migration)'}</legend>
                  <div className="admin-form-group">
                    <label>Banner Image (top of category page)</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input type="url" value={form.banner_url} onChange={(e) => set('banner_url', e.target.value)} placeholder="Wide image, e.g. 1600×500 (falls back to the category image)" style={{ flex: 1 }} />
                      <ImageUploadButton folder="categories" onUploaded={(urls) => set('banner_url', urls[0])} />
                    </div>
                    {form.banner_url && <img src={form.banner_url} alt="Banner preview" style={{ width: '100%', maxHeight: 110, objectFit: 'cover', borderRadius: 8, marginTop: 8 }} />}
                  </div>
                  <div className="admin-form-group">
                    <label>Description (shown under the heading)</label>
                    <textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={3} placeholder="A few sentences about this collection for customers and search engines" />
                  </div>
                  <div className="admin-form-group">
                    <label>SEO Title <small style={{ color: '#888' }}>({(form.seo_title || '').length}/60)</small></label>
                    <input value={form.seo_title} onChange={(e) => set('seo_title', e.target.value)} placeholder={categorySeo({ name: form.name || 'Category', slug }).title} />
                  </div>
                  <div className="admin-form-group">
                    <label>Meta Description <small style={{ color: '#888' }}>({(form.meta_description || '').length}/160)</small></label>
                    <textarea value={form.meta_description} onChange={(e) => set('meta_description', e.target.value)} rows={2} placeholder="Leave empty to use the description" />
                  </div>
                  <div className="admin-form-group">
                    <label>Meta Keywords (comma separated)</label>
                    <input value={form.meta_keywords} onChange={(e) => set('meta_keywords', e.target.value)} placeholder="e.g. chanderi suit, chanderi suit online, jaipur" />
                  </div>
                  <div style={{ background: '#f8f9fa', borderRadius: 8, padding: '10px 12px', fontSize: 12 }}>
                    <div style={{ color: '#1a0dab', fontSize: 15 }}>{preview.title}</div>
                    <div style={{ color: '#006621' }}>{preview.canonical}</div>
                    <div style={{ color: '#545454' }}>{preview.description}</div>
                  </div>
                </fieldset>

                <div className="admin-form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input type="checkbox" checked={form.is_active} onChange={(e) => set('is_active', e.target.checked)} style={{ width: 'auto' }} /> Visible on website (inactive categories return "not found")
                  </label>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="admin-btn primary" disabled={saving || !!slugError}>{saving ? 'Saving...' : 'Save Category'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
