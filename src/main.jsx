import { play } from './sound'
import SoundSettings from './SoundSettings'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, NavLink, Route, Routes, useNavigate, useParams, useSearchParams, useLocation } from 'react-router-dom'
import { Search, ShoppingBag, UserRound, Menu, X, Heart, Home as HomeIcon, Eye, EyeOff, ArrowRight, Star, ShieldCheck, Truck, RotateCcw, Plus, Minus, Trash2, SlidersHorizontal, ChevronDown, ChevronLeft, ChevronRight, Pause, Package, LayoutDashboard, LogOut, ImagePlus, Boxes, ClipboardList, Settings, MapPin, CheckCircle2, AlertCircle, Languages, Play, Sparkles, SearchCheck } from 'lucide-react'
import { supabase, configured, getCatalog, money, imageUrl, adminCheck } from './lib'
import './style.css'

const fallbackCategories = ['Electronics','Fashion','Home & Living','Beauty','Grocery','Accessories','Lifestyle']
const demoImages = {
  'Electronics':'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800',
  'Fashion':'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800',
  'Home & Living':'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800',
  'Beauty':'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800',
  'Grocery':'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800',
  'Accessories':'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
  'Lifestyle':'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=800'
}
function readStored(key,fallback){try{return JSON.parse(localStorage.getItem(key)||JSON.stringify(fallback))}catch{return fallback}}
function ScrollToTop(){const {pathname}=useLocation();useEffect(()=>{window.scrollTo(0,0)},[pathname]);return null}
function App(){
  const [catalog,setCatalog]=useState({products:[],categories:[],allCategories:[],banners:[],allBanners:[],error:null})
  const [loading,setLoading]=useState(true), [user,setUser]=useState(null), [isAdmin,setIsAdmin]=useState(false)
  const [cart,setCart]=useState(()=>readStored('pm-cart',[]))
  const [wish,setWish]=useState(()=>readStored('pm-wish',[]))
  const [menu,setMenu]=useState(false), [search,setSearch]=useState(''), [toast,setToast]=useState('')
  const [lang,setLang]=useState('EN')
  const refresh=async()=>{setLoading(true);try{const c=await getCatalog();setCatalog(c)}catch(e){setCatalog({products:[],categories:[],allCategories:[],banners:[],allBanners:[],error:e?.message||'Unable to load the marketplace.'})}finally{setLoading(false)}}
  useEffect(()=>{refresh();if(!supabase)return;supabase.auth.getSession().then(({data})=>setUser(data.session?.user||null));const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setUser(s?.user||null));return()=>subscription.unsubscribe()},[])
  useEffect(()=>{localStorage.setItem('pm-cart',JSON.stringify(cart))},[cart])
  useEffect(()=>{localStorage.setItem('pm-wish',JSON.stringify(wish))},[wish])
  useEffect(()=>{let alive=true;adminCheck(user?.id).then(v=>{if(alive)setIsAdmin(v)});return()=>{alive=false}},[user])
  const notify=t=>{setToast(t);setTimeout(()=>setToast(''),2600)}
  const add=(p)=>{if(p.stock!==null&&p.stock!==undefined&&p.stock!==''&&Number(p.stock)<=0)return;play('add');setCart(old=>{const found=old.find(x=>x.id===p.id);if(found)return old.map(x=>x.id===p.id?{...x,qty:Math.min(Number(p.stock||99),x.qty+1)}:x);return [...old,{id:p.id,name:p.name,price:Number(p.discount_price||p.price),image:p.images?.[0]||'',qty:1,stock:Number(p.stock||99)}]})}
  const quantity=(id,delta)=>{if(delta<0){setCart(old=>old.flatMap(x=>x.id===id?(x.qty<=1?[]:[{...x,qty:x.qty-1}]):[x]));return}setCart(old=>old.map(x=>x.id===id?{...x,qty:Math.min(Number(x.stock||99),x.qty+delta)}:x))}
  const remove=id=>(play('remove'),0)||setCart(old=>old.filter(x=>x.id!==id))
  const toggleWish=p=>(play('wish'),setWish)(old=>old.includes(p.id)?old.filter(x=>x!==p.id):[...old,p.id])
  const value={catalog,loading,user,isAdmin,cart,wish,menu,setMenu,search,setSearch,lang,setLang,notify,refresh,add,quantity,remove,toggleWish}
  return <BrowserRouter><ScrollToTop/><div className="app-shell">
    <Header {...value}/>
    <Routes>
      <Route path="/" element={<Home {...value}/>}/>
      <Route path="/products" element={<Products {...value}/>}/>
      <Route path="/product/:id" element={<ProductDetail {...value}/>}/>
      <Route path="/cart" element={<CartPage {...value}/>}/>
      <Route path="/wishlist" element={<Wishlist {...value}/>}/>
      <Route path="/account" element={<Account {...value}/>}/>
      <Route path="/checkout" element={<Checkout {...value}/>}/>
      <Route path="/orders" element={<Orders {...value}/>}/><Route path="/about" element={<InfoPage type="about"/>}/><Route path="/shipping" element={<InfoPage type="shipping"/>}/><Route path="/returns" element={<InfoPage type="returns"/>}/><Route path="/privacy" element={<InfoPage type="privacy"/>}/><Route path="/terms" element={<InfoPage type="terms"/>}/>
      <Route path="/admin/*" element={<Admin {...value}/>}/>
      <Route path="*" element={<Home {...value}/>}/>
    </Routes>
    <Footer/>
    <nav className="mobile-dock"><NavLink end to="/"><HomeIcon/>Home</NavLink><NavLink to="/products"><Search/>Explore</NavLink><NavLink to="/wishlist"><Heart/>Saved</NavLink><NavLink to="/cart"><ShoppingBag/>Bag{cart.length>0&&<b>{cart.reduce((a,x)=>a+x.qty,0)}</b>}</NavLink><NavLink to="/account"><UserRound/>Account</NavLink></nav>
    {toast&&<div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
  </div></BrowserRouter>
}
function HighlightMatch({text,query}){const q=query.trim();if(!q)return text;const escaped=q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const parts=String(text||'').split(new RegExp(`(${escaped})`,'ig'));return parts.map((part,i)=>part.toLowerCase()===q.toLowerCase()?<mark key={i}>{part}</mark>:part)}
function Header({cart,user,isAdmin,menu,setMenu,search,setSearch,notify,catalog}){
  const [showSearch,setShowSearch]=useState(false)
  const [hint,setHint]=useState(0)
  const [focused,setFocused]=useState(false)
  const navigate=useNavigate()
  const hints=['Search products...','Find your favourite items...','Search by product name or SKU...','Discover something new...']
  useEffect(()=>{const timer=setInterval(()=>setHint(v=>(v+1)%hints.length),2800);return()=>clearInterval(timer)},[])
  const matches=useMemo(()=>{
    const q=search.trim().toLowerCase()
    if(!q)return []
    return (catalog?.products||[]).filter(p=>`${p.name} ${p.sku||''} ${p.id} ${p.description||''} ${p.seller_name||''} ${catalog.categories.find(c=>c.id===p.category_id)?.name||''}`.toLowerCase().includes(q)).slice(0,5)
  },[search,catalog])
  const submit=e=>{e?.preventDefault();navigate(`/products?q=${encodeURIComponent(search.trim())}`);setShowSearch(false);setFocused(false);window.scrollTo({top:0,behavior:'smooth'})}
  const openProduct=id=>{navigate(`/product/${id}`);setShowSearch(false);setFocused(false);setSearch('');window.scrollTo({top:0,behavior:'smooth'})}
  return <>
    <header className="header"><div className="wrap header-inner">
      <button className="icon-btn menu-btn" onClick={()=>setMenu(!menu)} aria-label={menu?'Close menu':'Open menu'}>{menu?<X/>:<Menu/>}</button>
      <Link to="/" className="brand brand-mark brand-mark-icon" aria-label="PocketMarket home"><img src="/assets/logo/header-mark.png" alt="PocketMarket icon"/></Link>
      <div className="header-actions">
        <button className={`icon-btn search-toggle ${showSearch?'active':''}`} onClick={()=>setShowSearch(v=>!v)} aria-label={showSearch?'Close search':'Search products'} aria-expanded={showSearch}><Search/></button>
        <Link to="/cart" className="icon-btn cart-icon" aria-label="Cart"><ShoppingBag/>{cart.length>0&&<i>{cart.reduce((a,x)=>a+x.qty,0)}</i>}</Link>
      </div>
    </div></header>
    <div className={`search-panel ${showSearch?'open':''}`} aria-hidden={!showSearch}>
      <form className="wrap search-panel-inner" onSubmit={submit}>
        <Search size={20}/>
        <input value={search} onFocus={()=>setFocused(true)} onChange={e=>setSearch(e.target.value)} placeholder={hints[hint]} aria-label="Search products"/>
        {search&&<button type="button" className="search-clear" onClick={()=>setSearch('')} aria-label="Clear search"><X size={17}/></button>}
        <button className="search-submit" type="submit">Search <ArrowRight size={16}/></button>
      </form>
      {showSearch&&focused&&search.trim()&&<div className="wrap live-suggestions">
        {matches.length?matches.map(p=><button type="button" key={p.id} className="suggestion-item" onClick={()=>openProduct(p.id)}><span className="suggestion-thumb">{p.images?.[0]?<img src={p.images[0]} alt=""/>:<Package size={20}/>}</span><span><b><HighlightMatch text={p.name} query={search}/></b><small>{p.sku||'Product'} · {money(p.discount_price||p.price)}</small></span><ArrowRight size={16}/></button>):<div className="suggestion-empty"><Search size={18}/> No matching products found. Try another keyword.</div>}
        <button className="suggestion-all" type="button" onClick={submit}>View all search results <ArrowRight size={15}/></button>
      </div>}
      <div className="wrap search-hints"><span><Sparkles size={14}/> Popular searches</span>{['Electronics','Fashion','Home essentials'].map(x=><button key={x} onClick={()=>{setSearch(x);navigate(`/products?q=${encodeURIComponent(x)}`);setShowSearch(false)}}>{x}</button>)}</div>
    </div>
    {menu&&<><div className="scrim" onClick={()=>setMenu(false)}></div><aside className="drawer"><div className="drawer-head"><img src="/assets/logo/compact.png" alt="PocketMarket"/><button onClick={()=>setMenu(false)} aria-label="Close menu"><X/></button></div><Link onClick={()=>setMenu(false)} to="/">Home</Link><Link onClick={()=>setMenu(false)} to="/products">All products</Link><Link onClick={()=>setMenu(false)} to="/wishlist">Wishlist</Link><Link onClick={()=>setMenu(false)} to="/orders">My orders</Link><Link onClick={()=>setMenu(false)} to="/account">Account</Link>{isAdmin&&<Link onClick={()=>setMenu(false)} to="/admin">Admin dashboard</Link>}<div className="drawer-note"><ShieldCheck/> Secure online checkout · COD unavailable</div></aside></>}
  </>
}
function Home({catalog,loading,add,quantity,cart,toggleWish,wish,notify}){
  const {products,categories,banners,error}=catalog
  const used=new Set()
  const take=(predicate,limit=8)=>products.filter(p=>predicate(p)&&!used.has(p.id)).slice(0,limit).map(p=>(used.add(p.id),p))
  const featured=take(p=>p.is_featured,8)
  const bestSellers=take(p=>p.is_best_seller,8)
  const fresh=take(p=>p.is_new,8)
  const deals=take(p=>p.discount_price!=null&&Number(p.discount_price)>0&&Number(p.discount_price)<Number(p.price),8)
  const [recentIds]=useState(()=>readStored('pm-recently-viewed',[]))
  const recent=recentIds.map(id=>products.find(p=>p.id===id)).filter(Boolean).filter(p=>!used.has(p.id)).slice(0,8)
  return <main className="home-page">
    <section className="home-category-wrap wrap"><CategoryRail categories={categories}/></section>
    <HeroBanners banners={banners}/>
    <section className="trust-row wrap"><div><Truck/><span><b>Convenient delivery</b><small>Delivery information at checkout</small></span></div><div><ShieldCheck/><span><b>Secure shopping</b><small>Your account stays protected</small></span></div><div><RotateCcw/><span><b>Customer support</b><small>Help when you need it</small></span></div></section>
    <CategoryShowcase categories={categories}/>
    <ProductSection title="Featured products" kicker="HANDPICKED FOR YOU" items={featured} loading={loading} add={add} quantity={quantity} cart={cart} wish={wish} toggleWish={toggleWish}/>
    <ProductSection title="Best sellers" kicker="CUSTOMER FAVOURITES" items={bestSellers} loading={loading} add={add} quantity={quantity} cart={cart} wish={wish} toggleWish={toggleWish}/>
    {products.length>0&&<section className="promo wrap"><div><span className="eyebrow">DISCOVER POCKETMARKET</span><h2>Good finds.<br/>A simpler way to shop.</h2><p>Explore products from the PocketMarket catalogue.</p><Link to="/products" className="btn btn-light">Explore products <ArrowRight size={17}/></Link></div><div className="promo-orb"><ShoppingBag size={90}/></div></section>}
    <ProductSection title="New arrivals" kicker="JUST ADDED" items={fresh} loading={loading} add={add} quantity={quantity} cart={cart} wish={wish} toggleWish={toggleWish}/>
    <ProductSection title="Special offers" kicker="GREAT VALUE FINDS" items={deals} loading={loading} add={add} quantity={quantity} cart={cart} wish={wish} toggleWish={toggleWish}/>
    <ProductSection title="Recently viewed" kicker="PICK UP WHERE YOU LEFT OFF" items={recent} loading={false} add={add} quantity={quantity} cart={cart} wish={wish} toggleWish={toggleWish}/>
    {!loading&&error&&<div className="wrap notice"><AlertCircle size={18}/>{error}</div>}
    {!loading&&products.length===0&&<div className="wrap empty-catalog"><Package size={30}/><h3>Your marketplace is ready for its first products.</h3><p>Connect your admin account and add live products from the dashboard. No sample products are being shown as real inventory.</p></div>}
  </main>
}

