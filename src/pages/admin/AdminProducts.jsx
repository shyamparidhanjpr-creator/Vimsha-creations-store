import { useState, useEffect } from 'react'
import ImageUploadButton from './ImageUploadButton'
import { adminGetProducts, adminAddProduct, adminUpdateProduct, adminDeleteProduct, adminGetCategories } from '../../lib/supabase'

// Predefined color options for easy selection
const COLOR_OPTIONS = [
  { name: 'Red', hex: '#d32f2f' },
  { name: 'Blue', hex: '#1976d2' },
  { name: 'Green', hex: '#388e3c' },
  { name: 'Pink', hex: '#e91e63' },
  { name: 'Purple', hex: '#7b1fa2' },
  { name: 'Orange', hex: '#f57c00' },
  { name: 'Yellow', hex: '#ffd600' },
  { name: 'Maroon', hex: '#800000' },
  { name: 'Gold', hex: '#ffd700' },
  { name: 'Navy', hex: '#0d47a1' },
  { name: 'Teal', hex: '#00897b' },
  { name: 'Black', hex: '#212121' },
  { name: 'White', hex: '#ffffff' },
  { name: 'Cream', hex: '#fffdd0' },
  { name: 'Magenta', hex: '#c2185b' },
  { name: 'Peach', hex: '#ffab91' },
  { name: 'Rani Pink', hex: '#ff1493' },
  { name: 'Sky Blue', hex: '#03a9f4' },
  { name: 'Beige', hex: '#f5f5dc' },
  { name: 'Grey', hex: '#9e9e9e' },
]

