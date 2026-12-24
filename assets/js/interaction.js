/* BEDOX micro-interactions — lightweight pointer glow and removable tactile ripple. */
(() => {
  'use strict';
  const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
  if(reducedMotion)return;
  const selector='.button,.tool-btn,.icon-button,.profile-dot,.language-switcher,.nav-cta,.home-link,.header-cta';
  document.querySelectorAll(selector).forEach(element=>element.dataset.luminous='');
  document.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse')return;
    const control=event.target.closest(selector);if(!control)return;
    const rect=control.getBoundingClientRect();
    control.style.setProperty('--pointer-x',((event.clientX-rect.left)/Math.max(rect.width,1)*100)+'%');
    control.style.setProperty('--pointer-y',((event.clientY-rect.top)/Math.max(rect.height,1)*100)+'%');
  },{passive:true});
  document.addEventListener('pointerdown',event=>{
    const control=event.target.closest(selector);if(!control)return;
    const rect=control.getBoundingClientRect(),ripple=document.createElement('span');
    ripple.className='button-ripple';
    ripple.style.left=(event.clientX-rect.left)+'px';
    ripple.style.top=(event.clientY-rect.top)+'px';
    control.appendChild(ripple);
    const remove=()=>{if(ripple.isConnected)ripple.remove()};
    ripple.addEventListener('animationend',remove,{once:true});
    window.setTimeout(remove,700);
  });
})();
