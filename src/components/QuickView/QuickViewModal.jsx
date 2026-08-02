import { useCart } from '../../hooks/useCart'
import { useWishlist } from '../../hooks/useWishlist'
import { useToast } from '../../hooks/useToast'
import { getProducts } from '../../utils/data'
import { renderStars, getDiscount } from '../../utils/helpers'

function QuickViewModal({ productId, onClose }) {
  const { addToCart } = useCart()
  const { toggleWishlist, isInWishlist } = useWishlist()
  const { showToast } = useToast()

  if (!productId) return null

  const allProducts = getProducts()
  const p = allProducts.find(pr => pr.id === productId)
  if (!p) return null

  const disc = getDiscount(p.price, p.oldPrice)
  const stars = renderStars(p.rating)
  const inWish = isInWishlist(p.id)

  return (
    <div className="modal-overlay active" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal quickview-modal">
        <button className="modal-close" onClick={onClose}>&times;</button>
        <div className="quickview-content">
          <div className="qv-grid">
            <div className="qv-image"><img src={p.image} alt={p.name} /></div>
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
              <div className="product-colors">
                {p.colors.map((c, i) => <span key={i} className="color-dot" style={{ background: c }}></span>)}
              </div>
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
