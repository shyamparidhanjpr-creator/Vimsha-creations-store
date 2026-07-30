// ============================================================
// SHYAM PARIDHAN - Supabase Configuration & Client
// ============================================================

const SUPABASE_URL = 'https://ebuseurpojvgsnqlkeeo.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVidXNldXJwb2p2Z3NucWxrZWVvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU0MDg1MTUsImV4cCI6MjEwMDk4NDUxNX0.puurvu6L04a8RhklbAS6qNEWcj2R0su32MKORIYHEJk';

// Initialize Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ============================================================
// AUTH FUNCTIONS
// ============================================================

async function spSignUp(email, password, fullName, phone) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, phone } }
  });
  if (error) return { error };
  // Update profile with phone
  if (data.user) {
    await supabase.from('profiles').update({ phone, full_name: fullName }).eq('id', data.user.id);
  }
  return { data };
}

async function spSignIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { data, error };
}

async function spSignOut() {
  await supabase.auth.signOut();
}

async function spGetUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

async function spGetProfile() {
  const user = await spGetUser();
  if (!user) return null;
  const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  return data;
}

async function spUpdateProfile(updates) {
  const user = await spGetUser();
  if (!user) return { error: 'Not authenticated' };
  const { data, error } = await supabase.from('profiles').update(updates).eq('id', user.id).select().single();
  return { data, error };
}

async function spIsAdmin() {
  const profile = await spGetProfile();
  return profile?.role === 'admin';
}

// ============================================================
// PRODUCTS FUNCTIONS
// ============================================================

async function spGetProducts(options = {}) {
  let query = supabase.from('products').select('*, categories(name, slug)').eq('is_active', true);
  if (options.category) query = query.eq('category_id', options.category);
  if (options.categorySlug) {
    const { data: cat } = await supabase.from('categories').select('id').eq('slug', options.categorySlug).single();
    if (cat) query = supabase.from('products').select('*, categories(name, slug)').eq('is_active', true).eq('category_id', cat.id);
  }
  if (options.tag) query = query.eq('tag', options.tag);
  if (options.minPrice) query = query.gte('price', options.minPrice);
  if (options.maxPrice) query = query.lte('price', options.maxPrice);
  if (options.sort === 'price-low') query = query.order('price', { ascending: true });
  else if (options.sort === 'price-high') query = query.order('price', { ascending: false });
  else if (options.sort === 'rating') query = query.order('rating', { ascending: false });
  else if (options.sort === 'newest') query = query.order('created_at', { ascending: false });
  else query = query.order('created_at', { ascending: false });
  if (options.limit) query = query.limit(options.limit);
  if (options.offset) query = query.range(options.offset, options.offset + (options.limit || 12) - 1);
  
  const { data, error, count } = await query;
  return { products: data || [], error, count };
}

async function spGetProduct(slug) {
  const { data, error } = await supabase.from('products').select('*, categories(name, slug)').eq('slug', slug).single();
  return { product: data, error };
}

async function spGetProductById(id) {
  const { data, error } = await supabase.from('products').select('*, categories(name, slug)').eq('id', id).single();
  return { product: data, error };
}

async function spGetCategories() {
  const { data } = await supabase.from('categories').select('*').eq('is_active', true).order('display_order');
  return data || [];
}

// ============================================================
// CART FUNCTIONS
// ============================================================

function getSessionId() {
  let sid = localStorage.getItem('sp_session_id');
  if (!sid) { sid = crypto.randomUUID(); localStorage.setItem('sp_session_id', sid); }
  return sid;
}

async function spGetCart() {
  const user = await spGetUser();
  let query;
  if (user) {
    query = supabase.from('cart_items').select('*, products(*)').eq('user_id', user.id);
  } else {
    query = supabase.from('cart_items').select('*, products(*)').eq('session_id', getSessionId());
  }
  const { data } = await query;
  return data || [];
}

async function spAddToCart(productId, qty = 1) {
  const user = await spGetUser();
  const sessionId = getSessionId();
  
  // Check if exists
  let query;
  if (user) {
    query = supabase.from('cart_items').select('*').eq('user_id', user.id).eq('product_id', productId);
  } else {
    query = supabase.from('cart_items').select('*').eq('session_id', sessionId).eq('product_id', productId).is('user_id', null);
  }
  const { data: existing } = await query.maybeSingle();
  
  if (existing) {
    await supabase.from('cart_items').update({ quantity: existing.quantity + qty }).eq('id', existing.id);
  } else {
    await supabase.from('cart_items').insert({
      product_id: productId,
      quantity: qty,
      user_id: user?.id || null,
      session_id: user ? null : sessionId
    });
  }
}

async function spUpdateCartQty(itemId, quantity) {
  if (quantity <= 0) return spRemoveFromCart(itemId);
  await supabase.from('cart_items').update({ quantity }).eq('id', itemId);
}

async function spRemoveFromCart(itemId) {
  await supabase.from('cart_items').delete().eq('id', itemId);
}

async function spClearCart() {
  const user = await spGetUser();
  if (user) {
    await supabase.from('cart_items').delete().eq('user_id', user.id);
  } else {
    await supabase.from('cart_items').delete().eq('session_id', getSessionId());
  }
}

