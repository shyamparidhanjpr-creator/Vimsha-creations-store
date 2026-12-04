import { createClient } from '@supabase/supabase-js'

// Public (anon) project credentials. VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY override them
// (e.g. for a local test database); production uses the defaults below.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://ebuseurpojvgsnqlkeeo.supabase.co'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVidXNldXJwb2p2Z3NucWxrZWVvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU0MDg1MTUsImV4cCI6MjEwMDk4NDUxNX0.puurvu6L04a8RhklbAS6qNEWcj2R0su32MKORIYHEJk'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// ============================================================
// AUTH HELPERS
// ============================================================

export async function signUp(email, password, fullName, phone) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, phone } }
  })
  if (error) return { error }
  if (data.user) {
    await supabase.from('profiles').update({ phone, full_name: fullName }).eq('id', data.user.id)
  }
  return { data }
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  return { data, error }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  return { error }
}

// ============================================================
// OTP AUTHENTICATION
// ============================================================

// Send OTP to phone number (format: +91XXXXXXXXXX)
export async function sendPhoneOtp(phone) {
  const { data, error } = await supabase.auth.signInWithOtp({
    phone,
  })
  return { data, error }
}

// Verify phone OTP
export async function verifyPhoneOtp(phone, token) {
  const { data, error } = await supabase.auth.verifyOtp({
    phone,
    token,
    type: 'sms'
  })
  return { data, error }
}

// Send OTP to email (magic link alternative - sends 6-digit code)
export async function sendEmailOtp(email) {
  const { data, error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
    }
  })
  return { data, error }
}

// Verify email OTP
export async function verifyEmailOtp(email, token) {
  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: 'email'
  })
  return { data, error }
}

// Resend OTP (works for both phone and email)
export async function resendOtp(contact, type = 'phone') {
  if (type === 'phone') {
    return await sendPhoneOtp(contact)
  } else {
    return await sendEmailOtp(contact)
  }
}

