(()=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const add=(cls,html='')=>{const d=document.createElement('div');d.className=cls;d.innerHTML=html;d.setAttribute('aria-hidden','true');document.body.append(d);return d};
let seen=true;try{seen=sessionStorage.getItem('pm_intro');sessionStorage.setItem('pm_intro','1')}catch{}
if(!seen&&!calm&&document.body.dataset.page==='home'){const i=add('pm-intro','<img src="assets/icon-192.png" alt=""><b>POCKETMARKET</b><span>Everything You Need, In One Pocket.</span>');setTimeout(()=>i.remove(),1500)}
let bar;
addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||a.target||a.hasAttribute('download'))return;
setTimeout(()=>{if(!e.defaultPrevented&&a.origin===location.origin&&a.pathname+a.search!==location.pathname+location.search){bar?.remove();bar=add('pm-bar')}})});
addEventListener('pageshow',()=>bar?.remove());
if(calm||!('IntersectionObserver'in window))return;
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){io.unobserve(x.target);x.target.animate([{opacity:.2,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'})}}));
const done=new WeakSet,scan=()=>document.querySelectorAll('main section').forEach(s=>{if(!done.has(s)){done.add(s);io.observe(s)}});
new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});scan();
})();
