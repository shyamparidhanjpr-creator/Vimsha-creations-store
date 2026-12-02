import { useState, useEffect, useCallback } from 'react'
import { getProducts, getProductsAsync, getCategoriesAsync } from '../utils/data'
import { STATIC_CATEGORIES, normalizeCategory } from '../utils/categories'
import { subscribeToCatalog } from '../lib/supabase'

// Re-fetch whenever: component mounts, tab regains focus, or admin changes data (realtime).
function useLiveFetch(load) {
  useEffect(() => {
    let timer
    const refresh = () => { clearTimeout(timer); timer = setTimeout(load, 300) }
    load()
    const onVisible = () => { if (document.visibilityState === 'visible') refresh() }
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', onVisible)
    const unsubscribe = subscribeToCatalog(refresh)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', onVisible)
      unsubscribe()
    }
  }, [load])
}

export function useProducts() {
  const [products, setProducts] = useState(() => getProducts())
  const [loading, setLoading] = useState(true)
  const load = useCallback(async () => {
    const list = await getProductsAsync()
    setProducts(list)
    setLoading(false)
  }, [])
  useLiveFetch(load)
  return { products, loading }
}

export function useCategories() {
  const [categories, setCategories] = useState(STATIC_CATEGORIES)
  const [loading, setLoading] = useState(true)
  const load = useCallback(async () => {
    const rows = await getCategoriesAsync()
    if (rows && rows.length > 0) setCategories(rows.map(normalizeCategory))
    setLoading(false)
  }, [])
  useLiveFetch(load)
  return { categories, loading }
}
