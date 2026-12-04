import { useRef, useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useCategories } from '../../hooks/useCatalog'
import { categoryPath } from '../../utils/categories'

function CategoryCarousel() {
  const { categories } = useCategories()
  const trackRef = useRef(null)
  const drag = useRef({ active: false, moved: false, startX: 0, startScroll: 0 })
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)

  const updateArrows = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    setCanPrev(el.scrollLeft > 4)
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
  }, [])

  useEffect(() => {
    updateArrows()
    const el = trackRef.current
    if (!el) return undefined
    const ro = new ResizeObserver(updateArrows)
    ro.observe(el)
    return () => ro.disconnect()
  }, [categories.length, updateArrows])

  // Move by roughly one visible "page" of categories, snapped to whole items
  const scrollByPage = (dir) => {
    const el = trackRef.current
    if (!el) return
    const item = el.querySelector('.category-item')
    const step = item ? item.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || 0) : 120
    const perPage = Math.max(1, Math.floor(el.clientWidth / step) - 1)
    el.scrollBy({ left: dir * perPage * step, behavior: 'smooth' })
  }

  // Mouse drag-to-scroll (touch devices scroll natively)
  const onPointerDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    drag.current = { active: true, moved: false, startX: e.clientX, startScroll: trackRef.current.scrollLeft }
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (!d.active) return
    const dx = e.clientX - d.startX
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true
      trackRef.current.classList.add('dragging')
      trackRef.current.setPointerCapture?.(e.pointerId)
    }
    if (d.moved) trackRef.current.scrollLeft = d.startScroll - dx
  }
  const endDrag = () => {
    drag.current.active = false
    trackRef.current?.classList.remove('dragging')
  }
  // A drag must not also open the category under the cursor
  const onClickCapture = (e) => {
    if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false }
  }

  return (
    <section className="category-carousel ethnic-pattern-bg" id="home">
      <div className="container">
        <div className="ethnic-title">
          <h2>Shop by Category</h2>
          <div className="title-ornament">
            <span></span>
            <i className="fas fa-diamond"></i>
            <span></span>
          </div>
        </div>
        <div className="category-slider">
          <button type="button" className="cat-arrow cat-arrow--prev" onClick={() => scrollByPage(-1)} disabled={!canPrev} aria-label="Previous categories">
            <i className="fas fa-chevron-left"></i>
          </button>
          <div
            className="category-row"
            ref={trackRef}
            onScroll={updateArrows}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onPointerLeave={endDrag}
            onClickCapture={onClickCapture}
          >
            {categories.map((cat) => (
              <Link key={cat.slug} to={categoryPath(cat.slug)} className="category-item" draggable="false">
                <div className="category-circle">
                  <img src={cat.image} alt={cat.name} loading="lazy" draggable="false" />
                </div>
                <p>{cat.name.toUpperCase()}</p>
              </Link>
            ))}
          </div>
          <button type="button" className="cat-arrow cat-arrow--next" onClick={() => scrollByPage(1)} disabled={!canNext} aria-label="Next categories">
            <i className="fas fa-chevron-right"></i>
          </button>
        </div>
        <div className="curated-cta-wrap">
          <a href="#collections" className="heritage-badge curated-cta">
            <i className="fas fa-star"></i> Curated for You
          </a>
        </div>
      </div>
    </section>
  )
}

export default CategoryCarousel
