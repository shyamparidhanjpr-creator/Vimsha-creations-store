const galleryImages = [
  'https://res.cloudinary.com/dlfwmixyq/image/upload/v1785612344/g1_cvx5fv.png',
  'https://res.cloudinary.com/dlfwmixyq/image/upload/v1785612345/g2_nuyvaf.png',
  'https://res.cloudinary.com/dlfwmixyq/image/upload/v1785612345/g3_owt69q.png',
  'https://res.cloudinary.com/dlfwmixyq/image/upload/v1785612342/g4_co2lmy.jpg',
  'https://res.cloudinary.com/dlfwmixyq/image/upload/v1785612342/g5_uybeec.jpg',
]

function AboutSection() {
  return (
    <section id="about" className="about-section about-premium">
      <div className="container">
        {/* Trust Badge Row */}
        <div className="about-trust-header" data-aos="fade-up">
          <span className="section-tag">Why Choose Us</span>
          <h2>Trusted by <span className="highlight-text">7900+</span> Customers Across India</h2>
          <p className="about-subtitle">Premium handcrafted ethnic wear delivered with love from the heart of Rajasthan</p>
        </div>

        {/* Stats Strip */}
        <div className="about-trust-stats" data-aos="fade-up" data-aos-delay="150">
          <div className="trust-stat">
            <i className="fas fa-users"></i>
            <div>
              <strong>7900+</strong>
              <span>Happy Customers</span>
            </div>
          </div>
          <div className="trust-stat">
            <i className="fas fa-box"></i>
            <div>
              <strong>500+</strong>
              <span>Premium Products</span>
            </div>
          </div>
          <div className="trust-stat">
            <i className="fas fa-map-marker-alt"></i>
            <div>
              <strong>50+</strong>
              <span>Cities Delivered</span>
            </div>
          </div>
          <div className="trust-stat">
            <i className="fas fa-award"></i>
            <div>
              <strong>10+</strong>
              <span>Years Experience</span>
            </div>
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="about-gallery-grid">
          {galleryImages.map((img, index) => (
            <div
              key={index}
              className={`about-gallery-item item-${index + 1}`}
              data-aos="zoom-in"
              data-aos-delay={index * 100}
            >
              <img src={img} alt={`Customer gallery ${index + 1}`} loading="lazy" />
              <div className="gallery-overlay">
                <i className="fas fa-heart"></i>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="about-cta-row" data-aos="fade-up" data-aos-delay="200">
          <div className="about-cta-text">
            <h3>Experience the Elegance of Rajasthani Craftsmanship</h3>
            <p>Each piece is handpicked, quality-checked, and delivered with care. Join thousands of happy customers who trust Vimsha Collection.</p>
          </div>
          <a href="#shop" className="btn-primary">Explore Products <i className="fas fa-arrow-right"></i></a>
        </div>
      </div>
    </section>
  )
}

export default AboutSection
