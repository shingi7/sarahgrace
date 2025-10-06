// Sarah Grace Foundation interactions

document.addEventListener('DOMContentLoaded', () => {
  // Interactive gold flake background
  const canvas = document.getElementById('sparkle-canvas');
  if (canvas) {
    const context = canvas.getContext('2d');
    let dpr = window.devicePixelRatio || 1;
    const flakes = [];
    let pointer = { x: null, y: null };
    let lastScrollY = window.scrollY;
    let scrollDelta = 0;

    const createFlake = () => {
      const size = (Math.random() * 1.8 + 0.9) * dpr;
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size,
        baseAlpha: 0.32 + Math.random() * 0.28,
        speedX: (Math.random() - 0.5) * 0.4,
        speedY: 0.16 + Math.random() * 0.32,
        drift: (Math.random() - 0.5) * 0.7
      };
    };

    const resize = () => {
      dpr = window.devicePixelRatio || 1;
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      flakes.length = 0;
      const area = width * height;
      const isHome = !!document.getElementById('home');
      // Fewer sparkles on inner pages to improve load/perf
      const desired = isHome
        ? Math.min(200, Math.round(area / 8500))
        : Math.min(120, Math.round(area / 14000));
      for (let i = 0; i < desired; i += 1) {
        flakes.push(createFlake());
      }
    };

    const draw = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);

      for (const flake of flakes) {
        const pointerX = pointer.x != null ? pointer.x * dpr : null;
        const pointerY = pointer.y != null ? pointer.y * dpr : null;

        const sway = Math.sin((performance.now() * 0.0002) + (flake.y * 0.0008)) * flake.drift;
        flake.x += flake.speedX + sway + scrollDelta * 0.002;
        flake.y += flake.speedY + Math.abs(scrollDelta) * 0.008;

        if (pointerX !== null && pointerY !== null) {
          const dx = flake.x - pointerX;
          const dy = flake.y - pointerY;
          const distance = Math.sqrt(dx * dx + dy * dy) || 1;
          const influence = Math.max(0, 120 * dpr - distance) / (120 * dpr);
          if (influence > 0) {
            flake.x += (dx / distance) * influence * 6;
            flake.y += (dy / distance) * influence * 6;
          }
        }

        if (flake.x > canvas.width + 20 * dpr) flake.x = -20 * dpr;
        if (flake.x < -20 * dpr) flake.x = canvas.width + 20 * dpr;
        if (flake.y > canvas.height + 20 * dpr) flake.y = -20 * dpr;
        if (flake.y < -20 * dpr) flake.y = canvas.height + 20 * dpr;

        const radius = flake.size * 4;
        const gradient = context.createRadialGradient(flake.x, flake.y, 0, flake.x, flake.y, radius);
        gradient.addColorStop(0, `rgba(252, 234, 170, ${flake.baseAlpha})`);
        gradient.addColorStop(0.45, `rgba(228, 199, 119, ${flake.baseAlpha * 0.75})`);
        gradient.addColorStop(1, 'rgba(212, 183, 104, 0)');

        context.fillStyle = gradient;
        context.beginPath();
        context.arc(flake.x, flake.y, radius, 0, Math.PI * 2);
        context.fill();
      }

      scrollDelta *= 0.9;
      requestAnimationFrame(draw);
    };

    window.addEventListener('mousemove', event => {
      pointer = { x: event.clientX, y: event.clientY };
    });

    window.addEventListener('mouseleave', () => {
      pointer = { x: null, y: null };
    });

    window.addEventListener('scroll', () => {
      const currentY = window.scrollY;
      scrollDelta += currentY - lastScrollY;
      lastScrollY = currentY;
    });

    window.addEventListener('resize', resize);

    resize();
    requestAnimationFrame(draw);
  }

  // Gently reveal each section on scroll.
  const observer = new IntersectionObserver((entries, obs) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    }
  }, { threshold: 0.25 });

  document.querySelectorAll('.section').forEach(section => {
    if (!section.classList.contains('visible')) {
      observer.observe(section);
    }
  });

  // Ensure sections with a fixed scroll arrow leave safe space at bottom
  document.querySelectorAll('.section .scroll-arrow').forEach(el => {
    const section = el.closest('.section');
    if (section) section.classList.add('has-scroll-arrow');
  });

  // Contact form helper for Formspree (placeholder endpoint for now).
  const form = document.getElementById('contact-form');
  if (!form) {
    return;
  }

  const status = document.getElementById('form-status');

  form.addEventListener('submit', async event => {
    event.preventDefault();

    if (status) {
      status.textContent = 'Sending…';
      status.className = 'form-status';
    }

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        form.reset();
        if (status) {
          status.textContent = 'Thank you. We will respond shortly.';
          status.classList.add('success');
        }
      } else {
        const data = await response.json().catch(() => ({}));
        if (status) {
          status.textContent = data.errors?.map(e => e.message).join(', ') || 'Something went wrong. Please try again soon.';
          status.classList.add('error');
        }
      }
    } catch (err) {
      if (status) {
        status.textContent = 'Network error. Please try again.';
        status.classList.add('error');
      }
    }
  });
});
