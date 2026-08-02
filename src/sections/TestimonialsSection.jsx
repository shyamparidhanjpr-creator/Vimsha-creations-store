const testimonials = [
  { id: 1, name: 'Priya Sharma', location: 'Jaipur, Rajasthan', initial: 'P', text: '"Amazing quality Rajputi Poshak! Exactly as shown. Fast delivery and excellent packaging. Will definitely order again!"' },
  { id: 2, name: 'Sunita Agarwal', location: 'Kota, Rajasthan', initial: 'S', text: '"Beautiful Kota Doriya suit. The fabric is genuine and the work is exquisite. Highly recommend Vimsha Collection!"' },
  { id: 3, name: 'Meena Patel', location: 'Udaipur, Rajasthan', initial: 'M', text: '"Ordered for my daughter\'s wedding and the Banarasi suit was perfect. Quality is top notch. Very happy with purchase."' },
]

function TestimonialsSection() {
  return (
    <section className="testimonials">
      <div className="container">
        <div className="ethnic-title" data-aos="fade-up">
          <span className="heritage-badge"><i className="fas fa-heart"></i> Loved by Thousands</span>
          <h2>What Our Customers Say</h2>
          <div className="title-ornament">
            <span></span>
            <i className="fas fa-diamond"></i>
            <span></span>
          </div>
        </div>
        <div className="testimonial-grid">
          {testimonials.map((t, index) => (
            <div key={t.id} className="testimonial-card" data-aos="fade-up" data-aos-delay={index * 150}>
              <div className="stars">★★★★★</div>
              <p>{t.text}</p>
              <div className="reviewer">
                <div className="reviewer-avatar">{t.initial}</div>
                <div><strong>{t.name}</strong><span>{t.location}</span></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default TestimonialsSection
