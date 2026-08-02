import { useState, useEffect, useRef } from 'react'
import { signIn, isAdmin, sendEmailOtp, verifyEmailOtp } from '../../lib/supabase'

export default function AdminLogin({ onLogin }) {
  const [authMode, setAuthMode] = useState('password') // 'password' | 'otp' | 'verify-otp'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', ''])
  const [resendTimer, setResendTimer] = useState(0)

  const otpRefs = useRef([])

  // Resend timer
  useEffect(() => {
    if (resendTimer > 0) {
      const interval = setInterval(() => setResendTimer(t => t - 1), 1000)
      return () => clearInterval(interval)
    }
  }, [resendTimer])

  // OTP input handlers
  const handleOtpChange = (index, value) => {
    if (value.length > 1) value = value.slice(-1)
    if (!/^\d*$/.test(value)) return
    const newDigits = [...otpDigits]
    newDigits[index] = value
    setOtpDigits(newDigits)
    if (value && index < 5) otpRefs.current[index + 1]?.focus()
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
    for (let i = 0; i < 6; i++) newDigits[i] = pasted[i] || ''
    setOtpDigits(newDigits)
    if (pasted.length > 0) otpRefs.current[Math.min(pasted.length, 5)]?.focus()
  }

  // Password login
  const handlePasswordLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { data, error: authError } = await signIn(email, password)
      if (authError) { setError(authError.message); setLoading(false); return }

      const adminStatus = await isAdmin(data.user.id)
      if (!adminStatus) { setError('Access denied. Admin privileges required.'); setLoading(false); return }

      const adminSession = { id: data.user.id, email: data.user.email, role: 'admin', loginTime: Date.now() }
      localStorage.setItem('vc_admin', JSON.stringify(adminSession))
      onLogin(adminSession)
    } catch (err) {
      setError('Something went wrong. Please try again.')
    }
    setLoading(false)
  }

  // Send OTP
  const handleSendOtp = async (e) => {
    e.preventDefault()
    if (!email) { setError('Please enter your admin email'); return }
    setError('')
    setLoading(true)

    const { error } = await sendEmailOtp(email)
    if (error) { setError(error.message); setLoading(false); return }

    setAuthMode('verify-otp')
    setResendTimer(30)
    setOtpDigits(['', '', '', '', '', ''])
    setLoading(false)
  }

  // Verify OTP
  const handleVerifyOtp = async () => {
    const code = otpDigits.join('')
    if (code.length !== 6) { setError('Please enter complete 6-digit OTP'); return }
    setError('')
    setLoading(true)

    try {
      const { data, error: otpError } = await verifyEmailOtp(email, code)
      if (otpError) { setError(otpError.message); setLoading(false); return }

      if (!data?.user) { setError('Verification failed.'); setLoading(false); return }

      const adminStatus = await isAdmin(data.user.id)
      if (!adminStatus) { setError('Access denied. Admin privileges required.'); setLoading(false); return }

      const adminSession = { id: data.user.id, email: data.user.email, role: 'admin', loginTime: Date.now() }
      localStorage.setItem('vc_admin', JSON.stringify(adminSession))
      onLogin(adminSession)
    } catch (err) {
      setError('Something went wrong. Please try again.')
    }
    setLoading(false)
  }

  // Resend OTP
  const handleResendOtp = async () => {
    if (resendTimer > 0) return
    setLoading(true)
    const { error } = await sendEmailOtp(email)
    setLoading(false)
    if (error) { setError(error.message); return }
    setResendTimer(30)
    setOtpDigits(['', '', '', '', '', ''])
    setError('')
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

        {/* Mode Toggle */}
        {authMode !== 'verify-otp' && (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
            <button
              onClick={() => { setAuthMode('password'); setError('') }}
              style={{
                flex: 1, padding: '10px', borderRadius: '8px', border: '2px solid',
                borderColor: authMode === 'password' ? '#e74c3c' : '#e0e0e0',
                background: authMode === 'password' ? '#fef2f2' : '#fff',
                color: authMode === 'password' ? '#e74c3c' : '#666',
                fontWeight: 600, fontSize: '13px', cursor: 'pointer', transition: 'all 0.2s'
              }}
            >
              <i className="fas fa-lock" style={{ marginRight: '6px' }}></i> Password
            </button>
            <button
              onClick={() => { setAuthMode('otp'); setError('') }}
              style={{
                flex: 1, padding: '10px', borderRadius: '8px', border: '2px solid',
                borderColor: authMode === 'otp' ? '#e74c3c' : '#e0e0e0',
                background: authMode === 'otp' ? '#fef2f2' : '#fff',
                color: authMode === 'otp' ? '#e74c3c' : '#666',
                fontWeight: 600, fontSize: '13px', cursor: 'pointer', transition: 'all 0.2s'
              }}
            >
              <i className="fas fa-message" style={{ marginRight: '6px' }}></i> Email OTP
            </button>
          </div>
        )}

        {/* Password Login */}
        {authMode === 'password' && (
          <form onSubmit={handlePasswordLogin}>
            <div className="admin-form-group">
              <label>Email Address</label>
              <input type="email" placeholder="Enter admin email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="admin-form-group">
              <label>Password</label>
              <input type="password" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button type="submit" className="admin-btn primary" disabled={loading} style={{ width: '100%', padding: '14px', fontSize: '15px' }}>
              {loading ? <><i className="fas fa-spinner fa-spin"></i> Verifying...</> : <><i className="fas fa-right-to-bracket"></i> Login</>}
            </button>
          </form>
        )}

        {/* OTP Send */}
        {authMode === 'otp' && (
          <form onSubmit={handleSendOtp}>
            <div className="admin-form-group">
              <label>Admin Email Address</label>
              <input type="email" placeholder="Enter admin email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <button type="submit" className="admin-btn primary" disabled={loading} style={{ width: '100%', padding: '14px', fontSize: '15px' }}>
              {loading ? <><i className="fas fa-spinner fa-spin"></i> Sending OTP...</> : <><i className="fas fa-paper-plane"></i> Send OTP</>}
            </button>
            <p style={{ textAlign: 'center', marginTop: '12px', fontSize: '12px', color: '#aaa' }}>
              A 6-digit code will be sent to your email
            </p>
          </form>
        )}

        {/* OTP Verify */}
        {authMode === 'verify-otp' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <p style={{ fontSize: '13px', color: '#666' }}>
                Enter the 6-digit code sent to<br /><strong>{email}</strong>
              </p>
            </div>

            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', margin: '20px 0' }}>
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
                  autoFocus={idx === 0}
                  style={{
                    width: '42px', height: '50px', textAlign: 'center', fontSize: '20px',
                    fontWeight: 700, border: '2px solid', borderRadius: '10px',
                    borderColor: digit ? '#e74c3c' : '#e0e0e0', outline: 'none', transition: 'border-color 0.2s'
                  }}
                />
              ))}
            </div>

            <button
              className="admin-btn primary"
              onClick={handleVerifyOtp}
              disabled={loading || otpDigits.join('').length !== 6}
              style={{ width: '100%', padding: '14px', fontSize: '15px' }}
            >
              {loading ? <><i className="fas fa-spinner fa-spin"></i> Verifying...</> : <><i className="fas fa-check-circle"></i> Verify & Login</>}
            </button>

            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              {resendTimer > 0 ? (
                <p style={{ fontSize: '13px', color: '#888' }}>Resend in <strong>{resendTimer}s</strong></p>
              ) : (
                <button onClick={handleResendOtp} disabled={loading} style={{ background: 'none', border: 'none', color: '#e74c3c', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}>
                  <i className="fas fa-redo"></i> Resend OTP
                </button>
              )}
              <br />
              <button
                onClick={() => { setAuthMode('otp'); setError('') }}
                style={{ background: 'none', border: 'none', color: '#666', fontSize: '12px', cursor: 'pointer', marginTop: '8px' }}
              >
                <i className="fas fa-arrow-left"></i> Back
              </button>
            </div>
          </div>
        )}

        <p style={{ marginTop: '24px', fontSize: '12px', color: '#aaa', textAlign: 'center' }}>
          Only users with admin role can access this panel.
        </p>
      </div>
    </div>
  )
}
