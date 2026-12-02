import { useState } from 'react'
import { useCart } from '../../hooks/useCart'
import { useWishlist } from '../../hooks/useWishlist'
import { useToast } from '../../hooks/useToast'
import { useProducts } from '../../hooks/useCatalog'
import { renderStars, getDiscount } from '../../utils/helpers'

function QuickViewModal({ productId, onClose }) {
  const { addToCart } = useCart()
  const { toggleWishlist, isInWishlist } = useWishlist()
  const { showToast } = useToast()
  const { products: allProducts } = useProducts()
  const [selectedImg, setSelectedImg] = useState(null)
  const [selectedColor, setSelectedColor] = useState(null)

  if (!productId) return null

  const p = allProducts.find(pr => pr.id === productId)
  if (!p) return null

  const disc = getDiscount(p.price, p.oldPrice)
  const stars = renderStars(p.rating)
  const inWish = isInWishlist(p.id)

  // Build all images
  const allImages = [p.image, ...(p.images || [])].filter(Boolean)
  const currentImg = selectedImg || p.image

  // Parse colors
  const parsedColors = (p.colors || []).map(c => {
    if (typeof c === 'string') {
      try { return JSON.parse(c) } catch { return { name: '', hex: c } }
    }
    return c
  })

  return (
    <div className="modal-overlay active" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal quickview-modal">
        <button className="modal-close" onClick={onClose}>&times;</button>
        <div className="quickview-content">
          <div className="qv-grid">
            <div className="qv-image">
              <img src={currentImg} alt={p.name} style={{ width: '100%', aspectRatio: '4/5', objectFit: 'cover', borderRadius: '8px' }} />
              {allImages.length > 1 && (
                <div style={{ display: 'flex', gap: '6px', marginTop: '10px', overflowX: 'auto', paddingBottom: '4px' }}>
                  {allImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImg(img)}
                      style={{
                        flex: '0 0 auto', width: '48px', height: '48px',
                        borderRadius: '6px', overflow: 'hidden', padding: 0,
                        border: currentImg === img ? '2px solid #e74c3c' : '2px solid #e0e0e0',
                        cursor: 'pointer', opacity: currentImg === img ? 1 : 0.6,
                        transition: 'all 0.2s'
                      }}
                    >
                      <img src={img} alt={`View ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="qv-info">
              <span className="product-vendor">Vimsha Collection</span>
              <h2>{p.name}</h2>
              <div className="product-rating">
                {stars.map((cls, i) => <i key={i} className={cls}></i>)}
                <span>({p.reviews} reviews)</span>
              </div>
              <div className="product-price">
                <span className="price">₹{p.price.toLocaleString()}</span>
                <span className="old-price">₹{p.oldPrice.toLocaleString()}</span>
                <span className="discount">{disc}% OFF</span>
              </div>
              <p className="qv-desc">{p.description}</p>
              <div className="qv-meta">
                <span><strong>Category:</strong> {p.category.replace(/_/g, ' ')}</span>
                <span><strong>Stock:</strong> {p.stock > 0 ? p.stock + ' available' : 'Out of stock'}</span>
              </div>
              {parsedColors.length > 0 && (
                <div style={{ marginBottom: '14px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 600, marginBottom: '8px', display: 'block' }}>
                    Color: {selectedColor ? <span style={{ fontWeight: 400 }}>{selectedColor.name || selectedColor.hex}</span> : <span style={{ fontWeight: 400, color: '#999' }}>Select</span>}
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {parsedColors.map((color, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        title={color.name || color.hex}
                        style={{
                          width: '30px', height: '30px', borderRadius: '50%',
                          background: color.hex, cursor: 'pointer',
                          border: selectedColor?.hex === color.hex ? '3px solid #333' : '2px solid #ddd',
                          boxShadow: selectedColor?.hex === color.hex ? '0 0 0 2px #fff, 0 0 0 4px #333' : 'none',
                          transition: 'all 0.2s'
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div className="qv-actions">
                <button className="btn-primary" onClick={() => { addToCart(p.id); onClose(); showToast('Product added to cart!') }}><i className="fas fa-shopping-bag"></i> Add to Cart</button>
                <button className="btn-outline" onClick={() => { toggleWishlist(p.id); showToast(inWish ? 'Removed from wishlist' : 'Added to wishlist!') }}>
                  <i className={`fa${inWish ? 's' : 'r'} fa-heart`}></i> Wishlist
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default QuickViewModal