function HeroBanners({banners=[]}){
  const fallback=[{id:'pm-unsplash-default',title:'Discover more. Shop with ease.',subtitle:'Explore everyday finds from the PocketMarket marketplace.',image_path:'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=2000&q=85',link:'/products',cta_label:'Explore products'}]
  const liveSlides=banners.filter(b=>b.title||b.subtitle||b.image_path||b.video_url)
  const slides=liveSlides.length?liveSlides:fallback
  const [active,setActive]=useState(0)
  const [paused,setPaused]=useState(false)
  const reduced=typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  useEffect(()=>{setActive(0)},[slides.length])
  useEffect(()=>{if(slides.length<2||reduced||paused)return;const t=setInterval(()=>setActive(v=>(v+1)%slides.length),6500);return()=>clearInterval(t)},[slides.length,reduced,paused])
  const b=slides[Math.min(active,slides.length-1)]
  const media=b.video_url?<video className="hero-media" src={b.video_url} poster={imageUrl(b.image_path)} autoPlay muted loop playsInline preload="metadata"/>:<img className="hero-media" src={imageUrl(b.image_path)} alt={b.title||'PocketMarket promotional banner'} fetchPriority="high"/>
  const target=b.link||'/products'
  const cta=target.startsWith('http')?<a className="btn btn-light" href={target} target="_blank" rel="noopener noreferrer">{b.cta_label||'Explore products'} <ArrowRight size={17}/></a>:<Link className="btn btn-light" to={target}>{b.cta_label||'Explore products'} <ArrowRight size={17}/></Link>
  return <section className="hero-banner wrap" aria-roledescription="carousel" aria-label="Promotions" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)}>
    <div className="hero-banner-media">{media}</div><div className="hero-banner-shade"/>
    <div className="hero-banner-copy" key={b.id||active}><span className="eyebrow"><i/> POCKETMARKET</span><h1>{b.title||'Discover more. Shop with ease.'}</h1>{b.subtitle&&<p>{b.subtitle}</p>}{cta}</div>
    {slides.length>1&&<div className="banner-controls"><button onClick={()=>setActive(v=>(v-1+slides.length)%slides.length)} aria-label="Previous banner"><ChevronLeft/></button><div>{slides.map((x,i)=><button key={x.id||i} className={i===active?'active':''} onClick={()=>setActive(i)} aria-label={`Show banner ${i+1}`}/>)}</div><button onClick={()=>setActive(v=>(v+1)%slides.length)} aria-label="Next banner"><ChevronRight/></button><button className="banner-pause" onClick={()=>setPaused(v=>!v)} aria-label={paused?'Play banner autoplay':'Pause banner autoplay'}>{paused?<Play size={15}/>:<Pause size={15}/>}</button></div>}
  </section>
}