export async function getUser() {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export async function getProfile(userId) {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()
  return { data, error }
}

export async function updateProfile(userId, updates) {
  const { data, error } = await supabase.from('profiles').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', userId).select().single()
  return { data, error }
}

export async function isAdmin(userId) {
  const { data } = await supabase.from('profiles').select('role').eq('id', userId).single()
  return data?.role === 'admin'
}

// ============================================================
// PRODUCTS
// ============================================================

export async function getProducts(options = {}) {
  let query = supabase.from('products').select('*, categories(name, slug)')

  if (!options.includeInactive) query = query.eq('is_active', true)
  if (options.categorySlug) {
    const { data: cat } = await supabase.from('categories').select('id').eq('slug', options.categorySlug).single()
    if (cat) query = query.eq('category_id', cat.id)
  }
  if (options.tag) query = query.eq('tag', options.tag)
  if (options.search) query = query.ilike('name', `%${options.search}%`)
  if (options.sort === 'price-low') query = query.order('price', { ascending: true })
  else if (options.sort === 'price-high') query = query.order('price', { ascending: false })
  else if (options.sort === 'rating') query = query.order('rating', { ascending: false })
  else query = query.order('created_at', { ascending: false })
  if (options.limit) query = query.limit(options.limit)

  const { data, error } = await query
  return { products: data || [], error }
}

export async function getProductBySlug(slug) {
  const { data, error } = await supabase.from('products').select('*, categories(name, slug)').eq('slug', slug).single()
  return { product: data, error }
}

export async function getCategories() {
  const { data } = await supabase.from('categories').select('*').eq('is_active', true).order('display_order')
  return data || []
}

// ============================================================
// CART
// ============================================================

function getSessionId() {
  let sid = localStorage.getItem('vc_session_id')
  if (!sid) { sid = crypto.randomUUID(); localStorage.setItem('vc_session_id', sid) }
  return sid
}

export async function getCart(userId) {
  let query
  if (userId) {
    query = supabase.from('cart_items').select('*, products(*)').eq('user_id', userId)
  } else {
    query = supabase.from('cart_items').select('*, products(*)').eq('session_id', getSessionId())
  }
  const { data } = await query
  return data || []
}

export async function addToCart(productId, qty = 1, userId) {
  const sessionId = getSessionId()
  let query
  if (userId) {
    query = supabase.from('cart_items').select('*').eq('user_id', userId).eq('product_id', productId)
  } else {
    query = supabase.from('cart_items').select('*').eq('session_id', sessionId).eq('product_id', productId).is('user_id', null)
  }
  const { data: existing } = await query.maybeSingle()

  if (existing) {
    await supabase.from('cart_items').update({ quantity: existing.quantity + qty }).eq('id', existing.id)
  } else {
    await supabase.from('cart_items').insert({
      product_id: productId, quantity: qty,
      user_id: userId || null, session_id: userId ? null : sessionId
    })
  }
}

export async function updateCartQty(itemId, quantity) {
  if (quantity <= 0) return removeFromCart(itemId)
  await supabase.from('cart_items').update({ quantity }).eq('id', itemId)
}

export async function removeFromCart(itemId) {
  await supabase.from('cart_items').delete().eq('id', itemId)
}

export async function clearCart(userId) {
  if (userId) {
    await supabase.from('cart_items').delete().eq('user_id', userId)
  } else {
    await supabase.from('cart_items').delete().eq('session_id', getSessionId())
  }
}

// ============================================================
// ORDERS
// ============================================================

export async function placeOrder(orderData, userId) {
  const orderNumber = 'VC' + Date.now().toString().slice(-8)

  const { data: order, error } = await supabase.from('orders').insert({
    order_number: orderNumber,
    user_id: userId || null,
    payment_method: orderData.paymentMethod,
    subtotal: orderData.subtotal,
    shipping: orderData.shipping || 0,
    total: orderData.total,
    shipping_address: orderData.address,
    customer_name: orderData.customerName,
    customer_phone: orderData.customerPhone,
    customer_email: orderData.customerEmail,
    status: 'pending'
  }).select().single()

  if (error) return { error }

  const items = orderData.items.map(item => ({
    order_id: order.id,
    product_id: item.product_id || null,
    product_name: item.name,
    product_image: item.image,
    quantity: item.quantity,
    price: item.price,
    total: item.price * item.quantity,
    variant_id: item.variant_id || null,
    color_name: item.color_name || null,
    color_hex: item.color_hex || null
  }))

  const { error: itemsError } = await supabase.from('order_items').insert(items)
  const missingColumn = itemsError && (itemsError.code === 'PGRST204' || itemsError.code === '42703' || /column/i.test(itemsError.message || ''))
  if (missingColumn) {
    // Database without the variant columns (migration not run yet): keep the colour in the item name.
    const legacy = items.map(({ variant_id, color_name, color_hex, ...rest }) => ({
      ...rest,
      product_name: color_name ? `${rest.product_name} (Colour: ${color_name})` : rest.product_name
    }))
    await supabase.from('order_items').insert(legacy)
  }
  await clearCart(userId)

  return { order }
}

export async function getUserOrders(userId) {
  const { data } = await supabase.from('orders').select('*, order_items(*)').eq('user_id', userId).order('created_at', { ascending: false })
  return data || []
}

// ============================================================
// WISHLIST
// ============================================================

export async function getWishlist(userId) {
  if (!userId) return []
  const { data } = await supabase.from('wishlist').select('*, products(*)').eq('user_id', userId)
  return data || []
}

export async function toggleWishlist(productId, userId) {
  if (!userId) return { error: 'Login required' }
  const { data: existing } = await supabase.from('wishlist').select('id').eq('user_id', userId).eq('product_id', productId).maybeSingle()

  if (existing) {
    await supabase.from('wishlist').delete().eq('id', existing.id)
    return { added: false }
  } else {
    await supabase.from('wishlist').insert({ user_id: userId, product_id: productId })
    return { added: true }
  }
}

// ============================================================
// ADDRESSES
// ============================================================

export async function getAddresses(userId) {
  if (!userId) return []
  const { data } = await supabase.from('addresses').select('*').eq('user_id', userId).order('is_default', { ascending: false })
  return data || []
}

export async function addAddress(address, userId) {
  const { data, error } = await supabase.from('addresses').insert({ ...address, user_id: userId }).select().single()
  return { data, error }
}

export async function deleteAddress(id) {
  await supabase.from('addresses').delete().eq('id', id)
}

// ============================================================
// CONTACT & NEWSLETTER
// ============================================================

export async function submitContact(contactData) {
  const { error } = await supabase.from('contact_messages').insert(contactData)
  return { error }
}

export async function subscribeNewsletter(email) {
  const { error } = await supabase.from('newsletter').insert({ email })
  if (error?.code === '23505') return { error: 'Already subscribed' }
  return { error }
}

// ============================================================
// ADMIN FUNCTIONS
// ============================================================

export async function adminGetProducts() {
  const { data } = await supabase.from('products').select('*, categories(name, slug)').order('created_at', { ascending: false })
  return data || []
}

export async function adminAddProduct(product) {
  const { data, error } = await supabase.from('products').insert(product).select().single()
  return { data, error }
}

export async function adminUpdateProduct(id, updates) {
  const { data, error } = await supabase.from('products').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select().single()
  return { data, error }
}

export async function adminDeleteProduct(id) {
  const { error } = await supabase.from('products').update({ is_active: false }).eq('id', id)
  return { error }
}

export async function adminGetOrders() {
  const { data } = await supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false })
  return data || []
}

