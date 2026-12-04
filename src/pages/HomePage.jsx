import { useState } from 'react'
import Navbar from '../components/Navbar/Navbar'
import CategoryCarousel from '../components/Hero/CategoryCarousel'
import HeroSlider from '../components/Hero/HeroSlider'
import RoyalTrustStrip from '../components/shared/RoyalTrustStrip'
import CollectionsSection from '../sections/CollectionsSection'
import ProductsSection from '../sections/ProductsSection'
import AboutSection from '../sections/AboutSection'
import TestimonialsSection from '../sections/TestimonialsSection'
import VideoGallery from '../sections/VideoGallery'
import ContactSection from '../sections/ContactSection'
import Footer from '../components/Footer/Footer'
import CartSidebar from '../components/Cart/CartSidebar'
import AuthModal from '../components/Auth/AuthModal'
import ProfileModal from '../components/Profile/ProfileModal'
import CheckoutModal from '../components/Checkout/CheckoutModal'
import QuickViewModal from '../components/QuickView/QuickViewModal'
import Toast from '../components/shared/Toast'
import ScrollTop from '../components/shared/ScrollTop'
import WhatsAppFloat from '../components/shared/WhatsAppFloat'

function HomePage() {
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [quickViewId, setQuickViewId] = useState(null)

  return (
    <>
      <Navbar />
      <div className="home-fold">
        <HeroSlider />
        <RoyalTrustStrip />
        <CategoryCarousel />
      </div>
      <CollectionsSection />
      <ProductsSection onQuickView={(id) => setQuickViewId(id)} />
      <VideoGallery />
      <AboutSection />
      <TestimonialsSection />
      <ContactSection />
      <Footer />
      <CartSidebar onCheckout={() => setCheckoutOpen(true)} />
      <AuthModal />
      <ProfileModal />
      <CheckoutModal isOpen={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
      <QuickViewModal productId={quickViewId} onClose={() => setQuickViewId(null)} />
      <Toast />
      <ScrollTop />
      <WhatsAppFloat />
    </>
  )
}

export default HomePage

