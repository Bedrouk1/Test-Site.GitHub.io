(()=>{'use strict';document.documentElement.classList.add('js');
const year=document.querySelectorAll('[data-year]');year.forEach(el=>el.textContent=new Date().getFullYear());
const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('.primary-nav');
if(toggle&&nav){
  const close=()=>{nav.classList.remove('is-open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','باز کردن منو');document.body.classList.remove('menu-open')};
  close();
  toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'بستن منو':'باز کردن منو');nav.classList.toggle('is-open',open);document.body.classList.toggle('menu-open',open)});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!toggle.contains(e.target))close()});
  window.addEventListener('resize',()=>{if(window.innerWidth>720)close()},{passive:true});
}
const reveal=[...document.querySelectorAll('[data-reveal]')];
if('IntersectionObserver'in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');io.unobserve(entry.target)}}),{threshold:.12,rootMargin:'0px 0px -35px 0px'});reveal.forEach(el=>{const delay=Number(el.dataset.delay||0);el.style.setProperty('--reveal-delay',Math.min(delay,300)+'ms');io.observe(el)})}else reveal.forEach(el=>el.classList.add('is-visible'));
const header=document.querySelector('.site-header');window.addEventListener('scroll',()=>{if(header)header.classList.toggle('is-scrolled',window.scrollY>12)},{passive:true});
})();