// Video de portada y formulario de cotización.
(function () {
  // El video solo se descarga en pantallas grandes, sin ahorro de datos y sin reducción de movimiento.
  const video = document.querySelector('.hero video');
  const toggle = document.getElementById('videoToggle');
  const wants = matchMedia('(min-width:901px)').matches &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    !(navigator.connection && navigator.connection.saveData);

  if (video && wants) {
    let pausedByUser = false;
    video.querySelectorAll('source').forEach(s => { s.src = s.dataset.src; });
    video.load();
    video.addEventListener('playing', () => { video.hidden = false; toggle.hidden = false; }, { once: true });
    video.hidden = false;
    video.play().catch(() => { video.hidden = true; });
    toggle.addEventListener('click', () => {
      pausedByUser = !video.paused;
      pausedByUser ? video.pause() : video.play();
      toggle.textContent = pausedByUser ? 'Reproducir video' : 'Pausar video';
    });
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
      else if (!pausedByUser) video.play().catch(() => {});
    }).observe(video.parentElement);
  }

  // Formulario → mensaje de WhatsApp. Los datos no se guardan en el sitio.
  const form = document.getElementById('quoteForm');
  const error = document.getElementById('quoteError');
  const fecha = document.getElementById('cFecha');
  const now = new Date();
  fecha.min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const val = id => document.getElementById(id).value.trim();
    const fields = [...form.querySelectorAll('[required]'), document.getElementById('cPersonas')];
    let firstBad = null;
    fields.forEach(f => {
      const bad = !f.value.trim() || !f.validity.valid;
      f.setAttribute('aria-invalid', String(bad));
      if (bad && !firstBad) firstBad = f;
    });
    if (firstBad) {
      error.textContent = 'Revisa los campos marcados. El evento es desde 15 personas y la fecha no puede ser pasada.';
      error.hidden = false;
      firstBad.focus();
      return;
    }
    error.hidden = true;
    const fechaFmt = new Date(val('cFecha') + 'T12:00:00')
      .toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
    const nota = val('cNota');
    const msg = `Hola Dulzoso 🐻\n\nMe interesa cotizar un evento:\n- Nombre: ${val('cNombre')}\n- Tipo: ${val('cTipo')}\n- Personas: ${val('cPersonas')}\n- Fecha: ${fechaFmt}\n- Mi WhatsApp: ${val('cWA')}${nota ? `\n- Detalles: ${nota}` : ''}\n\n¿Me pueden enviar información sobre los paquetes?`;
    window.open(`https://wa.me/573003477505?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });
})();
