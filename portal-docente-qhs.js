/* =========================================================
   LOOP — Portal docente · ¿Qué hago si...?
   ========================================================= */

(function () {
  'use strict';

  // ---------- Contenido por nota ----------
  var CONTENIDO = {
    acompanar: {
      titulo: 'Acompañar la exploración',
      escenarios: [
        {
          q: 'El grupo te pregunta qué debe cambiar',
          a: 'Devuélvele la pregunta: ¿qué quieren observar?, ¿qué ingrediente creen que influye y por qué? La decisión es del grupo.'
        },
        {
          q: 'El grupo quiere cambiar varias cosas a la vez',
          a: 'Recuérdale la regla 1: una modificación principal por exploración. Así podrán saber qué provocó cada resultado.'
        },
        {
          q: 'El grupo quiere cambiar algo "porque sí"',
          a: 'Pídele la razón antes de que lo haga (regla 2). Si pueden explicar qué quieren mejorar o conocer con ese cambio, pueden avanzar.'
        },
        {
          q: 'El grupo siente que su hipótesis "falló"',
          a: 'Recuérdale la regla 3: una hipótesis no es una certeza. Lo importante es explicar qué pensaron, qué hicieron y qué evidencia obtuvieron.'
        },
        {
          q: 'Un grupo avanza más rápido que los demás',
          a: 'Pídele que registre con más detalle sus observaciones o que revise si sus datos respaldan su hipótesis. No adelantes contenido de la siguiente sesión.'
        }
      ]
    },
    mezcla: {
      titulo: 'Durante la preparación de la mezcla',
      escenarios: [
        {
          q: 'El grupo mide "a ojo"',
          a: 'Pídele que use la gramera, la taza o la cuchara medidora, y que revise que las cantidades estén dentro de los rangos del cuadernillo.'
        },
        {
          q: 'La gelatina forma grumos',
          a: 'Recuérdale agregarla poco a poco mientras revuelve. Que siga revolviendo a fuego bajo.'
        },
        {
          q: 'La mezcla se pega o se quema',
          a: 'Recuérdale mantener siempre el fuego bajo y revolver sin parar. Si se quemó, que lo anote como observación y, si el tiempo lo permite, prepare la mezcla de nuevo.'
        },
        {
          q: 'Falta un material',
          a: 'Revisa la lista de materiales de la Sesión 1: lo que trae el grupo y lo que aporta el laboratorio. Anota qué faltó para tenerlo en cuenta en la siguiente práctica.'
        }
      ]
    },
    secado: {
      titulo: 'Secado y resultados',
      escenarios: [
        {
          q: 'La lámina tarda en secar',
          a: 'El secado toma alrededor de 3 días. Pídele al grupo que la deje al aire, sin acelerarla, y que anote cuánto tardó.'
        },
        {
          q: 'Aparece hongo o moho en la lámina',
          a: 'No la manipules de cerca. Retírala con guantes, pídele al grupo que lo anote como observación y que lo tenga en cuenta en su análisis.'
        },
        {
          q: 'La lámina se rompe o se pega al desmoldar',
          a: 'Que la desmolden con cuidado. Si se rompe, los fragmentos también sirven para observar y registrar.'
        },
        {
          q: 'Los resultados no son los esperados',
          a: 'Eso también es evidencia. Pídele al grupo que compare con su hipótesis y decida qué cambiar en la siguiente ronda.'
        }
      ]
    },
    armado: {
      titulo: 'Armado del contenedor',
      escenarios: [
        {
          q: 'Faltan la plantilla impresa o las herramientas',
          a: 'Los estudiantes traen la plantilla impresa incluida en su cuadernillo. Revisa que la herramienta de calor esté lista antes de empezar.'
        },
        {
          q: 'La lámina se rasga al doblar o sellar',
          a: 'Que lo anoten como observación del resultado y analicen qué característica de su lámina influyó.'
        }
      ]
    },
    seguridad: {
      titulo: 'Seguridad y organización',
      reglas: [
        'Acompaña de cerca el uso de la estufa, los recipientes calientes y la herramienta de calor.',
        'En el laboratorio no se usan dispositivos electrónicos: el trabajo se registra en el cuadernillo impreso.',
        'La Sesión 3 se trabaja en dos clases: en la primera analizan la lámina 1 y plantean el cambio; en la segunda repiten el laboratorio con la receta ajustada.'
      ]
    }
  };

  // ---------- Referencias al DOM ----------
  var backdrop = document.getElementById('qhs-modal-backdrop');
  var modal    = backdrop.querySelector('.qhs-modal');
  var closeBtn = document.getElementById('qhs-modal-close');
  var titleEl  = document.getElementById('qhs-modal-title');
  var bodyEl   = document.getElementById('qhs-modal-body');

  // ---------- Abrir / cerrar ----------
  function abrirModal(key) {
    var data = CONTENIDO[key];
    if (!data) return;

    titleEl.textContent = data.titulo;

    var html = '';
    if (data.escenarios) {
      data.escenarios.forEach(function (sc) {
        html += '<div class="qhs-scenario">'
              +   '<div class="qhs-scenario-q">' + escapeHTML(sc.q) + '</div>'
              +   '<div class="qhs-scenario-a">' + escapeHTML(sc.a) + '</div>'
              + '</div>';
      });
    } else if (data.reglas) {
      data.reglas.forEach(function (r) {
        html += '<div class="qhs-rule"><p>' + escapeHTML(r) + '</p></div>';
      });
    }
    bodyEl.innerHTML = html;
    bodyEl.scrollTop = 0;

    backdrop.classList.add('qhs-show');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function cerrarModal() {
    backdrop.classList.remove('qhs-show');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function escapeHTML(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---------- Listeners ----------
  document.querySelectorAll('.qhs-nota').forEach(function (btn) {
    btn.addEventListener('click', function () {
      abrirModal(btn.dataset.key);
    });
  });

  closeBtn.addEventListener('click', cerrarModal);

  backdrop.addEventListener('click', function (e) {
    if (e.target === backdrop) cerrarModal();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && backdrop.classList.contains('qhs-show')) {
      cerrarModal();
    }
  });

  // ---------- Nav placeholder para "El hilo" ----------
  document.querySelectorAll('.qhs-nav-link[data-target]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var msg = document.createElement('div');
      msg.textContent = 'Esa sección todavía está en construcción.';
      msg.style.cssText =
        'position:fixed;top:110px;left:50%;transform:translateX(-50%);' +
        'background:#143A1E;color:#FFFAED;padding:14px 26px;border-radius:40px;' +
        'font-family:"Balsamiq Sans",sans-serif;font-size:16px;' +
        'box-shadow:0 10px 30px rgba(0,0,0,0.3);z-index:9999;' +
        'opacity:0;transition:opacity 0.25s ease;';
      document.body.appendChild(msg);
      requestAnimationFrame(function () { msg.style.opacity = '1'; });
      setTimeout(function () {
        msg.style.opacity = '0';
        setTimeout(function () { msg.remove(); }, 300);
      }, 1800);
    });
  });

})();
