import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import {
  supabase, signIn, signUp, signOut, getProfile,
  updateProfile as updateProfileApi, isAdmin,
  sendPhoneOtp, verifyPhoneOtp, sendEmailOtp, verifyEmailOtp
} from '../lib/supabase'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authTab, setAuthTab] = useState('login') // 'login' | 'register' | 'otp' | 'verify-otp'
  const [profileModalOpen, setProfileModalOpen] = useState(false)
  const [profileTab, setProfileTab] = useState('info')

  // OTP state
  const [otpContact, setOtpContact] = useState('') // phone or email used for OTP
  const [otpType, setOtpType] = useState('phone') // 'phone' | 'email'

  // Listen for auth state changes
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setCurrentUser(session?.user || null)
      if (session?.user) {
        loadProfile(session.user.id)
      }
      setLoading(false)
    }).catch(() => {
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUser(session?.user || null)
      if (session?.user) {
        loadProfile(session.user.id)
      } else {
        setProfile(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const loadProfile = async (userId) => {
    try {
      const { data } = await getProfile(userId)
      if (data) setProfile(data)
    } catch (e) {
      console.log('Profile load error:', e)
    }
  }

  const openAuthModal = useCallback((tab = 'login') => {
    setAuthTab(tab)
    setAuthModalOpen(true)
  }, [])

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false)
    setOtpContact('')
    setOtpType('phone')
  }, [])

  // Email/Password Login
  const handleLogin = useCallback(async (email, password) => {
    const { data, error } = await signIn(email, password)
    if (error) return { error: error.message }
    setCurrentUser(data.user)
    await loadProfile(data.user.id)
    setAuthModalOpen(false)
    return { success: true, user: data.user }
  }, [])

  // Email/Password Register
  const handleRegister = useCallback(async (name, email, phone, password) => {
    const { data, error } = await signUp(email, password, name, phone)
    if (error) return { error: error.message }
    if (data.user) {
      setCurrentUser(data.user)
      await loadProfile(data.user.id)
    }
    setAuthModalOpen(false)
    return { success: true, user: data.user }
  }, [])

  // Send OTP
  const handleSendOtp = useCallback(async (contact, type = 'phone') => {
    let result
    if (type === 'phone') {
      // Ensure +91 prefix for Indian numbers
      const formattedPhone = contact.startsWith('+') ? contact : `+91${contact.replace(/^0+/, '')}`
      result = await sendPhoneOtp(formattedPhone)
      setOtpContact(formattedPhone)
    } else {
      result = await sendEmailOtp(contact)
      setOtpContact(contact)
    }

    if (result.error) return { error: result.error.message }

    setOtpType(type)
    setAuthTab('verify-otp')
    return { success: true }
  }, [])

  // Verify OTP
  const handleVerifyOtp = useCallback(async (token) => {
    let result
    if (otpType === 'phone') {
      result = await verifyPhoneOtp(otpContact, token)
    } else {
      result = await verifyEmailOtp(otpContact, token)
    }

    if (result.error) return { error: result.error.message }

    if (result.data?.user) {
      setCurrentUser(result.data.user)
      await loadProfile(result.data.user.id)
      setAuthModalOpen(false)
      setOtpContact('')
      return { success: true, user: result.data.user }
    }

    return { error: 'Verification failed. Please try again.' }
  }, [otpContact, otpType])

  // Resend OTP
  const handleResendOtp = useCallback(async () => {
    if (otpType === 'phone') {
      const result = await sendPhoneOtp(otpContact)
      return result.error ? { error: result.error.message } : { success: true }
    } else {
      const result = await sendEmailOtp(otpContact)
      return result.error ? { error: result.error.message } : { success: true }
    }
  }, [otpContact, otpType])

  // Logout
  const handleLogout = useCallback(async () => {
    await signOut()
    setCurrentUser(null)
    setProfile(null)
  }, [])

  const openProfile = useCallback((tab = 'info') => {
    setProfileTab(tab)
    setProfileModalOpen(true)
  }, [])

  const closeProfile = useCallback(() => {
    setProfileModalOpen(false)
  }, [])

  const updateProfile = useCallback(async (updates) => {
    if (!currentUser) return
    const { data, error } = await updateProfileApi(currentUser.id, updates)
    if (!error && data) {
      setProfile(data)
    }
  }, [currentUser])

  const checkIsAdmin = useCallback(async () => {
    if (!currentUser) return false
    return await isAdmin(currentUser.id)
  }, [currentUser])

  return (
    <AuthContext.Provider value={{
      currentUser, profile, loading,
      authModalOpen, authTab, profileModalOpen, profileTab,
      otpContact, otpType,
      openAuthModal, closeAuthModal,
      handleLogin, handleRegister, handleLogout,
      handleSendOtp, handleVerifyOtp, handleResendOtp,
      openProfile, closeProfile, updateProfile, setProfileTab, setAuthTab,
      checkIsAdmin
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
