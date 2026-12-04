import { useState, useEffect, useRef } from 'react'

const slides = [
  {
    id: 1,
    image: 'https://res.cloudinary.com/dlfwmixyq/image/upload/v1784648151/sp-1_om6bln.png',
    focus: 'center 42%',
    subtitle: 'New Collection 2026',
    title: 'Elegance Redefined',
    description: 'Discover the finest handcrafted ethnic wear that blends tradition with modern sophistication.',
    cta: 'Shop Now'
  },
  {
    id: 2,
    image: 'https://res.cloudinary.com/dlfwmixyq/image/upload/v1784648149/sp-2_vel3gi.png',
    focus: 'center 15%',
    subtitle: 'Premium Ethnic Wear',
    title: 'Crafted with Love',
    description: 'Each piece tells a story of Rajasthani heritage — handwoven, hand-embroidered, made for you.',
    cta: 'Explore Collection'
  },
  {
    id: 3,
    image: 'https://res.cloudinary.com/dlfwmixyq/image/upload/v1784648161/sp-3_qafyuy.png',
    focus: 'center 15%',
    subtitle: 'Vimsha Collection',
    title: 'Trust of India',
    description: 'Where tradition meets luxury. Premium fabrics, timeless designs, delivered to your doorstep.',
    cta: 'View All'
  },
]

function HeroSlider() {
  const [current, setCurrent] = useState(0)
  const [animating, setAnimating] = useState(true)
  const timerRef = useRef(null)
  const sliderRef = useRef(null)
  const total = slides.length

  const goTo = (idx) => {
    setAnimating(false)
    setTimeout(() => {
      setCurrent(((idx % total) + total) % total)
      setAnimating(true)
    }, 50)
  }

  const next = () => goTo(current + 1)
  const prev = () => goTo(current - 1)

  const startAuto = () => {
    stopAuto()
    timerRef.current = setInterval(() => {
      setAnimating(false)
      setTimeout(() => {
        setCurrent(prev => ((prev + 1) % total))
        setAnimating(true)
      }, 50)
    }, 5000)
  }

  const stopAuto = () => {
    if (timerRef.current) clearInterval(timerRef.current)
  }

  useEffect(() => {
    startAuto()
    return () => stopAuto()
  }, [])

  const handleDot = (i) => { stopAuto(); goTo(i); startAuto() }

  // Touch support
  const touchX = useRef(0)
  const handleTouchStart = (e) => { touchX.current = e.changedTouches[0].screenX; stopAuto() }
  const handleTouchEnd = (e) => {
    const diff = touchX.current - e.changedTouches[0].screenX
    if (Math.abs(diff) > 50) { if (diff > 0) next(); else prev() }
    startAuto()
  }

  return (
    <section
      className="hero-slider"
      id="heroSlider"
      ref={sliderRef}
      onMouseEnter={stopAuto}
      onMouseLeave={startAuto}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      data-aos="fade-in"
      data-aos-duration="1000"
    >
      <div className="hero-slider-center-line"></div>
      <div className="hero-slides" style={{ transform: `translateX(-${current * 100}%)` }}>
        {slides.map((slide, index) => (
          <div key={slide.id} className="hero-slide">
            <img src={slide.image} alt={`Banner ${slide.id}`} className="hero-slide-img" style={{ objectPosition: slide.focus }} />
            <div className="hero-slide-overlay"></div>
            <div className={`hero-slide-content${current === index && animating ? ' active' : ''}`}>
              <span className="hero-subtitle"><span className="hero-subtitle-line"></span>{slide.subtitle}</span>
              <h2>{slide.title}</h2>
              <p>{slide.description}</p>
              <div className="hero-slide-btns">
                <a href="#shop" className="btn-hero-primary">{slide.cta}</a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default HeroSlider
