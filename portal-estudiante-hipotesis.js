/* =========================================================
   LOOP — Portal estudiante · Registro de hipótesis
   ========================================================= */

(function () {
  const MAX_HIPOTESIS = 2;

  const notasContainer = document.getElementById('ph-notas-container');
  const nuevaBtn       = document.getElementById('ph-nueva-btn');
  const backdrop       = document.getElementById('ph-modal-backdrop');
  const closeBtn       = document.getElementById('ph-modal-close');
  const cancelBtn      = document.getElementById('ph-modal-cancel');
  const saveBtn        = document.getElementById('ph-modal-save');
  const textarea       = document.getElementById('ph-modal-text');
  const modalTitle     = document.getElementById('ph-modal-title');

  let notaEnEdicion = null;                 // referencia a la nota que se está editando
  let notasCreadas  = 0;                    // contador para asignar posiciones iniciales

  /* ---------- Posiciones iniciales (relativas al container) ---------- */
  const POSICIONES = [
    { left: 60,  top: 70  },   // primera: mitad izquierda
    { left: 390, top: 80  }    // segunda: mitad derecha (al otro lado de la línea)
  ];

  /* ---------- Abrir modal ---------- */
  function abrirModal(nota = null) {
    notaEnEdicion = nota;
    if (nota) {
      modalTitle.textContent = 'Edita tu hipótesis';
      textarea.value = nota.dataset.texto || '';
    } else {
      modalTitle.textContent = 'Escribe tu hipótesis';
      textarea.value = '';
    }
    backdrop.hidden = false;
    setTimeout(() => textarea.focus(), 200);
  }

  function cerrarModal() {
    backdrop.hidden = true;
    notaEnEdicion = null;
  }

  /* ---------- Guardar hipótesis ---------- */
  function guardarHipotesis() {
    const texto = textarea.value.trim();
    if (!texto) {
      textarea.focus();
      textarea.style.borderColor = '#C94444';
      setTimeout(() => { textarea.style.borderColor = ''; }, 1500);
      return;
    }

    if (notaEnEdicion) {
      // Editar existente
      notaEnEdicion.dataset.texto = texto;
      notaEnEdicion.querySelector('.ph-nota-texto').textContent = texto;
    } else {
      // Crear nueva
      crearNota(texto);
    }
    cerrarModal();
  }

  /* ---------- Crear nueva nota ---------- */
  function crearNota(texto) {
    const idx = notasCreadas % POSICIONES.length;
    const pos = POSICIONES[idx];
    notasCreadas++;

    const nota = document.createElement('div');
    nota.className = 'ph-nota';
    nota.dataset.texto = texto;
    nota.style.left = pos.left + 'px';
    nota.style.top  = pos.top  + 'px';

    nota.innerHTML = `
      <img src="assets/hipotesis/nota_hipotesis.png" class="ph-nota-bg" alt="">
      <div class="ph-nota-texto">${escapeHTML(texto)}</div>
      <button class="ph-nota-x" aria-label="Eliminar hipótesis">×</button>
    `;

    notasContainer.appendChild(nota);

    // Listeners de la nota
    const xBtn = nota.querySelector('.ph-nota-x');
    xBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      eliminarNota(nota);
    });
    xBtn.addEventListener('pointerdown', (e) => e.stopPropagation());

    // Click (sin drag) → editar
    nota.addEventListener('click', (e) => {
      if (nota._wasDragged) {
        nota._wasDragged = false;
        return;
      }
      if (e.target.classList.contains('ph-nota-x')) return;
      abrirModal(nota);
    });

    // Drag
    hacerArrastrable(nota);

    // Actualizar estado del botón
    actualizarEstadoBoton();
  }

  /* ---------- Eliminar nota ---------- */
  function eliminarNota(nota) {
    nota.classList.add('removing');
    setTimeout(() => {
      nota.remove();
      actualizarEstadoBoton();
    }, 300);
  }

  /* ---------- Max 2: deshabilita el botón ---------- */
  function actualizarEstadoBoton() {
    const cantidad = notasContainer.querySelectorAll('.ph-nota:not(.removing)').length;
    if (cantidad >= MAX_HIPOTESIS) {
      nuevaBtn.classList.add('disabled');
    } else {
      nuevaBtn.classList.remove('disabled');
    }
  }

  /* ---------- Drag ---------- */
  function hacerArrastrable(nota) {
    let dragState = null;

    nota.addEventListener('pointerdown', (e) => {
      // No arrastrar si el click fue en la X
      if (e.target.classList.contains('ph-nota-x')) return;

      e.preventDefault();
      const containerRect = notasContainer.getBoundingClientRect();
      const notaRect      = nota.getBoundingClientRect();

      dragState = {
        pointerId: e.pointerId,
        offsetX: e.clientX - notaRect.left,
        offsetY: e.clientY - notaRect.top,
        startX:  e.clientX,
        startY:  e.clientY,
        moved: false
      };

      nota.setPointerCapture(e.pointerId);
      nota.classList.add('dragging');
      nota.addEventListener('pointermove', onMove);
      nota.addEventListener('pointerup',   onUp);
      nota.addEventListener('pointercancel', onUp);
    });

    function onMove(e) {
      if (!dragState) return;
      const containerRect = notasContainer.getBoundingClientRect();
      const x = e.clientX - containerRect.left - dragState.offsetX;
      const y = e.clientY - containerRect.top  - dragState.offsetY;

      // Limitar a la zona del container
      const maxX = containerRect.width  - nota.offsetWidth;
      const maxY = containerRect.height - nota.offsetHeight;
      const limX = Math.max(0, Math.min(x, maxX));
      const limY = Math.max(0, Math.min(y, maxY));

      nota.style.left = limX + 'px';
      nota.style.top  = limY + 'px';

      // Marcar como "sí se movió" si pasa un threshold
      const dx = Math.abs(e.clientX - dragState.startX);
      const dy = Math.abs(e.clientY - dragState.startY);
      if (dx > 4 || dy > 4) dragState.moved = true;
    }

    function onUp(e) {
      if (!dragState) return;
      nota.classList.remove('dragging');
      nota.releasePointerCapture(dragState.pointerId);
      nota.removeEventListener('pointermove', onMove);
      nota.removeEventListener('pointerup',   onUp);
      nota.removeEventListener('pointercancel', onUp);
      if (dragState.moved) nota._wasDragged = true;
      dragState = null;
    }
  }

  /* ---------- Helpers ---------- */
  function escapeHTML(s) {
    return s.replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[c]);
  }

  /* ---------- Listeners del botón y modal ---------- */
  nuevaBtn.addEventListener('click', () => {
    if (nuevaBtn.classList.contains('disabled')) {
      nuevaBtn.classList.add('shaking');
      setTimeout(() => nuevaBtn.classList.remove('shaking'), 400);
      return;
    }
    abrirModal();
  });

  closeBtn.addEventListener('click', cerrarModal);
  cancelBtn.addEventListener('click', cerrarModal);
  saveBtn.addEventListener('click', guardarHipotesis);

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) cerrarModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !backdrop.hidden) cerrarModal();
    if (e.key === 'Enter' && e.ctrlKey && !backdrop.hidden) guardarHipotesis();
  });

})();
