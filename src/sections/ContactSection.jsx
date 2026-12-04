import { useState } from 'react'
import { useToast } from '../hooks/useToast'
import { submitContact } from '../lib/supabase'
import { STORE_LOCATION } from '../utils/store'

// Google Sheets URL (backup)
const GOOGLE_SHEET_URL = 'https://script.google.com/macros/s/AKfycbwLIc57YzSdG_Ev5ohRyL28kR9uPOB7gFwE04fzFKbC1EJpf8Y7WG7HgHpK1cj_vaMx/exec'

function ContactSection() {
  const { showToast } = useToast()
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    const formData = {
      name: e.target.elements.name.value,
      phone: e.target.elements.whatsapp.value,
      message: e.target.elements.message.value
    }

    try {
      // Save to Supabase
      await submitContact(formData)

      // Also send to Google Sheets (backup)
      const formBody = new URLSearchParams()
      formBody.append('name', formData.name)
      formBody.append('whatsapp', formData.phone)
      formBody.append('message', formData.message)

      fetch(GOOGLE_SHEET_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody.toString()
      }).catch(() => {}) // silent fail for sheets backup

      showToast('Message sent successfully! We will get back to you soon.')
      e.target.reset()
    } catch (error) {
      showToast('Something went wrong. Please try again.', 'error')
    }

    setLoading(false)
  }

  return (
    <section id="contact" className="contact-section premium-contact">
      <div className="container">
        <div className="contact-header-premium" data-aos="fade-up">
          <span className="section-tag">We'd Love to Hear From You</span>
          <br />
          <h2 className="section-title center-title">Contact Us</h2>
          <p className="contact-subtitle">Have a question or need assistance? Our team is here to help you find the perfect ethnic wear.</p>
        </div>
        <div className="contact-grid">
          <div className="contact-info premium-contact-info" data-aos="fade-right" data-aos-delay="100">
            <h3>Get in Touch</h3>
            <div className="contact-item">
              <div className="contact-icon-circle"><i className="fas fa-map-marker-alt"></i></div>
              <div><strong>Visit Our Store</strong><p><a href={STORE_LOCATION.mapsUrl} target="_blank" rel="noreferrer" className="store-address-link">{STORE_LOCATION.addressLines.join(' ')}</a></p></div>
            </div>
            <div className="contact-item">
              <div className="contact-icon-circle"><i className="fas fa-phone"></i></div>
              <div><strong>Call Us</strong><p>+91 96491 02015</p></div>
            </div>
            <div className="contact-item">
              <div className="contact-icon-circle"><i className="fas fa-envelope"></i></div>
              <div><strong>Email Us</strong><p>info@vimshacollection.com</p></div>
            </div>
            <div className="contact-item">
              <div className="contact-icon-circle"><i className="fas fa-clock"></i></div>
              <div><strong>Business Hours</strong><p>Mon – Sat: 10AM – 8PM</p></div>
            </div>
            <div className="social-links">
              <a href="https://www.facebook.com/share/1CvNHLabz1/" target="_blank" rel="noreferrer" title="Facebook"><i className="fab fa-facebook-f"></i></a>
              <a href="https://www.instagram.com/shyamparidhan001?igsh=MTNxcGhhbWFlcjdydg==" target="_blank" rel="noreferrer" title="Instagram"><i className="fab fa-instagram"></i></a>
              <a href="https://api.whatsapp.com/send/?phone=919649102015&text&type=phone_number&app_absent=0" target="_blank" rel="noreferrer" title="WhatsApp"><i className="fab fa-whatsapp"></i></a>
              <a href="https://youtube.com/@shyamparidhanjpr?si=Z7QcEAIuSYjeHBzC" target="_blank" rel="noreferrer" title="YouTube"><i className="fab fa-youtube"></i></a>
            </div>
          </div>
          <form className="contact-form premium-contact-form" onSubmit={handleSubmit} data-aos="fade-left" data-aos-delay="200">
            <h3>Send a Message</h3>
            <p className="form-subtitle">Fill in the details below and we'll get back to you within 24 hours.</p>
            <div className="form-row-2">
              <div className="form-group"><label>Name</label><input type="text" name="name" placeholder="Your full name" required /></div>
              <div className="form-group"><label>WhatsApp Number</label><input type="tel" name="whatsapp" placeholder="Your WhatsApp number" required /></div>
            </div>
            <div className="form-group"><label>Message</label><textarea name="message" rows="5" placeholder="Tell us more about your requirement..." required></textarea></div>
            <button type="submit" className="btn-primary btn-full" disabled={loading}>
              {loading ? <><i className="fas fa-spinner fa-spin"></i> Sending...</> : <><i className="fas fa-paper-plane"></i> Send Message</>}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}

export default ContactSection
