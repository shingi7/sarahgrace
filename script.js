(function () {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarsePointer = window.matchMedia('(pointer: coarse)');

  function onMediaChange(query, handler) {
    if (query.addEventListener) query.addEventListener('change', handler);
    else if (query.addListener) query.addListener(handler);
  }

  function setupNavigation() {
    const header = document.querySelector('[data-site-header]');
    const toggle = document.querySelector('.menu-toggle');
    const nav = document.getElementById('primary-nav');
    if (!header || !toggle || !nav) return;

    const links = Array.from(nav.querySelectorAll('a'));
    const label = toggle.querySelector('span');

    function close(returnFocus) {
      nav.classList.remove('is-open');
      document.body.classList.remove('nav-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
      if (label) label.textContent = 'Menu';
      if (returnFocus) toggle.focus();
    }

    toggle.addEventListener('click', function () {
      const willOpen = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', willOpen);
      document.body.classList.toggle('nav-open', willOpen);
      toggle.setAttribute('aria-expanded', String(willOpen));
      toggle.setAttribute('aria-label', willOpen ? 'Close navigation' : 'Open navigation');
      if (label) label.textContent = willOpen ? 'Close' : 'Menu';
      if (willOpen && links[0]) links[0].focus();
    });

    links.forEach(function (link) {
      link.addEventListener('click', function () { close(false); });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) close(true);
      if (event.key !== 'Tab' || !nav.classList.contains('is-open')) return;
      const focusable = [toggle].concat(links);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (nav.classList.contains('is-open') && !nav.contains(event.target) && !toggle.contains(event.target)) close(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 800 && nav.classList.contains('is-open')) close(false);
    }, { passive: true });

    function updateHeader() {
      header.classList.toggle('is-scrolled', window.scrollY > 36);
    }
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  function setupActivePage() {
    const file = (window.location.pathname.split('/').pop() || 'index.html').replace('.html', '');
    document.querySelectorAll('[data-page]').forEach(function (link) {
      if (link.getAttribute('data-page') === file) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function setupReveals() {
    const items = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!items.length) return;
    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      items.forEach(function (item) { item.classList.add('is-visible'); });
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .12 });

    items.forEach(function (item, index) {
      item.style.transitionDelay = Math.min(index % 4, 3) * 65 + 'ms';
      observer.observe(item);
    });
  }

  function setupCursorAura() {
    const aura = document.querySelector('[data-cursor-aura]');
    if (!aura || coarsePointer.matches || reduceMotion.matches) return;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let tx = x;
    let ty = y;
    let frame = 0;

    function move() {
      x += (tx - x) * .14;
      y += (ty - y) * .14;
      aura.style.left = x + 'px';
      aura.style.top = y + 'px';
      if (Math.abs(tx - x) > .1 || Math.abs(ty - y) > .1) frame = requestAnimationFrame(move);
      else frame = 0;
    }

    window.addEventListener('pointermove', function (event) {
      tx = event.clientX;
      ty = event.clientY;
      aura.classList.add('is-visible');
      if (!frame) frame = requestAnimationFrame(move);
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { aura.classList.remove('is-visible'); });
  }

  function setupHeroParallax() {
    const scene = document.querySelector('[data-hero-scene]');
    const layers = Array.from(document.querySelectorAll('[data-parallax]'));
    if (!scene || !layers.length || coarsePointer.matches || reduceMotion.matches) return;

    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    function render() {
      currentX += (targetX - currentX) * .07;
      currentY += (targetY - currentY) * .07;
      layers.forEach(function (layer) {
        const depth = Number(layer.getAttribute('data-parallax')) || .2;
        layer.style.transform = 'translate3d(' + (currentX * depth) + 'px,' + (currentY * depth) + 'px,0)';
      });
      if (Math.abs(targetX - currentX) > .05 || Math.abs(targetY - currentY) > .05) frame = requestAnimationFrame(render);
      else frame = 0;
    }

    scene.addEventListener('pointermove', function (event) {
      const rect = scene.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - .5) * 34;
      targetY = ((event.clientY - rect.top) / rect.height - .5) * 25;
      if (!frame) frame = requestAnimationFrame(render);
    }, { passive: true });
    scene.addEventListener('pointerleave', function () {
      targetX = 0;
      targetY = 0;
      if (!frame) frame = requestAnimationFrame(render);
    });
  }

  function setupStoryProgress() {
    const chapters = Array.from(document.querySelectorAll('[data-story-chapter]'));
    const progress = document.querySelector('[data-story-progress]');
    if (!chapters.length || !progress) return;

    function update() {
      const first = chapters[0].getBoundingClientRect();
      const last = chapters[chapters.length - 1].getBoundingClientRect();
      const total = Math.max(1, last.bottom - first.top - window.innerHeight);
      const travelled = Math.min(total, Math.max(0, -first.top + window.innerHeight * .45));
      progress.style.height = (travelled / total * 100).toFixed(2) + '%';
    }

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
  }

  function setupLivingLight() {
    const canvas = document.querySelector('[data-living-light]');
    if (!canvas || !canvas.getContext || reduceMotion.matches) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    let width = 0;
    let height = 0;
    let ratio = 1;
    let particles = [];
    let frame = 0;
    let last = 0;
    const pointer = { x: 0, y: 0, active: false };

    function particle() {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - .5) * .06,
        vy: -.018 - Math.random() * .055,
        r: .45 + Math.random() * 1.25,
        a: .12 + Math.random() * .32,
        phase: Math.random() * Math.PI * 2
      };
    }

    function resize() {
      ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      let count = Math.round(width / 24);
      if (width < 700) count = Math.min(count, 22);
      if ((navigator.hardwareConcurrency || 8) <= 4) count = Math.round(count * .65);
      particles = Array.from({ length: Math.min(68, Math.max(20, count)) }, particle);
    }

    function drawParticle(item, time) {
      const pulse = 1 + Math.sin(time / 1400 + item.phase) * .22;
      const radius = item.r * pulse;
      const glow = context.createRadialGradient(item.x, item.y, 0, item.x, item.y, radius * 6);
      glow.addColorStop(0, 'rgba(246, 220, 145,' + item.a + ')');
      glow.addColorStop(.25, 'rgba(224, 180, 75,' + (item.a * .7) + ')');
      glow.addColorStop(1, 'rgba(224, 180, 75,0)');
      context.fillStyle = glow;
      context.beginPath();
      context.arc(item.x, item.y, radius * 6, 0, Math.PI * 2);
      context.fill();
    }

    function draw(time) {
      if (document.hidden || reduceMotion.matches) {
        frame = 0;
        return;
      }
      const delta = Math.min(2, (time - last) / 16.67 || 1);
      last = time;
      context.clearRect(0, 0, width, height);

      particles.forEach(function (item, index) {
        if (pointer.active && !coarsePointer.matches) {
          const dx = pointer.x - item.x;
          const dy = pointer.y - item.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 160 && distance > 1) {
            const force = (1 - distance / 160) * .006;
            item.vx += dx / distance * force;
            item.vy += dy / distance * force;
          }
        }
        item.vx *= .992;
        item.vy *= .997;
        item.x += item.vx * delta;
        item.y += item.vy * delta;
        if (item.y < -12) { item.y = height + 12; item.x = Math.random() * width; }
        if (item.x < -12) item.x = width + 12;
        if (item.x > width + 12) item.x = -12;
        drawParticle(item, time);

        if (index < 28) {
          for (let otherIndex = index + 1; otherIndex < Math.min(28, particles.length); otherIndex += 1) {
            const other = particles[otherIndex];
            const dx = other.x - item.x;
            const dy = other.y - item.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < 92) {
              context.strokeStyle = 'rgba(226,187,92,' + ((1 - distance / 92) * .045) + ')';
              context.lineWidth = .5;
              context.beginPath();
              context.moveTo(item.x, item.y);
              context.lineTo(other.x, other.y);
              context.stroke();
            }
          }
        }
      });
      frame = requestAnimationFrame(draw);
    }

    function start() {
      if (!frame && !document.hidden && !reduceMotion.matches) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    }
    function stop() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', function (event) {
      if (coarsePointer.matches) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { pointer.active = false; });
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    onMediaChange(reduceMotion, function () { reduceMotion.matches ? stop() : start(); });
    start();
  }

  function setCurrentYear() {
    document.querySelectorAll('[data-current-year]').forEach(function (item) {
      item.textContent = String(new Date().getFullYear());
    });
  }

  root.classList.add('js');
  setupNavigation();
  setupActivePage();
  setupReveals();
  setupCursorAura();
  setupHeroParallax();
  setupStoryProgress();
  setupLivingLight();
  setCurrentYear();
}());
