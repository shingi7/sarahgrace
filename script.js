// Interaction helpers for the Sarah Grace Studio site.
document.addEventListener('DOMContentLoaded', () => {
  // Fade sections in as they scroll into view for a gentle reveal.
  const observer = new IntersectionObserver((entries, obs) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    }
  }, {
    threshold: 0.24
  });

  document.querySelectorAll('.section').forEach(section => {
    if (!section.classList.contains('visible')) {
      observer.observe(section);
    }
  });

  // Contact form submission helper (Formspree placeholder endpoint).
  const form = document.getElementById('contact-form');
  if (!form) return;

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
          status.textContent = 'Thanks so much! We will reply soon.';
          status.classList.add('success');
        }
      } else {
        const data = await response.json().catch(() => ({}));
        if (status) {
          status.textContent = data.errors?.map(e => e.message).join(', ') || 'Something went wrong. Please try again in a moment.';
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
