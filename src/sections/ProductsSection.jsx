import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProducts } from '../hooks/useCatalog'
import ProductCard from '../components/Product/ProductCard'

function ProductsSection({ onQuickView }) {
  const [currentFilter, setCurrentFilter] = useState('all')
  const [sortValue, setSortValue] = useState('default')
  const [visibleCount, setVisibleCount] = useState(8)
  const { products: allProducts } = useProducts()
  const navigate = useNavigate()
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
