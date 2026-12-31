import { supabase } from './supabase.js';
const root=document.querySelector('#desk');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'₹'+Number(n||0).toLocaleString('en-IN');
const wa=(m,t)=>{let d=String(m||'').replace(/\D/g,'');if(d.length===10)d='91'+d;return `<a class="btn btn-outline" target="_blank" rel="noopener" href="https://wa.me/${d}?text=${encodeURIComponent(t)}">WhatsApp</a>`};
const opts=(list,v)=>list.map(s=>`<option ${s===v?'selected':''}>${s}</option>`).join('');
let tab='orders',rows=[];
function say(t){document.querySelector('#msg').textContent=t}
async function load(){
  const q=tab==='orders'?supabase.from('orders').select('*,order_items(product_name,quantity,unit_price)').order('placed_at',{ascending:false}):supabase.from('enquiries').select('*').order('created_at',{ascending:false});
  const {data,error}=await q.limit(200);
  if(error){say('Could not load. Please retry.');return}
  rows=data;draw();
}
function draw(){
  const term=document.querySelector('#find').value.toLowerCase(),st=document.querySelector('#status').value;
  const list=rows.filter(r=>(!st||r.status===st)&&JSON.stringify(r).toLowerCase().includes(term));
  document.querySelector('#list').innerHTML=list.map(r=>{
    if(tab==='orders'){const a=r.shipping_address||{};return `<details class="form-card" data-id="${r.id}"><summary><b>${esc(r.order_number)}</b> · ${money(r.total_amount)} · ${esc(r.status)}</summary>
<p>${new Date(r.placed_at).toLocaleString('en-IN')}<br>${esc(a.recipient_name)} · ${esc(a.phone)}<br>${esc([a.address_line1,a.city,a.state,a.postal_code].filter(Boolean).join(', '))}</p>
${r.order_items.map(i=>`<p>${esc(i.product_name)} × ${i.quantity} · ${money(i.unit_price*i.quantity)}</p>`).join('')}
<label>Order status<select name="status">${opts(['pending','confirmed','processing','shipped','delivered','cancelled','refunded'],r.status)}</select></label>
<label>Payment status<select name="payment_status">${opts(['pending','paid','cod','failed','refunded'],r.payment_status)}</select></label>
<label>Courier<input name="carrier" value="${esc(r.carrier)}"></label><label>Tracking number<input name="tracking_number" value="${esc(r.tracking_number)}"></label>
<button class="btn" data-save>Save</button> ${wa(a.phone,`Hello, about your PocketMarket order ${r.order_number}`)}</details>`}
    return `<details class="form-card" data-id="${r.id}"><summary><b>${esc(r.reference_number)}</b> · ${esc(r.product_name)} · ${esc(r.status)}</summary>
<p>${esc(r.full_name)} · ${esc(r.mobile)} · ${esc(r.email)}<br>${esc(r.city)} · Qty ${r.quantity} · ${money(r.product_price)}</p><p>${esc(r.message)}</p>
<label>Status<select name="status">${opts(['new','contacted','quoted','closed','spam'],r.status)}</select></label><label>Internal notes<textarea name="admin_notes">${esc(r.admin_notes)}</textarea></label>
<button class="btn" data-save>Save</button> ${wa(r.mobile,`Hello, about your PocketMarket enquiry ${r.reference_number}`)} <button class="btn btn-outline" data-del>Delete</button></details>`;
  }).join('')||'<p>Nothing found.</p>';
}
root.addEventListener('click',async e=>{
  const card=e.target.closest('[data-id]');
  if(e.target.dataset.tab){tab=e.target.dataset.tab;shell();return load()}
  if(!card)return;
  if(e.target.matches('[data-save]')){
    const row=rows.find(r=>r.id===card.dataset.id),patch={updated_at:new Date().toISOString()};
    card.querySelectorAll('[name]').forEach(f=>patch[f.name]=f.value.trim()||null);
    if(patch.status==='cancelled'&&row.status!=='cancelled'&&tab==='orders'&&!confirm('Cancel this order? Unshipped stock is returned and it cannot be reopened.'))return;
    const {data,error}=await supabase.from(tab).update(patch).eq('id',row.id).select('id');
    if(error||!data.length){say(error?.code==='P0001'?error.message:'Not saved. Please retry.');return}
    say('Saved');load();
  }
  if(e.target.matches('[data-del]')&&confirm('Delete this enquiry permanently?')){
    const {data,error}=await supabase.from('enquiries').delete().eq('id',card.dataset.id).select('id');
    say(error||!data.length?'Not deleted.':'Deleted');load();
  }
});
function shell(){
  const s=tab==='orders'?['pending','confirmed','processing','shipped','delivered','cancelled','refunded']:['new','contacted','quoted','closed','spam'];
  root.innerHTML=`<p><a href="admin.html">← Dashboard</a></p><h1>Orders &amp; enquiries</h1><p><button class="btn" data-tab="orders">Orders</button> <button class="btn" data-tab="enquiries">Enquiries</button></p><input id="find" placeholder="Search number, name, mobile or product"><select id="status"><option value="">All statuses</option>${opts(s)}</select><p id="msg" role="status"></p><div id="list">Loading…</div>`;
  root.querySelector('#find').oninput=draw;root.querySelector('#status').onchange=draw;
}
const {data:ok}=await supabase.rpc('is_admin');
if(ok!==true)root.innerHTML='<h1>Admin access</h1><p><a class="btn" href="auth.html?next=admin.html">Sign in as owner</a></p>';
else{shell();load();
  let t;const later=()=>{clearTimeout(t);t=setTimeout(()=>{if(!root.querySelector('details[open]'))load();else say('New changes arrived. Close the open card to refresh.')},400)};
  supabase.channel('admin-desk').on('postgres_changes',{event:'*',schema:'public',table:'orders'},later).on('postgres_changes',{event:'*',schema:'public',table:'enquiries'},later).subscribe();
  root.addEventListener('toggle',e=>{if(!e.target.open&&document.querySelector('#msg').textContent.startsWith('New'))load()},true);
}
