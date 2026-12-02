'use strict';
(() => {
  const dropdowns = [];
  const closeDropdowns = except => dropdowns.forEach(item => {
    if (item !== except) item.setOpen(false);
  });

  document.querySelectorAll('.nav-dropdown').forEach(root => {
    const trigger = root.querySelector('.nav-dropdown-trigger');
    const panel = root.querySelector('.nav-submenu');
    const links = [...panel.querySelectorAll('a')];
    let closeTimer;
    const item = { root, setOpen(open) {
      clearTimeout(closeTimer);
      panel.hidden = !open;
      trigger.setAttribute('aria-expanded', String(open));
      if (open) closeDropdowns(item);
    } };
    dropdowns.push(item);
    trigger.addEventListener('click', () => item.setOpen(panel.hidden));
    root.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') item.setOpen(true);
    });
    root.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      closeTimer = setTimeout(() => {
        if (!root.contains(document.activeElement)) item.setOpen(false);
      }, 120);
    });
    root.addEventListener('focusout', event => {
      if (!root.contains(event.relatedTarget) && !root.matches(':hover')) item.setOpen(false);
    });
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !panel.hidden) {
        item.setOpen(false);
        trigger.focus();
        event.preventDefault();
        event.stopPropagation();
      } else if (event.target === trigger && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
        item.setOpen(true);
        links[event.key === 'ArrowDown' ? 0 : links.length - 1]?.focus();
        event.preventDefault();
      } else if (links.includes(event.target) && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        const index = links.indexOf(event.target);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? links.length - 1 :
          (index + (event.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
        links[next].focus();
        event.preventDefault();
      }
    });
    links.forEach(link => link.addEventListener('click', () => item.setOpen(false)));
  });
  document.addEventListener('pointerdown', event => {
    dropdowns.forEach(item => {
      if (!item.root.contains(event.target)) item.setOpen(false);
    });
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeDropdowns();
  });

  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('mobile-nav');
  if (!toggle || !menu) return;
  new MutationObserver(() => {
    if (menu.hidden) closeDropdowns();
  }).observe(menu, { attributes: true, attributeFilter: ['hidden'] });
  if (document.currentScript?.dataset.mobileMenu === 'external') return;
  const setOpen = open => {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    if (!open) closeDropdowns();
  };
  toggle.addEventListener('click', () => setOpen(menu.hidden));
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) { setOpen(false); toggle.focus(); }
  });
  matchMedia('(min-width: 1151px)').addEventListener('change', event => {
    if (event.matches) setOpen(false);
  });
})();
