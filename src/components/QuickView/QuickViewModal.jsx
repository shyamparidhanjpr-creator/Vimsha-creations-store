import { useState } from 'react'
import { useAddProductToCart } from '../../hooks/useAddProductToCart'
import ColorSwatches from '../Product/ColorSwatches'
import { getActiveVariants, getDefaultVariant, isPurchasable, variantStock, variantGallery } from '../../utils/variants'
import { useWishlist } from '../../hooks/useWishlist'
import { useToast } from '../../hooks/useToast'
import { useProducts } from '../../hooks/useCatalog'
import { renderStars, getDiscount } from '../../utils/helpers'

function QuickViewModal({ productId, onClose }) {
  const addProductToCart = useAddProductToCart()
  const { toggleWishlist, isInWishlist } = useWishlist()
  const { showToast } = useToast()
  const { products: allProducts } = useProducts()
  const [selectedImg, setSelectedImg] = useState(null)
  const [selectedVariantId, setSelectedVariantId] = useState(null)

  if (!productId) return null

  const p = allProducts.find(pr => pr.id === productId)
  if (!p) return null

  const disc = getDiscount(p.price, p.oldPrice)
  const stars = renderStars(p.rating)
  const inWish = isInWishlist(p.id)

  const colours = getActiveVariants(p)
  const selected = colours.find(v => v.id === selectedVariantId) || getDefaultVariant(p)
  const stock = variantStock(p, selected)
  const purchasable = isPurchasable(p, selected)

  // Images follow the selected colour
  const allImages = variantGallery(p, selected)
  const currentImg = (selectedImg && allImages.includes(selectedImg)) ? selectedImg : allImages[0] || p.image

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
                <span><strong>Stock:</strong> {purchasable ? stock + ' available' : 'Out of stock'}</span>
              </div>
              {colours.length > 1 && (
                <div className="pd-colors qv-colors">
                  <label>Colour: <span>{selected?.name}</span></label>
                  <ColorSwatches product={p} variants={colours} selectedId={selected?.id} onSelect={(v) => { setSelectedVariantId(v.id); setSelectedImg(null) }} />
                </div>
              )}
              <div className="qv-actions">
                <button className="btn-primary" disabled={!purchasable} onClick={() => { if (addProductToCart(p, selected, 1, 'Product added to cart!')) onClose() }}><i className="fas fa-shopping-bag"></i> {purchasable ? 'Add to Cart' : 'Out of Stock'}</button>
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
