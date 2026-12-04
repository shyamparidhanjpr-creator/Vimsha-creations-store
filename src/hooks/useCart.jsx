import { createContext, useContext, useState, useCallback } from 'react'

const CartContext = createContext()
const STORAGE_KEY = 'sp_cart'

// A cart line is one product in one colour: { key, id, variantId, qty }.
// Lines saved before colour variants existed ({ id, qty }) load with variantId = null.
export const lineKey = (id, variantId) => `${id}::${variantId || ''}`

function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return (Array.isArray(raw) ? raw : [])
      .filter(i => i && i.id !== undefined && i.qty > 0)
      .map(i => ({ id: i.id, variantId: i.variantId || null, qty: i.qty, key: lineKey(i.id, i.variantId) }))
  } catch {
    return []
  }
}

const persist = (cart) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
  return cart
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadCart)
  const [isOpen, setIsOpen] = useState(false)

  const saveCart = useCallback((newCart) => { setCart(persist(newCart)) }, [])

  // addToCart(productId, variantId?, qty?) — maxQty caps the line at available stock.
  const addToCart = useCallback((id, variantId = null, qty = 1, maxQty = Infinity) => {
    const key = lineKey(id, variantId)
    setCart(prev => {
      const existing = prev.find(i => i.key === key)
      const next = existing
        ? prev.map(i => i.key === key ? { ...i, qty: Math.min(maxQty, i.qty + qty) } : i)
        : [...prev, { key, id, variantId: variantId || null, qty: Math.min(maxQty, qty) }]
      return persist(next.filter(i => i.qty > 0))
    })
  }, [])

  const removeFromCart = useCallback((key) => {
    setCart(prev => persist(prev.filter(i => i.key !== key)))
  }, [])

  const updateCartQty = useCallback((key, delta, maxQty = Infinity) => {
    setCart(prev => persist(prev
      .map(i => i.key === key ? { ...i, qty: Math.min(maxQty, i.qty + delta) } : i)
      .filter(i => i.qty > 0)))
  }, [])

  const clearCart = useCallback(() => { setCart(persist([])) }, [])

  const toggleCart = useCallback(() => { setIsOpen(prev => !prev) }, [])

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