function CategoryRail({categories=[]}){
  const navigate=useNavigate()
  const track=useRef(null)
  const [selected,setSelected]=useState('all')
  const list=[{id:'all',name:'All categories',slug:''},...categories.map(c=>({...c,slug:c.slug||c.name.toLowerCase().replaceAll(' ','-')}))]
  const choose=c=>{setSelected(c.id);navigate(c.id==='all'?'/products':`/products?category=${encodeURIComponent(c.slug)}`)}
  const scroll=direction=>track.current?.scrollBy({left:direction*260,behavior:'smooth'})
  return <div className="category-rail">
    <button className="rail-arrow rail-prev" onClick={()=>scroll(-1)} aria-label="Scroll categories left"><ChevronLeft size={17}/></button>
    <div className="category-track" ref={track}>{list.map(c=><button key={c.id} onClick={()=>choose(c)} className={`category-pill ${c.id===selected?'selected':''}`}><span className="category-dot">{c.image_path?<img src={imageUrl(c.image_path)} alt="" loading="lazy"/>:c.id==='all'?<Package size={17}/>:<img src={demoImages[c.name]||demoImages.Lifestyle} alt="" loading="lazy"/>}</span>{c.name}</button>)}</div>
    <button className="rail-arrow rail-next" onClick={()=>scroll(1)} aria-label="Scroll categories right"><ChevronRight size={17}/></button>
  </div>
}

function CategoryShowcase({categories=[]}){
  if(!categories.length)return null
  return <section className="section wrap category-showcase"><div className="section-head"><div><span className="eyebrow">FIND YOUR NEXT FAVOURITE</span><h2>Explore categories</h2></div><Link to="/products">View all <ArrowRight size={16}/></Link></div><div className="category-showcase-grid">{categories.slice(0,8).map(c=><Link key={c.id} to={`/products?category=${encodeURIComponent(c.slug||c.name.toLowerCase().replaceAll(' ','-'))}`} className="category-tile"><img src={c.image_path?imageUrl(c.image_path):(demoImages[c.name]||demoImages.Lifestyle)} alt={c.name} loading="lazy"/><span>{c.name}</span><i><ArrowRight size={16}/></i></Link>)}</div></section>
}

