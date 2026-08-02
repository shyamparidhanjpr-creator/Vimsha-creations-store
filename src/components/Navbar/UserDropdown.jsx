import { useAuth } from '../../hooks/useAuth'

function UserDropdown({ isOpen, onClose }) {
  const { currentUser, openAuthModal, handleLogout, openProfile } = useAuth()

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
            <div className="user-mini-avatar">{currentUser.name[0]}</div>
            <div><strong>{currentUser.name}</strong><small>{currentUser.email}</small></div>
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
