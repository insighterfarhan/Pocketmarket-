export async function carousel({db,esc,card,bind,icon}){
const host=document.querySelector('#cat-carousel'),out=document.querySelector('#cat-products');if(!host)return;
const {data,error}=await db.from('categories').select('id,parent_id,name,slug,image_url').eq('is_active',true).order('sort_order');
if(error){host.innerHTML='<p class="empty-state">We could not load categories. <button class="btn" onclick="location.reload()">Retry</button></p>';return}
host.innerHTML=`<button class="car-nav" data-d="-1" aria-label="Previous categories">${icon('chev')}</button><div class="car-view"><div class="car-track">${data.filter(c=>!c.parent_id).map(c=>`<button class="car-item" data-id="${c.id}" data-slug="${esc(c.slug)}" aria-pressed="false"><span>${c.image_url?`<img src="${esc(c.image_url)}" alt="" loading="lazy">`:icon('grid')}</span><b>${esc(c.name)}</b></button>`).join('')}</div></div><button class="car-nav" data-d="1" aria-label="Next categories">${icon('chev')}</button>`;
const view=host.querySelector('.car-view'),track=host.querySelector('.car-track');if(!track.children.length)return;
let busy=false,hold=0,x=null,swiped=false;
const step=()=>track.firstElementChild.offsetWidth;
const move=d=>{if(busy||track.scrollWidth<=view.clientWidth)return;busy=true;const w=step();track.style.transition='none';
if(d<0){track.prepend(track.lastElementChild);track.style.transform=`translateX(${-w}px)`;track.offsetWidth}
track.style.transition='transform .45s ease';track.style.transform=d>0?`translateX(${-w}px)`:'translateX(0)';
setTimeout(()=>{track.style.transition='none';if(d>0)track.append(track.firstElementChild);track.style.transform='translateX(0)';busy=false},470)};
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const t=setInterval(()=>{if(!host.isConnected)return clearInterval(t);if(Date.now()>hold&&!document.hidden&&!host.matches(':focus-within'))move(1)},2800)}
view.onpointerdown=e=>{x=e.clientX;swiped=false;hold=Date.now()+8000};
view.onpointerup=e=>{if(x!==null&&Math.abs(e.clientX-x)>35){swiped=true;move(e.clientX<x?1:-1)}x=null};
host.onclick=async e=>{const nav=e.target.closest('[data-d]');if(nav){hold=Date.now()+8000;move(+nav.dataset.d);return}
const item=e.target.closest('.car-item');if(!item||swiped||busy)return;hold=Date.now()+15000;
while(track.firstElementChild!==item)track.append(track.firstElementChild);
track.querySelectorAll('.car-item').forEach(i=>i.setAttribute('aria-pressed',String(i===item)));
out.innerHTML='<p class="empty-state">Loading products…</p>';const id=item.dataset.id;
const ids=[id,...data.filter(c=>c.parent_id===id).map(c=>c.id)];
const r=await db.from('products').select('*,product_images(image_url,is_primary)').eq('status','active').in('category_id',ids).order('created_at',{ascending:false}).limit(6);
if(item.getAttribute('aria-pressed')!=='true')return;
out.innerHTML=`<div class="section-head"><h2>${esc(item.querySelector('b').textContent)}</h2><a class="text-link" href="shop.html?category=${encodeURIComponent(item.dataset.slug)}">View all</a></div>`+(r.error?'<p class="empty-state">We could not load these products. Tap the category to retry.</p>':r.data.length?`<div class="product-grid">${r.data.map(card).join('')}</div>`:'<p class="empty-state">No products in this category yet.</p>');bind()}}
