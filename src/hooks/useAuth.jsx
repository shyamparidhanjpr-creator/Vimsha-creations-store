import { createContext, useContext, useState, useCallback } from 'react'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => JSON.parse(localStorage.getItem('sp_user') || 'null'))
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authTab, setAuthTab] = useState('login')
  const [profileModalOpen, setProfileModalOpen] = useState(false)
  const [profileTab, setProfileTab] = useState('info')

  const openAuthModal = useCallback((tab = 'login') => {
    setAuthTab(tab)
    setAuthModalOpen(true)
  }, [])

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false)
  }, [])

  const handleLogin = useCallback((email, password) => {
    const users = JSON.parse(localStorage.getItem('sp_users') || '[]')
    const user = users.find(u => u.email === email && u.password === password)
    if (!user) return { error: 'Invalid email or password' }
    setCurrentUser(user)
    localStorage.setItem('sp_user', JSON.stringify(user))
    setAuthModalOpen(false)
    return { success: true, user }
  }, [])

  const handleRegister = useCallback((name, email, phone, password) => {
    const users = JSON.parse(localStorage.getItem('sp_users') || '[]')
    if (users.find(u => u.email === email)) return { error: 'Email already registered' }
    const user = { id: Date.now(), name, email, phone, password, addresses: [], orders: [] }
    users.push(user)
    localStorage.setItem('sp_users', JSON.stringify(users))
    setCurrentUser(user)
    localStorage.setItem('sp_user', JSON.stringify(user))
    setAuthModalOpen(false)
    return { success: true, user }
  }, [])

  const handleLogout = useCallback(() => {
    setCurrentUser(null)
    localStorage.removeItem('sp_user')
  }, [])

  const openProfile = useCallback((tab = 'info') => {
    setProfileTab(tab)
    setProfileModalOpen(true)
  }, [])

  const closeProfile = useCallback(() => {
    setProfileModalOpen(false)
  }, [])

  const updateProfile = useCallback((updates) => {
    const updated = { ...currentUser, ...updates }
    setCurrentUser(updated)
    localStorage.setItem('sp_user', JSON.stringify(updated))
    const users = JSON.parse(localStorage.getItem('sp_users') || '[]')
    const idx = users.findIndex(u => u.id === updated.id)
    if (idx > -1) {
      users[idx] = { ...users[idx], ...updates }
      localStorage.setItem('sp_users', JSON.stringify(users))
    }
  }, [currentUser])

  return (
    <AuthContext.Provider value={{
      currentUser, authModalOpen, authTab, profileModalOpen, profileTab,
      openAuthModal, closeAuthModal, handleLogin, handleRegister, handleLogout,
      openProfile, closeProfile, updateProfile, setProfileTab
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
