import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'

function AuthModal() {
  const { authModalOpen, authTab, closeAuthModal, handleLogin, handleRegister, openAuthModal } = useAuth()
  const { showToast } = useToast()
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPhone, setRegPhone] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regConfirmPassword, setRegConfirmPassword] = useState('')

  const onLogin = () => {
    if (!loginEmail || !loginPassword) { showToast('Please fill all fields', 'error'); return }
    const result = handleLogin(loginEmail, loginPassword)
    if (result.error) { showToast(result.error, 'error'); return }
    showToast(`Welcome back, ${result.user.name}!`)
    setLoginEmail(''); setLoginPassword('')
  }

  const onRegister = () => {
    if (!regName || !regEmail || !regPhone || !regPassword) { showToast('Please fill all fields', 'error'); return }
    if (regPassword !== regConfirmPassword) { showToast('Passwords do not match', 'error'); return }
    if (regPassword.length < 6) { showToast('Password must be at least 6 characters', 'error'); return }
    const result = handleRegister(regName, regEmail, regPhone, regPassword)
    if (result.error) { showToast(result.error, 'error'); return }
    showToast(`Welcome, ${regName}! Account created successfully.`)
    setRegName(''); setRegEmail(''); setRegPhone(''); setRegPassword(''); setRegConfirmPassword('')
  }

  const [showLoginPw, setShowLoginPw] = useState(false)
  const [showRegPw, setShowRegPw] = useState(false)
  const [showRegCpw, setShowRegCpw] = useState(false)

  if (!authModalOpen) return null

  return (
    <div className="modal-overlay active" id="authModal" onClick={(e) => { if (e.target === e.currentTarget) closeAuthModal() }}>
      <div className="modal auth-modal">
        <button className="modal-close" onClick={closeAuthModal}>&times;</button>
        <div className="auth-tabs">
          <button className={`auth-tab${authTab === 'login' ? ' active' : ''}`} onClick={() => openAuthModal('login')}>Login</button>
          <button className={`auth-tab${authTab === 'register' ? ' active' : ''}`} onClick={() => openAuthModal('register')}>Register</button>
        </div>
        {authTab === 'login' ? (
          <div className="auth-form">
            <h2>Welcome Back</h2>
            <p>Sign in to your account</p>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" placeholder="Enter your email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Password</label>
              <div className="password-field">
                <input type={showLoginPw ? 'text' : 'password'} placeholder="Enter your password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} />
                <button className="toggle-pw" onClick={() => setShowLoginPw(!showLoginPw)}><i className="fas fa-eye"></i></button>
              </div>
            </div>
            <div className="form-row">
              <label className="checkbox-label"><input type="checkbox" /> Remember me</label>
              <a href="#" className="forgot-link">Forgot Password?</a>
            </div>
            <button className="btn-primary btn-full" onClick={onLogin}>Sign In</button>
            <div className="social-auth">
              <p>or continue with</p>
              <div className="social-btns">
                <button className="btn-social"><i className="fab fa-google"></i> Google</button>
                <button className="btn-social"><i className="fab fa-facebook-f"></i> Facebook</button>
              </div>
            </div>
          </div>
        ) : (
          <div className="auth-form">
            <h2>Create Account</h2>
            <p>Join Vimsha Creation family</p>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" placeholder="Enter your full name" value={regName} onChange={e => setRegName(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" placeholder="Enter your email" value={regEmail} onChange={e => setRegEmail(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input type="tel" placeholder="Enter your phone number" value={regPhone} onChange={e => setRegPhone(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Password</label>
              <div className="password-field">
                <input type={showRegPw ? 'text' : 'password'} placeholder="Create a password" value={regPassword} onChange={e => setRegPassword(e.target.value)} />
                <button className="toggle-pw" onClick={() => setShowRegPw(!showRegPw)}><i className="fas fa-eye"></i></button>
              </div>
            </div>
            <div className="form-group">
              <label>Confirm Password</label>
              <div className="password-field">
                <input type={showRegCpw ? 'text' : 'password'} placeholder="Confirm your password" value={regConfirmPassword} onChange={e => setRegConfirmPassword(e.target.value)} />
                <button className="toggle-pw" onClick={() => setShowRegCpw(!showRegCpw)}><i className="fas fa-eye"></i></button>
              </div>
            </div>
            <button className="btn-primary btn-full" onClick={onRegister}>Create Account</button>
          </div>
        )}
      </div>
    </div>
  )
}

export default AuthModal
