// Sarah Grace Foundation interactions

document.addEventListener('DOMContentLoaded', () => {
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