const EMPTY_PRODUCT = {
  name: '', category_id: '', tag: '', price: '', old_price: '',
  stock: '', image_url: '', images: [], description: '', rating: 4, reviews_count: 0, slug: '', colors: [], is_active: true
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
  const [newImageUrl, setNewImageUrl] = useState('')
  const [customColorHex, setCustomColorHex] = useState('#d32f2f')
  const [customColorName, setCustomColorName] = useState('')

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
    setNewImageUrl('')
    setCustomColorHex('#d32f2f')
    setCustomColorName('')
    setShowModal(true)
  }

  const openEditModal = (product) => {
    setEditingProduct(product)
    // Parse colors - they could be JSON strings or plain hex strings
    const parsedColors = (product.colors || []).map(c => {
      if (typeof c === 'string') {
        try { return JSON.parse(c) } catch { return { name: c, hex: c } }
      }
      return c
    })
    setFormData({
      name: product.name || '',
      category_id: product.category_id || '',
      tag: product.tag || '',
      price: String(product.price || ''),
      old_price: String(product.old_price || ''),
      stock: String(product.stock || ''),
      image_url: product.image_url || '',
      images: product.images || [],
      description: product.description || '',
      rating: product.rating || 4,
      reviews_count: product.reviews_count || 0,
      slug: product.slug || '',
      colors: parsedColors,
      is_active: product.is_active !== false
    })
    setNewImageUrl('')
    setCustomColorHex('#d32f2f')
    setCustomColorName('')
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
      images: formData.images || [],
      description: formData.description,
      rating: parseFloat(formData.rating) || 4,
      reviews_count: parseInt(formData.reviews_count) || 0,
      colors: (formData.colors || []).map(c => typeof c === 'string' ? c : JSON.stringify(c)),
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

  // --- Image Management ---
  const addImage = () => {
    if (!newImageUrl.trim()) return
    setFormData(prev => ({ ...prev, images: [...prev.images, newImageUrl.trim()] }))
    setNewImageUrl('')
  }

  const removeImage = (index) => {
    setFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }))
  }

  const setAsMainImage = (index) => {
    const img = formData.images[index]
    const oldMain = formData.image_url
    const newImages = [...formData.images]
    newImages[index] = oldMain
    setFormData(prev => ({ ...prev, image_url: img, images: newImages.filter(u => u) }))
  }

  // --- Color Management ---
  const addPresetColor = (color) => {
    const exists = formData.colors.find(c => c.hex === color.hex)
    if (exists) return
    setFormData(prev => ({ ...prev, colors: [...prev.colors, { name: color.name, hex: color.hex }] }))
  }

  const addCustomColor = () => {
    if (!customColorName.trim()) return
    const exists = formData.colors.find(c => c.hex === customColorHex)
    if (exists) return
    setFormData(prev => ({ ...prev, colors: [...prev.colors, { name: customColorName.trim(), hex: customColorHex }] }))
    setCustomColorName('')
  }

  const removeColor = (index) => {
    setFormData(prev => ({ ...prev, colors: prev.colors.filter((_, i) => i !== index) }))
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
                  <label>Main Image URL *</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input type="url" value={formData.image_url} onChange={(e) => updateField('image_url', e.target.value)} required placeholder="https://example.com/main-image.jpg or upload" style={{ flex: 1 }} />
                    <ImageUploadButton onUploaded={(urls) => updateField('image_url', urls[0])} />
                  </div>
                  {formData.image_url && (
                    <div style={{ marginTop: '8px' }}>
                      <img src={formData.image_url} alt="Main preview" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', border: '3px solid #e74c3c' }} />
                      <span style={{ marginLeft: '8px', fontSize: '11px', color: '#e74c3c', fontWeight: 600 }}>MAIN</span>
                    </div>
                  )}
                </div>

                {/* Multi-Image Gallery */}
                <div className="admin-form-group">
                  <label><i className="fas fa-images" style={{ marginRight: '6px' }}></i>Additional Images (Different Angles)</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="url"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      placeholder="https://example.com/angle-image.jpg"
                      style={{ flex: 1 }}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addImage() } }}
                    />
                    <button type="button" className="admin-btn primary" onClick={addImage} style={{ padding: '8px 16px', whiteSpace: 'nowrap' }}>
                      <i className="fas fa-plus"></i> Add
                    </button>
                    <ImageUploadButton multiple label="Upload" onUploaded={(urls) => setFormData(prev => ({ ...prev, images: [...prev.images, ...urls] }))} />
                  </div>
                  {formData.images.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '12px' }}>
                      {formData.images.map((img, idx) => (
                        <div key={idx} style={{ position: 'relative', border: '2px solid #e0e0e0', borderRadius: '8px', overflow: 'hidden' }}>
                          <img src={img} alt={`Angle ${idx + 1}`} style={{ width: '70px', height: '70px', objectFit: 'cover', display: 'block' }} />
                          <div style={{ position: 'absolute', top: 0, right: 0, display: 'flex', gap: '2px' }}>
                            <button type="button" onClick={() => setAsMainImage(idx)} title="Set as main image"
                              style={{ background: '#1976d2', color: '#fff', border: 'none', width: '18px', height: '18px', fontSize: '9px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <i className="fas fa-star"></i>
                            </button>
                            <button type="button" onClick={() => removeImage(idx)} title="Remove"
                              style={{ background: '#e74c3c', color: '#fff', border: 'none', width: '18px', height: '18px', fontSize: '9px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <i className="fas fa-times"></i>
                            </button>
                          </div>
                          <div style={{ textAlign: 'center', fontSize: '9px', color: '#666', padding: '2px 0', background: '#f5f5f5' }}>Angle {idx + 1}</div>
                        </div>
                      ))}
                    </div>
                  )}
                  <p style={{ fontSize: '11px', color: '#999', marginTop: '6px' }}>Add images from different angles - front, back, side, detail view, etc.</p>
                </div>

                {/* Color Selection */}
                <div className="admin-form-group">
                  <label><i className="fas fa-palette" style={{ marginRight: '6px' }}></i>Available Colors</label>
                  
                  {/* Selected Colors */}
                  {formData.colors.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px', padding: '10px', background: '#f8f9fa', borderRadius: '8px' }}>
                      {formData.colors.map((color, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#fff', padding: '4px 10px 4px 4px', borderRadius: '20px', border: '1px solid #e0e0e0' }}>
                          <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: color.hex || color, border: '2px solid #ddd', display: 'inline-block' }}></span>
                          <span style={{ fontSize: '12px', fontWeight: 500 }}>{color.name || color}</span>
                          <button type="button" onClick={() => removeColor(idx)} style={{ background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', fontSize: '14px', padding: '0 2px' }}>&times;</button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Preset Color Grid */}
                  <div style={{ marginBottom: '10px' }}>
                    <span style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>Quick Select:</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
                      {COLOR_OPTIONS.map((color) => {
                        const isSelected = formData.colors.find(c => (c.hex || c) === color.hex)
                        return (
                          <button
                            key={color.hex}
                            type="button"
                            onClick={() => addPresetColor(color)}
                            title={color.name}
                            style={{
                              width: '28px', height: '28px', borderRadius: '50%', background: color.hex,
                              border: isSelected ? '3px solid #333' : '2px solid #ddd',
                              cursor: isSelected ? 'default' : 'pointer',
                              opacity: isSelected ? 0.5 : 1,
                              transition: 'all 0.2s'
                            }}
                          />
                        )
                      })}
                    </div>
                  </div>

                  {/* Custom Color */}
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input type="color" value={customColorHex} onChange={(e) => setCustomColorHex(e.target.value)} style={{ width: '36px', height: '36px', border: 'none', cursor: 'pointer', borderRadius: '4px' }} />
                    <input type="text" value={customColorName} onChange={(e) => setCustomColorName(e.target.value)} placeholder="Color name (e.g. Rani Pink)" style={{ flex: 1, padding: '8px 12px', border: '1.5px solid #e0e0e0', borderRadius: '6px', fontSize: '13px' }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomColor() } }} />
                    <button type="button" className="admin-btn secondary" onClick={addCustomColor} style={{ padding: '8px 12px', whiteSpace: 'nowrap', fontSize: '12px' }}>
                      <i className="fas fa-plus"></i> Add Color
                    </button>
                  </div>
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
