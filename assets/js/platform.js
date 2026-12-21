'use strict';
(() => {
 const $=(s,r=document)=>r.querySelector(s);
 const $$=(s,r=document)=>[...r.querySelectorAll(s)];
 const menu=$('[data-menu-toggle]'),nav=$('#main-nav');
 const closeMenu=()=>{if(!menu||!nav)return;nav.classList.remove('open');menu.setAttribute('aria-expanded','false')};
 if(menu&&nav){menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))closeMenu()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});window.addEventListener('resize',()=>{if(innerWidth>820)closeMenu()},{passive:true})}
 const legacyMenu=$('[data-menu-button]'),legacyNav=$('[data-nav]');
 const closeLegacy=()=>{if(!legacyMenu||!legacyNav)return;legacyNav.classList.remove('open');legacyMenu.setAttribute('aria-expanded','false')};
 if(legacyMenu&&legacyNav){legacyMenu.addEventListener('click',()=>{const open=legacyNav.classList.toggle('open');legacyMenu.setAttribute('aria-expanded',String(open))});legacyNav.addEventListener('click',e=>{if(e.target.closest('a'))closeLegacy()});document.addEventListener('click',e=>{if(!legacyNav.contains(e.target)&&!legacyMenu.contains(e.target))closeLegacy()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeLegacy()});window.addEventListener('resize',()=>{if(innerWidth>720)closeLegacy()},{passive:true})}
 const glow=$('[data-glow-toggle]');if(glow){let low=false;try{low=localStorage.getItem('bedrouk-low-glow')==='true'}catch(_){}document.body.classList.toggle('low-glow',low);glow.setAttribute('aria-pressed',String(low));glow.addEventListener('click',()=>{low=!low;document.body.classList.toggle('low-glow',low);glow.setAttribute('aria-pressed',String(low));try{localStorage.setItem('bedrouk-low-glow',String(low))}catch(_){}})}
 const bar=$('[data-scroll-progress]');function progress(){if(!bar)return;const max=document.documentElement.scrollHeight-innerHeight;bar.style.width=(max>0?Math.min(100,scrollY/max*100):0)+'%'}addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress,{passive:true});progress();
 const reveals=$$('.reveal');if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.09,rootMargin:'0px 0px -25px'});reveals.forEach(x=>io.observe(x))}else reveals.forEach(x=>x.classList.add('visible'));
 const year=$('[data-year]');if(year)year.textContent=String(new Date().getFullYear());
 const layer=$('[data-search-layer]'),open=$('[data-search-open]'),close=$('[data-search-close]'),input=$('[data-search-input]'),results=$('[data-search-results]');
 function openSearch(){if(!layer)return;layer.hidden=false;document.body.style.overflow='hidden';setTimeout(()=>input?.focus(),30)}
 function closeSearch(){if(!layer)return;layer.hidden=true;document.body.style.overflow='';open?.focus()}
 open?.addEventListener('click',openSearch);close?.addEventListener('click',closeSearch);layer?.addEventListener('click',e=>{if(e.target===layer)closeSearch()});document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();layer?.hidden?openSearch():closeSearch()}if(e.key==='Escape'&&layer&&!layer.hidden)closeSearch()});
 input?.addEventListener('input',()=>{const q=input.value.trim().toLowerCase();$$('a',results).forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(q))});
})();