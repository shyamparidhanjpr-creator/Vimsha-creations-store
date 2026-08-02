import { useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar/Navbar'
import Footer from '../components/Footer/Footer'
import CartSidebar from '../components/Cart/CartSidebar'
import AuthModal from '../components/Auth/AuthModal'
import ProfileModal from '../components/Profile/ProfileModal'
import CheckoutModal from '../components/Checkout/CheckoutModal'
import Toast from '../components/shared/Toast'
import WhatsAppFloat from '../components/shared/WhatsAppFloat'

const galleryImages = [
  'https://res.cloudinary.com/dlfwmixyq/image/upload/v1785612344/g1_cvx5fv.png',
  'https://res.cloudinary.com/dlfwmixyq/image/upload/v1785612345/g2_nuyvaf.png',
  'https://res.cloudinary.com/dlfwmixyq/image/upload/v1785612345/g3_owt69q.png',
  'https://res.cloudinary.com/dlfwmixyq/image/upload/v1785612342/g4_co2lmy.jpg',
  'https://res.cloudinary.com/dlfwmixyq/image/upload/v1785612342/g5_uybeec.jpg',
]

function AboutPage() {
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  return (
    <>
      <Navbar />
      <section className="page-header">
        <div className="container">
          <h1>About Us</h1>
          <div className="breadcrumb-nav"><Link to="/">Home</Link> <span>/</span> <span>About Us</span></div>
        </div>
      </section>
      <section className="about-page">
        <div className="container">
          {/* Trust Header */}
          <div className="about-trust-header" data-aos="fade-up">
            <span className="section-tag">Why Choose Us</span>
            <h2>Trusted by <span className="highlight-text">7900+</span> Customers Across India</h2>
            <p className="about-subtitle">Premium handcrafted ethnic wear delivered with love from the heart of Rajasthan</p>
          </div>

          {/* Stats */}
          <div className="about-trust-stats" data-aos="fade-up" data-aos-delay="150">
            <div className="trust-stat">
              <i className="fas fa-users"></i>
              <div><strong>7900+</strong><span>Happy Customers</span></div>
            </div>
            <div className="trust-stat">
              <i className="fas fa-box"></i>
              <div><strong>500+</strong><span>Premium Products</span></div>
            </div>
            <div className="trust-stat">
              <i className="fas fa-map-marker-alt"></i>
              <div><strong>50+</strong><span>Cities Delivered</span></div>
            </div>
            <div className="trust-stat">
              <i className="fas fa-award"></i>
              <div><strong>10+</strong><span>Years Experience</span></div>
            </div>
          </div>

          {/* Gallery */}
          <div className="about-gallery-grid">
            {galleryImages.map((img, index) => (
              <div key={index} className={`about-gallery-item item-${index + 1}`} data-aos="zoom-in" data-aos-delay={index * 100}>
                <img src={img} alt={`Customer gallery ${index + 1}`} loading="lazy" />
                <div className="gallery-overlay"><i className="fas fa-heart"></i></div>
              </div>
            ))}
          </div>

          {/* About Text */}
          <div className="about-hero-grid" style={{ marginTop: '60px' }}>
            <div className="about-text" data-aos="fade-up">
              <span className="section-tag">Our Story</span>
              <h2>Trust of India – Vimsha Creation</h2>
              <p>We are a premier Indian ethnic fashion brand rooted in the cultural heritage of Rajasthan. Established with a passion for preserving traditional craftsmanship, Vimsha Creation brings you the finest Rajputi Poshaks, Kota Doriya, Banarasi suits, and more — directly from artisans to your doorstep.</p>
              <p>Located in the heart of Jaipur's Johari Bazaar, we have served thousands of happy customers with authentic, high-quality ethnic wear at honest prices. Every piece in our collection reflects the rich cultural heritage of Rajasthan.</p>
              <p>Our commitment to quality, authenticity, and customer satisfaction has made us one of the most trusted names in traditional Indian fashion.</p>
            </div>
          </div>

          {/* Values */}
          <div className="about-values" data-aos="fade-up">
            <h2 className="section-title center-title">Why Choose Us</h2>
            <div className="values-grid">
              <div className="value-card"><i className="fas fa-gem"></i><h4>100% Authentic</h4><p>Genuine handcrafted products sourced directly from Rajasthani artisans.</p></div>
              <div className="value-card"><i className="fas fa-hand-holding-heart"></i><h4>Best Prices</h4><p>Factory-direct pricing with no middlemen. Best value guaranteed.</p></div>
              <div className="value-card"><i className="fas fa-shipping-fast"></i><h4>Fast Delivery</h4><p>Quick delivery across India within 5-7 business days.</p></div>
              <div className="value-card"><i className="fas fa-undo-alt"></i><h4>Quality Assured</h4><p>Each product is quality-checked before dispatch.</p></div>
              <div className="value-card"><i className="fas fa-headset"></i><h4>24/7 Support</h4><p>Dedicated customer support via WhatsApp and phone.</p></div>
              <div className="value-card"><i className="fas fa-shield-alt"></i><h4>Secure Payment</h4><p>100% safe checkout with UPI, and card payment options.</p></div>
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

export default AboutPage
