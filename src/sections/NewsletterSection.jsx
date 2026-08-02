import { useToast } from '../hooks/useToast'

function NewsletterSection() {
  const { showToast } = useToast()

  const handleSubmit = (e) => {
    e.preventDefault()
    showToast('Thank you for subscribing! Get 10% off on your first order.')
    e.target.reset()
  }

  return (
    <section className="newsletter">
      <div className="container">
        <div className="newsletter-content" data-aos="zoom-in" data-aos-duration="1000">
          <i className="fas fa-envelope-open-text newsletter-icon"></i>
          <h2>Subscribe & Get 10% Off</h2>
          <p>Be the first to know about new arrivals, sales and special offers</p>
          <form className="newsletter-form" onSubmit={handleSubmit} data-aos="fade-up" data-aos-delay="300">
            <input type="email" placeholder="Enter your email address" required />
            <button type="submit" className="btn-primary">Subscribe</button>
          </form>
        </div>
      </div>
    </section>
  )
}

export default NewsletterSection
