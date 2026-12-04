import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { renderStars, getDiscount } from '../../utils/helpers'
import { useWishlist } from '../../hooks/useWishlist'
import { useToast } from '../../hooks/useToast'
import { useAddProductToCart } from '../../hooks/useAddProductToCart'
import { getActiveVariants, getDefaultVariant, isPurchasable, variantImage } from '../../utils/variants'
import ColorSwatches from './ColorSwatches'

// Shared product card used by Featured Products, Shop / category pages and related products.
// variant="shop" keeps the Shop page's simpler desktop look; on mobile all cards render the same
// compact two-column design (see styles/products-mobile.css).
function ProductCard({ product, onQuickView, index, variant = 'featured' }) {
  const { toggleWishlist, isInWishlist } = useWishlist()
  const { showToast } = useToast()
  const addProductToCart = useAddProductToCart()
  const navigate = useNavigate()

  const colours = getActiveVariants(product)
  const [selectedId, setSelectedId] = useState(() => getDefaultVariant(product)?.id || null)
  // Admin edits arrive live; drop a selection whose variant no longer exists.
  useEffect(() => {
    if (selectedId && !colours.some(v => v.id === selectedId)) setSelectedId(getDefaultVariant(product)?.id || null)
  }, [product]) // eslint-disable-line react-hooks/exhaustive-deps
  const selected = colours.find(v => v.id === selectedId) || null

  const inWish = isInWishlist(product.id)
  const disc = getDiscount(product.price, product.oldPrice)
  const stars = renderStars(product.rating)
  const isShop = variant === 'shop'
  const available = isPurchasable(product, selected)
  const openProduct = () => navigate(`/product?id=${product.id}${selected && colours.length > 1 ? `&color=${encodeURIComponent(selected.id)}` : ''}`)
  const aos = index !== undefined ? { 'data-aos': 'fade-up', 'data-aos-delay': (index % 4) * 100 } : {}

  const saleLabel = isShop
    ? <><span className="badge-text-desktop">{disc}% OFF</span><span className="badge-text-mobile">Sale {disc}%</span></>
    : `Sale ${disc}%`

  return (
    <div className={`product-card${isShop ? ' product-card--shop' : ''}`} data-id={product.id} {...aos}>
      <div className="product-image" onClick={openProduct}>
        <img src={variantImage(product, selected)} alt={selected && colours.length > 1 ? `${product.name} – ${selected.name}` : product.name} loading="lazy" />
        <div className={`product-badge ${product.tag}`}>
          {product.tag === 'sale' ? saleLabel : product.tag === 'new' ? 'New' : 'Trending'}
        </div>
        <div className="product-actions">
          <button className={`btn-icon${inWish ? ' active' : ''}`} onClick={(e) => { e.stopPropagation(); toggleWishlist(product.id); showToast(inWish ? 'Removed from wishlist' : 'Added to wishlist!') }} title="Wishlist">
            <i className={`fa${inWish ? 's' : 'r'} fa-heart`}></i>
          </button>
          {onQuickView && (
            <button className="btn-icon" onClick={(e) => { e.stopPropagation(); onQuickView(product.id) }} title="Quick View">
              <i className="fas fa-eye"></i>
            </button>
          )}
        </div>
      </div>
      <div className="product-info" onClick={openProduct} style={{ cursor: 'pointer' }}>
        <div className="product-vendor">Vimsha Collection</div>
        <h3>{product.name}</h3>
        <div className="product-rating">
          {stars.map((cls, i) => <i key={i} className={cls}></i>)}
          <span>({product.reviews})</span>
        </div>
        <div className="product-price">
          <span className="price">₹{product.price.toLocaleString()}</span>
          {product.oldPrice > product.price && <span className="old-price">₹{product.oldPrice.toLocaleString()}</span>}
          {disc > 0 && <span className="discount">{disc}% OFF</span>}
        </div>
        {colours.length > 1 && (
          <div className="product-colors">
            <ColorSwatches product={product} variants={colours} selectedId={selectedId} onSelect={(v) => setSelectedId(v.id)} />
          </div>
        )}
        <button
          className="btn-add-cart"
          disabled={!available}
          onClick={(e) => { e.stopPropagation(); addProductToCart(product, selected, 1, isShop ? 'Added to cart!' : 'Product added to cart!') }}
        >
          {available ? <><i className="fas fa-shopping-bag"></i> Add to Cart</> : 'Out of Stock'}
        </button>
      </div>
    </div>
  )
}

export default ProductCard