async function spGetCartCount() {
  const items = await spGetCart();
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

// ============================================================
// ORDERS FUNCTIONS
// ============================================================

async function spPlaceOrder(orderData) {
  const { data: numData } = await supabase.rpc('generate_order_number');
  const orderNumber = numData || 'SP' + Date.now().toString().slice(-8);
  
  const user = await spGetUser();
  const { data: order, error } = await supabase.from('orders').insert({
    order_number: orderNumber,
    user_id: user?.id,
    payment_method: orderData.paymentMethod,
    subtotal: orderData.subtotal,
    shipping: orderData.shipping,
    total: orderData.total,
    shipping_address: orderData.address,
    customer_name: orderData.customerName,
    customer_phone: orderData.customerPhone,
    customer_email: orderData.customerEmail,
    status: 'confirmed'
  }).select().single();
  
  if (error) return { error };
  
  // Insert order items
  const items = orderData.items.map(item => ({
    order_id: order.id,
    product_id: item.product_id,
    product_name: item.name,
    product_image: item.image,
    quantity: item.quantity,
    price: item.price,
    total: item.price * item.quantity
  }));
  
  await supabase.from('order_items').insert(items);
  await spClearCart();
  
  return { order };
}

async function spGetOrders() {
  const user = await spGetUser();
  if (!user) return [];
  const { data } = await supabase.from('orders')
    .select('*, order_items(*)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });
  return data || [];
}

// ============================================================
// WISHLIST FUNCTIONS
// ============================================================

async function spGetWishlist() {
  const user = await spGetUser();
  if (!user) return [];
  const { data } = await supabase.from('wishlist').select('*, products(*)').eq('user_id', user.id);
  return data || [];
}

async function spToggleWishlist(productId) {
  const user = await spGetUser();
  if (!user) return { error: 'Login required' };
  
  const { data: existing } = await supabase.from('wishlist').select('id').eq('user_id', user.id).eq('product_id', productId).maybeSingle();
  
  if (existing) {
    await supabase.from('wishlist').delete().eq('id', existing.id);
    return { added: false };
  } else {
    await supabase.from('wishlist').insert({ user_id: user.id, product_id: productId });
    return { added: true };
  }
}

// ============================================================
// ADDRESSES FUNCTIONS
// ============================================================

async function spGetAddresses() {
  const user = await spGetUser();
  if (!user) return [];
  const { data } = await supabase.from('addresses').select('*').eq('user_id', user.id).order('is_default', { ascending: false });
  return data || [];
}

async function spAddAddress(address) {
  const user = await spGetUser();
  if (!user) return { error: 'Not authenticated' };
  const { data, error } = await supabase.from('addresses').insert({ ...address, user_id: user.id }).select().single();
  return { data, error };
}

async function spUpdateAddress(id, updates) {
  const { data, error } = await supabase.from('addresses').update(updates).eq('id', id).select().single();
  return { data, error };
}

async function spDeleteAddress(id) {
  await supabase.from('addresses').delete().eq('id', id);
}

// ============================================================
// CONTACT & NEWSLETTER
// ============================================================

async function spSubmitContact(contactData) {
  const { error } = await supabase.from('contact_messages').insert(contactData);
  return { error };
}

async function spSubscribeNewsletter(email) {
  const { error } = await supabase.from('newsletter').insert({ email });
  if (error?.code === '23505') return { error: 'Already subscribed' };
  return { error };
}

// ============================================================
// ADMIN FUNCTIONS
// ============================================================

async function spAdminGetProducts() {
  const { data } = await supabase.from('products').select('*, categories(name)').order('created_at', { ascending: false });
  return data || [];
}

async function spAdminAddProduct(product) {
  const { data, error } = await supabase.from('products').insert(product).select().single();
  return { data, error };
}

async function spAdminUpdateProduct(id, updates) {
  const { data, error } = await supabase.from('products').update(updates).eq('id', id).select().single();
  return { data, error };
}

async function spAdminDeleteProduct(id) {
  const { error } = await supabase.from('products').delete().eq('id', id);
  return { error };
}

async function spAdminGetOrders() {
  const { data } = await supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false });
  return data || [];
}

async function spAdminUpdateOrderStatus(id, status) {
  const { error } = await supabase.from('orders').update({ status }).eq('id', id);
  return { error };
}

async function spAdminGetContacts() {
  const { data } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false });
  return data || [];
}

async function spAdminGetStats() {
  const { data: products } = await supabase.from('products').select('id', { count: 'exact' });
  const { data: orders } = await supabase.from('orders').select('id, total, status');
  const { data: customers } = await supabase.from('profiles').select('id', { count: 'exact' }).eq('role', 'customer');
  
  const totalRevenue = (orders || []).filter(o => o.status !== 'cancelled').reduce((s, o) => s + parseFloat(o.total), 0);
  const pendingOrders = (orders || []).filter(o => o.status === 'pending' || o.status === 'confirmed').length;
  
  return {
    totalProducts: products?.length || 0,
    totalOrders: orders?.length || 0,
    totalRevenue,
    totalCustomers: customers?.length || 0,
    pendingOrders
  };
}

console.log('Supabase client initialized ✅');
