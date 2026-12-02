import { useNavigate } from 'react-router-dom'
import { categoryPath } from '../utils/categories'
import kotaDoriya from '../assets/images/top3/kota_doriya.png'
import cottonSuit from '../assets/images/top3/cotton_suit-removebg-preview.png'
import hamraiPure from '../assets/images/top3/hamrai_pure.jpeg'

const collections = [
  { name: 'Premium Kota Doriya', slug: 'kota_doriya', image: kotaDoriya },
  { name: 'Cotton Suit', slug: 'cotton_suit', image: cottonSuit },
  { name: 'Hamrai Pure', slug: 'hamrai_pure', image: hamraiPure },
]

function CollectionsSection() {
  const navigate = useNavigate()

  return (
    <section className="collection-banners" id="collections">
      <div className="container">
        <div className="ethnic-title" data-aos="fade-up">
          <span className="heritage-badge"><i className="fas fa-star"></i> Curated for You</span>
          <h2>Top Collections</h2>
          <div className="title-ornament">
            <span></span>
            <i className="fas fa-diamond"></i>
            <span></span>
          </div>
        </div>
        <div className="banner-grid">
          {collections.map((col, index) => (
            <div key={col.slug} className="collection-banner" onClick={() => navigate(categoryPath(col.slug))} data-aos="fade-up" data-aos-delay={index * 150}>
              <img src={col.image} alt={`${col.name} Collection`} loading="lazy" />
              <div className="banner-content">
                <h3>{col.name}</h3>
                <span className="banner-link">Shop Now →</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default CollectionsSection
