import { useState, useEffect } from 'react'
import { adminGetStats, adminGetOrders } from '../../lib/supabase'

export default function AdminDashboard({ setActiveTab, onNewPage }) {
  const [stats, setStats] = useState({ totalOrders: 0, totalRevenue: 0, totalProducts: 0, totalCustomers: 0, pendingOrders: 0 })
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    setLoading(true)
    try {
      const [statsData, orders] = await Promise.all([
        adminGetStats(),
        adminGetOrders()
      ])
      setStats(statsData)
      setRecentOrders(orders.slice(0, 5))
    } catch (err) {
      console.error('Dashboard load error:', err)
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="admin-empty">
        <i className="fas fa-spinner fa-spin" style={{ fontSize: '32px', color: '#e74c3c' }}></i>
        <p>Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div>
      {/* Stats */}
      <div className="admin-stats">
        <div className="stat-card">
          <div className="stat-icon orders"><i className="fas fa-shopping-bag"></i></div>
          <div className="stat-info">
            <h3>{stats.totalOrders}</h3>
            <p>Total Orders</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon revenue"><i className="fas fa-indian-rupee-sign"></i></div>
          <div className="stat-info">
            <h3>₹{stats.totalRevenue.toLocaleString('en-IN')}</h3>
            <p>Total Revenue</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon products"><i className="fas fa-box-open"></i></div>
          <div className="stat-info">
            <h3>{stats.totalProducts}</h3>
            <p>Products</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon users"><i className="fas fa-users"></i></div>
          <div className="stat-info">
            <h3>{stats.totalCustomers}</h3>
            <p>Registered Users</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="admin-quick-actions">
        <div className="quick-action-card" onClick={() => onNewPage ? onNewPage() : setActiveTab('categories')}>
          <i className="fas fa-file-circle-plus"></i>
          <p>Create New Page</p>
        </div>
        <div className="quick-action-card" onClick={() => setActiveTab('products')}>
          <i className="fas fa-plus-circle"></i>
          <p>Add New Product</p>
        </div>
        <div className="quick-action-card" onClick={() => setActiveTab('orders')}>
          <i className="fas fa-clock"></i>
          <p>Pending Orders ({stats.pendingOrders})</p>
        </div>
        <div className="quick-action-card" onClick={() => setActiveTab('products')}>
          <i className="fas fa-tags"></i>
          <p>Manage Products</p>
        </div>
        <div className="quick-action-card" onClick={() => setActiveTab('orders')}>
          <i className="fas fa-truck"></i>
          <p>Track Shipments</p>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="admin-table-container">
        <div className="admin-table-header">
          <h3>Recent Orders</h3>
          <button className="admin-btn secondary" onClick={() => setActiveTab('orders')}>
            View All <i className="fas fa-arrow-right"></i>
          </button>
        </div>
        {recentOrders.length > 0 ? (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map(order => (
                <tr key={order.id}>
                  <td><strong>{order.order_number}</strong></td>
                  <td>{order.customer_name || 'Guest'}</td>
                  <td>₹{parseFloat(order.total || 0).toLocaleString('en-IN')}</td>
                  <td><span className={`status-badge ${order.status || 'pending'}`}>{order.status || 'Pending'}</span></td>
                  <td>{order.created_at ? new Date(order.created_at).toLocaleDateString('en-IN') : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="admin-empty">
            <i className="fas fa-inbox"></i>
            <p>No orders yet. Orders will appear here when customers place them.</p>
          </div>
        )}
      </div>
    </div>
  )
}
