import { resolveLineVariant, getVariants, isPurchasable, variantStock, variantImage } from './variants'

// Join cart lines with current product data and work out whether each line can still be bought.
// Returns [{ key, id, variantId, qty, product, variant, image, stock, available, reason }]
export function resolveCartLines(cart, products) {
  return cart.map(line => {
    const product = products.find(p => String(p.id) === String(line.id))
    if (!product) return null
    const variant = resolveLineVariant(product, line.variantId)
    const stock = variantStock(product, variant)
    let reason = ''
    if (product.isActive === false) reason = 'No longer available'
    else if (getVariants(product).length > 0 && !variant) reason = 'This colour is no longer available'
    else if (variant && !variant.active) reason = 'This colour is no longer available'
    else if (stock <= 0) reason = 'Out of stock'
    else if (line.qty > stock) reason = `Only ${stock} left – reduce quantity`
    const available = !reason && isPurchasable(product, variant)
    return {
      ...line,
      product,
      variant,
      image: variantImage(product, variant),
      stock,
      available,
      // Over the stock limit but otherwise valid: let the customer reduce the quantity.
      canAdjust: available || (product.isActive !== false && stock > 0 && line.qty > stock &&
        (variant ? variant.active : getVariants(product).length === 0)),
      reason: reason || (available ? '' : 'Unavailable'),
    }
  }).filter(Boolean)
}
