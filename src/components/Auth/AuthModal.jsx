import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { isAdmin } from '../../lib/supabase'

function AuthModal() {
  const {
    authModalOpen, authTab, closeAuthModal, openAuthModal, setAuthTab,
    handleLogin, handleRegister, handleSendOtp, handleVerifyOtp, handleResendOtp,
    otpContact, otpType
  } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  // Login state
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [showLoginPw, setShowLoginPw] = useState(false)

  // Register state
  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPhone, setRegPhone] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regConfirmPassword, setRegConfirmPassword] = useState('')
  const [showRegPw, setShowRegPw] = useState(false)
  const [showRegCpw, setShowRegCpw] = useState(false)

  // OTP state
  const [otpInput, setOtpInput] = useState('')
  const [otpMethod, setOtpMethod] = useState('phone') // 'phone' | 'email'
  const [phoneInput, setPhoneInput] = useState('')
  const [emailInput, setEmailInput] = useState('')
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', ''])
  const [otpLoading, setOtpLoading] = useState(false)
  const [resendTimer, setResendTimer] = useState(0)
  const [loading, setLoading] = useState(false)

  const otpRefs = useRef([])

  // Resend timer countdown
  useEffect(() => {
    if (resendTimer > 0) {
      const interval = setInterval(() => setResendTimer(t => t - 1), 1000)
      return () => clearInterval(interval)
    }
  }, [resendTimer])

  // OTP input handling
  const handleOtpChange = (index, value) => {
    if (value.length > 1) value = value.slice(-1)
    if (!/^\d*$/.test(value)) return

    const newDigits = [...otpDigits]
    newDigits[index] = value
    setOtpDigits(newDigits)

    // Auto-focus next input
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus()
    }
  }

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus()
    }
  }

  const handleOtpPaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const newDigits = [...otpDigits]
    for (let i = 0; i < 6; i++) {
      newDigits[i] = pasted[i] || ''
    }
    setOtpDigits(newDigits)
    if (pasted.length > 0) {
      const focusIdx = Math.min(pasted.length, 5)
      otpRefs.current[focusIdx]?.focus()
    }
  }

  // Send OTP
  const onSendOtp = async () => {
    const contact = otpMethod === 'phone' ? phoneInput : emailInput
    if (!contact) {
      showToast(otpMethod === 'phone' ? 'Please enter phone number' : 'Please enter email', 'error')
      return
    }
    if (otpMethod === 'phone' && contact.replace(/\D/g, '').length < 10) {
      showToast('Please enter a valid 10-digit phone number', 'error')
      return
    }

    setOtpLoading(true)
    const result = await handleSendOtp(contact, otpMethod)
    setOtpLoading(false)

    if (result.error) {
      showToast(result.error, 'error')
    } else {
      showToast(`OTP sent to your ${otpMethod === 'phone' ? 'phone' : 'email'}!`, 'success')
      setResendTimer(30)
      setOtpDigits(['', '', '', '', '', ''])
    }
  }

  // Verify OTP
  const onVerifyOtp = async () => {
    const code = otpDigits.join('')
    if (code.length !== 6) {
      showToast('Please enter the complete 6-digit OTP', 'error')
      return
    }

    setOtpLoading(true)
    const result = await handleVerifyOtp(code)
    setOtpLoading(false)

    if (result.error) {
      showToast(result.error, 'error')
    } else {
      showToast('Login successful!', 'success')
      // Check if admin and redirect
      if (result.user) {
        const adminStatus = await isAdmin(result.user.id)
        if (adminStatus) {
          localStorage.setItem('vc_admin', JSON.stringify({ id: result.user.id, email: result.user.email, role: 'admin', loginTime: Date.now() }))
          navigate('/admin')
        }
      }
    }
  }

  // Resend OTP
  const onResendOtp = async () => {
    if (resendTimer > 0) return
    setOtpLoading(true)
    const result = await handleResendOtp()
    setOtpLoading(false)

    if (result.error) {
      showToast(result.error, 'error')
    } else {
      showToast('OTP resent successfully!', 'success')
      setResendTimer(30)
      setOtpDigits(['', '', '', '', '', ''])
    }
  }

  // Email/Password Login
  const onLogin = async () => {
    if (!loginEmail || !loginPassword) { showToast('Please fill all fields', 'error'); return }
    setLoading(true)
    const result = await handleLogin(loginEmail, loginPassword)
    setLoading(false)
    if (result.error) { showToast(result.error, 'error'); return }
    showToast('Welcome back!', 'success')
    setLoginEmail(''); setLoginPassword('')
    // Check if admin and redirect
    if (result.user) {
      const adminStatus = await isAdmin(result.user.id)
      if (adminStatus) {
        localStorage.setItem('vc_admin', JSON.stringify({ id: result.user.id, email: result.user.email, role: 'admin', loginTime: Date.now() }))
        navigate('/admin')
      }
    }
  }

  // Register
  const onRegister = async () => {
    if (!regName || !regEmail || !regPhone || !regPassword) { showToast('Please fill all fields', 'error'); return }
    if (regPassword !== regConfirmPassword) { showToast('Passwords do not match', 'error'); return }
    if (regPassword.length < 6) { showToast('Password must be at least 6 characters', 'error'); return }
    setLoading(true)
    const result = await handleRegister(regName, regEmail, regPhone, regPassword)
    setLoading(false)
    if (result.error) { showToast(result.error, 'error'); return }
    showToast(`Welcome, ${regName}! Account created.`, 'success')
    setRegName(''); setRegEmail(''); setRegPhone(''); setRegPassword(''); setRegConfirmPassword('')
  }

  if (!authModalOpen) return null

  return (
    <div className="modal-overlay active" id="authModal" onClick={(e) => { if (e.target === e.currentTarget) closeAuthModal() }}>
      <div className="modal auth-modal">
        <button className="modal-close" onClick={closeAuthModal}>&times;</button>

        {/* Tab Navigation */}
        {authTab !== 'verify-otp' && (
          <div className="auth-tabs">
            <button className={`auth-tab${authTab === 'otp' ? ' active' : ''}`} onClick={() => setAuthTab('otp')}>OTP Login</button>
            <button className={`auth-tab${authTab === 'login' ? ' active' : ''}`} onClick={() => setAuthTab('login')}>Password</button>
            <button className={`auth-tab${authTab === 'register' ? ' active' : ''}`} onClick={() => setAuthTab('register')}>Register</button>
          </div>
        )}

        {/* OTP Send Screen */}
        {authTab === 'otp' && (
          <div className="auth-form">
            <h2>Quick Login with OTP</h2>
            <p>We'll send a 6-digit verification code</p>

            {/* Method Toggle */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
              <button
                onClick={() => setOtpMethod('phone')}
                style={{
                  flex: 1, padding: '10px', borderRadius: '8px', border: '2px solid',
                  borderColor: otpMethod === 'phone' ? '#e74c3c' : '#e0e0e0',
                  background: otpMethod === 'phone' ? '#fef2f2' : '#fff',
                  color: otpMethod === 'phone' ? '#e74c3c' : '#666',
                  fontWeight: 600, fontSize: '13px', cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                <i className="fas fa-phone" style={{ marginRight: '6px' }}></i> Phone
              </button>
              <button
                onClick={() => setOtpMethod('email')}
                style={{
                  flex: 1, padding: '10px', borderRadius: '8px', border: '2px solid',
                  borderColor: otpMethod === 'email' ? '#e74c3c' : '#e0e0e0',
                  background: otpMethod === 'email' ? '#fef2f2' : '#fff',
                  color: otpMethod === 'email' ? '#e74c3c' : '#666',
                  fontWeight: 600, fontSize: '13px', cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                <i className="fas fa-envelope" style={{ marginRight: '6px' }}></i> Email
              </button>
            </div>

            {otpMethod === 'phone' ? (
              <div className="form-group">
                <label>Phone Number</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <span style={{
                    padding: '10px 14px', background: '#f5f5f5', borderRadius: '8px',
                    border: '1.5px solid #e0e0e0', fontSize: '14px', fontWeight: 600, color: '#333'
                  }}>+91</span>
                  <input
                    type="tel"
                    placeholder="Enter 10-digit number"
                    value={phoneInput}
                    onChange={e => setPhoneInput(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    style={{ flex: 1 }}
                    maxLength={10}
                  />
                </div>
              </div>
            ) : (
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={emailInput}
                  onChange={e => setEmailInput(e.target.value)}
                />
              </div>
            )}

            <button className="btn-primary btn-full" onClick={onSendOtp} disabled={otpLoading}>
              {otpLoading ? (
                <><i className="fas fa-spinner fa-spin"></i> Sending OTP...</>
              ) : (
                <><i className="fas fa-paper-plane"></i> Send OTP</>
              )}
            </button>

            <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '13px', color: '#888' }}>
              <p>A 6-digit OTP will be sent for verification</p>
            </div>
          </div>
        )}

        {/* OTP Verify Screen */}
        {authTab === 'verify-otp' && (
          <div className="auth-form">
            <div style={{ textAlign: 'center', marginBottom: '8px' }}>
              <div style={{
                width: '56px', height: '56px', borderRadius: '50%', background: '#fef2f2',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
                fontSize: '24px', color: '#e74c3c'
              }}>
                <i className="fas fa-shield-halved"></i>
              </div>
            </div>
            <h2 style={{ textAlign: 'center' }}>Verify OTP</h2>
            <p style={{ textAlign: 'center' }}>
              Enter the 6-digit code sent to<br />
              <strong>{otpContact}</strong>
            </p>

            {/* OTP Input Boxes */}
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', margin: '24px 0' }}>
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={el => otpRefs.current[idx] = el}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleOtpChange(idx, e.target.value)}
                  onKeyDown={e => handleOtpKeyDown(idx, e)}
                  onPaste={idx === 0 ? handleOtpPaste : undefined}
                  style={{
                    width: '44px', height: '52px', textAlign: 'center', fontSize: '20px',
                    fontWeight: 700, border: '2px solid', borderRadius: '10px',
                    borderColor: digit ? '#e74c3c' : '#e0e0e0',
                    outline: 'none', transition: 'border-color 0.2s'
                  }}
                  autoFocus={idx === 0}
                />
              ))}
            </div>

            <button className="btn-primary btn-full" onClick={onVerifyOtp} disabled={otpLoading || otpDigits.join('').length !== 6}>
              {otpLoading ? (
                <><i className="fas fa-spinner fa-spin"></i> Verifying...</>
              ) : (
                <><i className="fas fa-check-circle"></i> Verify & Login</>
              )}
            </button>

            {/* Resend & Back */}
            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              {resendTimer > 0 ? (
                <p style={{ fontSize: '13px', color: '#888' }}>Resend OTP in <strong>{resendTimer}s</strong></p>
              ) : (
                <button
                  onClick={onResendOtp}
                  disabled={otpLoading}
                  style={{
                    background: 'none', border: 'none', color: '#e74c3c',
                    fontWeight: 600, fontSize: '14px', cursor: 'pointer'
                  }}
                >
                  <i className="fas fa-redo"></i> Resend OTP
                </button>
              )}
              <br />
              <button
                onClick={() => setAuthTab('otp')}
                style={{
                  background: 'none', border: 'none', color: '#666',
                  fontSize: '13px', cursor: 'pointer', marginTop: '10px'
                }}
              >
                <i className="fas fa-arrow-left"></i> Change number/email
              </button>
            </div>
          </div>
        )}

        {/* Password Login */}
        {authTab === 'login' && (
          <div className="auth-form">
            <h2>Welcome Back</h2>
            <p>Sign in with your email & password</p>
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
            <button className="btn-primary btn-full" onClick={onLogin} disabled={loading}>
              {loading ? <><i className="fas fa-spinner fa-spin"></i> Signing in...</> : 'Sign In'}
            </button>
          </div>
        )}

        {/* Register */}
        {authTab === 'register' && (
          <div className="auth-form">
            <h2>Create Account</h2>
            <p>Join Vimsha Collection family</p>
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
            <button className="btn-primary btn-full" onClick={onRegister} disabled={loading}>
              {loading ? <><i className="fas fa-spinner fa-spin"></i> Creating...</> : 'Create Account'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default AuthModal
