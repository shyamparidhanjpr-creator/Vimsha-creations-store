import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useWishlist } from '../../hooks/useWishlist'
import { useAddProductToCart } from '../../hooks/useAddProductToCart'
import { useToast } from '../../hooks/useToast'
import { getProducts } from '../../utils/data'

function ProfileModal() {
  const { currentUser, profileModalOpen, profileTab, closeProfile, setProfileTab, updateProfile } = useAuth()
  const { wishlist, toggleWishlist } = useWishlist()
  const addProductToCart = useAddProductToCart()
  const { showToast } = useToast()
  const allProducts = getProducts()

  const [editName, setEditName] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [editPhone, setEditPhone] = useState('')

  if (!profileModalOpen || !currentUser) return null

  const users = JSON.parse(localStorage.getItem('sp_users') || '[]')
  const user = users.find(u => u.id === currentUser.id) || currentUser
  const orders = user.orders || []
  const addresses = user.addresses || []

  const handleSaveProfile = () => {
    updateProfile({ name: editName || currentUser.name, email: editEmail || currentUser.email, phone: editPhone || currentUser.phone })
    showToast('Profile updated!')
  }

  const renderInfo = () => (
    <div className="profile-content active">
      <h3>My Profile</h3>
      <div className="avatar-section">
        <div className="avatar">{currentUser.name[0].toUpperCase()}</div>
        <div><h4>{currentUser.name}</h4><p>{currentUser.email}</p></div>
      </div>
      <div className="form-group"><label>Full Name</label><input type="text" defaultValue={currentUser.name} onChange={e => setEditName(e.target.value)} /></div>
      <div className="form-group"><label>Email</label><input type="email" defaultValue={currentUser.email} onChange={e => setEditEmail(e.target.value)} /></div>
      <div className="form-group"><label>Phone</label><input type="tel" defaultValue={currentUser.phone || ''} onChange={e => setEditPhone(e.target.value)} /></div>
      <button className="btn-primary" onClick={handleSaveProfile}>Save Changes</button>
    </div>
  )

  const renderOrders = () => (
    <div className="profile-content" style={{ display: 'block' }}>
      <h3>My Orders</h3>
      {!orders.length ? (
        <div className="empty-state"><i className="fas fa-box-open"></i><p>No orders yet</p></div>
      ) : (
        orders.slice().reverse().map(o => (
          <div key={o.id} className="order-card">
            <div className="order-header">
              <div><strong>Order #{o.id}</strong><span className="order-date">{o.date}</span></div>
              <span className={`order-status status-${o.status}`}>{o.status}</span>
            </div>
            <div className="order-items">
              {o.items.map((item, i) => {
                const p = allProducts.find(pr => pr.id === item.id)
                return p ? (
                  <div key={i} className="order-item-mini"><img src={p.image} alt={p.name} /><span>{p.name} x{item.qty}</span></div>
                ) : null
              })}
            </div>
            <div className="order-footer"><span>Total: ₹{o.total.toLocaleString()}</span><span>Payment: {o.payment}</span></div>
          </div>
        ))
      )}
    </div>
  )

  const renderAddresses = () => (
    <div className="profile-content" style={{ display: 'block' }}>
      <h3>My Addresses</h3>
      {!addresses.length ? (
        <div className="empty-state"><i className="fas fa-map-marker-alt"></i><p>No addresses saved</p></div>
      ) : (
        addresses.map((a, i) => (
          <div key={i} className="address-card">
            <div className="addr-badge">{a.type}</div>
            <strong>{a.name}</strong>
            <p>{a.line1}{a.line2 ? ', ' + a.line2 : ''}<br />{a.city}, {a.state} – {a.pincode}</p>
            <span>Phone: {a.phone}</span>
          </div>
        ))
      )}
    </div>
  )

  const renderWishlist = () => (
    <div className="profile-content" style={{ display: 'block' }}>
      <h3>My Wishlist</h3>
      {!wishlist.length ? (
        <div className="empty-state"><i className="fas fa-heart"></i><p>Your wishlist is empty</p></div>
      ) : (
        <div className="product-grid">
          {wishlist.map(id => {
            const p = allProducts.find(pr => pr.id === id)
            if (!p) return null
            return (
              <div key={id} className="product-card mini">
                <div className="product-image"><img src={p.image} alt={p.name} /></div>
                <div className="product-info">
                  <h3>{p.name}</h3>
                  <div className="product-price"><span className="price">₹{p.price.toLocaleString()}</span></div>
                  <button className="btn-add-cart" onClick={() => addProductToCart(p)}><i className="fas fa-shopping-bag"></i> Add to Cart</button>
                  <button className="btn-outline btn-sm" onClick={() => { toggleWishlist(p.id); showToast('Removed from wishlist') }} style={{ marginTop: '8px', width: '100%' }}><i className="fas fa-trash"></i> Remove</button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )

  const tabs = ['info', 'orders', 'addresses', 'wishlist']
  const tabLabels = [
    { icon: 'fa-user', label: 'Profile' },
    { icon: 'fa-box', label: 'Orders' },
    { icon: 'fa-map-marker-alt', label: 'Addresses' },
    { icon: 'fa-heart', label: 'Wishlist' },
  ]

  return (
    <div className="modal-overlay active" onClick={(e) => { if (e.target === e.currentTarget) closeProfile() }}>
      <div className="modal profile-modal">
        <button className="modal-close" onClick={closeProfile}>&times;</button>
        <div className="profile-tabs">
          {tabs.map((t, i) => (
            <button key={t} className={`profile-tab${profileTab === t ? ' active' : ''}`} onClick={() => setProfileTab(t)}>
              <i className={`fas ${tabLabels[i].icon}`}></i> {tabLabels[i].label}
            </button>
          ))}
        </div>
        {profileTab === 'info' && renderInfo()}
        {profileTab === 'orders' && renderOrders()}
        {profileTab === 'addresses' && renderAddresses()}
        {profileTab === 'wishlist' && renderWishlist()}
      </div>
    </div>
  )
}

export default ProfileModal
