// Comportamiento compartido: menú móvil, encabezado y aparición de secciones.
(function () {
  const header = document.querySelector('.site-header');
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');

  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    header.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.style.overflow = open ? 'hidden' : '';
    // El contenido tapado por el menú no debe recibir el foco.
    document.querySelectorAll('main, footer').forEach(el => { el.inert = open; });
  }
  burger.addEventListener('click', () => setMenu(!header.classList.contains('menu-open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('menu-open')) { setMenu(false); burger.focus(); }
  });
  matchMedia('(min-width:861px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { items.forEach(el => el.classList.add('in')); return; }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); observer.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -40px' });
  items.forEach(el => observer.observe(el));
})();