export async function adminUpdateOrderStatus(id, status) {
  const { error } = await supabase.from('orders').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
  return { error }
}

export async function adminDeleteOrder(id) {
  const { error } = await supabase.from('orders').delete().eq('id', id)
  return { error }
}

export async function adminGetStats() {
  const { data: products } = await supabase.from('products').select('id').eq('is_active', true)
  const { data: orders } = await supabase.from('orders').select('id, total, status')
  const { data: customers } = await supabase.from('profiles').select('id').eq('role', 'customer')

  const totalRevenue = (orders || []).filter(o => o.status !== 'cancelled').reduce((s, o) => s + parseFloat(o.total || 0), 0)
  const pendingOrders = (orders || []).filter(o => o.status === 'pending' || o.status === 'confirmed').length

  return {
    totalProducts: products?.length || 0,
    totalOrders: orders?.length || 0,
    totalRevenue,
    totalCustomers: customers?.length || 0,
    pendingOrders
  }
}

export async function adminGetCategories() {
  const { data } = await supabase.from('categories').select('*').order('display_order')
  return data || []
}

// ============================================================
// ADMIN: CATEGORIES & IMAGE UPLOAD
// ============================================================
export const IMAGE_BUCKET = 'site-images'

export async function adminAddCategory(category) {
  const { data, error } = await supabase.from('categories').insert(category).select().single()
  return { data, error }
}

export async function adminUpdateCategory(id, updates) {
  const { data, error } = await supabase.from('categories').update(updates).eq('id', id).select().single()
  return { data, error }
}

export async function adminDeleteCategory(id) {
  // Products keep existing (category_id is set to NULL by the database)
  const { error } = await supabase.from('categories').delete().eq('id', id)
  return { error }
}

// Upload an image file to Supabase Storage and return its public URL
export async function uploadImage(file, folder = 'products') {
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error } = await supabase.storage.from(IMAGE_BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || undefined
  })
  if (error) return { error }
  const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path)
  return { url: data.publicUrl }
}

// Subscribe to live changes on products/categories. Returns an unsubscribe function.
export function subscribeToCatalog(onChange) {
  const channel = supabase
    .channel('catalog-' + Math.random().toString(36).slice(2, 8))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, onChange)
    .subscribe()
  return () => { supabase.removeChannel(channel) }
}
