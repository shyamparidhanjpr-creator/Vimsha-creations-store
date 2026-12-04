import { useState } from 'react'
import { useCart } from '../../hooks/useCart'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { getProductsAsync } from '../../utils/data'
import { useProducts } from '../../hooks/useCatalog'
import { resolveCartLines } from '../../utils/cartLines'
import { placeOrder as placeOrderToSupabase } from '../../lib/supabase'

// WhatsApp number for order notifications (store owner)
const STORE_WHATSAPP = '919649102015'

function generateWhatsAppMessage(order, items, address) {
  const itemsList = items.map(i => `• ${i.name}${i.colorName ? ` (Colour: ${i.colorName})` : ''} × ${i.qty} = ₹${(i.price * i.qty).toLocaleString()}`).join('\n')
  const msg = `🛍️ *New Order - Vimsha Collection*\n\n` +
    `📦 *Order ID:* ${order.id || order.order_number}\n` +
    `👤 *Customer:* ${address.name}\n` +
    `📱 *Phone:* ${address.phone}\n\n` +
    `*Items:*\n${itemsList}\n\n` +
    `💰 *Total:* ₹${order.total.toLocaleString()}\n` +
    `💳 *Payment:* ${order.payment}\n\n` +
    `📍 *Delivery Address:*\n${address.line1}${address.line2 ? ', ' + address.line2 : ''}\n${address.city}, ${address.state} – ${address.pincode}\n\n` +
    `✅ Order Confirmed!`
  return encodeURIComponent(msg)
}

