import { useState, useEffect } from 'react'
import { adminGetCategories, adminAddCategory, adminUpdateCategory, adminDeleteCategory } from '../../lib/supabase'
import { STATIC_CATEGORIES } from '../../utils/categories'
import ImageUploadButton from './ImageUploadButton'

const EMPTY = { name: '', slug: '', image_url: '', display_order: 0, is_active: true }
const toSlug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
const fallbackImage = (slug) => STATIC_CATEGORIES.find(c => c.slug === slug)?.image || ''

export default function AdminCategories({ openAddSignal = 0 }) {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [created, setCreated] = useState(null)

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
    setForm({ name: c.name, slug: c.slug, image_url: c.image_url || '', display_order: c.display_order || 0, is_active: c.is_active !== false })
    setShowModal(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      slug: (form.slug || toSlug(form.name)).trim(),
      image_url: form.image_url || null,
      display_order: parseInt(form.display_order) || 0,
      is_active: form.is_active,
    }
    const { error } = editing ? await adminUpdateCategory(editing.id, payload) : await adminAddCategory(payload)
    setSaving(false)
    if (error) { alert('Error: ' + error.message); return }
    setShowModal(false)
    if (!editing) setCreated({ name: payload.name, path: `/category/${payload.slug.replace(/_/g, '-')}` })
    load()
  }

  const toggleActive = async (c) => {
    const { error } = await adminUpdateCategory(c.id, { is_active: !c.is_active })
    if (error) { alert('Error: ' + error.message); return }
    load()
  }

  const handleDelete = async (c) => {
    if (!confirm(`Delete category "${c.name}"? Its products will stay but become uncategorised. To only hide it, use the eye button instead.`)) return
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

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <p style={{ color: '#666', fontSize: 13 }}>Each active category automatically gets its own page at <code>/category/&lt;slug&gt;</code>, appears on the homepage and in the menu.</p>
        <button className="admin-btn primary" onClick={openAdd}><i className="fas fa-plus"></i> Add Category</button>
      </div>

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
            <thead><tr><th>Category</th><th>Page URL</th><th>Order</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {categories.map(c => (
                <tr key={c.id}>
                  <td>
                    <div className="product-cell">
                      {(c.image_url || fallbackImage(c.slug)) && <img src={c.image_url || fallbackImage(c.slug)} alt={c.name} />}
                      <span>{c.name}</span>
                    </div>
                  </td>
                  <td><code>/category/{c.slug.replace(/_/g, '-')}</code></td>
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
                  <input value={form.name} onChange={(e) => set('name', e.target.value)} required placeholder="e.g. Saree" />
                </div>
                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label>Slug (URL)</label>
                    <input value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder={toSlug(form.name) || 'auto-generated'} />
                  </div>
                  <div className="admin-form-group">
                    <label>Display Order</label>
                    <input type="number" value={form.display_order} onChange={(e) => set('display_order', e.target.value)} />
                  </div>
                </div>
                <div className="admin-form-group">
                  <label>Category Image</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input type="url" value={form.image_url} onChange={(e) => set('image_url', e.target.value)} placeholder="https://... or upload" style={{ flex: 1 }} />
                    <ImageUploadButton folder="categories" onUploaded={(urls) => set('image_url', urls[0])} />
                  </div>
                  {(form.image_url || fallbackImage(form.slug)) && (
                    <img src={form.image_url || fallbackImage(form.slug)} alt="Preview" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: '50%', marginTop: 8, border: '2px solid #e0e0e0' }} />
                  )}
                </div>
                <div className="admin-form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input type="checkbox" checked={form.is_active} onChange={(e) => set('is_active', e.target.checked)} style={{ width: 'auto' }} /> Visible on website
                  </label>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="admin-btn primary" disabled={saving}>{saving ? 'Saving...' : 'Save Category'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
