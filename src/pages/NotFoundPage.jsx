import { Link } from 'react-router-dom'
import TopAnnouncement from '../components/shared/TopAnnouncement'
import Navbar from '../components/Navbar/Navbar'
import Footer from '../components/Footer/Footer'
import WhatsAppFloat from '../components/shared/WhatsAppFloat'
import { useCategories } from '../hooks/useCatalog'
import { categoryPath } from '../utils/categories'
import { useSeo } from '../hooks/useSeo'
import { SITE_NAME } from '../utils/seoShared'

// Shown for unknown URLs and inactive/missing categories.
// The Vercel middleware returns HTTP 404 for these paths; this page adds noindex for client navigation.
function NotFoundPage({ title = 'Page not found', message = "The page you're looking for doesn't exist or has moved." }) {
  const { categories } = useCategories()
  useSeo({ title: `${title} | ${SITE_NAME}`, description: message, robots: 'noindex, follow' }, [title])

  return (
    <>
      <TopAnnouncement />
      <Navbar />
      <section className="page-header">
        <div className="container">
          <h1>{title}</h1>
          <div className="breadcrumb-nav"><Link to="/">Home</Link> <span>/</span> <span>404</span></div>
        </div>
      </section>
      <section className="shop-section">
        <div className="container">
          <div className="empty-shop">
            <i className="fas fa-compass"></i>
            <p>{message}</p>
            <Link to="/shop" className="btn-filter" style={{ display: 'inline-block', marginTop: 12 }}>Browse all products</Link>
            {categories.length > 0 && (
              <div className="notfound-cats">
                {categories.map(c => <Link key={c.slug} to={categoryPath(c.slug)}>{c.name}</Link>)}
              </div>
            )}
          </div>
        </div>
      </section>
      <Footer />
      <WhatsAppFloat />
    </>
  )
}

export default NotFoundPage
