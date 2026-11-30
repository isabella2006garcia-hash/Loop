/* =========================================================
   LOOP — Portal estudiante · Pantalla INICIO
   ========================================================= */

const EQUIPO_KEY = 'loop_equipo_estudiante';

/* Si ya hay equipo registrado, la nota cambia de texto y va a "Ver mi equipo" */
function initNota() {
  const notaBtn  = document.getElementById('pe-nota');
  const notaText = document.getElementById('pe-nota-text');
  const equipo   = localStorage.getItem(EQUIPO_KEY);

  if (equipo) {
    notaText.textContent = 'Ver mi equipo';
    notaBtn.addEventListener('click', () => {
      window.location.href = 'portal-estudiante-equipo.html';
    });
  } else {
    notaBtn.addEventListener('click', () => {
      window.location.href = 'portal-estudiante-registro.html';
    });
  }
}

/* Tabs y nav */
function initNavs() {
  const routes = {
    'inicio':  'portal-estudiante.html',
    'equipo':  'portal-estudiante-registro.html',   /* la equipo.html aún no existe */
    'el-hilo': 'portal-estudiante-hilo.html'
  };

  document.querySelectorAll('.pe-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const tgt = tab.dataset.target;
      if (tgt && tgt !== 'inicio' && routes[tgt]) {
        window.location.href = routes[tgt];
      }
    });
  });

  document.querySelectorAll('.pe-nav-link[data-target]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const tgt = a.dataset.target;
      if (routes[tgt]) window.location.href = routes[tgt];
    });
  });
}

/* Click en la nota rosa de hipótesis → pantalla de registro de hipótesis */
function initHipotesisClick() {
  const hipo = document.querySelector('.pe-hipotesis');
  if (!hipo) return;
  hipo.addEventListener('click', () => {
    window.location.href = 'portal-estudiante-hipotesis.html';
  });
}

/* Init */
window.addEventListener('DOMContentLoaded', () => {
  initNota();
  initNavs();
  initHipotesisClick();
});
