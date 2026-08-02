import { useAuth } from '../../hooks/useAuth'

function UserDropdown({ isOpen, onClose }) {
  const { currentUser, profile, openAuthModal, handleLogout, openProfile } = useAuth()

  const displayName = profile?.full_name || currentUser?.user_metadata?.full_name || currentUser?.email || 'User'
  const displayEmail = currentUser?.email || ''

  return (
    <div className={`user-dropdown${isOpen ? ' active' : ''}`}>
      {!currentUser ? (
        <div id="guestMenu">
          <button onClick={() => { openAuthModal('login'); onClose() }}><i className="fas fa-sign-in-alt"></i> Login</button>
          <button onClick={() => { openAuthModal('register'); onClose() }}><i className="fas fa-user-plus"></i> Register</button>
        </div>
      ) : (
        <div id="userMenu">
          <div className="user-info-dropdown">
            <div className="user-mini-avatar">{displayName[0]}</div>
            <div><strong>{displayName}</strong><small>{displayEmail}</small></div>
          </div>
          <hr />
          <button onClick={() => { openProfile('info'); onClose() }}><i className="fas fa-user"></i> My Profile</button>
          <button onClick={() => { openProfile('orders'); onClose() }}><i className="fas fa-box"></i> My Orders</button>
          <button onClick={() => { openProfile('wishlist'); onClose() }}><i className="fas fa-heart"></i> Wishlist</button>
          <button onClick={() => { openProfile('addresses'); onClose() }}><i className="fas fa-map-marker-alt"></i> Addresses</button>
          <hr />
          <button className="logout-btn" onClick={() => { handleLogout(); onClose() }}><i className="fas fa-sign-out-alt"></i> Logout</button>
        </div>
      )}
    </div>
  )
}

export default UserDropdown
