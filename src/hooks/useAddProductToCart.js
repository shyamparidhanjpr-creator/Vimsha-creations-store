import { useCallback } from 'react'
import { useCart, lineKey } from './useCart'
import { useToast } from './useToast'
import { getDefaultVariant, getActiveVariants, isPurchasable, variantStock } from '../utils/variants'

// Adds a product (in a specific colour) to the cart, enforcing variant availability and stock.
// Returns true when something was added.
export function useAddProductToCart() {
  const { cart, addToCart } = useCart()
  const { showToast } = useToast()

  return useCallback((product, variant = undefined, qty = 1, message = 'Added to cart!') => {
    if (!product) return false
    const hasVariants = getActiveVariants(product).length > 0
    const v = variant === undefined ? getDefaultVariant(product) : variant
    if (hasVariants && !v) { showToast('Please select a colour', 'error'); return false }
    if (!isPurchasable(product, v)) {
      showToast(v ? `${v.name} is out of stock` : 'This product is out of stock', 'error')
      return false
    }
    const stock = variantStock(product, v)
    const inCart = cart.find(i => i.key === lineKey(product.id, v?.id))?.qty || 0
    const addable = Math.min(qty, stock - inCart)
    if (addable <= 0) { showToast(`Only ${stock} available${v ? ` in ${v.name}` : ''}`, 'error'); return false }
    addToCart(product.id, v?.id || null, addable, stock)
    showToast(addable < qty ? `Only ${addable} more could be added (stock limit)` : message)
    return true
  }, [cart, addToCart, showToast])
}
