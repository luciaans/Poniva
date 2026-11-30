(function () {
  'use strict';

  const toggle = document.getElementById('mobile-menu-toggle');
  const menu = document.getElementById('mobile-menu');
  const overlay = document.getElementById('nav-overlay');

  if (!toggle || !menu || !overlay) return;

  function setMenuOpen(open) {
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.classList.toggle('is-open', open);
    menu.classList.toggle('is-open', open);
    overlay.classList.toggle('is-open', open);
    menu.hidden = !open;
    overlay.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  }

  function closeAndReturnFocus() {
    setMenuOpen(false);
    toggle.focus();
  }

  setMenuOpen(false);

  toggle.addEventListener('click', function () {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!isOpen);
  });

  overlay.addEventListener('click', closeAndReturnFocus);

  menu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      setMenuOpen(false);
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      closeAndReturnFocus();
    }
  });

  const mq = window.matchMedia('(min-width: 768px)');
  mq.addEventListener('change', function (e) {
    if (e.matches && toggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
    }
  });
})();
