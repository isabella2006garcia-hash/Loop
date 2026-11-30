/* =========================================================
   LOOP — Portal estudiante · El hilo
   ========================================================= */

(function () {

  const STORAGE_KEY = 'loop_hilo_evidencias';
  const MAX_POLAROIDS = 10;

  const polaroidsContainer = document.getElementById('pl-polaroids');
  const bancoBtn           = document.getElementById('pl-banco');
  const backdrop           = document.getElementById('pl-modal-backdrop');
  const closeBtn           = document.getElementById('pl-modal-close');
  const cancelBtn          = document.getElementById('pl-modal-cancel');
  const saveBtn            = document.getElementById('pl-modal-save');
  const modalTitle         = document.getElementById('pl-modal-title');
  const fotoLabel          = document.getElementById('pl-modal-foto-label');
  const fotoPreview        = document.getElementById('pl-modal-foto-preview');
  const fotoInput          = document.getElementById('pl-modal-foto-input');
  const tituloInput        = document.getElementById('pl-modal-titulo');
  const descripcionInput   = document.getElementById('pl-modal-descripcion');

  let evidencias       = [];      // array de objetos
  let evidenciaEditId  = null;    // id de la evidencia que se está editando
  let fotoActualBase64 = null;    // foto cargada en el modal (todavía no guardada)

  /* ============================================================
     PERSISTENCIA
  ============================================================ */

  function cargarEvidencias() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      evidencias = raw ? JSON.parse(raw) : [];
    } catch (e) {
      evidencias = [];
    }
  }

  function guardarEvidencias() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(evidencias));
    } catch (e) {
      alert('No se pudo guardar. El almacenamiento está lleno.\nElimina algunas evidencias para liberar espacio.');
    }
  }

  /* ============================================================
     COMPRESIÓN DE FOTO
  ============================================================ */

  function comprimirImagen(file, maxDim = 500, quality = 0.75) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let { width, height } = img;
          if (width > height && width > maxDim) {
            height = (height / width) * maxDim;
            width = maxDim;
          } else if (height > maxDim) {
            width = (width / height) * maxDim;
            height = maxDim;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /* ============================================================
     MODAL
  ============================================================ */

  function abrirModalNuevo() {
    evidenciaEditId  = null;
    fotoActualBase64 = null;
    modalTitle.textContent = 'Nueva evidencia';
    tituloInput.value      = '';
    descripcionInput.value = '';
    fotoInput.value        = '';
    fotoPreview.style.backgroundImage = '';
    fotoPreview.classList.remove('has-foto');
    saveBtn.textContent = 'Guardar';
    backdrop.hidden = false;
    setTimeout(() => tituloInput.focus(), 200);
  }

  function abrirModalEditar(evidencia) {
    evidenciaEditId  = evidencia.id;
    fotoActualBase64 = evidencia.foto;
    modalTitle.textContent = 'Editar evidencia';
    tituloInput.value      = evidencia.titulo;
    descripcionInput.value = evidencia.descripcion || '';
    fotoInput.value        = '';
    fotoPreview.style.backgroundImage = `url('${evidencia.foto}')`;
    fotoPreview.classList.add('has-foto');
    saveBtn.textContent = 'Guardar cambios';
    backdrop.hidden = false;
    setTimeout(() => tituloInput.focus(), 200);
  }

  function cerrarModal() {
    backdrop.hidden = true;
    evidenciaEditId  = null;
    fotoActualBase64 = null;
  }

  /* ============================================================
     GUARDAR EVIDENCIA
  ============================================================ */

  async function guardarEvidencia() {
    const titulo      = tituloInput.value.trim();
    const descripcion = descripcionInput.value.trim();

    if (!fotoActualBase64) {
      flashError(fotoPreview, 'border');
      return;
    }
    if (!titulo) {
      flashError(tituloInput, 'border');
      tituloInput.focus();
      return;
    }

    if (evidenciaEditId) {
      // Editar
      const ev = evidencias.find(e => e.id === evidenciaEditId);
      if (ev) {
        ev.titulo      = titulo;
        ev.descripcion = descripcion;
        ev.foto        = fotoActualBase64;
      }
    } else {
      // Nueva
      const containerRect = polaroidsContainer.getBoundingClientRect();
      const nueva = {
        id:          'ev_' + Date.now() + '_' + Math.floor(Math.random()*1000),
        titulo,
        descripcion,
        foto:        fotoActualBase64,
        posX:        randomBetween(240, Math.max(280, containerRect.width - 210)),
        posY:        randomBetween(40,  Math.max(80,  containerRect.height - 250)),
        rot:         randomBetween(-6, 6).toFixed(1)
      };
      evidencias.push(nueva);
    }

    guardarEvidencias();
    renderPolaroids();
    actualizarBancoEstado();
    cerrarModal();
  }

  function flashError(el, type = 'border') {
    if (type === 'border') {
      const original = el.style.borderColor || '';
      el.style.borderColor = '#C94444';
      setTimeout(() => { el.style.borderColor = original; }, 1500);
    }
  }

  function randomBetween(min, max) {
    return Math.random() * (max - min) + min;
  }

  /* ============================================================
     RENDER POLAROIDS
  ============================================================ */

  function renderPolaroids() {
    polaroidsContainer.innerHTML = '';
    evidencias.forEach(ev => polaroidsContainer.appendChild(crearElementoPolaroid(ev)));
  }

  function crearElementoPolaroid(ev) {
    const el = document.createElement('div');
    el.className   = 'pl-polaroid';
    el.dataset.id  = ev.id;
    el.style.left  = ev.posX + 'px';
    el.style.top   = ev.posY + 'px';
    el.style.setProperty('--rot', ev.rot + 'deg');

    el.innerHTML = `
      <div class="pl-polaroid-foto" style="background-image: url('${ev.foto}');"></div>
      <div class="pl-polaroid-titulo">${escapeHTML(ev.titulo)}</div>
      <button class="pl-polaroid-x" aria-label="Eliminar evidencia" title="Eliminar">×</button>
      <div class="pl-polaroid-info" aria-hidden="true" title="Click para ver la información completa">i</div>
    `;

    // Click en la X → eliminar
    const xBtn = el.querySelector('.pl-polaroid-x');
    xBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      eliminarEvidencia(ev.id);
    });
    xBtn.addEventListener('pointerdown', (e) => e.stopPropagation());

    // Click en el polaroid (sin arrastre) → editar
    el.addEventListener('click', (e) => {
      if (el._wasDragged) {
        el._wasDragged = false;
        return;
      }
      if (e.target.classList.contains('pl-polaroid-x')) return;
      const current = evidencias.find(x => x.id === el.dataset.id);
      if (current) abrirModalEditar(current);
    });

    // Drag
    hacerArrastrable(el, ev);

    return el;
  }

  function eliminarEvidencia(id) {
    const el = polaroidsContainer.querySelector(`[data-id="${id}"]`);
    if (el) el.classList.add('removing');
    setTimeout(() => {
      evidencias = evidencias.filter(e => e.id !== id);
      guardarEvidencias();
      renderPolaroids();
      actualizarBancoEstado();
    }, 350);
  }

  /* ============================================================
     DRAG
  ============================================================ */

  function hacerArrastrable(el, ev) {
    let dragState = null;

    el.addEventListener('pointerdown', (e) => {
      if (e.target.classList.contains('pl-polaroid-x')) return;
      e.preventDefault();

      const containerRect = polaroidsContainer.getBoundingClientRect();
      const elRect        = el.getBoundingClientRect();

      dragState = {
        pointerId: e.pointerId,
        offsetX:   e.clientX - elRect.left,
        offsetY:   e.clientY - elRect.top,
        startX:    e.clientX,
        startY:    e.clientY,
        moved:     false
      };

      el.setPointerCapture(e.pointerId);
      el.classList.add('dragging');
      el.addEventListener('pointermove',   onMove);
      el.addEventListener('pointerup',     onUp);
      el.addEventListener('pointercancel', onUp);
    });

    function onMove(e) {
      if (!dragState) return;
      const containerRect = polaroidsContainer.getBoundingClientRect();
      const x = e.clientX - containerRect.left - dragState.offsetX;
      const y = e.clientY - containerRect.top  - dragState.offsetY;

      const maxX = containerRect.width  - el.offsetWidth;
      const maxY = containerRect.height - el.offsetHeight;
      const limX = Math.max(0, Math.min(x, maxX));
      const limY = Math.max(0, Math.min(y, maxY));

      el.style.left = limX + 'px';
      el.style.top  = limY + 'px';

      const dx = Math.abs(e.clientX - dragState.startX);
      const dy = Math.abs(e.clientY - dragState.startY);
      if (dx > 4 || dy > 4) dragState.moved = true;
    }

    function onUp(e) {
      if (!dragState) return;
      el.classList.remove('dragging');
      try { el.releasePointerCapture(dragState.pointerId); } catch(_) {}
      el.removeEventListener('pointermove',   onMove);
      el.removeEventListener('pointerup',     onUp);
      el.removeEventListener('pointercancel', onUp);

      if (dragState.moved) {
        el._wasDragged = true;
        // Persistir nueva posición
        const current = evidencias.find(x => x.id === el.dataset.id);
        if (current) {
          current.posX = parseFloat(el.style.left);
          current.posY = parseFloat(el.style.top);
          guardarEvidencias();
        }
      }
      dragState = null;
    }
  }

  /* ============================================================
     ESTADO DEL BANCO
  ============================================================ */

  function actualizarBancoEstado() {
    if (evidencias.length >= MAX_POLAROIDS) {
      bancoBtn.classList.add('disabled');
    } else {
      bancoBtn.classList.remove('disabled');
    }
  }

  /* ============================================================
     HELPERS
  ============================================================ */

  function escapeHTML(s) {
    return (s || '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[c]);
  }

  /* ============================================================
     LISTENERS
  ============================================================ */

  bancoBtn.addEventListener('click', () => {
    if (bancoBtn.classList.contains('disabled')) {
      bancoBtn.classList.add('shaking');
      setTimeout(() => bancoBtn.classList.remove('shaking'), 400);
      return;
    }
    abrirModalNuevo();
  });

  fotoInput.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Por favor selecciona un archivo de imagen.');
      return;
    }
    try {
      fotoPreview.classList.add('loading');
      const base64 = await comprimirImagen(file);
      fotoActualBase64 = base64;
      fotoPreview.style.backgroundImage = `url('${base64}')`;
      fotoPreview.classList.add('has-foto');
      fotoPreview.classList.remove('loading');
    } catch (err) {
      alert('No se pudo procesar la imagen. Intenta con otra.');
      fotoPreview.classList.remove('loading');
    }
  });

  closeBtn.addEventListener('click',  cerrarModal);
  cancelBtn.addEventListener('click', cerrarModal);
  saveBtn.addEventListener('click',   guardarEvidencia);

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) cerrarModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !backdrop.hidden) cerrarModal();
  });

  /* ============================================================
     INIT
  ============================================================ */

  cargarEvidencias();
  renderPolaroids();
  actualizarBancoEstado();

})();