function ProductSection({title,kicker,items,loading,add,quantity,cart,wish,toggleWish}){
  if(!loading&&!items?.length)return null
  return <section className="section wrap"><div className="section-head"><div><span className="eyebrow">{kicker}</span><h2>{title}</h2></div><Link to="/products">Shop all <ArrowRight size={16}/></Link></div><div className="product-grid">{loading?[1,2,3,4].map(x=><div className="skeleton" key={x}/>):items.slice(0,8).map(p=><ProductCard key={p.id} p={p} add={add} quantity={quantity} cart={cart} wish={wish} toggleWish={toggleWish}/>)}</div></section>
}
function ProductCard({p,add,quantity,cart=[],wish,toggleWish}){
  const img=p.images?.[0]||''
  const inCart=cart.find(x=>x.id===p.id)
  const stockKnown=p.stock!==null&&p.stock!==undefined&&p.stock!==''
  const stockCount=stockKnown?Number(p.stock):null
  const soldOut=stockKnown&&Number.isFinite(stockCount)&&stockCount<=0
  return <article className="product-card"><Link to={`/product/${p.id}`} className="product-image">{img?<img src={img} alt={p.name} loading="lazy"/>:<div className="no-image"><Package size={38}/><small>POCKETMARKET</small></div>}{p.is_new&&<label className="tag">NEW</label>}{p.discount_price&&Number(p.discount_price)<Number(p.price)&&<label className="sale-tag">OFFER</label>}</Link><button className={`wish-btn ${wish.includes(p.id)?'selected':''}`} onClick={()=>toggleWish(p)} aria-label={wish.includes(p.id)?`Remove ${p.name} from wishlist`:`Add ${p.name} to wishlist`}><Heart size={18} fill={wish.includes(p.id)?'currentColor':'none'}/></button><div className="product-info"><Link to={`/product/${p.id}`}><h3>{p.name}</h3></Link><div className="price-row"><b>{money(p.discount_price||p.price)}</b>{p.discount_price&&Number(p.discount_price)<Number(p.price)&&<del>{money(p.price)}</del>}</div><div className="product-foot"><small className={soldOut?'stock-out':''}>{soldOut?'Out of stock':stockKnown&&stockCount<=5?`Only ${p.stock} left`:stockKnown?'In stock':'Availability varies'}</small>{inCart?<div className="inline-quantity" aria-label={`Quantity of ${p.name} in cart`}><button onClick={()=>quantity(p.id,-1)} aria-label="Decrease quantity"><Minus size={15}/></button><b>{inCart.qty}</b><button onClick={()=>quantity(p.id,1)} disabled={stockKnown&&inCart.qty>=stockCount} aria-label="Increase quantity"><Plus size={15}/></button></div>:<button disabled={soldOut} onClick={()=>add(p)} className="add-btn"><Plus size={16}/> Add</button>}</div></div></article>
}
function Products({catalog,loading,add,wish,toggleWish}){
  const [params,setParams]=useSearchParams(), [sort,setSort]=useState('featured'),[max,setMax]=useState(100000)
  const q=(params.get('q')||'').toLowerCase(), cat=params.get('category')||''
  let list=catalog.products.filter(p=>(!q||`${p.name} ${p.sku} ${p.description||''}`.toLowerCase().includes(q))&&(!cat||catalog.categories.find(c=>c.id===p.category_id)?.slug===cat)&&Number(p.discount_price||p.price)<=max)
  list=[...list].sort((a,b)=>sort==='low'?a.price-b.price:sort==='high'?b.price-a.price:sort==='new'?new Date(b.created_at)-new Date(a.created_at):Number(b.is_featured)-Number(a.is_featured))
  return <main className="wrap page"><div className="breadcrumbs"><Link to="/">Home</Link> / Explore</div><div className="page-title"><div><span className="eyebrow">THE POCKETMARKET COLLECTION</span><h1>Explore products</h1><p>Find something useful for every day.</p></div><span className="count-pill">{list.length} items</span></div><div className="filters"><div><SlidersHorizontal size={17}/> Refine your search</div><select value={cat} onChange={e=>setParams(e.target.value?{category:e.target.value}:{})}><option value="">All categories</option>{catalog.categories.map(c=><option value={c.slug} key={c.id}>{c.name}</option>)}</select><select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured first</option><option value="new">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div>{loading?<div className="product-grid">{[1,2,3,4].map(x=><div className="skeleton" key={x}/>)}</div>:list.length?<div className="product-grid">{list.map(p=><ProductCard key={p.id} p={p} add={add} wish={wish} toggleWish={toggleWish}/>)}</div>:<div className="empty-state"><Package/><h3>No products found</h3><p>Try another search or category. New catalogue items appear here when added by the admin.</p><Link className="btn btn-primary" to="/products">Clear filters</Link></div>}</main>
}
function ProductDetail({catalog,add,wish,toggleWish}){
  const {id}=useParams(),p=catalog.products.find(x=>x.id===id),[photo,setPhoto]=useState(0)
  useEffect(()=>{if(!p?.id)return;const previous=readStored('pm-recently-viewed',[]);const next=[p.id,...previous.filter(x=>x!==p.id)].slice(0,12);localStorage.setItem('pm-recently-viewed',JSON.stringify(next))},[p?.id])
  if(!p)return <main className="wrap page"><div className="empty-state"><Package/><h2>Product not found</h2><Link to="/products" className="btn btn-primary">Browse products</Link></div></main>
  return <main className="wrap page"><div className="breadcrumbs"><Link to="/">Home</Link> / <Link to="/products">Products</Link> / {p.name}</div><div className="detail-layout"><div className="detail-gallery"><div className="detail-main">{p.images?.[photo]?<img src={p.images[photo]} alt={p.name}/>:<div className="no-image"><Package size={56}/></div>}</div><div className="thumbs">{(p.images||[]).map((x,i)=><button className={photo===i?'active':''} onClick={()=>setPhoto(i)} key={x}><img src={x}/></button>)}</div></div><div className="detail-copy"><span className="eyebrow">POCKETMARKET FIND</span><h1>{p.name}</h1><div className="price-row detail-price"><b>{money(p.discount_price||p.price)}</b>{p.discount_price&&<del>{money(p.price)}</del>}</div><p>{p.description||'A useful everyday pick from PocketMarket.'}</p><div className="stock-line">{p.stock===null||p.stock===undefined||p.stock===''?<><CheckCircle2/> Availability confirmed at checkout</>:Number(p.stock)>0?<><CheckCircle2/> In stock · {p.stock} available</>:<><AlertCircle/> Currently unavailable</>}</div><div className="detail-actions"><button disabled={p.stock!==null&&p.stock!==undefined&&p.stock!==''&&Number(p.stock)<=0} className="btn btn-primary" onClick={()=>add(p)}><ShoppingBag size={18}/> Add to bag</button><button className="btn btn-outline" onClick={()=>toggleWish(p)}><Heart fill={wish.includes(p.id)?'currentColor':'none'}/> {wish.includes(p.id)?'Saved':'Save'}</button></div><div className="detail-perks"><span><Truck/> Surat local delivery</span><span><ShieldCheck/> Secure online payment</span></div>{p.highlights?.length>0&&<div className="detail-list"><h3>Highlights</h3>{p.highlights.map((h,i)=><p key={i}>✓ {h}</p>)}</div>}</div></div></main>
}
function CartPage({cart,quantity,remove}){
  const subtotal=cart.reduce((a,x)=>a+x.price*x.qty,0)
  return <main className="wrap page"><div className="breadcrumbs"><Link to="/">Home</Link> / Your bag</div><div className="page-title"><div><span className="eyebrow">READY WHEN YOU ARE</span><h1>Your shopping bag</h1></div><span className="count-pill">{cart.reduce((a,x)=>a+x.qty,0)} items</span></div>{cart.length?<div className="cart-layout"><div className="cart-list">{cart.map(x=><div className="cart-item" key={x.id}><div className="cart-thumb">{x.image?<img src={x.image}/>:<Package/>}</div><div className="cart-desc"><b>{x.name}</b><small>{money(x.price)} each</small><div className="qty"><button onClick={()=>quantity(x.id,-1)}><Minus size={14}/></button><b>{x.qty}</b><button onClick={()=>quantity(x.id,1)}><Plus size={14}/></button></div></div><strong>{money(x.price*x.qty)}</strong><button className="remove-btn" onClick={()=>remove(x.id)}><Trash2 size={17}/></button></div>)}</div><aside className="summary"><h3>Order summary</h3><div><span>Subtotal</span><b>{money(subtotal)}</b></div><div><span>Delivery</span><small>Calculated at checkout</small></div><div className="summary-total"><span>Estimated total</span><b>{money(subtotal)}</b></div><p><ShieldCheck size={15}/> Online payment only. Cash on delivery is unavailable.</p><Link to="/checkout" className="btn btn-primary full">Continue to checkout <ArrowRight size={17}/></Link></aside></div>:<div className="empty-state"><ShoppingBag/><h3>Your bag is waiting</h3><p>Discover something you need and add it here.</p><Link to="/products" className="btn btn-primary">Explore products</Link></div>}</main>
}
function Wishlist({catalog,wish,toggleWish,add}){
  const list=catalog.products.filter(p=>wish.includes(p.id))
  return <main className="wrap page"><div className="page-title"><div><span className="eyebrow">SAVED FOR LATER</span><h1>Your wishlist</h1></div></div>{list.length?<div className="product-grid">{list.map(p=><ProductCard p={p} key={p.id} add={add} wish={wish} toggleWish={toggleWish}/>)}</div>:<div className="empty-state"><Heart/><h3>No saved products yet</h3><p>Tap the heart on a product to keep it close.</p><Link to="/products" className="btn btn-primary">Find favourites</Link></div>}</main>
}
function Account({user,notify}){
  const [mode,setMode]=useState('login'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[name,setName]=useState(''),[busy,setBusy]=useState(false),[showPassword,setShowPassword]=useState(false)
  const submit=async e=>{e.preventDefault();if(!supabase)return notify('Configure Supabase in .env first');setBusy(true);let result;if(mode==='signup')result=await supabase.auth.signUp({email,password,options:{data:{full_name:name}}});else if(mode==='reset')result=await supabase.auth.resetPasswordForEmail(email,{redirectTo:location.origin+'/account'});else result=await supabase.auth.signInWithPassword({email,password});setBusy(false);if(!result.error&&mode!=='reset')play('success');notify(result.error?.message||(mode==='signup'?'Check your email to confirm your account.':mode==='reset'?'If the account exists, a reset email has been sent.':'Welcome back.'));if(!result.error&&mode==='login')location.href='/account'}
  const google=async()=>{if(!supabase)return notify('Configure Supabase before using Google sign-in.');setBusy(true);const {error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:`${location.origin}/account`}});if(error){setBusy(false);notify(error.message)}}
  const logout=async()=>{await supabase?.auth.signOut();notify('Signed out')}
  return <main className="wrap page"><div className="auth-wrap"><div className="auth-aside"><img className="auth-logo" src="/assets/logo/light-background.png" alt="PocketMarket"/><span className="eyebrow">YOUR POCKET, YOUR PICKS</span><h1>Good things<br/><em>start here.</em></h1><p>Sign in to keep your saved items and orders together.</p><div className="auth-seal"><ShieldCheck size={25}/> Private, secure account access</div></div><div className="auth-card">{user?<><span className="eyebrow">ACCOUNT CONNECTED</span><h2>Welcome back</h2><p>{user.email}</p><div className="account-links"><Link to="/orders">My orders <ArrowRight/></Link><Link to="/wishlist">Wishlist <ArrowRight/></Link></div><button className="btn btn-outline full" onClick={logout}><LogOut size={17}/> Sign out</button></>:<><span className="eyebrow">POCKETMARKET ACCOUNT</span><h2>{mode==='login'?'Sign in':mode==='signup'?'Create account':'Reset password'}</h2><p>Guest browsing is always welcome.</p><form onSubmit={submit} className="form">{mode==='signup'&&<label>Full name<input value={name} onChange={e=>setName(e.target.value)} required/></label>}<label>Email address<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label>{mode!=='reset'&&<label>Password<div className="password-field"><input type={showPassword?'text':'password'} autoComplete={mode==='signup'?'new-password':'current-password'} minLength="6" value={password} onChange={e=>setPassword(e.target.value)} required/><button type="button" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?'Hide password':'Show password'}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></label>}<button disabled={busy} className="btn btn-primary full">{busy?'Please wait…':mode==='login'?'Sign in':mode==='signup'?'Create account':'Send reset link'}</button></form>{mode!=='reset'&&<><div className="auth-divider"><span>or continue with</span></div><button disabled={busy} className="btn btn-outline full google-btn" onClick={google}><span className="google-mark">G</span> Continue with Google</button></>}<div className="auth-switch">{mode!=='login'&&<button onClick={()=>setMode('login')}>Sign in</button>}{mode!=='signup'&&<button onClick={()=>setMode('signup')}>Create account</button>}{mode==='login'&&<button onClick={()=>setMode('reset')}>Forgot password?</button>}</div></>}</div></div><SoundSettings/></main>
}
function Checkout({cart,user,notify}){
  const [form,setForm]=useState({name:user?.user_metadata?.full_name||'',email:user?.email||'',phone:'',line1:'',city:'Surat',state:'Gujarat',pincode:''}),[busy,setBusy]=useState(false)
  const total=cart.reduce((a,x)=>a+x.price*x.qty,0)
  const submit=async e=>{e.preventDefault();if(!cart.length)return notify('Your bag is empty');if(!supabase)return notify('Connect Supabase before checkout');if(!user)return notify('Sign in is required for order placement in the current backend');setBusy(true);const {data,error}=await supabase.functions.invoke('create-order',{body:{customer:form,items:cart.map(x=>({product_id:x.id,quantity:x.qty})),payment_method:'online'}});setBusy(false);if(error||!data?.ok)return notify(data?.error||error?.message||'Order service is not configured. No order was placed.');play('success');notify('Order created. Continue with the payment provider.');}
  return <main className="wrap page"><div className="page-title"><div><span className="eyebrow">ALMOST THERE</span><h1>Checkout</h1><p>Secure online payment only. COD is disabled.</p></div></div><div className="cart-layout"><form className="checkout-form" onSubmit={submit}><h2>Delivery details</h2>{[['name','Full name'],['email','Email'],['phone','Mobile number'],['line1','Address'],['city','City'],['state','State'],['pincode','PIN code']].map(([k,label])=><label key={k}>{label}<input required value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></label>)}<div className="payment-note"><ShieldCheck/> Online payment will be enabled after gateway credentials and server verification are configured. No payment is simulated.</div><button disabled={busy||!cart.length} className="btn btn-primary full">{busy?'Preparing…':'Continue to secure payment'}</button></form><aside className="summary"><h3>Order summary</h3>{cart.map(x=><div key={x.id}><span>{x.name} × {x.qty}</span><b>{money(x.price*x.qty)}</b></div>)}<div className="summary-total"><span>Subtotal</span><b>{money(total)}</b></div><small>Delivery fee will be determined by the server using the delivery zone.</small></aside></div></main>
}
function Orders({user}){
  const [orders,setOrders]=useState([]),[err,setErr]=useState(''),[trackingId,setTrackingId]=useState(''),[tracked,setTracked]=useState(null),[busy,setBusy]=useState(false)
  const stages=['order_placed','order_confirmed','processing','packed','shipped','out_for_delivery','delivered']
  const labels=['Order Placed','Order Confirmed','Processing','Packed','Shipped','Out for Delivery','Delivered']
  const load=async()=>{if(!user||!supabase)return;setBusy(true);const {data,error}=await supabase.from('orders').select('id,order_number,total,status,created_at,order_items(name,quantity,unit_price),shipments(courier,tracking_no,status)').order('created_at',{ascending:false});setOrders(data||[]);setErr(error?.message||'');setBusy(false)}
  useEffect(()=>{load()},[user?.id])
  const track=()=>{const value=trackingId.trim().replace(/^#/,'').toUpperCase();const found=orders.find(o=>(o.order_number||'').replace(/^#/,'').toUpperCase()===value||o.id===trackingId.trim());setTracked(found||{notFound:true})}
  return <main className="wrap page"><div className="page-title"><div><span className="eyebrow">YOUR PURCHASES</span><h1>My orders</h1><p>Review your purchases and follow their progress.</p></div></div>{!user?<div className="empty-state"><UserRound/><h3>Sign in to view your orders</h3><Link to="/account" className="btn btn-primary">Sign in</Link></div>:<><section className="track-panel"><div><span className="eyebrow">ORDER STATUS</span><h2>Track Your Order</h2><p>Enter the order number shown in your order confirmation.</p></div><div className="track-input"><input value={trackingId} onChange={e=>setTrackingId(e.target.value)} placeholder="#PM01-000001" aria-label="Order ID"/><button className="btn btn-primary" onClick={track} disabled={!trackingId.trim()}>Track order</button></div>{tracked&&<div className={`track-result ${tracked.notFound?'error':''}`}>{tracked.notFound?<p>Order not found in your account. Check the ID and try again.</p>:<><b>{tracked.order_number||tracked.id}</b><span className="status">{String(tracked.status).replaceAll('_',' ')}</span><p>Placed {new Date(tracked.created_at).toLocaleDateString('en-IN')} · {money(tracked.total)}</p>{tracked.shipments?.[0]?.tracking_no&&<p>Tracking reference: {tracked.shipments[0].tracking_no} · {tracked.shipments[0].courier||'Courier'}</p>}{['cancelled','returned','refunded'].includes(tracked.status)?<div className="terminal-status">{tracked.status.replaceAll('_',' ')}</div>:<div className="tracking-timeline">{stages.map((s,i)=>{const normalized=({pending_payment:'order_placed',paid:'order_confirmed',purchased:'processing'}[tracked.status]||tracked.status);const current=stages.indexOf(normalized);const done=current>=i;return <div className={`tracking-step ${done?'done':''} ${normalized===s?'current':''}`} key={s}><i>{done?'✓':i+1}</i><span>{labels[i]}</span></div>})}</div>}</>}</div>}</section>{err?<div className="notice">{err}</div>:busy?<div className="skeleton"/>:orders.length?<div className="order-list">{orders.map(o=><article className="order-card" key={o.id}><div><small>ORDER · {o.order_number||o.id}</small><h3>{money(o.total)}</h3><p>{new Date(o.created_at).toLocaleDateString('en-IN')} · {String(o.status).replaceAll('_',' ')}</p></div><span className="status">{String(o.status).replaceAll('_',' ')}</span></article>)}</div>:<div className="empty-state"><Package/><h3>No orders yet</h3><p>Your order history will appear here.</p><Link to="/products" className="btn btn-primary">Explore products</Link></div>}</>}</main>
}
function Admin({user,isAdmin,catalog,refresh,notify}){
  const [tab,setTab]=useState('overview'),[orders,setOrders]=useState([]),[suppliers,setSuppliers]=useState([]),[busy,setBusy]=useState(false)
  const [form,setForm]=useState({name:'',slug:'',sku:'',price:'',stock:'0',description:'',category_id:''}),[file,setFile]=useState(null)
  useEffect(()=>{if(!isAdmin||!supabase)return;if(tab==='orders')supabase.from('orders').select('id,order_number,customer_name,email,phone,total,status,created_at').order('created_at',{ascending:false}).then(({data})=>setOrders(data||[]));if(tab==='suppliers')supabase.from('suppliers').select('id,name,phone,notes').then(({data})=>setSuppliers(data||[]))},[tab,isAdmin])
  if(!user)return <main className="wrap page"><div className="empty-state"><ShieldCheck/><h2>Admin sign-in required</h2><Link to="/account" className="btn btn-primary">Sign in</Link></div></main>
  if(!isAdmin)return <main className="wrap page"><div className="empty-state"><ShieldCheck/><h2>Admin access not granted</h2><p>This account is not present in the protected admin_roles table.</p></div></main>
  const saveProduct=async e=>{e.preventDefault();setBusy(true);const slug=form.slug||form.name.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');const payload={...form,slug,price:Number(form.price),stock:Number(form.stock),is_visible:true};delete payload.slug;let {data,error}=await supabase.from('products').insert(payload).select('id').single();if(!error&&file&&data?.id){const path=`${data.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;const up=await supabase.storage.from('product-images').upload(path,file,{contentType:file.type});if(!up.error)await supabase.from('product_images').insert({product_id:data.id,path,position:0});else error=up.error}setBusy(false);notify(error?.message||'Product saved');if(!error){setForm({name:'',slug:'',sku:'',price:'',stock:'0',description:'',category_id:''});setFile(null);refresh()}}
  const updateStatus=async(id,status)=>{const {error}=await supabase.from('orders').update({status}).eq('id',id);notify(error?.message||'Order status updated');if(!error)setOrders(o=>o.map(x=>x.id===id?{...x,status}:x))}
  return <main className="wrap page admin-page"><div className="admin-title"><div><span className="eyebrow">POCKETMARKET CONTROL ROOM</span><h1>Admin dashboard</h1></div><span className="admin-verified"><ShieldCheck/> Verified admin</span></div><div className="admin-layout"><aside className="admin-nav">{[['overview',LayoutDashboard,'Overview'],['products',Package,'Products'],['categories',Boxes,'Categories'],['orders',ClipboardList,'Orders'],['customers',UserRound,'Customers'],['suppliers',Boxes,'Private suppliers'],['banners',ImagePlus,'Banners'],['settings',Settings,'Settings']].map(([k,I,t])=><button className={tab===k?'active':''} onClick={()=>setTab(k)} key={k}><I size={17}/>{t}</button>)}</aside><div className="admin-content">
  {tab==='overview'&&<><div className="metric-grid"><div><small>Products</small><b>{catalog.products.length}</b></div><div><small>Categories</small><b>{catalog.categories.length}</b></div><div><small>Orders loaded</small><b>—</b></div><div><small>Revenue</small><b>—</b></div></div><div className="admin-panel"><h2>Store overview</h2><p>Live product and category totals are read from your connected Supabase database. Revenue and order totals are intentionally not fabricated.</p><button className="btn btn-outline" onClick={refresh}>Refresh catalogue</button></div></>}
  {tab==='products'&&<><div className="admin-panel"><h2>Add a product</h2><form className="form admin-form" onSubmit={saveProduct}><label>Product name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>SKU<input required value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})}/></label><label>Category<select required value={form.category_id} onChange={e=>setForm({...form,category_id:e.target.value})}><option value="">Choose category</option>{catalog.categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Price (₹)<input type="number" min="0" step=".01" required value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/></label><label>Stock<input type="number" min="0" required value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})}/></label><label className="span-two">Description<textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><label className="span-two">Product image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>setFile(e.target.files?.[0]||null)}/></label><button disabled={busy} className="btn btn-primary">{busy?'Saving…':'Save product'}</button></form></div><div className="admin-panel"><h2>Current products ({catalog.products.length})</h2>{catalog.products.map(p=><div className="admin-row" key={p.id}><span>{p.name}<small>{p.sku}</small></span><b>{money(p.price)}</b><span>{p.stock} stock</span></div>)}</div></>}
  {tab==='categories'&&<CategoryManager catalog={catalog} refresh={refresh} notify={notify}/>}
  {tab==='orders'&&<div className="admin-panel"><h2>Order management</h2>{orders.map(o=><div className="admin-row order-admin" key={o.id}><span><b>{o.customer_name}</b><small>{o.email} · {o.order_number||o.id}</small></span><b>{money(o.total)}</b><select value={o.status} onChange={e=>updateStatus(o.id,e.target.value)}>{['pending_payment','paid','purchased','processing','packed','shipped','out_for_delivery','delivered','cancelled','returned','refunded'].map(s=><option key={s}>{s}</option>)}</select></div>)}{!orders.length&&<p>No orders found in the current database.</p>}</div>}
  {tab==='customers'&&<div className="admin-panel"><h2>Customer access</h2><p>Customer profiles are protected by RLS. Customer listing and cross-customer history are not exposed by the current schema policies, so this section does not bypass them.</p></div>}
  {tab==='suppliers'&&<div className="admin-panel"><h2>Private supplier records</h2><p className="private-note"><ShieldCheck/> Admin-only supplier details. These queries run only after protected admin role verification and remain governed by database RLS.</p>{suppliers.map(s=><div className="admin-row" key={s.id}><span><b>{s.name}</b><small>{s.phone||'No phone'} · {s.notes||'No notes'}</small></span></div>)}{!suppliers.length&&<p>No supplier records available.</p>}</div>}
  {tab==='banners'&&<BannerManager catalog={catalog} refresh={refresh} notify={notify}/>}
  {tab==='settings'&&<div className="admin-panel"><h2>Store settings</h2><p>Public settings are read from <code>store_settings</code>. Updates are intentionally not offered until each setting's expected JSON structure is confirmed.</p><div className="settings-list"><span>Store brand <b>POCKETMARKET</b></span><span>Delivery origin <b>Surat, Gujarat</b></span><span>Payment mode <b>Online only</b></span><span>Cash on delivery <b>Disabled</b></span></div></div>}
  </div></div></main>
}
function CategoryManager({catalog,refresh,notify}){
  const [name,setName]=useState(''),[position,setPosition]=useState('0'),[file,setFile]=useState(null),[busy,setBusy]=useState(false)
  const save=async e=>{e.preventDefault();if(!supabase)return;setBusy(true);const slug=name.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');const {data,error}=await supabase.from('categories').insert({name:name.trim(),slug,position:Number(position),is_visible:true}).select('id').single();let finalError=error;if(!error&&file&&data?.id){const path=`categories/${data.id}-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;const up=await supabase.storage.from('product-images').upload(path,file,{contentType:file.type});if(up.error)finalError=up.error;else{const updated=await supabase.from('categories').update({image_path:path}).eq('id',data.id);finalError=updated.error}}setBusy(false);notify(finalError?.message||'Category saved');if(!finalError){setName('');setPosition('0');setFile(null);refresh()}}
  const toggle=async c=>{const {error}=await supabase.from('categories').update({is_visible:!c.is_visible}).eq('id',c.id);notify(error?.message||'Category updated');if(!error)refresh()}
  return <div className="admin-panel"><h2>Category management</h2><p>Add categories and upload category artwork. Existing category records are preserved.</p><form className="form admin-form" onSubmit={save}><label>Category name<input required value={name} onChange={e=>setName(e.target.value)}/></label><label>Display order<input type="number" value={position} onChange={e=>setPosition(e.target.value)}/></label><label className="span-two">Category image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>setFile(e.target.files?.[0]||null)}/></label><button className="btn btn-primary" disabled={busy}>{busy?'Saving…':'Add category'}</button></form><h3 className="banner-list-title">Existing categories</h3>{(catalog.allCategories||catalog.categories).map(c=><div className="admin-row" key={c.id}><span><b>{c.name}</b><small>{c.slug||'No slug'}</small></span><span>{c.is_visible===false?'Hidden':'Visible'}</span><button className="btn btn-outline" onClick={()=>toggle(c)}>{c.is_visible===false?'Show':'Hide'}</button></div>)}</div>
}
function BannerManager({catalog,refresh,notify}){
  const [form,setForm]=useState({title:'',subtitle:'',link:'/products',cta_label:'Explore collection',position:'0',video_url:'',starts_at:'',ends_at:'',is_active:true})
  const [file,setFile]=useState(null),[busy,setBusy]=useState(false),[editId,setEditId]=useState(null)
  const save=async e=>{e.preventDefault();if(!supabase)return;setBusy(true);let image_path=null
    let video_url=form.video_url||null
    if(file){const path=`banners/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;const up=await supabase.storage.from('product-images').upload(path,file,{contentType:file.type,upsert:false});if(up.error){setBusy(false);notify(up.error.message);return}const publicUrl=supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl;if(file.type.startsWith('video/'))video_url=publicUrl;else image_path=path}
    const payload={title:form.title,subtitle:form.subtitle,link:form.link,cta_label:form.cta_label,position:Number(form.position),is_active:form.is_active,starts_at:form.starts_at||null,ends_at:form.ends_at||null,...(image_path?{image_path}:{}),...(video_url?{video_url}:{})}
    const query=editId?supabase.from('banners').update(payload).eq('id',editId):supabase.from('banners').insert(payload);const {error}=await query;setBusy(false);notify(error?.message||(editId?'Banner updated':'Banner saved'));if(!error){setForm({title:'',subtitle:'',link:'/products',cta_label:'Explore collection',position:'0',video_url:'',starts_at:'',ends_at:'',is_active:true});setFile(null);setEditId(null);refresh()}
  }
  const remove=async id=>{if(!confirm('Delete this banner?'))return;const {error}=await supabase.from('banners').delete().eq('id',id);notify(error?.message||'Banner deleted');if(!error)refresh()}
  return <div className="admin-panel"><h2>Homepage banner manager</h2><p>Upload an image or add a hosted video URL. Manage the banner title, message, button text and destination from here.</p><form className="form admin-form" onSubmit={save}><label>Banner title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><label>Subtitle<input value={form.subtitle} onChange={e=>setForm({...form,subtitle:e.target.value})}/></label><label>Button label<input value={form.cta_label} onChange={e=>setForm({...form,cta_label:e.target.value})}/></label><label>Button destination URL<input value={form.link} onChange={e=>setForm({...form,link:e.target.value})}/></label><label>Display order<input type="number" value={form.position} onChange={e=>setForm({...form,position:e.target.value})}/></label><label>Visible from<input type="datetime-local" value={form.starts_at} onChange={e=>setForm({...form,starts_at:e.target.value})}/></label><label>Visible until<input type="datetime-local" value={form.ends_at} onChange={e=>setForm({...form,ends_at:e.target.value})}/></label><label className="banner-active-check"><input type="checkbox" checked={form.is_active} onChange={e=>setForm({...form,is_active:e.target.checked})}/> Active</label><label>Banner image or video file<input type="file" accept="image/png,image/jpeg,image/webp,video/mp4,video/webm" onChange={e=>setFile(e.target.files?.[0]||null)}/></label><label className="span-two">Hosted video URL (optional)<input value={form.video_url} onChange={e=>setForm({...form,video_url:e.target.value})} placeholder="https://…/banner.mp4"/></label><div className="banner-form-actions"><button className="btn btn-primary" disabled={busy}>{busy?'Saving…':editId?'Update banner':'Save banner'}</button>{editId&&<button type="button" className="btn btn-outline" onClick={()=>{setEditId(null);setForm({title:'',subtitle:'',link:'/products',cta_label:'Explore collection',position:'0',video_url:'',starts_at:'',ends_at:'',is_active:true});setFile(null)}}>Cancel edit</button>}</div></form><h2 className="banner-list-title">Current banners</h2>{(catalog.allBanners||catalog.banners||[]).map(b=><div className="admin-row" key={b.id}><span><b>{b.title}</b><small>{b.subtitle||b.link}</small></span><span>Position {b.position} · {b.is_active===false?'Disabled':'Active'}</span><div className="banner-row-actions"><button className="btn btn-outline" onClick={async()=>{const {error}=await supabase.from('banners').update({is_active:b.is_active===false}).eq('id',b.id);notify(error?.message||(b.is_active===false?'Banner enabled':'Banner disabled'));if(!error)refresh()}}>{b.is_active===false?'Enable':'Disable'}</button><button className="btn btn-outline" onClick={()=>{setEditId(b.id);setForm({title:b.title||'',subtitle:b.subtitle||'',link:b.link||'/products',cta_label:b.cta_label||'Explore collection',position:String(b.position??0),video_url:b.video_url||'',starts_at:b.starts_at?new Date(b.starts_at).toISOString().slice(0,16):'',ends_at:b.ends_at?new Date(b.ends_at).toISOString().slice(0,16):'',is_active:b.is_active!==false});setFile(null)}}>Edit</button><button className="btn btn-outline" onClick={()=>remove(b.id)}>Delete</button></div></div>)}{!(catalog.allBanners||catalog.banners||[]).length&&<p>No banners found.</p>}</div>
}
function InfoPage({type}){
  const content={
    about:['About PocketMarket','PocketMarket brings useful everyday products together in one convenient online marketplace. Browse the live catalogue and contact support if you need help.'],
    shipping:['Shipping policy','Shipping availability, delivery timelines and charges are confirmed during checkout based on the delivery address and service availability.'],
    returns:['Return & refund policy','Return eligibility, timelines and refund processing depend on the product and the applicable order terms. Contact customer support with your order reference for assistance.'],
    privacy:['Privacy policy','PocketMarket uses account and order information to provide marketplace services. Access to customer order information is restricted by authentication and database access policies.'],
    terms:['Terms & conditions','Use of PocketMarket is subject to applicable laws and the terms shown for each product and order. Product availability, pricing and delivery details may change.']
  }
  const [title,body]=content[type]||content.about
  return <main className="wrap page"><div className="breadcrumbs"><Link to="/">Home</Link> / {title}</div><section className="info-page"><span className="eyebrow">POCKETMARKET INFORMATION</span><h1>{title}</h1><p>{body}</p><p>For assistance, email <a href="mailto:insighterfarhan@gmail.com">insighterfarhan@gmail.com</a> or call <a href="tel:8849668317">8849668317</a>.</p></section></main>
}
function Footer(){
  const [open,setOpen]=useState('')
  const sections=[
    {id:'explore',title:'Explore',items:[['All products','/products'],['Wishlist','/wishlist'],['Track orders','/orders'],['About us','/about']]},
    {id:'support',title:'Customer support',items:[['Contact support','mailto:insighterfarhan@gmail.com'],['My account','/account'],['Shipping policy','/shipping'],['Return & refund policy','/returns'],['Privacy policy','/privacy'],['Terms & conditions','/terms']]},
    {id:'contact',title:'Contact us',items:[['Call: 8849668317','tel:8849668317'],['Email: insighterfarhan@gmail.com','mailto:insighterfarhan@gmail.com']]}
  ]
  return <footer className="footer"><div className="wrap footer-main"><div className="footer-brand"><img src="/assets/logo/footer-logo.png" alt="PocketMarket logo"/><div><b>Everything You Need, In One Pocket.</b><small>Made for everyday discoveries in India.</small></div></div><div className="footer-accordions">{sections.map(section=><section className={`footer-accordion ${open===section.id?'expanded':''}`} key={section.id}><button onClick={()=>setOpen(v=>v===section.id?'':section.id)} aria-expanded={open===section.id}><b>{section.title}</b><ChevronDown className={open===section.id?'rotated':''}/></button><div className="footer-accordion-body">{section.items.map(([label,url])=><Link key={label} to={url.startsWith('/')?url:'#'} onClick={url.startsWith('/')?undefined:e=>{e.preventDefault();window.location.href=url}}>{label}</Link>)}</div></section>)}</div><div className="footer-promise"><ShieldCheck/><b>Shop with confidence</b><p>Secure online payments and thoughtful service, all in one pocket.</p></div></div><div className="wrap footer-bottom"><span>© {new Date().getFullYear()} POCKETMARKET. All rights reserved.</span><span>Made for everyday discoveries in India.</span></div></footer>
}
createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>)
