/* =========================================================
   LOOP — Portal docente · Modelo Loop
   ========================================================= */

(function () {
  'use strict';

  // ---------- Nav placeholders ----------
  // "El hilo" todavía no existe — mostrar aviso suave
  document.querySelectorAll('.pd-nav-link[data-target]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      // Mostrar un aviso suave (no un alert agresivo)
      var msg = document.createElement('div');
      msg.className = 'pd-toast';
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

  // ---------- Checklist persistente en localStorage ----------
  var STORAGE_KEY = 'loop_docente_checklist';

  function loadState() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      var inputs = document.querySelectorAll('.pd-check input[type="checkbox"]');
      inputs.forEach(function (input, idx) {
        if (saved[idx]) input.checked = true;
      });
    } catch (e) { /* ignorar */ }
  }

  function saveState() {
    var inputs = document.querySelectorAll('.pd-check input[type="checkbox"]');
    var state = Array.prototype.map.call(inputs, function (i) { return i.checked; });
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignorar */ }
  }

  document.querySelectorAll('.pd-check input[type="checkbox"]').forEach(function (input) {
    input.addEventListener('change', saveState);
  });

  loadState();

  // ---------- Animación suave al hacer scroll a bloques ----------
  // Solo se oculta inicialmente lo que está debajo del fold; lo visible
  // de entrada aparece sin fade para no romper la experiencia.
  var blocks = document.querySelectorAll('.pd-block');
  var vh = window.innerHeight;

  blocks.forEach(function (b) {
    var top = b.getBoundingClientRect().top;
    // Si ya está (casi) en el viewport al cargar, dejarlo visible
    if (top < vh - 60) {
      b.style.opacity = '1';
      b.style.transform = 'none';
    } else {
      b.style.opacity = '0';
      b.style.transform = 'translateY(24px)';
      b.style.transition = 'opacity 0.55s ease, transform 0.55s ease';
    }
  });

  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (ent) {
        if (ent.isIntersecting) {
          ent.target.style.opacity = '1';
          ent.target.style.transform = 'translateY(0)';
          obs.unobserve(ent.target);
        }
      });
    }, { threshold: 0.08 });
    blocks.forEach(function (b) {
      if (b.style.opacity === '0') obs.observe(b);
    });
  } else {
    blocks.forEach(function (b) {
      b.style.opacity = '1';
      b.style.transform = 'none';
    });
  }

})();
