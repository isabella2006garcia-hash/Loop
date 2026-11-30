/* =========================================================
   LOOP — Portal estudiante · Registro de equipo
   ========================================================= */

(function () {
  const STORAGE_KEY = 'loop_equipo_estudiante';

  // Color del input por equipo (extraído del centro de cada PNG de nota)
  const COLORES_EQUIPO = {
    '1': '#CA9877',   // durazno
    '2': '#CBAE78',   // mostaza
    '3': '#CECD79',   // lima
    '4': '#9AD0AC',   // menta
    '5': '#99B6CF',   // azul
    '6': '#B398CE'    // lila
  };

  const notas    = document.querySelectorAll('.pr-nota');
  const backdrop = document.getElementById('pr-modal-backdrop');
  const closeBtn = document.getElementById('pr-modal-close');
  const input    = document.getElementById('pr-modal-input');
  const finBtn   = document.getElementById('pr-modal-finalizar');

  let equipoActual = null;
  let liderActual  = null;

  /* ---------- Abrir modal ---------- */
  function abrirModal(equipo, lider) {
    equipoActual = equipo;
    liderActual  = lider;

    // Placeholder dinámico: el número del equipo cambia
    input.placeholder = `Para registrarte en el "Equipo ${equipo}" ingresa tu nombre completo`;

    // Color del input = color de la nota
    input.style.setProperty('--input-bg', COLORES_EQUIPO[equipo] || '#CA9877');

    // Limpiar input previo
    input.value = '';

    backdrop.hidden = false;
    setTimeout(() => input.focus(), 350);
  }

  /* ---------- Cerrar modal ---------- */
  function cerrarModal() {
    backdrop.hidden = true;
    equipoActual = null;
    liderActual  = null;
  }

  /* ---------- Finalizar: validar + guardar + redirigir ---------- */
  function finalizar() {
    const nombre = input.value.trim();
    if (!nombre) {
      input.focus();
      input.style.borderColor = '#C94444';
      setTimeout(() => { input.style.borderColor = ''; }, 1500);
      return;
    }

    // Guardamos registro + redirigimos a personalizar ávatar
    try {
      localStorage.setItem('loop_registro_temp', JSON.stringify({
        equipo: equipoActual,
        lider:  liderActual,
        nombre: nombre
      }));
    } catch (e) { /* ignorar */ }

    window.location.href = 'portal-estudiante-avatar.html';
  }

  /* ---------- Listeners ---------- */
  notas.forEach(nota => {
    nota.addEventListener('click', () => {
      const equipo = nota.getAttribute('data-equipo');
      const lider  = nota.getAttribute('data-lider');
      abrirModal(equipo, lider);
    });
  });

  closeBtn.addEventListener('click', cerrarModal);

  // Click en el backdrop (fuera del modal) cierra; click en el modal no
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) cerrarModal();
  });

  // ESC cierra
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !backdrop.hidden) cerrarModal();
  });

  // Enter en el input = Finalizar
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') finalizar();
  });

  finBtn.addEventListener('click', finalizar);
})();
