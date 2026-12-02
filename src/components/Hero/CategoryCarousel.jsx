import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCategories } from '../../hooks/useCatalog'
import { categoryPath } from '../../utils/categories'

function CategoryCarousel() {
  const trackRef = useRef(null)
  const navigate = useNavigate()
  const { categories } = useCategories()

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
            <div key={`${cat.slug}-${index}`} className="category-item" onClick={() => navigate(categoryPath(cat.slug))}>
              <div className="category-circle">
                <img src={cat.image} alt={cat.name} loading="lazy" />
              </div>
              <p>{cat.name.toUpperCase()}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default CategoryCarousel
