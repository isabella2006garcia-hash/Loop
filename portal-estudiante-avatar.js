/* =========================================================
   LOOP — Portal estudiante · Personaliza tu ávatar
   ========================================================= */

(function () {
  const STORAGE_KEY = 'loop_avatar_estudiante';

  const avataresWrap = document.querySelector('.pa-avatares');
  const avatares     = document.querySelectorAll('.pa-avatar');
  const stickers     = document.querySelectorAll('.pa-sticker');
  const guardarBtn   = document.getElementById('pa-guardar');
  const tableroWrap  = document.querySelector('.pa-tablero-wrap');

  // Estado
  let avatarSeleccionado = null;      // 'nino_1' | 'nino_2' | 'nina_1' | 'nina_3'
  let avatarEl           = null;      // nodo del avatar seleccionado
  const posicionesOriginales = {};    // id → {left, top, width}
  const stickersColocados    = {};    // id → {x, y} (relativo al avatar)

  /* ---------- Guardar las posiciones originales del pool ---------- */
  stickers.forEach(st => {
    posicionesOriginales[st.dataset.id] = {
      left:  st.style.left,
      top:   st.style.top,
      width: st.style.width
    };
  });

  /* ---------- Selección de avatar ---------- */
  avatares.forEach(av => {
    av.addEventListener('click', () => {
      // Si ya hay stickers colocados, los devolvemos al pool antes de cambiar
      if (avatarSeleccionado && avatarSeleccionado !== av.dataset.avatar) {
        devolverTodosAlPool();
      }
      seleccionarAvatar(av);
    });
  });

  // Punto donde queremos centrar el avatar seleccionado dentro del tablero-wrap.
  // Esto lo mantiene lejos de los stickers (que viven en x > 430) y del "2026".
  const FOCUS_CX = 220;
  const FOCUS_CY = 300;
  const AVATAR_W = 165;
  const AVATAR_H = 214;

  function seleccionarAvatar(av) {
    avatares.forEach(a => {
      a.classList.remove('pa-avatar-selected');
      a.style.removeProperty('--sel-dx');
      a.style.removeProperty('--sel-dy');
    });

    // Centro actual del avatar en su posición de grid
    const avLeft = parseFloat(av.style.left) || 0;
    const avTop  = parseFloat(av.style.top)  || 0;
    const avCX   = avLeft + AVATAR_W / 2;
    const avCY   = avTop  + AVATAR_H / 2;

    // Translate necesario para centrarlo en FOCUS
    const dx = FOCUS_CX - avCX;
    const dy = FOCUS_CY - avCY;

    av.style.setProperty('--sel-dx', dx + 'px');
    av.style.setProperty('--sel-dy', dy + 'px');
    av.classList.add('pa-avatar-selected');
    avataresWrap.classList.add('has-selection');
    avatarSeleccionado = av.dataset.avatar;
    avatarEl = av;
  }

  /* ---------- Drag-and-drop de stickers ---------- */
  stickers.forEach(sticker => {
    sticker.addEventListener('pointerdown', iniciarDrag);
  });

  let dragState = null;

  function iniciarDrag(e) {
    e.preventDefault();
    const sticker = e.currentTarget;

    // Si el sticker ya está colocado, un click lo quita (no se arrastra)
    if (sticker.classList.contains('placed')) {
      return;
    }

    // Requiere avatar seleccionado para arrastrar
    if (!avatarSeleccionado) {
      // Feedback visual: agita los avatares
      avataresWrap.animate(
        [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-6px)' },
          { transform: 'translateX(6px)' },
          { transform: 'translateX(-4px)' },
          { transform: 'translateX(0)' }
        ],
        { duration: 300, easing: 'ease-in-out' }
      );
      return;
    }

    sticker.setPointerCapture(e.pointerId);
    sticker.classList.add('dragging');

    const rect = sticker.getBoundingClientRect();
    const tableroRect = tableroWrap.getBoundingClientRect();

    dragState = {
      sticker,
      pointerId: e.pointerId,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      tableroRect,
      startLeft: sticker.style.left,
      startTop:  sticker.style.top
    };

    sticker.addEventListener('pointermove', moverDrag);
    sticker.addEventListener('pointerup',   finalizarDrag);
    sticker.addEventListener('pointercancel', cancelarDrag);
  }

  function moverDrag(e) {
    if (!dragState) return;
    const { sticker, offsetX, offsetY, tableroRect } = dragState;

    // Posición relativa al tablero-wrap
    const x = e.clientX - tableroRect.left - offsetX;
    const y = e.clientY - tableroRect.top  - offsetY;

    sticker.style.left = x + 'px';
    sticker.style.top  = y + 'px';
  }

  function finalizarDrag(e) {
    if (!dragState) return;
    const { sticker } = dragState;
    sticker.classList.remove('dragging');
    sticker.releasePointerCapture(dragState.pointerId);
    sticker.removeEventListener('pointermove', moverDrag);
    sticker.removeEventListener('pointerup',   finalizarDrag);
    sticker.removeEventListener('pointercancel', cancelarDrag);

    // ¿Cayó dentro del avatar seleccionado?
    const avatarRect  = avatarEl.getBoundingClientRect();
    const stickerRect = sticker.getBoundingClientRect();
    const stickerCx   = stickerRect.left + stickerRect.width / 2;
    const stickerCy   = stickerRect.top  + stickerRect.height / 2;

    const dentro =
      stickerCx >= avatarRect.left   && stickerCx <= avatarRect.right &&
      stickerCy >= avatarRect.top    && stickerCy <= avatarRect.bottom;

    if (dentro) {
      colocarEnAvatar(sticker, stickerRect, avatarRect);
    } else {
      devolverAPool(sticker);
    }

    dragState = null;
  }

  function cancelarDrag(e) {
    if (!dragState) return;
    const { sticker } = dragState;
    sticker.classList.remove('dragging');
    devolverAPool(sticker);
    dragState = null;
  }

  function colocarEnAvatar(sticker, stickerRect, avatarRect) {
    // Posición relativa al avatar (porcentaje para persistir)
    const relX = (stickerRect.left - avatarRect.left) / avatarRect.width;
    const relY = (stickerRect.top  - avatarRect.top)  / avatarRect.height;

    sticker.classList.add('placed');
    stickersColocados[sticker.dataset.id] = { x: relX, y: relY };

    // Diferimos el listener de click para evitar que el click fantasma del
    // mismo gesto pointerup lo dispare y elimine el sticker al instante.
    setTimeout(() => {
      sticker.addEventListener('click', quitarDelAvatar);
    }, 50);
  }

  function quitarDelAvatar(e) {
    const sticker = e.currentTarget;
    if (!sticker.classList.contains('placed')) return;
    sticker.classList.remove('placed');
    sticker.removeEventListener('click', quitarDelAvatar);
    delete stickersColocados[sticker.dataset.id];
    devolverAPool(sticker);
  }

  function devolverAPool(sticker) {
    const orig = posicionesOriginales[sticker.dataset.id];
    sticker.style.left  = orig.left;
    sticker.style.top   = orig.top;
    sticker.style.width = orig.width;
  }

  function devolverTodosAlPool() {
    stickers.forEach(st => {
      if (st.classList.contains('placed')) {
        st.classList.remove('placed');
        st.removeEventListener('click', quitarDelAvatar);
      }
      devolverAPool(st);
    });
    Object.keys(stickersColocados).forEach(k => delete stickersColocados[k]);
  }

  /* ---------- Guardar ávatar ---------- */
  guardarBtn.addEventListener('click', () => {
    if (!avatarSeleccionado) {
      // Agitar avatares para avisar
      avataresWrap.animate(
        [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-8px)' },
          { transform: 'translateX(8px)' },
          { transform: 'translateX(-5px)' },
          { transform: 'translateX(0)' }
        ],
        { duration: 350, easing: 'ease-in-out' }
      );
      return;
    }

    const datos = {
      avatar: avatarSeleccionado,
      stickers: { ...stickersColocados }
    };

    // Guardado y redirección se activan cuando exista portal-estudiante-equipo.html
    //
    //   try { localStorage.setItem(STORAGE_KEY, JSON.stringify(datos)); }
    //   catch (e) { /* ignorar */ }
    //   window.location.href = 'portal-estudiante-equipo.html';

    console.log('ÁVATAR GUARDADO:', datos);
    alert(`¡Listo! Guardaste el ávatar "${avatarSeleccionado}" con ${Object.keys(stickersColocados).length} sticker(s).`);
  });

  /* ---------- Tabs debajo del tablero ---------- */
  const rutasTabs = {
    'inicio':  'portal-estudiante.html',
    'equipo':  'portal-estudiante-registro.html',
    'el-hilo': 'portal-estudiante-hilo.html'
  };

  document.querySelectorAll('.pa-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const tgt = tab.dataset.target;
      if (tgt && rutasTabs[tgt]) {
        window.location.href = rutasTabs[tgt];
      }
    });
  });

})();
