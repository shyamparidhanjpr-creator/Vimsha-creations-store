import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import rajputiPoshak from '../../assets/images/bar/rajputi_poshak.jpeg'
import odhni from '../../assets/images/bar/odhni.jpeg'
import cottonSuit from '../../assets/images/bar/cotton_suit.jpeg'
import gottaLaffa from '../../assets/images/bar/gotta_laffajpeg.jpeg'
import kotaDoriya from '../../assets/images/bar/kota_doriya.jpeg'
import banarsiSuit from '../../assets/images/bar/banarsi_suit.jpg'
import workSuit from '../../assets/images/bar/work_suit.jpeg'
import hamraiPure from '../../assets/images/bar/hamrai_pure.jpeg'
import jewellery from '../../assets/images/bar/jewellery.jpeg'
import bangles from '../../assets/images/bar/bangles2.jpeg'
import girlsAccessory from '../../assets/images/bar/girls_accesary.jpeg'
import makeup from '../../assets/images/bar/makeup.jpeg'

const categories = [
  { name: 'RAJPUTI POSHAK', slug: 'rajputi_poshak', image: rajputiPoshak },
  { name: 'ODHNI', slug: 'odhni', image: odhni },
  { name: 'COTTON SUIT', slug: 'cotton_suit', image: cottonSuit },
  { name: 'GOTTA LAFFA', slug: 'gotta_laffa', image: gottaLaffa },
  { name: 'KOTA DORIYA', slug: 'kota_doriya', image: kotaDoriya },
  { name: 'BANARASI SUIT', slug: 'banarasi_suit', image: banarsiSuit },
  { name: 'WORK SUIT', slug: 'work_suit', image: workSuit },
  { name: 'HAMRAI PURE', slug: 'hamrai_pure', image: hamraiPure },
  { name: 'JEWELLERY', slug: 'jewellery', image: jewellery },
  { name: 'BANGLES', slug: 'bangles', image: bangles },
  { name: 'GIRLS ACCESSORY', slug: 'girls_accessory', image: girlsAccessory },
  { name: 'MAKEUP', slug: 'makeup', image: makeup },
]

function CategoryCarousel() {
  const trackRef = useRef(null)
  const navigate = useNavigate()

  // Duplicate items for infinite scroll effect
  const duplicated = [...categories, ...categories]

  return (
    <section className="category-carousel ethnic-pattern-bg" id="home">
      <div className="container">
        <div className="ethnic-title" data-aos="fade-up">
          <h2>Shop by Category</h2>
          <div className="title-ornament">
            <span></span>
            <i className="fas fa-diamond"></i>
            <span></span>
          </div>
        </div>
      </div>
      <div className="autoscroll-wrapper">
        <div className="autoscroll-track" ref={trackRef}>
          {duplicated.map((cat, index) => (
            <div key={`${cat.slug}-${index}`} className="category-item" onClick={() => navigate(`/shop?cat=${cat.slug}`)}>
              <div className="category-circle">
                <img src={cat.image} alt={cat.name} loading="lazy" />
              </div>
              <p>{cat.name}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default CategoryCarousel
