/* =========================================================
   LOOP — Portal docente · El hilo (vista profesor)
   ========================================================= */

(function () {
  'use strict';

  // Datos mock: lo que los grupos han subido al hilo.
  // En una versión real esto vendría del backend/portal estudiante.
  var GRUPOS = [
    {
      id: 'equipo-1',
      nombre: 'Equipo 1',
      status: 'Sesión 2 · ronda 1',
      items: [
        { tipo: 'nota', tag: 'Hipótesis 1', texto: 'Si usamos más glicerina, la lámina quedará más <strong>flexible</strong>.', left: 20,  top: 90,  rot: -4 },
        { tipo: 'polaroid', foto: 'crema', caption: 'Lámina 1 · recién vertida', left: 280, top: 70,  rot: 3 },
        { tipo: 'obs', texto: 'La mezcla quedó muy líquida, pero la logramos extender', left: 520, top: 110, rot: -2 },
        { tipo: 'nota', tag: 'Próximo paso', texto: 'Dejar secar 3 días y medir flexibilidad con el dedo.', left: 820, top: 90,  rot: 2 }
      ]
    },
    {
      id: 'equipo-2',
      nombre: 'Equipo 2',
      status: 'Sesión 3 · comparando rondas',
      items: [
        { tipo: 'nota', tag: 'Hipótesis 1', texto: 'Más agua → lámina más flexible.', left: 20,  top: 80,  rot: -3 },
        { tipo: 'polaroid', foto: 'ambar', caption: 'Ronda 1 · 20 ml extra', left: 260, top: 60,  rot: -2 },
        { tipo: 'obs', texto: 'Se rompió al desmoldar, pero los pedazos se podían doblar', left: 480, top: 95, rot: 2 },
        { tipo: 'nota', tag: 'Hipótesis 2', texto: 'Subir el almidón → será más <strong>rígida</strong>.', left: 20,  top: 330, rot: 2 },
        { tipo: 'polaroid', foto: 'oscura', caption: 'Ronda 2 · +5g almidón', left: 260, top: 310, rot: 3 },
        { tipo: 'obs', texto: '¡Se mantuvo entera! Más gruesa y opaca', left: 480, top: 340, rot: -2 },
        { tipo: 'nota', tag: 'Conclusión', texto: 'La hipótesis 2 funcionó. El almidón sí da rigidez.', left: 780, top: 220, rot: 3 }
      ]
    },
    {
      id: 'equipo-3',
      nombre: 'Equipo 3',
      status: 'Sesión 1 · planteando',
      items: [
        { tipo: 'nota', tag: 'Hipótesis 1', texto: 'Si agregamos poca gelatina, la lámina será más <strong>transparente</strong>.', left: 60,  top: 100, rot: -2 },
        { tipo: 'nota', tag: 'Característica a estudiar', texto: 'Transparencia de la lámina.', left: 360, top: 80,  rot: 3 },
        { tipo: 'obs', texto: 'Queremos poder ver a través como un plástico normal', left: 640, top: 110, rot: -2 }
      ]
    },
    {
      id: 'equipo-4',
      nombre: 'Equipo 4',
      status: 'Sesión 4 · aplicando',
      items: [
        { tipo: 'nota', tag: 'Hipótesis final', texto: 'Con 1.5x glicerina la lámina sirve para envolver <strong>frutas pequeñas</strong>.', left: 20,  top: 80,  rot: -3 },
        { tipo: 'polaroid', foto: 'clara', caption: 'Lámina final · lista', left: 290, top: 60,  rot: 2 },
        { tipo: 'polaroid', foto: 'verdosa', caption: 'Prueba: envolver una fresa', left: 500, top: 70,  rot: -3 },
        { tipo: 'obs', texto: 'Aguantó 2 días sin romperse. ¡Se puede usar!', left: 720, top: 100, rot: 2 },
        { tipo: 'nota', tag: 'Qué aprendimos', texto: 'La glicerina hace la diferencia entre algo frágil y algo <strong>útil</strong>.', left: 100, top: 340, rot: 2 },
        { tipo: 'polaroid', foto: 'moho', caption: 'Lo que NO funcionó (ronda 2)', left: 420, top: 320, rot: -2 },
        { tipo: 'obs', texto: 'Se puso moho a los 5 días en lugar cerrado', left: 650, top: 350, rot: 3 }
      ]
    },
    {
      id: 'equipo-5',
      nombre: 'Equipo 5',
      status: 'Sesión 2 · ronda 1',
      items: [
        { tipo: 'nota', tag: 'Hipótesis 1', texto: 'Menos gelatina → lámina más <strong>delgada</strong>.', left: 30,  top: 90,  rot: -3 },
        { tipo: 'polaroid', foto: 'clara', caption: 'Lámina 1 · en molde', left: 300, top: 70, rot: 2 },
        { tipo: 'obs', texto: 'Se ve muy fina, da miedo que se rompa', left: 540, top: 100, rot: -2 }
      ]
    },
    {
      id: 'equipo-6',
      nombre: 'Equipo 6',
      status: 'Sin actividad reciente',
      items: []
    }
  ];

  var STORAGE_KEY = 'loop_profesor_grupo_sel';

  // Elementos
  var tabsEl   = document.getElementById('ph-tabs');
  var boardEl  = document.getElementById('ph-tablero-content');

  // Construir tabs
  GRUPOS.forEach(function (g) {
    var btn = document.createElement('button');
    btn.className = 'ph-tab';
    btn.textContent = g.nombre;
    btn.dataset.id = g.id;
    btn.addEventListener('click', function () { seleccionar(g.id); });
    tabsEl.appendChild(btn);
  });

  function seleccionar(id) {
    // marcar activo
    Array.prototype.forEach.call(tabsEl.querySelectorAll('.ph-tab'), function (t) {
      t.classList.toggle('ph-tab-active', t.dataset.id === id);
    });
    // render
    renderGrupo(id);
    // persistir
    try { localStorage.setItem(STORAGE_KEY, id); } catch (e) { /* ignorar */ }
  }

  function renderGrupo(id) {
    var g = GRUPOS.find(function (x) { return x.id === id; });
    if (!g) return;

    var html = ''
      + '<div class="ph-grupo-info">'
      +   '<span class="ph-grupo-nombre">' + esc(g.nombre) + '</span>'
      +   '<span class="ph-grupo-status">' + esc(g.status) + '</span>'
      + '</div>';

    if (!g.items.length) {
      html += '<div class="ph-empty">Este grupo aún no ha subido nada al hilo.</div>';
      boardEl.innerHTML = html;
      return;
    }

    g.items.forEach(function (it, idx) {
      var style = 'left:' + it.left + 'px;top:' + it.top + 'px;'
                + '--rot:' + (it.rot || 0) + 'deg;'
                + 'transform:rotate(' + (it.rot || 0) + 'deg);'
                + 'animation-delay:' + (idx * 0.07) + 's;';

      if (it.tipo === 'nota') {
        html += '<div class="ph-item" style="' + style + '">'
              +   '<div class="ph-nota">'
              +     (it.tag ? '<span class="ph-nota-tag">' + esc(it.tag) + '</span>' : '')
              +     '<div class="ph-nota-text">' + it.texto + '</div>'  // texto puede traer <strong>
              +   '</div>'
              + '</div>';
      } else if (it.tipo === 'polaroid') {
        html += '<div class="ph-item" style="' + style + '">'
              +   '<div class="ph-polaroid">'
              +     '<div class="ph-polaroid-foto ph-foto-' + esc(it.foto) + '"></div>'
              +     '<div class="ph-polaroid-caption">' + esc(it.caption) + '</div>'
              +   '</div>'
              + '</div>';
      } else if (it.tipo === 'obs') {
        html += '<div class="ph-item" style="' + style + '">'
              +   '<div class="ph-obs">'
              +     '<span class="ph-obs-label">Observación</span>'
              +     esc(it.texto)
              +   '</div>'
              + '</div>';
      }
    });

    boardEl.innerHTML = html;
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Selección inicial: la que estaba guardada, o la primera
  var inicial = GRUPOS[0].id;
  try {
    var saved = localStorage.getItem(STORAGE_KEY);
    if (saved && GRUPOS.find(function (x) { return x.id === saved; })) inicial = saved;
  } catch (e) { /* ignorar */ }

  seleccionar(inicial);

})();
