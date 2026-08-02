import { useState, useEffect } from 'react'
import { adminGetProducts, adminAddProduct, adminUpdateProduct, adminDeleteProduct, adminGetCategories } from '../../lib/supabase'

const EMPTY_PRODUCT = {
  name: '', category_id: '', tag: '', price: '', old_price: '',
  stock: '', image_url: '', description: '', rating: 4, reviews_count: 0, slug: '', colors: [], is_active: true
}

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [formData, setFormData] = useState(EMPTY_PRODUCT)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [prods, cats] = await Promise.all([
        adminGetProducts(),
        adminGetCategories()
      ])
      setProducts(prods)
      setCategories(cats)
    } catch (err) {
      console.error('Load error:', err)
    }
    setLoading(false)
  }

  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchCategory = !filterCategory || p.category_id === filterCategory
    return matchSearch && matchCategory
  })

  const generateSlug = (name) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  }

  const openAddModal = () => {
    setEditingProduct(null)
    setFormData(EMPTY_PRODUCT)
    setShowModal(true)
  }

  const openEditModal = (product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name || '',
      category_id: product.category_id || '',
      tag: product.tag || '',
      price: String(product.price || ''),
      old_price: String(product.old_price || ''),
      stock: String(product.stock || ''),
      image_url: product.image_url || '',
      description: product.description || '',
      rating: product.rating || 4,
      reviews_count: product.reviews_count || 0,
      slug: product.slug || '',
      colors: product.colors || [],
      is_active: product.is_active !== false
    })
    setShowModal(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)

    const productData = {
      name: formData.name,
      slug: formData.slug || generateSlug(formData.name),
      category_id: formData.category_id || null,
      tag: formData.tag || 'new',
      price: parseFloat(formData.price),
      old_price: parseFloat(formData.old_price) || null,
      stock: parseInt(formData.stock) || 0,
      image_url: formData.image_url,
      description: formData.description,
      rating: parseFloat(formData.rating) || 4,
      reviews_count: parseInt(formData.reviews_count) || 0,
      colors: formData.colors || [],
      is_active: formData.is_active
    }

    try {
      if (editingProduct) {
        const { data, error } = await adminUpdateProduct(editingProduct.id, productData)
        if (error) { alert('Error: ' + error.message); setSaving(false); return }
        setProducts(prev => prev.map(p => p.id === editingProduct.id ? { ...p, ...data } : p))
      } else {
        const { data, error } = await adminAddProduct(productData)
        if (error) { alert('Error: ' + error.message); setSaving(false); return }
        setProducts(prev => [data, ...prev])
      }
      setShowModal(false)
    } catch (err) {
      alert('Something went wrong.')
    }
    setSaving(false)
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    const { error } = await adminDeleteProduct(id)
    if (!error) {
      setProducts(prev => prev.filter(p => p.id !== id))
    }
  }

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const getCategoryName = (categoryId) => {
    const cat = categories.find(c => c.id === categoryId)
    return cat?.name || '-'
  }

  if (loading) {
    return (
      <div className="admin-empty">
        <i className="fas fa-spinner fa-spin" style={{ fontSize: '32px', color: '#e74c3c' }}></i>
        <p>Loading products...</p>
      </div>
    )
  }

  return (
    <div>
      {/* Toolbar */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ padding: '10px 16px', border: '1.5px solid #e0e0e0', borderRadius: '8px', fontSize: '14px', flex: '1', minWidth: '200px', outline: 'none' }}
        />
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          style={{ padding: '10px 16px', border: '1.5px solid #e0e0e0', borderRadius: '8px', fontSize: '14px', outline: 'none' }}
        >
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button className="admin-btn primary" onClick={openAddModal}>
          <i className="fas fa-plus"></i> Add Product
        </button>
      </div>

      {/* Products Table */}
      <div className="admin-table-container">
        <div className="admin-table-header">
          <h3>Products ({filteredProducts.length})</h3>
        </div>
        {filteredProducts.length > 0 ? (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Tag</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map(product => (
                <tr key={product.id}>
                  <td>
                    <div className="product-cell">
                      <img src={product.image_url} alt={product.name} />
                      <span>{product.name}</span>
                    </div>
                  </td>
                  <td>{product.categories?.name || getCategoryName(product.category_id)}</td>
                  <td>
                    <strong>₹{parseFloat(product.price).toLocaleString('en-IN')}</strong>
                    {product.old_price > 0 && <span style={{ textDecoration: 'line-through', color: '#aaa', marginLeft: '6px', fontSize: '12px' }}>₹{parseFloat(product.old_price).toLocaleString('en-IN')}</span>}
                  </td>
                  <td>
                    <span style={{ color: product.stock < 10 ? '#c2185b' : '#388e3c', fontWeight: 600 }}>
                      {product.stock}
                    </span>
                  </td>
                  <td>
                    {product.tag && <span className={`status-badge ${product.tag === 'sale' ? 'pending' : product.tag === 'new' ? 'confirmed' : 'shipped'}`}>{product.tag}</span>}
                  </td>
                  <td>
                    <button className="admin-btn secondary small" onClick={() => openEditModal(product)} style={{ marginRight: '6px' }}>
                      <i className="fas fa-pen"></i>
                    </button>
                    <button className="admin-btn danger small" onClick={() => handleDelete(product.id)}>
                      <i className="fas fa-trash"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="admin-empty">
            <i className="fas fa-box-open"></i>
            <p>No products found.</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button className="admin-modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label>Product Name *</label>
                  <input type="text" value={formData.name} onChange={(e) => updateField('name', e.target.value)} required placeholder="Enter product name" />
                </div>
                <div className="admin-form-group">
                  <label>Slug (auto-generated if empty)</label>
                  <input type="text" value={formData.slug} onChange={(e) => updateField('slug', e.target.value)} placeholder="product-slug-name" />
                </div>
                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label>Category *</label>
                    <select value={formData.category_id} onChange={(e) => updateField('category_id', e.target.value)} required>
                      <option value="">Select Category</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="admin-form-group">
                    <label>Tag</label>
                    <select value={formData.tag} onChange={(e) => updateField('tag', e.target.value)}>
                      <option value="">None</option>
                      <option value="new">New</option>
                      <option value="sale">Sale</option>
                      <option value="trending">Trending</option>
                    </select>
                  </div>
                </div>
                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label>Price (₹) *</label>
                    <input type="number" value={formData.price} onChange={(e) => updateField('price', e.target.value)} required placeholder="e.g. 2999" />
                  </div>
                  <div className="admin-form-group">
                    <label>Old Price (₹)</label>
                    <input type="number" value={formData.old_price} onChange={(e) => updateField('old_price', e.target.value)} placeholder="e.g. 4999" />
                  </div>
                </div>
                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label>Stock *</label>
                    <input type="number" value={formData.stock} onChange={(e) => updateField('stock', e.target.value)} required placeholder="e.g. 25" />
                  </div>
                  <div className="admin-form-group">
                    <label>Rating</label>
                    <input type="number" min="1" max="5" step="0.5" value={formData.rating} onChange={(e) => updateField('rating', e.target.value)} />
                  </div>
                </div>
                <div className="admin-form-group">
                  <label>Image URL *</label>
                  <input type="url" value={formData.image_url} onChange={(e) => updateField('image_url', e.target.value)} required placeholder="https://example.com/image.jpg" />
                </div>
                <div className="admin-form-group">
                  <label>Description</label>
                  <textarea value={formData.description} onChange={(e) => updateField('description', e.target.value)} placeholder="Product description..." />
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="admin-btn primary" disabled={saving}>
                  {saving ? <><i className="fas fa-spinner fa-spin"></i> Saving...</> : <><i className={`fas fa-${editingProduct ? 'check' : 'plus'}`}></i> {editingProduct ? ' Update Product' : ' Add Product'}</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
