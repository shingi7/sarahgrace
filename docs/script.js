/* Sarah Grace Foundation — restrained progressive enhancement. */

(function () {
  'use strict';

  document.documentElement.classList.add('js');

  function setupNavigation() {
    const toggle = document.querySelector('.menu-toggle');
    const nav = document.getElementById('primary-nav');
    if (!toggle || !nav) return;

    const close = function () {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', function () {
      const isOpen = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) {
        const firstLink = nav.querySelector('a');
        if (firstLink) firstLink.focus();
      }
    });

    nav.querySelectorAll('a').forEach(function (link) { link.addEventListener('click', close); });
    document.addEventListener('click', function (event) {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) close();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        close();
        toggle.focus();
      }
    });
  }

  function setupActivePage() {
    const current = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('.site-nav a[data-page]').forEach(function (link) {
      const page = link.getAttribute('data-page');
      const isCurrent = (page === 'index' && (current === 'index.html' || current === '')) || current === page + '.html';
      if (isCurrent) link.setAttribute('aria-current', 'page');
    });
  }

  function setupHeaderState() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    const update = function () { header.classList.toggle('is-scrolled', window.scrollY > 12); };
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  function setupReveals() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length || !('IntersectionObserver' in window)) {
      items.forEach(function (item) { item.classList.add('is-visible'); });
      return;
    }
    const observer = new IntersectionObserver(function (entries, instance) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          instance.unobserve(entry.target);
        }
      });
    }, { threshold: .18, rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (item) { observer.observe(item); });
  }

  function setupStoryThread() {
    const track = document.querySelector('.story-track');
    const progress = document.querySelector('.thread-progress');
    if (!track || !progress || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const ratio = Math.min(1, Math.max(.12, (window.innerHeight - entry.boundingClientRect.top) / (entry.boundingClientRect.height + window.innerHeight)));
          progress.style.height = (ratio * 100) + '%';
        }
      });
    }, { threshold: [0, .2, .5, .8, 1] });
    observer.observe(track);
  }

  function setCurrentYear() {
    const year = document.querySelector('[data-current-year]');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function init() {
    setupNavigation();
    setupActivePage();
    setupHeaderState();
    setupReveals();
    setupStoryThread();
    setCurrentYear();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
