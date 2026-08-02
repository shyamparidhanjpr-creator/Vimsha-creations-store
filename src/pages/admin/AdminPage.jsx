import { useState, useEffect } from 'react'
import AdminLogin from './AdminLogin'
import AdminDashboard from './AdminDashboard'
import AdminProducts from './AdminProducts'
import AdminOrders from './AdminOrders'
import { signOut } from '../../lib/supabase'
import '../../styles/admin.css'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'fas fa-th-large' },
  { id: 'products', label: 'Products', icon: 'fas fa-box-open' },
  { id: 'orders', label: 'Orders', icon: 'fas fa-shopping-bag' },
]

export default function AdminPage() {
  const [admin, setAdmin] = useState(() => JSON.parse(localStorage.getItem('vc_admin') || 'null'))
  const [activeTab, setActiveTab] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    // Close sidebar on tab change (mobile)
    setSidebarOpen(false)
  }, [activeTab])

  const handleLogout = async () => {
    await signOut()
    localStorage.removeItem('vc_admin')
    setAdmin(null)
  }

  if (!admin) {
    return <AdminLogin onLogin={setAdmin} />
  }

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Dashboard'
      case 'products': return 'Product Management'
      case 'orders': return 'Order Management'
      default: return 'Dashboard'
    }
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <AdminDashboard setActiveTab={setActiveTab} />
      case 'products': return <AdminProducts />
      case 'orders': return <AdminOrders />
      default: return <AdminDashboard setActiveTab={setActiveTab} />
    }
  }

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-header">
          <h2>Vimsha Collection</h2>
          <span>Admin Panel</span>
        </div>
        <nav className="admin-nav">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`admin-nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <i className={item.icon}></i>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <button className="admin-logout-btn" onClick={handleLogout}>
            <i className="fas fa-right-from-bracket"></i>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <header className="admin-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              className="admin-btn secondary"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{ display: 'none', padding: '8px 10px' }}
              id="admin-menu-toggle"
            >
              <i className="fas fa-bars"></i>
            </button>
            <h1>{getPageTitle()}</h1>
          </div>
          <div className="admin-header-info">
            <span>{admin.email}</span>
            <div className="admin-avatar">A</div>
          </div>
        </header>
        <div className="admin-content">
          {renderContent()}
        </div>
      </main>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 99 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <style>{`
        @media (max-width: 768px) {
          #admin-menu-toggle { display: inline-flex !important; }
        }
      `}</style>
    </div>
  )
}
