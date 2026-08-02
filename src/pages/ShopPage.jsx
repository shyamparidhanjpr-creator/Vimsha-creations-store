import { useState, useMemo, useEffect } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import TopAnnouncement from '../components/shared/TopAnnouncement'
import Navbar from '../components/Navbar/Navbar'
import Footer from '../components/Footer/Footer'
import CartSidebar from '../components/Cart/CartSidebar'
import AuthModal from '../components/Auth/AuthModal'
import ProfileModal from '../components/Profile/ProfileModal'
import CheckoutModal from '../components/Checkout/CheckoutModal'
import Toast from '../components/shared/Toast'
import WhatsAppFloat from '../components/shared/WhatsAppFloat'
import { getProducts, getProductsAsync } from '../utils/data'
import { getDiscount } from '../utils/helpers'
import { useCart } from '../hooks/useCart'
import { useToast } from '../hooks/useToast'

const ITEMS_PER_PAGE = 12

const categories = [
  { name: 'All Products', slug: '' },
  { name: 'Rajputi Poshak', slug: 'rajputi_poshak' },
  { name: 'Odhni', slug: 'odhni' },
  { name: 'Cotton Suit', slug: 'cotton_suit' },
  { name: 'Gotta Laffa', slug: 'gotta_laffa' },
  { name: 'Kota Doriya', slug: 'kota_doriya' },
  { name: 'Banarasi Suit', slug: 'banarasi_suit' },
  { name: 'Work Suit', slug: 'work_suit' },
  { name: 'Hamrai Pure', slug: 'hamrai_pure' },
  { name: 'Jewellery', slug: 'jewellery' },
  { name: 'Bangles', slug: 'bangles' },
  { name: 'Girls Accessory', slug: 'girls_accessory' },
  { name: 'Makeup', slug: 'makeup' },
]

function ShopPage() {
  const [searchParams] = useSearchParams()
  const shopCat = searchParams.get('cat') || ''
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const { showToast } = useToast()
  const [page, setPage] = useState(1)
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sortValue, setSortValue] = useState('default')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [allProducts, setAllProducts] = useState(getProducts())
  const [loading, setLoading] = useState(true)

  // Fetch products from Supabase on mount
  useEffect(() => {
    let mounted = true
    async function load() {
      const products = await getProductsAsync()
      if (mounted) {
        setAllProducts(products)
        setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  useEffect(() => { setPage(1) }, [shopCat])

  const filtered = useMemo(() => {
    let prods = shopCat ? allProducts.filter(p => p.category === shopCat) : [...allProducts]
    const min = parseInt(minPrice) || 0
    const max = parseInt(maxPrice) || 999999
    prods = prods.filter(p => p.price >= min && p.price <= max)
    if (sortValue === 'price-low') prods.sort((a, b) => a.price - b.price)
    else if (sortValue === 'price-high') prods.sort((a, b) => b.price - a.price)
    else if (sortValue === 'newest') prods.sort((a, b) => (b.id > a.id ? 1 : -1))
    else if (sortValue === 'rating') prods.sort((a, b) => b.rating - a.rating)
    return prods
  }, [allProducts, shopCat, minPrice, maxPrice, sortValue])

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)
  const visible = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)

  return (
    <>
      <TopAnnouncement />
      <Navbar />
      <section className="page-header">
        <div className="container">
          <h1>All Products</h1>
          <div className="breadcrumb-nav"><Link to="/">Home</Link> <span>/</span> <span>Shop</span></div>
        </div>
      </section>
      <section className="shop-section">
        <div className="container">
          <div className="shop-layout">
            <aside className={`shop-sidebar${sidebarOpen ? ' open' : ''}`}>
              <div className="sidebar-card">
                <h4>Categories</h4>
                <ul className="cat-list">
                  {categories.map(cat => (
                    <li key={cat.slug}>
                      <Link to={cat.slug ? `/shop?cat=${cat.slug}` : '/shop'} className={shopCat === cat.slug ? 'active' : ''} onClick={() => setSidebarOpen(false)}>{cat.name}</Link>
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
