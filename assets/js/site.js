/* BEDROUK site interactions. Copyright © 2026 BEDROUK. All rights reserved. See /copyright.html. */
'use strict';

const menuButton = document.querySelector('[data-menu-toggle]');
const navigation = document.querySelector('[data-main-nav]');
const glowButton = document.querySelector('[data-glow-toggle]');
const scrollBar = document.querySelector('[data-scroll-progress]');
const yearNode = document.querySelector('[data-current-year]');
const navItems = [...document.querySelectorAll('[data-main-nav] a[href^="#"]')];

if (yearNode) yearNode.textContent = String(new Date().getFullYear());

function closeMenu() {
  if (!menuButton || !navigation) return;
  navigation.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
}

if (menuButton && navigation) {
  menuButton.addEventListener('click', () => {
    const isOpen = navigation.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });

  navigation.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu();
  });

  document.addEventListener('click', (event) => {
    if (!navigation.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMenu();
      menuButton.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 820) closeMenu();
  }, { passive: true });
}

if (glowButton) {
  let softGlow = false;
  try { softGlow = localStorage.getItem('bedrouk-soft-glow') === 'true'; } catch (_) {}
  document.body.classList.toggle('soft-glow', softGlow);
  glowButton.setAttribute('aria-pressed', String(softGlow));

  glowButton.addEventListener('click', () => {
    softGlow = !softGlow;
    document.body.classList.toggle('soft-glow', softGlow);
    glowButton.setAttribute('aria-pressed', String(softGlow));
    glowButton.setAttribute('aria-label', softGlow ? 'Enable ambient glow' : 'Reduce ambient glow');
    try { localStorage.setItem('bedrouk-soft-glow', String(softGlow)); } catch (_) {}
  });
}

function updateScrollProgress() {
  if (!scrollBar) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  scrollBar.style.width = Math.min(100, Math.max(0, progress)) + '%';
}
window.addEventListener('scroll', updateScrollProgress, { passive: true });
window.addEventListener('resize', updateScrollProgress, { passive: true });
updateScrollProgress();

const revealTargets = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -25px 0px' });
  revealTargets.forEach((element) => revealObserver.observe(element));
} else {
  revealTargets.forEach((element) => element.classList.add('is-visible'));
}

if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const activeId = '#' + entry.target.id;
      navItems.forEach((link) => {
        if (link.getAttribute('href') === activeId) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    });
  }, { rootMargin: '-28% 0px -62% 0px', threshold: 0 });
  document.querySelectorAll('main section[id]').forEach((section) => sectionObserver.observe(section));
}
