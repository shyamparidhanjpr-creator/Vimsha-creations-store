import { useState, useEffect } from 'react'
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
import { renderStars, getDiscount } from '../utils/helpers'
import { useCart } from '../hooks/useCart'
import { useWishlist } from '../hooks/useWishlist'
import { useToast } from '../hooks/useToast'

function ProductPage() {
  const [searchParams] = useSearchParams()
  const productId = searchParams.get('id')
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const { toggleWishlist, isInWishlist } = useWishlist()
  const { showToast } = useToast()
  const [qty, setQty] = useState(1)
  const [activeTab, setActiveTab] = useState('desc')
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [allProducts, setAllProducts] = useState(getProducts())
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(null)
  const [selectedColor, setSelectedColor] = useState(null)

  // Fetch products from Supabase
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

  useEffect(() => { window.scrollTo(0, 0); setSelectedImage(null); setSelectedColor(null); setQty(1) }, [productId])

  // Find product by ID (supports both UUID and numeric IDs)
  const product = allProducts.find(p => String(p.id) === String(productId))

  if (!product) {
    return (
      <>
        <TopAnnouncement />
        <Navbar />
        <section className="product-page">
          <div className="container" style={{ textAlign: 'center', padding: '80px 20px' }}>
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin" style={{ fontSize: '32px', color: '#e74c3c', marginBottom: '16px' }}></i>
                <h2>Loading Product...</h2>
              </>
            ) : (
              <>
                <h2>Product Not Found</h2>
                <p>This product does not exist.</p>
                <Link to="/shop" style={{ color: 'var(--secondary)' }}>← Back to Shop</Link>
              </>
            )}
          </div>
        </section>
        <Footer />
      </>
    )
  }

  const disc = getDiscount(product.price, product.oldPrice)
  const stars = renderStars(product.rating)
  const catName = product.category.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
  const inWish = isInWishlist(product.id)
  const related = allProducts.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4)

  // Build all images array (main + additional angles)
  const allImages = [product.image, ...(product.images || [])].filter(Boolean)
  const currentImage = selectedImage || product.image

  // Parse colors - handle both old hex strings and new {name, hex} format
  const parsedColors = (product.colors || []).map(c => {
    if (typeof c === 'string') {
      try { const parsed = JSON.parse(c); return parsed } catch { return { name: '', hex: c } }
    }
    return c
  })

  const handleAddToCart = () => {
    for (let i = 0; i < qty; i++) addToCart(product.id)
    showToast('Added to cart!')
  }

  return (
    <>
      <TopAnnouncement />
      <Navbar />
      <section className="product-page">
        <div className="container">
          <div className="product-breadcrumb">
            <Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / <Link to={`/shop?cat=${product.category}`}>{catName}</Link> / <span>{product.name}</span>
          </div>
          <div className="product-detail-grid">
            <div className="product-gallery">
              <div className="product-badges">
                {product.tag === 'sale' && <span className="badge-sale">{disc}% OFF</span>}
                {product.tag === 'new' && <span className="badge-new">NEW</span>}
                {product.tag === 'trending' && <span className="badge-trending">TRENDING</span>}
              </div>
              {/* Main Image */}
              <div style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', background: '#f8f8f8', marginBottom: '12px' }}>
                <img src={currentImage} alt={product.name} className="product-main-image" style={{ width: '100%', aspectRatio: '4/5', objectFit: 'cover', display: 'block', transition: 'opacity 0.3s ease' }} />
              </div>
              {/* Thumbnail Gallery */}
              {allImages.length > 1 && (
                <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px' }}>
                  {allImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImage(img)}
                      style={{
                        flex: '0 0 auto',
                        width: '64px', height: '64px',
                        borderRadius: '8px', overflow: 'hidden',
                        border: currentImage === img ? '3px solid #e74c3c' : '2px solid #e0e0e0',
                        cursor: 'pointer', padding: 0, background: '#f8f8f8',
                        transition: 'all 0.2s ease',
                        opacity: currentImage === img ? 1 : 0.7
                      }}
                    >
                      <img src={img} alt={`View ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="pd-info">
              <p className="pd-vendor">Vimsha Collection</p>
              <h1 className="pd-title">{product.name}</h1>
              <div className="pd-rating">
                <span className="stars">{stars.map((cls, i) => <i key={i} className={cls}></i>)}</span>
                <span>({product.reviews} reviews)</span>
              </div>
              <div className="pd-price">
                <span className="current">₹{product.price.toLocaleString()}</span>
                <span className="original">₹{product.oldPrice.toLocaleString()}</span>
                <span className="discount">{disc}% OFF</span>
              </div>
              <p className="pd-desc">{product.description}</p>
              <div className="pd-meta">
                <div className="pd-meta-row"><strong>Category:</strong><span>{catName}</span></div>
                <div className="pd-meta-row"><strong>Availability:</strong><span style={{ color: product.stock > 0 ? '#27ae60' : '#e74c3c', fontWeight: 600 }}>{product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}</span></div>
                <div className="pd-meta-row"><strong>SKU:</strong><span>SP-{String(product.id).padStart(4, '0')}</span></div>
              </div>
              {parsedColors.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <label style={{ fontWeight: 600, fontSize: '14px', marginBottom: '10px', display: 'block' }}>
                    Color: {selectedColor ? <span style={{ fontWeight: 400, color: '#555' }}>{selectedColor.name || selectedColor.hex}</span> : <span style={{ fontWeight: 400, color: '#999' }}>Select a color</span>}
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    {parsedColors.map((color, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        title={color.name || color.hex}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '8px',
                          padding: '6px 14px 6px 6px',
                          borderRadius: '24px',
                          border: selectedColor?.hex === color.hex ? '2px solid #333' : '2px solid #e0e0e0',
                          background: selectedColor?.hex === color.hex ? '#f5f5f5' : '#fff',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          boxShadow: selectedColor?.hex === color.hex ? '0 2px 8px rgba(0,0,0,0.15)' : 'none'
                        }}
                      >
                        <span style={{
                          width: '24px', height: '24px', borderRadius: '50%',
                          background: color.hex, display: 'inline-block',
                          border: color.hex === '#ffffff' || color.hex === '#fff' || color.hex === '#fffdd0' || color.hex === '#f5f5dc' ? '2px solid #ccc' : '2px solid transparent',
                          boxShadow: selectedColor?.hex === color.hex ? '0 0 0 2px #333' : 'none'
                        }}></span>
                        {color.name && <span style={{ fontSize: '12px', fontWeight: 500, color: '#333' }}>{color.name}</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="pd-qty">
                <label>Quantity:</label>
                <div className="qty-box">
                  <button onClick={() => setQty(prev => Math.max(1, prev - 1))}>−</button>
                  <input type="number" value={qty} readOnly />
                  <button onClick={() => setQty(prev => Math.min(product.stock, prev + 1))}>+</button>
                </div>
              </div>
              <div className="pd-actions">
                <button className="btn-cart" onClick={handleAddToCart}><i className="fas fa-shopping-bag"></i> Add to Cart</button>
                <button className="btn-buy" onClick={() => { handleAddToCart(); navigate('/') }}><i className="fas fa-bolt"></i> Buy Now</button>
                <button className={`btn-wish${inWish ? ' active' : ''}`} onClick={() => { toggleWishlist(product.id); showToast(inWish ? 'Removed from wishlist' : 'Added to wishlist!') }}>
                  <i className={`fa${inWish ? 's' : 'r'} fa-heart`}></i>
                </button>
              </div>
              <a
                href={`https://api.whatsapp.com/send/?phone=919649102015&text=${encodeURIComponent(`Hi! I'm interested in *${product.name}* (₹${product.price.toLocaleString()}).\n\nProduct: ${product.name}\nPrice: ₹${product.price.toLocaleString()}\nSKU: SP-${String(product.id).padStart(4, '0')}\nLink: https://vimsha-creations-stores.vercel.app/product?id=${product.id}\n\nPlease share more details about this product.`)}`}
                target="_blank"
                rel="noreferrer"
                className="btn-whatsapp-info"
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                  width: '100%', padding: '14px 20px', marginTop: '12px',
                  background: '#25D366', color: '#fff', borderRadius: '50px',
                  fontSize: '15px', fontWeight: 600, textDecoration: 'none',
                  transition: 'all 0.3s ease', boxShadow: '0 4px 12px rgba(37,211,102,0.3)'
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#1fb855'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                onMouseLeave={e => { e.currentTarget.style.background = '#25D366'; e.currentTarget.style.transform = 'translateY(0)' }}
              >
                <i className="fab fa-whatsapp" style={{ fontSize: '20px' }}></i> More Information on WhatsApp
              </a>
              <div className="pd-features">
                <div className="pd-feature"><i className="fas fa-shipping-fast"></i><strong>Fast Delivery</strong><p>5-7 business days</p></div>
                <div className="pd-feature"><i className="fas fa-headset"></i><strong>24/7 Support</strong><p>WhatsApp & Phone</p></div>
                <div className="pd-feature"><i className="fas fa-shield-alt"></i><strong>Genuine Product</strong><p>100% authentic</p></div>
              </div>
            </div>
          </div>
          <div className="pd-tabs">
            <div className="pd-tab-btns">
              {['desc', 'specs', 'reviews', 'shipping'].map(t => (
                <button key={t} className={`pd-tab-btn${activeTab === t ? ' active' : ''}`} onClick={() => setActiveTab(t)}>
                  {t === 'desc' ? 'Description' : t === 'specs' ? 'Specifications' : t === 'reviews' ? 'Reviews' : 'Shipping Info'}
                </button>
              ))}
            </div>
            <div className={`pd-tab-content${activeTab === 'desc' ? ' active' : ''}`} style={{ display: activeTab === 'desc' ? 'block' : 'none' }}>
              <p>{product.description} This premium quality product is sourced directly from artisans and craftsmen of Rajasthan. Each piece is carefully inspected for quality and authenticity before shipping.</p>
            </div>
            <div className={`pd-tab-content${activeTab === 'specs' ? ' active' : ''}`} style={{ display: activeTab === 'specs' ? 'block' : 'none' }}>
              <ul><li><strong>Material:</strong> Premium quality fabric</li><li><strong>Type:</strong> Traditional ethnic wear</li><li><strong>Occasion:</strong> Festive, Wedding, Party, Daily wear</li><li><strong>Wash Care:</strong> Dry clean recommended</li><li><strong>Package:</strong> 1 piece with dupatta</li></ul>
            </div>
            <div className={`pd-tab-content${activeTab === 'reviews' ? ' active' : ''}`} style={{ display: activeTab === 'reviews' ? 'block' : 'none' }}>
              <p>No reviews yet. Be the first to review this product!</p>
            </div>
            <div className={`pd-tab-content${activeTab === 'shipping' ? ' active' : ''}`} style={{ display: activeTab === 'shipping' ? 'block' : 'none' }}>
              <ul><li>Standard delivery: 5-7 business days</li><li>Express delivery available at extra charge</li><li>Prepaid orders only (UPI, Cards, Net Banking)</li><li>Tracking details shared on WhatsApp</li></ul>
            </div>
          </div>
          <div className="related-section">
            <h2>You May Also Like</h2>
            <div className="product-grid">
              {related.map(p => {
                const d = getDiscount(p.price, p.oldPrice)
                return (
                  <div key={p.id} className="product-card" onClick={() => navigate(`/product?id=${p.id}`)}>
                    <div className="product-image"><img src={p.image} alt={p.name} loading="lazy" /><div className={`product-badge ${p.tag}`}>{p.tag === 'sale' ? d + '% OFF' : p.tag === 'new' ? 'New' : 'Trending'}</div></div>
                    <div className="product-info"><h3>{p.name}</h3><div className="product-price"><span className="price">₹{p.price.toLocaleString()}</span><span className="old-price">₹{p.oldPrice.toLocaleString()}</span></div></div>
                  </div>
                )
              })}
            </div>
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

export default ProductPage
