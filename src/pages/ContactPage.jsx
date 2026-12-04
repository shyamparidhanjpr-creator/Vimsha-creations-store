import { useState } from 'react'
import { Link } from 'react-router-dom'
import TopAnnouncement from '../components/shared/TopAnnouncement'
import Navbar from '../components/Navbar/Navbar'
import Footer from '../components/Footer/Footer'
import CartSidebar from '../components/Cart/CartSidebar'
import AuthModal from '../components/Auth/AuthModal'
import ProfileModal from '../components/Profile/ProfileModal'
import CheckoutModal from '../components/Checkout/CheckoutModal'
import Toast from '../components/shared/Toast'
import WhatsAppFloat from '../components/shared/WhatsAppFloat'
import { useToast } from '../hooks/useToast'
import { STORE_LOCATION } from '../utils/store'

function ContactPage() {
  const { showToast } = useToast()
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    showToast('Message sent! We will get back to you soon.')
    e.target.reset()
  }

  return (
    <>
      <TopAnnouncement />
      <Navbar />
      <section className="page-header">
        <div className="container">
          <h1>Contact Us</h1>
          <div className="breadcrumb-nav"><Link to="/">Home</Link> <span>/</span> <span>Contact</span></div>
        </div>
      </section>
      <section className="contact-page">
        <div className="container">
          <div className="contact-grid">
            <div className="contact-info-section">
              <h2>Get in Touch</h2>
              <p>Have questions? We'd love to hear from you. Reach out via WhatsApp for fastest response!</p>
              <div className="contact-cards">
                <div className="contact-card"><i className="fas fa-map-marker-alt"></i><h4>Visit Store</h4><p><a href={STORE_LOCATION.mapsUrl} target="_blank" rel="noreferrer" className="store-address-link">{STORE_LOCATION.addressLines[0]}<br/>{STORE_LOCATION.addressLines[1]}</a></p></div>
                <div className="contact-card"><i className="fab fa-whatsapp"></i><h4>WhatsApp</h4><p><a href="https://api.whatsapp.com/send/?phone=919649102015&text&type=phone_number&app_absent=0" target="_blank" rel="noreferrer">+91 96491 02015</a></p></div>
                <div className="contact-card"><i className="fas fa-phone"></i><h4>Call Us</h4><p><a href="tel:+919649102015">+91 96491 02015</a></p></div>
                <div className="contact-card"><i className="fas fa-envelope"></i><h4>Email</h4><p><a href="mailto:info@vimshacollection.com">info@vimshacollection.com</a></p></div>
                <div className="contact-card"><i className="fas fa-clock"></i><h4>Business Hours</h4><p>Mon – Sat: 10AM – 8PM<br/>Sunday: Closed</p></div>
              </div>
              <div className="contact-social">
                <h4>Follow Us</h4>
                <div className="social-links">
                  <a href="https://www.instagram.com/shyamparidhan001?igsh=MTNxcGhhbWFlcjdydg==" target="_blank" rel="noreferrer"><i className="fab fa-instagram"></i></a>
                  <a href="https://www.facebook.com/share/1CvNHLabz1/" target="_blank" rel="noreferrer"><i className="fab fa-facebook-f"></i></a>
                  <a href="https://youtube.com/@shyamparidhanjpr?si=Z7QcEAIuSYjeHBzC" target="_blank" rel="noreferrer"><i className="fab fa-youtube"></i></a>
                  <a href="https://api.whatsapp.com/send/?phone=919649102015&text&type=phone_number&app_absent=0" target="_blank" rel="noreferrer"><i className="fab fa-whatsapp"></i></a>
                </div>
              </div>
            </div>
            <div className="contact-form-section">
              <form className="contact-form" onSubmit={handleSubmit}>
                <h2>Send a Message</h2>
                <div className="form-row-2">
                  <div className="form-group"><label>Name</label><input type="text" placeholder="Your name" required /></div>
                  <div className="form-group"><label>Phone</label><input type="tel" placeholder="Phone number" required /></div>
                </div>
                <div className="form-group"><label>Email</label><input type="email" placeholder="Your email" /></div>
                <div className="form-group"><label>Subject</label><input type="text" placeholder="Subject" /></div>
                <div className="form-group"><label>Message</label><textarea rows="5" placeholder="Your message..." required></textarea></div>
                <button type="submit" className="btn-primary">Send Message <i className="fas fa-paper-plane"></i></button>
              </form>
            </div>
          </div>
          <div className="contact-map">
            <iframe src={STORE_LOCATION.embedUrl} width="100%" height="400" style={{ border: 0, borderRadius: '12px', marginTop: '40px' }} allowFullScreen="" loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Vimsha Collection store location on Google Maps"></iframe>
            <div className="map-actions"><a href={STORE_LOCATION.mapsUrl} target="_blank" rel="noreferrer" className="btn-directions"><i className="fas fa-directions"></i> Open in Google Maps</a></div>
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

export default ContactPage
