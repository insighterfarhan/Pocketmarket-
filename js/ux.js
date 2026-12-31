export function ux({db,esc,money,icon}){
const $=s=>document.querySelector(s);
// live search
const form=$('#global-search');
if(form){const input=form.querySelector('[name=q]'),box=document.createElement('div');box.className='suggest';box.setAttribute('aria-live','polite');form.after(box);
const hints=['Search for smartphones...','Find your favourite fashion...','Explore home essentials...','Search products, brands or categories...'];let h=0,timer,data;input.placeholder=hints[0];
setInterval(()=>{if(!input.value)input.placeholder=hints[++h%4]},3000);
const near=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(c[j-1]+1,p[j]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]};
const match=(q,text)=>{text=text.toLowerCase();return q.split(/\s+/).every(w=>text.includes(w)||(w.length>3&&text.split(/\W+/).some(t=>near(w,t)<=(w.length>6?2:1))))};
const load=()=>data??=Promise.all([db.from('products').select('*,product_images(image_url,is_primary)').eq('status','active').limit(500),db.from('categories').select('name,slug').eq('is_active',true)]).then(([p,c])=>{if(p.error||c.error){data=null;throw 1}setTimeout(()=>data=null,60000);return{p:p.data,c:c.data}});
input.oninput=()=>{clearTimeout(timer);timer=setTimeout(async()=>{const q=input.value.trim().toLowerCase();if(q.length<2){box.innerHTML='';return}try{const d=await load();if(q!==input.value.trim().toLowerCase())return;
const cats=d.c.filter(c=>match(q,c.name)).slice(0,4).map(c=>`<a href="shop.html?category=${encodeURIComponent(c.slug)}">${icon('grid')}<b>${esc(c.name)}</b></a>`);
const prods=d.p.filter(p=>match(q,[p.name,p.sku,p.id,p.brand].filter(Boolean).join(' '))).slice(0,6).map(p=>{const img=p.product_images?.find(i=>i.is_primary)||p.product_images?.[0];return `<a href="product.html?id=${p.id}">${img?`<img src="${esc(img.image_url)}" alt="">`:icon('search')}<b>${esc(p.name)}</b><span>${money(p.price)}</span></a>`});
box.innerHTML=[...cats,...prods].join('')||'<p>No matching products or categories.</p>'}catch{box.innerHTML='<p>Search is unavailable. Please try again.</p>'}},250)};
input.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();box.querySelector('a')?.focus()}};
box.onkeydown=e=>{const a=document.activeElement;if(e.key==='ArrowDown'){e.preventDefault();a.nextElementSibling?.focus()}if(e.key==='ArrowUp'){e.preventDefault();(a.previousElementSibling||input).focus()}};
$('#search-close')?.addEventListener('click',()=>{input.value='';box.innerHTML=''})}
// account avatar
const account=$('.head-actions a[aria-label=Account]');
if(account)db.auth.onAuthStateChange((_,s)=>{const email=s?.user?.email;account.innerHTML=email?`<i class="avatar">${esc(email[0].toUpperCase())}</i>`:icon('user')});
// banner swipe and drag
const hero=$('.hero-slider');
if(hero){let x=null;hero.addEventListener('pointerdown',e=>x=e.clientX);hero.addEventListener('dragstart',e=>e.preventDefault());
hero.addEventListener('pointerup',e=>{if(x!==null&&Math.abs(e.clientX-x)>40)hero.querySelector(e.clientX<x?'.hero-next':'.hero-prev')?.click();x=null})}
// one footer group at a time (phones)
if(!matchMedia('(min-width:800px)').matches)document.querySelectorAll('.ft details').forEach(d=>d.name='ft');}
export function flyHeart(button){const to=document.querySelector('.mobile-bottom-nav a[href^="wishlist"]');if(!to||button.classList.contains('is-saved')||!to.offsetParent||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const a=button.getBoundingClientRect(),b=to.getBoundingClientRect(),h=button.querySelector('svg').cloneNode(true);h.classList.add('fly');h.style.left=a.left+'px';h.style.top=a.top+'px';document.body.append(h);
h.animate([{transform:'scale(1.6)'},{transform:`translate(${b.left+b.width/2-a.left-11}px,${b.top-a.top}px) scale(.5)`,opacity:.3}],{duration:650,easing:'ease-in'}).onfinish=()=>h.remove()}
document.addEventListener('click',e=>{const w=e.target.closest('.wish-btn');if(w)flyHeart(w)},true);
