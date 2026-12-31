import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const configured = Boolean(url && key && !key.includes('YOUR_'))
export const supabase = configured ? createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
}) : null

export const money = value => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0
}).format(Number(value || 0))

export const imageUrl = path => {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  if (!supabase) return ''
  return supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl
}

export async function getCatalog() {
  if (!supabase) return { products: [], categories: [], allCategories: [], banners: [], allBanners: [], error: 'Add your Supabase publishable key in .env to connect the live catalogue.' }
  try {
    const [p,c,b] = await Promise.all([
      supabase.from('products').select('id,category_id,name,slug,sku,description,highlights,specifications,price,discount_price,stock,is_visible,is_featured,is_new,is_best_seller,created_at').eq('is_visible',true).order('created_at',{ascending:false}),
      supabase.from('categories').select('id,name,slug,position,is_visible,image_path').order('position'),
      supabase.from('banners').select('id,title,subtitle,image_path,video_url,cta_label,link,position,is_active,starts_at,ends_at').order('position')
    ])
    if (p.error) return { products: [], categories: c.data || [], banners: b.data || [], error: p.error.message }
    const products = p.data || []
    if (products.length) {
      // Optional seller label lookup. If the existing schema has no exposed relation, product browsing still works.
      try {
        const { data: sellerRows } = await supabase.from('supplier_products').select('product_id,suppliers(name)').in('product_id', products.map(x=>x.id))
        const sellerByProduct = {}
        ;(sellerRows || []).forEach(row => { const name = row.suppliers?.name; if (name) sellerByProduct[row.product_id] = name })
        products.forEach(product => { product.seller_name = sellerByProduct[product.id] || '' })
      } catch { /* Seller metadata is optional and must not block catalogue loading. */ }
    }
    if (products.length) {
      const { data: imgs } = await supabase.from('product_images').select('product_id,path,position').in('product_id',products.map(x=>x.id)).order('position')
      const byId = {}
      ;(imgs || []).forEach(x => (byId[x.product_id] ||= []).push(imageUrl(x.path)))
      products.forEach(x => x.images = byId[x.id] || [])
    }
    const now = Date.now()
    const allBanners = b.data || []
    const liveBanners = allBanners.filter(x => x.is_active !== false && (!x.starts_at || new Date(x.starts_at).getTime() <= now) && (!x.ends_at || new Date(x.ends_at).getTime() >= now))
    return { products, categories: (c.data || []).filter(x=>x.is_visible !== false), allCategories: c.data || [], banners: liveBanners, allBanners, error: c.error?.message || b.error?.message || null }
  } catch (error) {
    return { products: [], categories: [], allCategories: [], banners: [], allBanners: [], error: error?.message || 'Unable to connect to the marketplace. Please retry.' }
  }
}

export async function adminCheck(userId) {
  if (!supabase || !userId) return false
  const { data, error } = await supabase.from('admin_roles').select('user_id').eq('user_id',userId).maybeSingle()
  return !error && Boolean(data)
}
