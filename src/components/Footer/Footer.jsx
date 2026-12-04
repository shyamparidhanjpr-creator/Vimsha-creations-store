import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useCategories } from '../../hooks/useCatalog'
import { categoryPath } from '../../utils/categories'
import { STORE_LOCATION } from '../../utils/store'

const logoUrl = 'https://res.cloudinary.com/dlfwmixyq/image/upload/v1785690701/Vimsha_logo_ibk1u1.png'

function Footer() {
  const { openAuthModal, openProfile } = useAuth()
  const { categories } = useCategories()

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col" data-aos="fade-up" data-aos-delay="0">
            <div className="footer-logo">
              <img src={logoUrl} alt="Vimsha Collection" height="50" />
              <div><h3>VIMSHA COLLECTION</h3><span>Trust of India</span></div>
            </div>
            <p>Your trusted destination for authentic Indian ethnic fashion. Bringing traditional craftsmanship to modern wardrobes.</p>
            <div className="social-links">
              <a href="https://www.facebook.com/share/1CvNHLabz1/" target="_blank" rel="noreferrer"><i className="fab fa-facebook-f"></i></a>
              <a href="https://www.instagram.com/shyamparidhan001?igsh=MTNxcGhhbWFlcjdydg==" target="_blank" rel="noreferrer"><i className="fab fa-instagram"></i></a>
              <a href="https://api.whatsapp.com/send/?phone=919649102015&text&type=phone_number&app_absent=0" target="_blank" rel="noreferrer"><i className="fab fa-whatsapp"></i></a>
            </div>
          </div>
          <div className="footer-col" data-aos="fade-up" data-aos-delay="100">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/shop">Shop</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>
          <div className="footer-col" data-aos="fade-up" data-aos-delay="150">
            <h4>Categories</h4>
            <ul>
              {categories.map(c => <li key={c.slug}><Link to={categoryPath(c.slug)}>{c.name}</Link></li>)}
            </ul>
          </div>
          <div className="footer-col" data-aos="fade-up" data-aos-delay="200">
            <h4>Customer Service</h4>
            <ul>
              <li><a href="#" onClick={(e) => { e.preventDefault(); openAuthModal('login') }}>My Account</a></li>
              <li><Link to="/faq">FAQs</Link></li>
            </ul>
          </div>
          <div className="footer-col" data-aos="fade-up" data-aos-delay="300">
            <h4>Contact Info</h4>
            <ul className="contact-list">
              <li><i className="fas fa-map-marker-alt"></i> <a href={STORE_LOCATION.mapsUrl} target="_blank" rel="noreferrer" className="store-address-link">{STORE_LOCATION.addressShort}</a></li>
              <li><i className="fas fa-phone"></i> +91 96491 02015</li>
              <li><i className="fas fa-envelope"></i> info@vimshacollection.com</li>
              <li><i className="fas fa-clock"></i> Mon – Sat: 10AM – 8PM</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom" data-aos="fade-up" data-aos-delay="400">
          <p>© 2024 Vimsha Collection. All rights reserved. | Designed with ❤ in India</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
