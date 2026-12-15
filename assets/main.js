
const GIOS_CONFIG = {
  // Your Square / Toast / other online ordering page.
  // Every "Order Online" button on the site uses this link.
  orderUrl: 'https://YOUR-ORDERING-LINK.example.com',

  // Where form sign-ups are sent. Leave empty to only show the thank-you message
  // (good for testing). For a free option, create a form at https://formspree.io
  // and paste its endpoint here, e.g. 'https://formspree.io/f/abcdwxyz'.
  formEndpoint: ''
};

// ---------- Order Online links ----------
document.querySelectorAll('[data-order-link]').forEach((link) => {
  link.href = GIOS_CONFIG.orderUrl;
  link.target = '_blank';
  link.rel = 'noopener';
});

// ---------- Mobile menu ----------
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('site-nav');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
}

// ---------- Menu page: highlight the category you're looking at ----------
const tabLinks = document.querySelectorAll('.tabs a[href^="#"]');
if (tabLinks.length && 'IntersectionObserver' in window) {
  const byId = {};
  tabLinks.forEach((a) => { byId[a.getAttribute('href').slice(1)] = a; });
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        tabLinks.forEach((a) => a.classList.remove('is-active'));
        const a = byId[entry.target.id];
        if (a) a.classList.add('is-active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(byId).forEach((id) => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });
}

// ---------- Events page: filter cards by type ----------
const filterButtons = document.querySelectorAll('[data-filter]');
filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const type = btn.dataset.filter;
    filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    document.querySelectorAll('[data-type]').forEach((card) => {
      card.hidden = type !== 'all' && !card.dataset.type.split(' ').includes(type);
    });
  });
});

// "Sign up" buttons on event cards pre-select that event in the form
document.querySelectorAll('[data-event]').forEach((link) => {
  link.addEventListener('click', () => {
    const select = document.getElementById('event-select');
    if (select) select.value = link.dataset.event;
  });
});

// ---------- Forms ----------
document.querySelectorAll('form[data-form]').forEach((form) => {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const card = form.closest('.form-card') || form;
    const button = form.querySelector('[type="submit"]');
    if (GIOS_CONFIG.formEndpoint) {
      const data = new FormData(form);
      data.append('_form', form.dataset.form);
      if (button) { button.disabled = true; button.textContent = 'Sending…'; }
      try {
        const res = await fetch(GIOS_CONFIG.formEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error('Request failed');
      } catch (err) {
        if (button) { button.disabled = false; button.textContent = 'Try again'; }
        alert('Sorry, that didn’t go through. Please try again or message us on Instagram.');
        return;
      }
    }
    card.classList.add('is-sent');
    const msg = card.querySelector('.form-success');
    if (msg) { msg.setAttribute('tabindex', '-1'); msg.focus(); }
  });
});

// ---------- Footer year ----------
document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
