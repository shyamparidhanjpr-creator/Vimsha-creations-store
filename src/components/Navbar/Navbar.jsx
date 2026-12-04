import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../../hooks/useCart'
import { useAuth } from '../../hooks/useAuth'
import { useWishlist } from '../../hooks/useWishlist'
import { getProducts } from '../../utils/data'
import { useCategories } from '../../hooks/useCatalog'
import { categoryPath } from '../../utils/categories'
import SearchOverlay from './SearchOverlay'
import UserDropdown from './UserDropdown'
import logo from '../../assets/images/logo/logo.png'

const logoUrl = 'https://res.cloudinary.com/dlfwmixyq/image/upload/v1785690743/vs-removebg-preview_wycb6n.png'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [catOpen, setCatOpen] = useState(false)
  const { categories } = useCategories()
  const { cartCount, toggleCart } = useCart()
  const { wishlistCount } = useWishlist()
  const { currentUser, openAuthModal, openProfile } = useAuth()
  const dropdownRef = useRef(null)
  const location = useLocation()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 80)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setCatOpen(false)
  }, [location])

  const isActive = (path) => location.pathname === path ? 'active-link' : ''

  return (
    <>
      <header className="header">
        <nav className={`navbar${scrolled ? ' scrolled' : ''}`}>
          <div className="container">
            <Link to="/" className="logo">
              <img src={logoUrl} alt="Vimsha Collection Logo" className="logo-image" />
              <div className="logo-text">
                <h1>VIMSHA COLLECTION</h1>
                <span>STORE</span>
              </div>
            </Link>
            <ul className={`nav-menu${menuOpen ? ' active' : ''}`} id="navMenu">
              <li><Link to="/" className={isActive('/')}>Home</Link></li>
              <li><Link to="/shop" className={isActive('/shop')}>Shop</Link></li>
              <li className={`nav-dropdown${catOpen ? ' open' : ''}`}>
                <a href="#" className={categories.some(c => location.pathname === categoryPath(c.slug)) ? 'active-link' : ''} onClick={(e) => { e.preventDefault(); setCatOpen(!catOpen) }}>
                  Categories <i className="fas fa-chevron-down" style={{ fontSize: '10px' }}></i>
                </a>
                <ul className="nav-dropdown-menu">
                  {categories.map(c => (
                    <li key={c.slug}><Link to={categoryPath(c.slug)}>{c.name}</Link></li>
                  ))}
                </ul>
              </li>
              <li><Link to="/about" className={isActive('/about')}>About</Link></li>
              <li><Link to="/faq" className={isActive('/faq')}>FAQ</Link></li>
              <li><Link to="/contact" className={isActive('/contact')}>Contact</Link></li>
            </ul>
            <div className="nav-icons">
              <button className="search-btn" title="Search" onClick={() => setSearchOpen(true)}>
                <i className="fas fa-search"></i>
              </button>
              <button className="icon-btn" title="Account" onClick={(e) => { e.stopPropagation(); setDropdownOpen(!dropdownOpen) }}>
                <i className="fas fa-user"></i>
              </button>
              <button className="icon-btn wishlist-icon-btn" title="Wishlist" onClick={() => {
                if (!currentUser) { openAuthModal('login'); return }
                openProfile('wishlist')
              }}>
                <i className="fas fa-heart"></i>
                <span className="wishlist-count">{wishlistCount}</span>
              </button>
              <button className="icon-btn cart-icon" title="Cart" onClick={toggleCart}>
                <i className="fas fa-shopping-bag"></i>
                <span className="cart-count">{cartCount}</span>
              </button>
            </div>
            <div className={`hamburger${menuOpen ? ' active' : ''}`} onClick={() => setMenuOpen(!menuOpen)}>
              <span></span><span></span><span></span>
            </div>
          </div>
        </nav>
      </header>
      <div ref={dropdownRef}>
        <UserDropdown isOpen={dropdownOpen} onClose={() => setDropdownOpen(false)} />
      </div>
      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}

export default Navbar

