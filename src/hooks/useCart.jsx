import { createContext, useContext, useState, useCallback } from 'react'

const CartContext = createContext()

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('sp_cart') || '[]'))
  const [isOpen, setIsOpen] = useState(false)

  const saveCart = useCallback((newCart) => {
    setCart(newCart)
    localStorage.setItem('sp_cart', JSON.stringify(newCart))
  }, [])

  const addToCart = useCallback((id) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === id)
      let newCart
      if (existing) {
        newCart = prev.map(i => i.id === id ? { ...i, qty: i.qty + 1 } : i)
      } else {
        newCart = [...prev, { id, qty: 1 }]
      }
      localStorage.setItem('sp_cart', JSON.stringify(newCart))
      return newCart
    })
  }, [])

  const removeFromCart = useCallback((id) => {
    setCart(prev => {
      const newCart = prev.filter(i => i.id !== id)
      localStorage.setItem('sp_cart', JSON.stringify(newCart))
      return newCart
    })
  }, [])

  const updateCartQty = useCallback((id, delta) => {
    setCart(prev => {
      let newCart = prev.map(i => {
        if (i.id === id) return { ...i, qty: i.qty + delta }
        return i
      }).filter(i => i.qty > 0)
      localStorage.setItem('sp_cart', JSON.stringify(newCart))
      return newCart
    })
  }, [])

  const clearCart = useCallback(() => {
    setCart([])
    localStorage.setItem('sp_cart', '[]')
  }, [])

  const toggleCart = useCallback(() => {
    setIsOpen(prev => !prev)
  }, [])

  const cartCount = cart.reduce((s, i) => s + i.qty, 0)

  return (
    <CartContext.Provider value={{ cart, cartCount, isOpen, addToCart, removeFromCart, updateCartQty, clearCart, toggleCart, saveCart }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
