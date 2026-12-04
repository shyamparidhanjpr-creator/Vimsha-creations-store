import { useState, useMemo, useEffect } from 'react'
import { useSearchParams, useParams, Link, Navigate } from 'react-router-dom'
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
import { categoryPath, sameSlug, slugToUrl } from '../utils/categories'
import ProductCard from '../components/Product/ProductCard'
import NotFoundPage from './NotFoundPage'
import { useSeo } from '../hooks/useSeo'
import { SITE_URL, SITE_NAME, categorySeo, categoryIntro, categoryJsonLd, breadcrumbJsonLd } from '../utils/seoShared'

const ITEMS_PER_PAGE = 12

function ShopPage() {
  const { slug: routeSlug } = useParams()
  const [searchParams] = useSearchParams()
  const legacyCat = searchParams.get('cat') || ''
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
  // A slug the admin renamed away from: send visitors (and crawlers, via middleware 301) to the new URL.
  const renamedTo = routeSlug && !currentCategory ? categories.find(c => (c.oldSlugs || []).some(s => sameSlug(s, routeSlug))) : null
  const shopCat = currentCategory ? currentCategory.slug : ''
  const categoryMissing = !!routeSlug && !currentCategory && !renamedTo && !categoriesLoading
  const pageTitle = currentCategory ? currentCategory.name : 'All Products'
  useEffect(() => { setPage(1); setTagFilter('all'); setMinPrice(''); setMaxPrice(''); setSortValue('default') }, [routeSlug])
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

  // SEO tags (the middleware renders the same ones server-side for crawlers)
  const catRow = currentCategory ? { ...(currentCategory.raw || {}), name: currentCategory.name, slug: currentCategory.slug } : null
  const catProducts = useMemo(() => (shopCat ? allProducts.filter(p => sameSlug(p.category, shopCat)) : []), [allProducts, shopCat])
  const seo = catRow ? categorySeo(catRow) : {
    title: `All Products – Rajasthani Ethnic Wear Online | ${SITE_NAME}`,
    description: 'Browse all Vimsha Collection products: Rajputi Poshak, Kota Doriya, cotton suits, jewellery and more, handcrafted in Jaipur with Pan India delivery.',
    canonical: `${SITE_URL}/shop`,
  }
  const crumbs = [{ name: 'Home', url: SITE_URL + '/' }, { name: 'Shop', url: SITE_URL + '/shop' }, ...(catRow ? [{ name: catRow.name, url: seo.canonical }] : [])]
  useSeo({
    ...seo,
    robots: categoryMissing ? 'noindex, follow' : undefined,
    jsonLd: categoryMissing ? [] : [breadcrumbJsonLd(crumbs), ...(catRow ? [categoryJsonLd(catRow, catProducts)] : [])],
  }, [seo.title, seo.description, seo.canonical, categoryMissing, catProducts.length])

  if (!routeSlug && legacyCat) return <Navigate to={categoryPath(legacyCat)} replace />
  if (renamedTo) return <Navigate to={categoryPath(renamedTo.slug)} replace />
  // One URL per category: /Cotton_Suit or /cotton_suit → /cotton-suit
  if (currentCategory && routeSlug !== slugToUrl(currentCategory.slug)) return <Navigate to={categoryPath(currentCategory.slug)} replace />

  if (categoryMissing) return <NotFoundPage title="Category not found" message="This category doesn't exist or is no longer available." />


  return (
    <>
      <TopAnnouncement />
      <Navbar />
      <section
        className={`page-header${currentCategory ? ' category-banner' : ''}${currentCategory && (currentCategory.banner || currentCategory.image) ? ' has-image' : ''}`}
        style={currentCategory && (currentCategory.banner || currentCategory.image) ? { '--banner': `url("${currentCategory.banner || currentCategory.image}")` } : undefined}
      >
        <div className="container">
          <h1>{pageTitle}</h1>
          <nav className="breadcrumb-nav" aria-label="Breadcrumb">
            <Link to="/">Home</Link> <span>/</span> {currentCategory ? <><Link to="/shop">Shop</Link> <span>/</span> <span aria-current="page">{currentCategory.name}</span></> : <span aria-current="page">Shop</span>}
          </nav>
          {catRow && <p className="category-intro">{categoryIntro(catRow)}</p>}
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
                  {visible.map(p => <ProductCard key={p.id} product={p} variant="shop" />)}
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
