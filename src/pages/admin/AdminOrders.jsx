import { useState, useEffect } from 'react'
import { adminGetOrders, adminUpdateOrderStatus, adminDeleteOrder } from '../../lib/supabase'

const STATUS_OPTIONS = ['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled']

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('')
  const [selectedOrder, setSelectedOrder] = useState(null)

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async () => {
    setLoading(true)
    try {
      const data = await adminGetOrders()
      setOrders(data)
    } catch (err) {
      console.error('Orders load error:', err)
    }
    setLoading(false)
  }

  const filteredOrders = orders.filter(o => !filterStatus || o.status === filterStatus)

  const updateStatus = async (orderId, newStatus) => {
    const { error } = await adminUpdateOrderStatus(orderId, newStatus)
    if (!error) {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o))
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(prev => ({ ...prev, status: newStatus }))
      }
    }
  }

  const deleteOrder = async (orderId) => {
    if (!confirm('Are you sure you want to delete this order?')) return
    const { error } = await adminDeleteOrder(orderId)
    if (!error) {
      setOrders(prev => prev.filter(o => o.id !== orderId))
      setSelectedOrder(null)
    }
  }

  const getStatusCounts = () => {
    return {
      all: orders.length,
      pending: orders.filter(o => o.status === 'pending').length,
      confirmed: orders.filter(o => o.status === 'confirmed').length,
      packed: orders.filter(o => o.status === 'packed').length,
      shipped: orders.filter(o => o.status === 'shipped').length,
      delivered: orders.filter(o => o.status === 'delivered').length,
      cancelled: orders.filter(o => o.status === 'cancelled').length
    }
  }

  const counts = getStatusCounts()

  if (loading) {
    return (
      <div className="admin-empty">
        <i className="fas fa-spinner fa-spin" style={{ fontSize: '32px', color: '#e74c3c' }}></i>
        <p>Loading orders...</p>
      </div>
    )
  }

  return (
    <div>
      {/* Status Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <button
          className={`admin-btn ${!filterStatus ? 'primary' : 'secondary'}`}
          onClick={() => setFilterStatus('')}
        >
          All ({counts.all})
        </button>
        {STATUS_OPTIONS.map(status => (
          <button
            key={status}
            className={`admin-btn ${filterStatus === status ? 'primary' : 'secondary'}`}
            onClick={() => setFilterStatus(status)}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)} ({counts[status]})
          </button>
        ))}
      </div>

      {/* Orders Table */}
      <div className="admin-table-container">
        <div className="admin-table-header">
          <h3>Orders ({filteredOrders.length})</h3>
          <button className="admin-btn secondary" onClick={loadOrders}>
            <i className="fas fa-refresh"></i> Refresh
          </button>
        </div>
        {filteredOrders.length > 0 ? (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map(order => (
                <tr key={order.id}>
                  <td><strong>{order.order_number}</strong></td>
                  <td>
                    <div>
                      <div style={{ fontWeight: 500 }}>{order.customer_name || 'Guest'}</div>
                      <div style={{ fontSize: '12px', color: '#888' }}>{order.customer_phone || order.customer_email || '-'}</div>
                    </div>
                  </td>
                  <td>{order.order_items?.length || 0} items</td>
                  <td><strong>₹{parseFloat(order.total || 0).toLocaleString('en-IN')}</strong></td>
                  <td>
                    <select
                      value={order.status || 'pending'}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                      style={{
                        padding: '4px 8px', borderRadius: '6px', border: '1px solid #e0e0e0',
                        fontSize: '12px', fontWeight: 600, cursor: 'pointer', outline: 'none'
                      }}
                    >
                      {STATUS_OPTIONS.map(s => (
                        <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                  </td>
                  <td>{order.created_at ? new Date(order.created_at).toLocaleDateString('en-IN') : '-'}</td>
                  <td>
                    <button className="admin-btn secondary small" onClick={() => setSelectedOrder(order)} style={{ marginRight: '6px' }}>
                      <i className="fas fa-eye"></i>
                    </button>
                    <button className="admin-btn danger small" onClick={() => deleteOrder(order.id)}>
                      <i className="fas fa-trash"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="admin-empty">
            <i className="fas fa-receipt"></i>
            <p>{filterStatus ? `No ${filterStatus} orders found.` : 'No orders yet. Orders will appear here when customers place them.'}</p>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="admin-modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>Order {selectedOrder.order_number}</h3>
              <button className="admin-modal-close" onClick={() => setSelectedOrder(null)}>&times;</button>
            </div>
            <div className="admin-modal-body">
              {/* Customer Info */}
              <div style={{ marginBottom: '20px', padding: '16px', background: '#f8f9fa', borderRadius: '8px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px', color: '#555' }}>Customer Details</h4>
                <p style={{ fontSize: '14px', marginBottom: '4px' }}><strong>Name:</strong> {selectedOrder.customer_name || 'Guest'}</p>
                <p style={{ fontSize: '14px', marginBottom: '4px' }}><strong>Phone:</strong> {selectedOrder.customer_phone || '-'}</p>
                <p style={{ fontSize: '14px', marginBottom: '4px' }}><strong>Email:</strong> {selectedOrder.customer_email || '-'}</p>
                {selectedOrder.shipping_address && (
                  <p style={{ fontSize: '14px' }}><strong>Address:</strong> {
                    typeof selectedOrder.shipping_address === 'object'
                      ? `${selectedOrder.shipping_address.address_line1 || ''}, ${selectedOrder.shipping_address.city || ''}, ${selectedOrder.shipping_address.state || ''} - ${selectedOrder.shipping_address.pincode || ''}`
                      : selectedOrder.shipping_address
                  }</p>
                )}
              </div>

              {/* Payment Info */}
              <div style={{ marginBottom: '20px', padding: '16px', background: '#f8f9fa', borderRadius: '8px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px', color: '#555' }}>Payment</h4>
                <p style={{ fontSize: '14px', marginBottom: '4px' }}><strong>Method:</strong> {selectedOrder.payment_method || '-'}</p>
                <p style={{ fontSize: '14px' }}><strong>Payment Status:</strong> <span className={`status-badge ${selectedOrder.payment_status === 'paid' ? 'delivered' : 'pending'}`}>{selectedOrder.payment_status || 'pending'}</span></p>
              </div>

              {/* Order Items */}
              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px', color: '#555' }}>Order Items</h4>
                {selectedOrder.order_items?.length > 0 ? (
                  selectedOrder.order_items.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                      {item.product_image && <img src={item.product_image} alt={item.product_name} style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover' }} />}
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '14px', fontWeight: 500 }}>{item.product_name}</div>
                        {item.color_name && (
                          <div style={{ fontSize: '12px', color: '#555', display: 'flex', alignItems: 'center', gap: 6, margin: '2px 0' }}>
                            <span style={{ width: 12, height: 12, borderRadius: '50%', background: item.color_hex || '#ccc', border: '1px solid #ddd', display: 'inline-block' }}></span>
                            Colour: {item.color_name}
                          </div>
                        )}
                        <div style={{ fontSize: '12px', color: '#888' }}>Qty: {item.quantity} × ₹{parseFloat(item.price).toLocaleString('en-IN')}</div>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: '14px' }}>₹{parseFloat(item.total || item.price * item.quantity).toLocaleString('en-IN')}</div>
                    </div>
                  ))
                ) : (
                  <p style={{ color: '#888', fontSize: '13px' }}>No item details available.</p>
                )}
              </div>

              {/* Order Summary */}
              <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '14px' }}>
                  <span>Subtotal</span>
                  <span>₹{parseFloat(selectedOrder.subtotal || 0).toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '14px' }}>
                  <span>Shipping</span>
                  <span>₹{parseFloat(selectedOrder.shipping || 0).toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '8px', borderTop: '1px solid #e0e0e0', fontSize: '16px', fontWeight: 700 }}>
                  <span>Total</span>
                  <span>₹{parseFloat(selectedOrder.total || 0).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
            <div className="admin-modal-footer">
              <span className={`status-badge ${selectedOrder.status || 'pending'}`} style={{ marginRight: 'auto' }}>
                {(selectedOrder.status || 'pending').charAt(0).toUpperCase() + (selectedOrder.status || 'pending').slice(1)}
              </span>
              <button className="admin-btn secondary" onClick={() => setSelectedOrder(null)}>Close</button>
              {selectedOrder.status !== 'delivered' && selectedOrder.status !== 'cancelled' && (
                <button className="admin-btn primary" onClick={() => {
                  const nextStatus = { pending: 'confirmed', confirmed: 'packed', packed: 'shipped', shipped: 'delivered' }
                  const next = nextStatus[selectedOrder.status || 'pending']
                  if (next) updateStatus(selectedOrder.id, next)
                }}>
                  <i className="fas fa-arrow-right"></i> Next Status
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
