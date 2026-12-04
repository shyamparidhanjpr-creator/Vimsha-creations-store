// ============================================================
// VIMSHA CREATION - Product Data (Supabase + Cache)
// ============================================================

import { getProducts as fetchProductsFromDB, getCategories as fetchCategoriesFromDB } from '../lib/supabase'
import { parseVariants } from './variants'

const CACHE_KEY = 'vc_products_cache'
const CACHE_TIME_KEY = 'vc_products_cache_time'
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes cache

const DEFAULT_PRODUCTS = [
  { id: 1, name: "Premium Rajputi Poshak", category: "rajputi_poshak", tag: "new", price: 4999, oldPrice: 7999, rating: 4.5, reviews: 128, image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&h=500&fit=crop", colors: ["#d32f2f","#1976d2","#388e3c"], stock: 15, description: "Authentic handcrafted Rajputi Poshak with intricate embroidery." },
  { id: 2, name: "Designer Silk Saree", category: "odhni", tag: "sale", price: 2999, oldPrice: 5999, rating: 5, reviews: 256, image: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=400&h=500&fit=crop", colors: ["#ff1744","#ffd600","#00e676"], stock: 20, description: "Elegant designer silk saree with traditional motifs." },
  { id: 3, name: "Bridal Lehenga Choli", category: "rajputi_poshak", tag: "trending", price: 12999, oldPrice: 18999, rating: 5, reviews: 342, image: "https://images.unsplash.com/photo-1596783074918-c84cb06531ca?w=400&h=500&fit=crop", colors: ["#d32f2f","#c2185b","#7b1fa2"], stock: 8, description: "Exquisite bridal lehenga choli with heavy embroidery." },
  { id: 4, name: "Designer Anarkali Suit", category: "work_suit", tag: "new", price: 3499, oldPrice: 5999, rating: 4.5, reviews: 189, image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=400&h=500&fit=crop", colors: ["#1976d2","#388e3c","#f57c00"], stock: 25, description: "Stylish designer Anarkali suit for parties." },
  { id: 5, name: "Pure Cotton Suit Set", category: "cotton_suit", tag: "sale", price: 1649, oldPrice: 2999, rating: 4, reviews: 95, image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&h=500&fit=crop&q=80", colors: ["#fff","#ffc107","#e91e63"], stock: 30, description: "Comfortable pure cotton suit set for daily wear." },
  { id: 6, name: "Banarasi Silk Saree", category: "banarasi_suit", tag: "trending", price: 8999, oldPrice: 14999, rating: 5, reviews: 412, image: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=400&h=500&fit=crop&q=80", colors: ["#d32f2f","#1976d2","#388e3c"], stock: 12, description: "Authentic Banarasi silk saree with golden zari work." },
  { id: 7, name: "Party Wear Gown", category: "work_suit", tag: "new", price: 5499, oldPrice: 8999, rating: 4.5, reviews: 167, image: "https://images.unsplash.com/photo-1596783074918-c84cb06531ca?w=400&h=500&fit=crop&q=80", colors: ["#000","#d32f2f","#1976d2"], stock: 18, description: "Glamorous party wear gown with embellishments." },
  { id: 8, name: "Designer Kurti Set", category: "cotton_suit", tag: "sale", price: 899, oldPrice: 1999, rating: 4, reviews: 203, image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=400&h=500&fit=crop&q=80", colors: ["#e91e63","#9c27b0","#00bcd4"], stock: 40, description: "Trendy designer kurti set with block print." },
  { id: 9, name: "Kota Doriya Suit", category: "kota_doriya", tag: "trending", price: 3299, oldPrice: 5499, rating: 4.5, reviews: 178, image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&h=600&fit=crop", colors: ["#6a1b9a","#1976d2","#d32f2f"], stock: 22, description: "Genuine Kota Doriya suit, lightweight and breathable." },
  { id: 10, name: "Hamrai Pure Silk", category: "hamrai_pure", tag: "new", price: 6499, oldPrice: 9999, rating: 5, reviews: 234, image: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=500&h=600&fit=crop", colors: ["#388e3c","#f57c00","#d32f2f"], stock: 10, description: "Premium Hamrai pure silk fabric suit." },
  { id: 11, name: "Gold Jhumka Set", category: "jewellery", tag: "new", price: 1299, oldPrice: 2499, rating: 4.5, reviews: 98, image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&h=500&fit=crop", colors: ["#ffd700","#c0a840"], stock: 35, description: "Handcrafted gold-plated jhumka earring set." },
  { id: 12, name: "Colorful Bangle Set", category: "bangles", tag: "sale", price: 499, oldPrice: 999, rating: 4, reviews: 145, image: "https://images.unsplash.com/photo-1611085583191-a3b181a88558?w=400&h=500&fit=crop", colors: ["#d32f2f","#1976d2","#388e3c","#f57c00"], stock: 50, description: "Beautiful set of 12 colorful bangles." }
]

// Transform Supabase product to match frontend format
function transformProduct(p) {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    category: p.categories?.slug || p.category_id || '',
    categoryName: p.categories?.name || '',
    tag: p.tag || 'new',
    price: parseFloat(p.price),
    oldPrice: parseFloat(p.old_price || p.price),
    rating: parseFloat(p.rating || 4),
    reviews: p.reviews_count || 0,
    image: p.image_url || '',
    images: p.images || [],
    colors: p.colors || [],
    variants: parseVariants(p.colors),
    stock: p.stock || 0,
    description: p.description || '',
    isActive: p.is_active !== false
  }
}

// Get products - tries Supabase first, falls back to cache/defaults
export function getProducts() {
  const cached = localStorage.getItem(CACHE_KEY)
  const cacheTime = localStorage.getItem(CACHE_TIME_KEY)

  if (cached && cacheTime && (Date.now() - parseInt(cacheTime)) < CACHE_DURATION) {
    return JSON.parse(cached)
  }

  // Return cached or defaults synchronously, trigger async refresh
  const fallback = cached ? JSON.parse(cached) : DEFAULT_PRODUCTS
  refreshProductsCache()
  return fallback
}

// Async function to fetch and cache products from Supabase
export async function refreshProductsCache() {
  try {
    const { products, error } = await fetchProductsFromDB()
    if (!error && products && products.length > 0) {
      const transformed = products.map(transformProduct)
      localStorage.setItem(CACHE_KEY, JSON.stringify(transformed))
      localStorage.setItem(CACHE_TIME_KEY, String(Date.now()))
      return transformed
    }
  } catch (err) {
    console.warn('Supabase fetch failed, using cache:', err)
  }
  return null
}

// Async version for components that can await
export async function getProductsAsync() {
  try {
    const { products, error } = await fetchProductsFromDB()
    if (!error && products && products.length > 0) {
      const transformed = products.map(transformProduct)
      localStorage.setItem(CACHE_KEY, JSON.stringify(transformed))
      localStorage.setItem(CACHE_TIME_KEY, String(Date.now()))
      return transformed
    }
  } catch (err) {
    console.warn('Supabase fetch failed:', err)
  }
  // Fallback
  const cached = localStorage.getItem(CACHE_KEY)
  return cached ? JSON.parse(cached) : DEFAULT_PRODUCTS
}

// Get categories from Supabase
export async function getCategoriesAsync() {
  try {
    const cats = await fetchCategoriesFromDB()
    return cats
  } catch (err) {
    return []
  }
}

// Find a single product by ID
export function getProductById(id) {
  const products = getProducts()
  return products.find(p => p.id === id || p.id === String(id))
}

// Save products to cache (used after admin operations)
export function saveProducts(products) {
  localStorage.setItem(CACHE_KEY, JSON.stringify(products))
  localStorage.setItem(CACHE_TIME_KEY, String(Date.now()))
}

// Clear cache (force re-fetch)
export function clearProductsCache() {
  localStorage.removeItem(CACHE_KEY)
  localStorage.removeItem(CACHE_TIME_KEY)
}

export default DEFAULT_PRODUCTS
