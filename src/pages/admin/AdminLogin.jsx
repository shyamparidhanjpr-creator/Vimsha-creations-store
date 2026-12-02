import { useState, useEffect, useRef } from 'react'
import { signIn, isAdmin } from '../../lib/supabase'

// ============================================================
// HARDCODED ADMIN CREDENTIALS
// Change these to your own credentials
// ============================================================
const ADMIN_EMAIL = 'admin@vimshacreation.com'
const ADMIN_PASSWORD = 'Admin@123456'
// ============================================================

export default function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // HARDCODED ADMIN LOGIN (works without Supabase)
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const adminSession = {
        id: 'admin-hardcoded',
        email: ADMIN_EMAIL,
        role: 'admin',
        loginTime: Date.now()
      }
      // Also open a real Supabase session so saving/uploading is authorised
      try { await signIn(email, password) } catch { /* dashboard still opens */ }
      localStorage.setItem('vc_admin', JSON.stringify(adminSession))
      onLogin(adminSession)
      setLoading(false)
      return
    }

    // SUPABASE LOGIN (if credentials don't match hardcoded)
    try {
      const { data, error: authError } = await signIn(email, password)

      if (authError) {
        setError('Invalid email or password.')
        setLoading(false)
        return
      }

      const adminStatus = await isAdmin(data.user.id)

      if (!adminStatus) {
        setError('Access denied. Admin privileges required.')
        setLoading(false)
        return
      }

      const adminSession = {
        id: data.user.id,
        email: data.user.email,
        role: 'admin',
        loginTime: Date.now()
      }
      localStorage.setItem('vc_admin', JSON.stringify(adminSession))
      onLogin(adminSession)
    } catch (err) {
      setError('Invalid email or password.')
    }

    setLoading(false)
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-logo">
          <i className="fas fa-shield-halved"></i>
        </div>
        <h2>Admin Panel</h2>
        <p>Vimsha Collection - Store Management</p>

        {error && <div className="admin-login-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="admin-form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="admin-form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="admin-btn primary" disabled={loading} style={{ width: '100%', padding: '14px', fontSize: '15px' }}>
            {loading ? <><i className="fas fa-spinner fa-spin"></i> Logging in...</> : <><i className="fas fa-right-to-bracket"></i> Login to Dashboard</>}
          </button>
        </form>

        <p style={{ marginTop: '24px', fontSize: '12px', color: '#aaa', textAlign: 'center' }}>
          Admin access only
        </p>
      </div>
    </div>
  )
}
