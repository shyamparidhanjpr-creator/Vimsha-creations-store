import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProducts, getProductsAsync } from '../utils/data'
import { renderStars, getDiscount } from '../utils/helpers'
import { useCart } from '../hooks/useCart'
import { useWishlist } from '../hooks/useWishlist'
import { useToast } from '../hooks/useToast'

function ProductCard({ product, onQuickView, index }) {
  const { addToCart } = useCart()
  const { toggleWishlist, isInWishlist } = useWishlist()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const inWish = isInWishlist(product.id)
  const disc = getDiscount(product.price, product.oldPrice)
  const stars = renderStars(product.rating)

  return (
    <div className="product-card" data-id={product.id} data-aos="fade-up" data-aos-delay={(index % 4) * 100}>
      <div className="product-image" onClick={() => navigate(`/product?id=${product.id}`)}>
        <img src={product.image} alt={product.name} loading="lazy" />
        <div className={`product-badge ${product.tag}`}>
          {product.tag === 'sale' ? `Sale ${disc}%` : product.tag === 'new' ? 'New' : 'Trending'}
        </div>
        <div className="product-actions">
          <button className={`btn-icon${inWish ? ' active' : ''}`} onClick={(e) => { e.stopPropagation(); toggleWishlist(product.id); showToast(inWish ? 'Removed from wishlist' : 'Added to wishlist!') }} title="Wishlist">
            <i className={`fa${inWish ? 's' : 'r'} fa-heart`}></i>
          </button>
          <button className="btn-icon" onClick={(e) => { e.stopPropagation(); onQuickView(product.id) }} title="Quick View">
            <i className="fas fa-eye"></i>
          </button>
        </div>
      </div>
      <div className="product-info" onClick={() => navigate(`/product?id=${product.id}`)} style={{ cursor: 'pointer' }}>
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
        <div className="product-colors">
          {product.colors.map((c, i) => <span key={i} className="color-dot" style={{ background: c }}></span>)}
        </div>
        <button className="btn-add-cart" onClick={(e) => { e.stopPropagation(); addToCart(product.id); showToast('Product added to cart!') }}>
          <i className="fas fa-shopping-bag"></i> Add to Cart
        </button>
      </div>
    </div>
  )
}

function ProductsSection({ onQuickView }) {
  const [currentFilter, setCurrentFilter] = useState('all')
  const [sortValue, setSortValue] = useState('default')
  const [visibleCount, setVisibleCount] = useState(8)
  const [allProducts, setAllProducts] = useState(getProducts())
  const navigate = useNavigate()

  // Load from Supabase async
  useEffect(() => {
    let mounted = true
    async function load() {
      const products = await getProductsAsync()
      if (mounted && products.length > 0) {
        setAllProducts(products)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  const filteredProducts = useMemo(() => {
    let prods = [...allProducts]
    if (currentFilter !== 'all') prods = prods.filter(p => p.tag === currentFilter)
    if (sortValue === 'price-low') prods.sort((a, b) => a.price - b.price)
    else if (sortValue === 'price-high') prods.sort((a, b) => b.price - a.price)
    else if (sortValue === 'rating') prods.sort((a, b) => b.rating - a.rating)
    else if (sortValue === 'newest') prods.sort((a, b) => (b.id > a.id ? 1 : -1))
    return prods
  }, [allProducts, currentFilter, sortValue])

  const visible = filteredProducts.slice(0, visibleCount)

  return (
    <section id="shop" className="products ethnic-pattern-bg">
      <div className="container">
        <div className="section-header" data-aos="fade-up">
          <div>
            <h2 className="section-title" style={{ marginTop: '10px' }}>Featured Products</h2>
          </div>
          <div className="filter-tabs">
            {['all', 'new', 'sale', 'trending'].map(f => (
              <button key={f} className={`filter-tab${currentFilter === f ? ' active' : ''}`} data-filter={f} onClick={() => { setCurrentFilter(f); setVisibleCount(8) }}>
                {f === 'all' ? 'All' : f === 'new' ? 'New Arrivals' : f === 'sale' ? 'On Sale' : 'Trending'}
              </button>
            ))}
          </div>
        </div>
        <div className="products-toolbar" data-aos="fade-up" data-aos-delay="100">
          <span className="product-count">Showing {visible.length} of {filteredProducts.length} products</span>
          <div className="sort-by">
            <label>Sort by:</label>
            <select value={sortValue} onChange={(e) => setSortValue(e.target.value)}>
              <option value="default">Default</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
        </div>
        <div className="product-grid">
          {visible.map((p, index) => <ProductCard key={p.id} product={p} onQuickView={onQuickView} index={index} />)}
        </div>
        <div className="load-more-wrapper" data-aos="fade-up">
          {visibleCount < filteredProducts.length && (
            <button className="btn-outline" onClick={() => setVisibleCount(prev => prev + 4)}>Load More Products</button>
          )}
          <a href="/shop" className="btn-view-all" onClick={(e) => { e.preventDefault(); navigate('/shop') }}>View All Products <i className="fas fa-arrow-right"></i></a>
        </div>
      </div>
    </section>
  )
}

export default ProductsSection
