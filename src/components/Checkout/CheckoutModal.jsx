import { useState } from 'react'
import { useCart } from '../../hooks/useCart'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { getProducts } from '../../utils/data'

function CheckoutModal({ isOpen, onClose }) {
  const { cart, clearCart } = useCart()
  const { currentUser } = useAuth()
  const { showToast } = useToast()
  const [step, setStep] = useState(1)
  const [selectedAddr, setSelectedAddr] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [order, setOrder] = useState(null)
  const allProducts = getProducts()

  if (!isOpen) return null

  const users = JSON.parse(localStorage.getItem('sp_users') || '[]')
  const user = users.find(u => u.id === currentUser?.id)
  const addresses = user?.addresses || []

  let subtotal = cart.reduce((s, ci) => {
    const p = allProducts.find(pr => pr.id === ci.id)
    return s + (p ? p.price * ci.qty : 0)
  }, 0)
  const shipping = subtotal >= 999 ? 0 : 49
  const total = subtotal + shipping

  const goToPayment = () => {
    if (!addresses.length) { showToast('Please add a delivery address', 'error'); return }
    setStep(2)
  }

  const placeOrder = () => {
    const addr = addresses[selectedAddr]
    const newOrder = {
      id: 'SP' + Date.now().toString().slice(-8),
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      items: [...cart],
      total,
      payment: paymentMethod.toUpperCase(),
      address: addr,
      status: 'confirmed'
    }
    const updatedUsers = [...users]
    const userIdx = updatedUsers.findIndex(u => u.id === currentUser.id)
    if (!updatedUsers[userIdx].orders) updatedUsers[userIdx].orders = []
    updatedUsers[userIdx].orders.push(newOrder)
    localStorage.setItem('sp_users', JSON.stringify(updatedUsers))
    localStorage.setItem('sp_user', JSON.stringify(updatedUsers[userIdx]))
    clearCart()
    setOrder(newOrder)
    setStep(3)
  }

  return (
    <div className="modal-overlay active" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal checkout-modal">
        <button className="modal-close" onClick={onClose}>&times;</button>
        <div className="checkout-steps">
          <div className={`step${step >= 1 ? ' active' : ''}`}><span>1</span> Address</div>
          <div className="step-line"></div>
          <div className={`step${step >= 2 ? ' active' : ''}`}><span>2</span> Payment</div>
          <div className="step-line"></div>
          <div className={`step${step >= 3 ? ' active' : ''}`}><span>3</span> Confirm</div>
        </div>

        {step === 1 && (
          <div>
            <h3>Delivery Address</h3>
            {!addresses.length ? <p>No addresses saved. Please add one.</p> : (
              addresses.map((a, i) => (
                <label key={i} className={`checkout-addr-card${i === selectedAddr ? ' selected' : ''}`} onClick={() => setSelectedAddr(i)}>
                  <input type="radio" name="checkout_addr" checked={i === selectedAddr} readOnly />
                  <div>
                    <strong>{a.name}</strong> <span className="addr-badge-sm">{a.type}</span>
                    <p>{a.line1}{a.line2 ? ', ' + a.line2 : ''}, {a.city}, {a.state} – {a.pincode}</p>
                    <span>Phone: {a.phone}</span>
                  </div>
                </label>
              ))
            )}
            <button className="btn-primary btn-full mt-20" onClick={goToPayment}>Continue to Payment</button>
          </div>
        )}

        {step === 2 && (
          <div>
            <h3>Payment Method</h3>
            <div className="payment-options">
              {[{ value: 'cod', icon: 'fa-money-bill-wave', label: 'Cash on Delivery' },
                { value: 'upi', icon: 'fa-mobile-alt', label: 'UPI / PhonePe / GPay' },
                { value: 'card', icon: 'fa-credit-card', label: 'Credit / Debit Card' },
                { value: 'netbanking', icon: 'fa-university', label: 'Net Banking' }].map(opt => (
                <label key={opt.value} className="payment-option">
                  <input type="radio" name="payment" value={opt.value} checked={paymentMethod === opt.value} onChange={() => setPaymentMethod(opt.value)} />
                  <span><i className={`fas ${opt.icon}`}></i> {opt.label}</span>
                </label>
              ))}
            </div>
            <div className="checkout-summary">
              <div className="checkout-sum-row"><span>Subtotal ({cart.reduce((s, i) => s + i.qty, 0)} items)</span><span>₹{subtotal.toLocaleString()}</span></div>
              <div className="checkout-sum-row"><span>Shipping</span><span>{shipping ? '₹' + shipping : 'FREE'}</span></div>
              <div className="checkout-sum-row total"><span>Total</span><span>₹{total.toLocaleString()}</span></div>
            </div>
            <button className="btn-secondary" onClick={() => setStep(1)}>Back</button>
            <button className="btn-primary" onClick={placeOrder} style={{ marginLeft: '10px' }}>Place Order</button>
          </div>
        )}

        {step === 3 && order && (
          <div className="order-success">
            <div className="success-icon"><i className="fas fa-check-circle"></i></div>
            <h2>Order Placed Successfully!</h2>
            <p>Order ID: {order.id}</p>
            <p>You will receive an SMS & email confirmation shortly.</p>
            <div className="order-details-confirm">
              <p><strong>Delivering to:</strong> {order.address.name}, {order.address.line1}, {order.address.city} – {order.address.pincode}</p>
              <p><strong>Payment:</strong> {order.payment}</p>
              <p><strong>Total:</strong> ₹{total.toLocaleString()}</p>
            </div>
            <button className="btn-primary" onClick={onClose}>Continue Shopping</button>
          </div>
        )}
      </div>
    </div>
  )
}

export default CheckoutModal
