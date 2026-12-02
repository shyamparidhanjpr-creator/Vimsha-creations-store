import { useState, useMemo, useEffect } from 'react'
import { useSearchParams, useParams, useNavigate, Link, Navigate } from 'react-router-dom'
import TopAnnouncement from '../components/shared/TopAnnouncement'
import Navbar from '../components/Navbar/Navbar'
import Footer from '../components/Footer/Footer'
import CartSidebar from '../components/Cart/CartSidebar'
import AuthModal from '../components/Auth/AuthModal'
import ProfileModal from '../components/Profile/ProfileModal'
import CheckoutModal from '../components/Checkout/CheckoutModal'
import Toast from '../components/shared/Toast'
import WhatsAppFloat from '../components/shared/WhatsAppFloat'
import { useProducts, useCategories } from '../hooks/useCatalog'
import { categoryPath, sameSlug } from '../utils/categories'
import { getDiscount } from '../utils/helpers'
import { useCart } from '../hooks/useCart'
import { useToast } from '../hooks/useToast'

const ITEMS_PER_PAGE = 12

function ShopPage() {
  const { slug: routeSlug } = useParams()
  const [searchParams] = useSearchParams()
  const legacyCat = searchParams.get('cat') || ''
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const { showToast } = useToast()
  const { products: allProducts, loading: productsLoading } = useProducts()
  const { categories, loading: categoriesLoading } = useCategories()
  const [page, setPage] = useState(1)
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sortValue, setSortValue] = useState('default')
  const [tagFilter, setTagFilter] = useState('all')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const loading = productsLoading
  const currentCategory = routeSlug ? categories.find(c => sameSlug(c.slug, routeSlug)) : null
  const shopCat = currentCategory ? currentCategory.slug : ''
  const categoryMissing = !!routeSlug && !currentCategory && !categoriesLoading
  const pageTitle = currentCategory ? currentCategory.name : 'All Products'
  useEffect(() => { setPage(1); setTagFilter('all'); setMinPrice(''); setMaxPrice(''); setSortValue('default') }, [routeSlug])
  useEffect(() => { document.title = `${pageTitle} | Vimsha Collection` }, [pageTitle])
  const filtered = useMemo(() => {
    let prods = shopCat ? allProducts.filter(p => sameSlug(p.category, shopCat)) : [...allProducts]
    if (tagFilter !== 'all') prods = prods.filter(p => p.tag === tagFilter)
    const min = parseInt(minPrice) || 0
    const max = parseInt(maxPrice) || 999999
    prods = prods.filter(p => p.price >= min && p.price <= max)
    if (sortValue === 'price-low') prods.sort((a, b) => a.price - b.price)
    else if (sortValue === 'price-high') prods.sort((a, b) => b.price - a.price)
    else if (sortValue === 'newest') prods.sort((a, b) => (b.id > a.id ? 1 : -1))
    else if (sortValue === 'rating') prods.sort((a, b) => b.rating - a.rating)
    return prods
  }, [allProducts, shopCat, tagFilter, minPrice, maxPrice, sortValue])

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)
  const visible = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)

  if (!routeSlug && legacyCat) return <Navigate to={categoryPath(legacyCat)} replace />

  if (categoryMissing) {
    return (
      <>
        <TopAnnouncement />
        <Navbar />
        <section className="page-header">
          <div className="container">
            <h1>Category not found</h1>
            <div className="breadcrumb-nav"><Link to="/">Home</Link> <span>/</span> <Link to="/shop">Shop</Link></div>
          </div>
        </section>
        <section className="shop-section">
          <div className="container">
            <div className="empty-shop"><i className="fas fa-box-open"></i><p>This category does not exist.</p>
              <Link to="/shop" className="btn-filter" style={{ display: 'inline-block', marginTop: 12 }}>Browse all products</Link>
            </div>
          </div>
        </section>
        <Footer />
      </>
    )
  }

  return (
    <>
      <TopAnnouncement />
      <Navbar />
      <section className="page-header">
        <div className="container">
          <h1>{pageTitle}</h1>
          <div className="breadcrumb-nav">
            <Link to="/">Home</Link> <span>/</span> {currentCategory ? <><Link to="/shop">Shop</Link> <span>/</span> <span>{currentCategory.name}</span></> : <span>Shop</span>}
          </div>
        </div>
      </section>
      <section className="shop-section">
        <div className="container">
          <div className="shop-layout">
            <aside className={`shop-sidebar${sidebarOpen ? ' open' : ''}`}>
              <div className="sidebar-card">
                <h4>Categories</h4>
                <ul className="cat-list">
                  <li><Link to="/shop" className={!shopCat ? 'active' : ''} onClick={() => setSidebarOpen(false)}>All Products</Link></li>
                  {categories.map(cat => (
                    <li key={cat.slug}>
                      <Link to={categoryPath(cat.slug)} className={shopCat === cat.slug ? 'active' : ''} onClick={() => setSidebarOpen(false)}>{cat.name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="sidebar-card">
                <h4>Price Range</h4>
                <div className="price-inputs">
                  <input type="number" placeholder="₹ Min" value={minPrice} onChange={e => setMinPrice(e.target.value)} />
                  <span>—</span>
                  <input type="number" placeholder="₹ Max" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
                </div>
                <button className="btn-filter" onClick={() => setPage(1)}>Apply</button>
              </div>
              <div className="sidebar-card">
                <h4>Sort By</h4>
                <select value={sortValue} onChange={e => { setSortValue(e.target.value); setPage(1) }}>
                  <option value="default">Default</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="newest">Newest First</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </aside>
            <main className="shop-products">
              <div className="filter-tabs" style={{ marginBottom: 16 }}>
                {['all', 'new', 'sale', 'trending'].map(f => (
                  <button key={f} className={`filter-tab${tagFilter === f ? ' active' : ''}`} onClick={() => { setTagFilter(f); setPage(1) }}>
                    {f === 'all' ? 'All' : f === 'new' ? 'New Arrivals' : f === 'sale' ? 'On Sale' : 'Trending'}
                  </button>
                ))}
              </div>
              <div className="shop-toolbar">
                <span>Showing {visible.length} of {filtered.length} products</span>
                <button className="mobile-filter-btn" onClick={() => setSidebarOpen(!sidebarOpen)}><i className="fas fa-filter"></i> Filters</button>
              </div>
              {loading ? (
                <div className="empty-shop"><i className="fas fa-spinner fa-spin" style={{ fontSize: '28px', color: '#e74c3c' }}></i><p>Loading products...</p></div>
              ) : !visible.length ? (
                <div className="empty-shop"><i className="fas fa-box-open"></i><p>No products found</p></div>
              ) : (
                <div className="product-grid">
                  {visible.map(p => {
                    const disc = getDiscount(p.price, p.oldPrice)
                    return (
                      <div key={p.id} className="product-card" onClick={() => navigate(`/product?id=${p.id}`)}>
                        <div className="product-image">
                          <img src={p.image} alt={p.name} loading="lazy" />
                          <div className={`product-badge ${p.tag}`}>{p.tag === 'sale' ? disc + '% OFF' : p.tag === 'new' ? 'New' : 'Trending'}</div>
                        </div>
                        <div className="product-info">
                          <h3>{p.name}</h3>
                          <div className="product-price">
                            <span className="price">₹{p.price.toLocaleString()}</span>
                            {p.oldPrice > p.price && <span className="old-price">₹{p.oldPrice.toLocaleString()}</span>}
                          </div>
                          <button className="btn-add-cart" onClick={(e) => { e.stopPropagation(); addToCart(p.id); showToast('Added to cart!') }}>
                            <i className="fas fa-shopping-bag"></i> Add to Cart
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
              {totalPages > 1 && (
                <div className="pagination">
                  <button disabled={page === 1} onClick={() => { setPage(page - 1); window.scrollTo({ top: 300, behavior: 'smooth' }) }}><i className="fas fa-chevron-left"></i></button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(i => (
                    <button key={i} className={i === page ? 'active' : ''} onClick={() => { setPage(i); window.scrollTo({ top: 300, behavior: 'smooth' }) }}>{i}</button>
                  ))}
                  <button disabled={page === totalPages} onClick={() => { setPage(page + 1); window.scrollTo({ top: 300, behavior: 'smooth' }) }}><i className="fas fa-chevron-right"></i></button>
                </div>
              )}
            </main>
          </div>
        </div>
      </section>
      <Footer />
      <CartSidebar onCheckout={() => setCheckoutOpen(true)} />
      <AuthModal />
      <ProfileModal />
      <CheckoutModal isOpen={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
      <Toast />
      <WhatsAppFloat />
    </>
  )
}

export default ShopPage
