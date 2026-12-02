import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProducts } from '../../hooks/useCatalog'

function SearchOverlay({ isOpen, onClose }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [focused, setFocused] = useState(false)
  const inputRef = useRef(null)
  const containerRef = useRef(null)
  const navigate = useNavigate()
  const { products: allProducts } = useProducts()

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      setTimeout(() => inputRef.current?.focus(), 200)
    } else {
      document.body.style.overflow = ''
      setQuery('')
      setResults([])
      setFocused(false)
    }
  }, [isOpen])

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  const handleSearch = (value) => {
    setQuery(value)
    const q = value.trim().toLowerCase()
    if (!q) { setResults([]); return }
    const m = allProducts.filter(p => p.name.toLowerCase().includes(q) || p.category.includes(q))
    setResults(m.slice(0, 8))
  }

  const handleProductClick = (id) => {
    onClose()
    navigate(`/product?id=${id}`)
  }

  if (!isOpen) return null

  return (
    <div className="premium-search-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="premium-search-panel" ref={containerRef}>
        <div className="premium-search-header">
          <div className="premium-search-icon">
            <i className="fas fa-search"></i>
          </div>
          <input
            ref={inputRef}
            type="text"
            placeholder="What are you looking for?"
            className="premium-search-input"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => setFocused(true)}
          />
          <button className="premium-search-close" onClick={onClose}>
            <span>ESC</span>
            <i className="fas fa-times"></i>
          </button>
        </div>

        {!query && (
          <div className="premium-search-suggestions">
            <p className="search-hint-label">Popular Searches</p>
            <div className="search-tags">
              {['Rajputi Poshak', 'Kota Doriya', 'Banarasi', 'Cotton Suit', 'Jewellery', 'Lehenga'].map(tag => (
                <button key={tag} className="search-tag" onClick={() => handleSearch(tag)}>
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}

        {query && results.length === 0 && (
          <div className="premium-search-empty">
            <i className="fas fa-search"></i>
            <p>No results found for "<strong>{query}</strong>"</p>
            <span>Try searching with different keywords</span>
          </div>
        )}

        {results.length > 0 && (
          <div className="premium-search-results">
            <p className="search-results-count">{results.length} products found</p>
            <div className="premium-results-grid">
              {results.map(p => (
                <div key={p.id} className="premium-result-card" onClick={() => handleProductClick(p.id)}>
                  <div className="premium-result-img">
                    <img src={p.image} alt={p.name} />
                  </div>
                  <div className="premium-result-info">
                    <span className="premium-result-category">{p.category.replace(/_/g, ' ')}</span>
                    <h4>{p.name}</h4>
                    <div className="premium-result-price">
                      <span className="price-current">₹{p.price.toLocaleString()}</span>
                      <span className="price-old">₹{p.oldPrice.toLocaleString()}</span>
                    </div>
                  </div>
                  <i className="fas fa-arrow-right premium-result-arrow"></i>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default SearchOverlay
