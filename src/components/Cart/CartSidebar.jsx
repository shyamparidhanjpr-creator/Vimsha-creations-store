import { useCart } from '../../hooks/useCart'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { useProducts } from '../../hooks/useCatalog'
import { resolveCartLines } from '../../utils/cartLines'

function CartSidebar({ onCheckout }) {
  const { cart, cartCount, isOpen, toggleCart, removeFromCart, updateCartQty } = useCart()
  const { currentUser, openAuthModal } = useAuth()
  const { showToast } = useToast()
  const { products: allProducts } = useProducts()

  const cartItems = resolveCartLines(cart, allProducts)
  const subtotal = cartItems.filter(ci => ci.available).reduce((s, ci) => s + ci.product.price * ci.qty, 0)
  const hasUnavailable = cartItems.some(ci => !ci.available)

  const shipping = subtotal >= 999 ? 0 : 49
  const total = subtotal + shipping

  const handleCheckout = () => {
    if (!currentUser) { toggleCart(); openAuthModal('login'); showToast('Please login to checkout'); return }
    if (!cart.length) { showToast('Your cart is empty', 'error'); return }
    if (hasUnavailable) { showToast('Remove unavailable items before checkout', 'error'); return }
    toggleCart()
    onCheckout()
  }

  return (
    <>
      <div className={`cart-overlay${isOpen ? ' open' : ''}`} onClick={toggleCart}></div>
      <div className={`cart-sidebar${isOpen ? ' open' : ''}`}>
        <div className="cart-header">
          <h3>Shopping Cart (<span>{cartCount}</span>)</h3>
          <button onClick={toggleCart}>&times;</button>
        </div>
        <div className="cart-body">
          {!cart.length ? (
            <div className="cart-empty">
              <i className="fas fa-shopping-bag"></i>
              <p>Your cart is empty</p>
              <button className="btn-primary" onClick={toggleCart}>Start Shopping</button>
            </div>
          ) : (
            <div>
              {cartItems.map(ci => (
                <div key={ci.key} className={`cart-item${ci.available ? '' : ' unavailable'}`}>
                  <img src={ci.image} alt={ci.product.name} />
                  <div className="cart-item-info">
                    <h4>{ci.product.name}</h4>
                    {ci.variant && (
                      <span className="cart-item-color">
                        <span className="cart-color-dot" style={{ background: ci.variant.hex }}></span>
                        Colour: {ci.variant.name}
                      </span>
                    )}
                    <span className="cart-item-price">₹{ci.product.price.toLocaleString()}</span>
                    {ci.canAdjust && (
                      <div className="qty-controls">
                        <button onClick={() => updateCartQty(ci.key, -1)}>−</button>
                        <span>{ci.qty}</span>
                        <button disabled={ci.qty >= ci.stock} onClick={() => updateCartQty(ci.key, 1, ci.stock)}>+</button>
                      </div>
                    )}
                    {!ci.available && <span className="cart-item-unavailable">{ci.reason}</span>}
                  </div>
                  <button className="cart-item-remove" onClick={() => removeFromCart(ci.key)}><i className="fas fa-trash"></i></button>
                </div>
              ))}
            </div>
          )}
        </div>
        {cart.length > 0 && (
          <div className="cart-footer">
            <div className="cart-totals">
              <div className="cart-row"><span>Subtotal</span><span>₹{subtotal.toLocaleString()}</span></div>
              <div className="cart-row"><span>Shipping</span><span>{shipping ? `₹${shipping}` : 'FREE'}</span></div>
              <div className="cart-row cart-total-row"><span>Total</span><span>₹{total.toLocaleString()}</span></div>
            </div>
            <button className="btn-primary btn-full" onClick={handleCheckout}>Proceed to Checkout</button>
            <button className="btn-outline btn-full" onClick={toggleCart} style={{ marginTop: '10px' }}>Continue Shopping</button>
          </div>
        )}
      </div>
    </>
  )
}

export default CartSidebar
