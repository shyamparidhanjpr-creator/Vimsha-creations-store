import { createContext, useContext, useState, useCallback } from 'react'

const WishlistContext = createContext()

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem('sp_wishlist') || '[]'))

  const toggleWishlist = useCallback((id) => {
    setWishlist(prev => {
      const idx = prev.indexOf(id)
      let newList
      if (idx > -1) {
        newList = prev.filter(i => i !== id)
      } else {
        newList = [...prev, id]
      }
      localStorage.setItem('sp_wishlist', JSON.stringify(newList))
      return newList
    })
    return wishlist.includes(id) ? 'removed' : 'added'
  }, [wishlist])

  const isInWishlist = useCallback((id) => {
    return wishlist.includes(id)
  }, [wishlist])

  return (
    <WishlistContext.Provider value={{ wishlist, toggleWishlist, isInWishlist, wishlistCount: wishlist.length }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  return useContext(WishlistContext)
}