function CheckoutModal({ isOpen, onClose }) {
  const { cart, clearCart } = useCart()
  const { currentUser, profile } = useAuth()
  const { showToast } = useToast()
  const [step, setStep] = useState(1)
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [order, setOrder] = useState(null)
  const [placing, setPlacing] = useState(false)

  // Address form state
  const [addrName, setAddrName] = useState('')
  const [addrPhone, setAddrPhone] = useState('')
  const [addrLine1, setAddrLine1] = useState('')
  const [addrLine2, setAddrLine2] = useState('')
  const [addrCity, setAddrCity] = useState('')
  const [addrState, setAddrState] = useState('Rajasthan')
  const [addrPincode, setAddrPincode] = useState('')

  const { products: allProducts } = useProducts()

  if (!isOpen) return null

  // One entry per cart line (product + colour), with the colour's image.
  const toItems = (lines) => lines.filter(l => l.available).map(l => ({
    ...l.product, qty: l.qty, image: l.image,
    variantId: l.variant?.id || null, colorName: l.variant?.name || '', colorHex: l.variant?.hex || ''
  }))
  const cartItems = toItems(resolveCartLines(cart, allProducts))

  let subtotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0)
  const shipping = subtotal >= 999 ? 0 : 49
  const total = subtotal + shipping

  const goToPayment = () => {
    if (!addrName || !addrPhone || !addrLine1 || !addrCity || !addrPincode) {
      showToast('Please fill all required address fields', 'error')
      return
    }
    if (addrPhone.replace(/\D/g, '').length < 10) {
      showToast('Please enter a valid phone number', 'error')
      return
    }
    setStep(2)
  }

  const handlePlaceOrder = async () => {
    setPlacing(true)

    // Re-check every line against the latest product data before creating the order.
    const fresh = resolveCartLines(cart, await getProductsAsync())
    const problem = fresh.find(l => !l.available) || (fresh.length !== cart.length && { product: { name: 'An item' }, reason: 'is no longer available' })
    if (problem) {
      showToast(`${problem.variant ? ` (${problem.variant.name})` : ''}: ${problem.reason}. Please update your cart.`, 'error')
      setPlacing(false)
      return
    }

    const address = {
      name: addrName,
      phone: addrPhone,
      line1: addrLine1,
      line2: addrLine2,
      city: addrCity,
      state: addrState,
      pincode: addrPincode
    }

    const orderData = {
      paymentMethod: paymentMethod,
      subtotal,
      shipping,
      total,
      address,
      customerName: addrName,
      customerPhone: addrPhone,
      customerEmail: currentUser?.email || '',
      items: cartItems.map(i => ({
        product_id: i.id,
        name: i.name,
        image: i.image,
        price: i.price,
        quantity: i.qty,
        variant_id: i.variantId,
        color_name: i.colorName,
        color_hex: i.colorHex
      }))
    }

    // Try saving to Supabase
    try {
      const result = await placeOrderToSupabase(orderData, currentUser?.id)
      if (result.order) {
        const newOrder = {
          id: result.order.order_number || result.order.id,
          order_number: result.order.order_number,
          total,
          payment: paymentMethod.toUpperCase(),
          address,
          status: 'confirmed'
        }
        setOrder(newOrder)
        clearCart()
        setStep(3)

        // Open WhatsApp with order notification
        const whatsappMsg = generateWhatsAppMessage(newOrder, cartItems, address)
        window.open(`https://wa.me/${STORE_WHATSAPP}?text=${whatsappMsg}`, '_blank')
      } else {
        // Fallback: save locally if Supabase fails
        fallbackLocalOrder(address)
      }
    } catch (err) {
      console.error('Supabase order error:', err)
      fallbackLocalOrder(address)
    }

    setPlacing(false)
  }

  const fallbackLocalOrder = (address) => {
    const orderId = 'VC' + Date.now().toString().slice(-8)
    const newOrder = { id: orderId, total, payment: paymentMethod.toUpperCase(), address, status: 'confirmed' }

    // Save to localStorage as backup
    const existingOrders = JSON.parse(localStorage.getItem('vc_orders') || '[]')
    existingOrders.push({
      ...newOrder,
      date: new Date().toISOString(),
      customerName: addrName,
      customerPhone: addrPhone,
      items: cartItems.map(i => ({ name: i.name, image: i.image, price: i.price, quantity: i.qty, variantId: i.variantId, colorName: i.colorName }))
    })
    localStorage.setItem('vc_orders', JSON.stringify(existingOrders))

    setOrder(newOrder)
    clearCart()
    setStep(3)

    // WhatsApp notification
    const whatsappMsg = generateWhatsAppMessage(newOrder, cartItems, address)
    window.open(`https://wa.me/${STORE_WHATSAPP}?text=${whatsappMsg}`, '_blank')
  }

  const resetAndClose = () => {
    setStep(1)
    setOrder(null)
    setAddrName(''); setAddrPhone(''); setAddrLine1(''); setAddrLine2('')
    setAddrCity(''); setAddrState('Rajasthan'); setAddrPincode('')
    onClose()
  }

  return (
    <div className="modal-overlay active" onClick={(e) => { if (e.target === e.currentTarget) resetAndClose() }}>
      <div className="modal checkout-modal">
        <button className="modal-close" onClick={resetAndClose}>&times;</button>
        <div className="checkout-steps">
          <div className={`step${step >= 1 ? ' active' : ''}`}><span>1</span> Address</div>
          <div className="step-line"></div>
          <div className={`step${step >= 2 ? ' active' : ''}`}><span>2</span> Payment</div>
          <div className="step-line"></div>
          <div className={`step${step >= 3 ? ' active' : ''}`}><span>3</span> Confirm</div>
        </div>

        {/* Step 1: Address */}
        {step === 1 && (
          <div>
            <h3>Delivery Address</h3>
            <p style={{ fontSize: '13px', color: '#888', marginBottom: '16px' }}>Enter your delivery details</p>
            <div className="form-row-2">
              <div className="form-group">
                <label>Full Name *</label>
                <input type="text" placeholder="Recipient name" value={addrName} onChange={e => setAddrName(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Phone Number *</label>
                <input type="tel" placeholder="10-digit phone" value={addrPhone} onChange={e => setAddrPhone(e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label>Address Line 1 *</label>
              <input type="text" placeholder="House/Flat No., Street, Area" value={addrLine1} onChange={e => setAddrLine1(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Address Line 2</label>
              <input type="text" placeholder="Landmark (optional)" value={addrLine2} onChange={e => setAddrLine2(e.target.value)} />
            </div>
            <div className="form-row-2">
              <div className="form-group">
                <label>City *</label>
                <input type="text" placeholder="City" value={addrCity} onChange={e => setAddrCity(e.target.value)} />
              </div>
              <div className="form-group">
                <label>State</label>
                <input type="text" placeholder="State" value={addrState} onChange={e => setAddrState(e.target.value)} />
              </div>
            </div>
            <div className="form-group" style={{ maxWidth: '200px' }}>
              <label>Pincode *</label>
              <input type="text" placeholder="6-digit pincode" maxLength={6} value={addrPincode} onChange={e => setAddrPincode(e.target.value.replace(/\D/g, ''))} />
            </div>
            <button className="btn-primary btn-full mt-20" onClick={goToPayment}>Continue to Payment</button>
          </div>
        )}

        {/* Step 2: Payment */}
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
              <div className="checkout-sum-row"><span>Shipping</span><span>{shipping ? '₹' + shipping : <span style={{ color: '#388e3c', fontWeight: 600 }}>FREE</span>}</span></div>
              <div className="checkout-sum-row total"><span>Total</span><span>₹{total.toLocaleString()}</span></div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
              <button className="btn-secondary" onClick={() => setStep(1)}>Back</button>
              <button className="btn-primary" onClick={handlePlaceOrder} disabled={placing} style={{ flex: 1 }}>
                {placing ? <><i className="fas fa-spinner fa-spin"></i> Placing Order...</> : <><i className="fas fa-check"></i> Place Order</>}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Confirmation */}
        {step === 3 && order && (
          <div className="order-success">
            <div className="success-icon"><i className="fas fa-check-circle"></i></div>
            <h2>Order Placed Successfully!</h2>
            <p>Order ID: <strong>{order.id}</strong></p>
            <p style={{ fontSize: '13px', color: '#666' }}>You'll receive confirmation on WhatsApp shortly.</p>
            <div className="order-details-confirm">
              <p><strong>Delivering to:</strong> {order.address.name}, {order.address.line1}, {order.address.city} – {order.address.pincode}</p>
              <p><strong>Payment:</strong> {order.payment}</p>
              <p><strong>Total:</strong> ₹{total.toLocaleString()}</p>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button className="btn-primary" onClick={resetAndClose}>
                <i className="fas fa-shopping-bag"></i> Continue Shopping
              </button>
              <a
                href={`https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(`Hi! I just placed order ${order.id}. Please confirm.`)}`}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', textDecoration: 'none' }}
              >
                <i className="fab fa-whatsapp"></i> Message on WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CheckoutModal
