/* =========================================================
   LOOP — script.js
   ========================================================= */

const marca = document.getElementById('marca-inicio');
const path  = document.getElementById('camino-path');

/* Posición del SVG dentro del stage (Figma) */
const SVG_LEFT = 163;
const SVG_TOP  = 877;
const SVG_W    = 1176.5;
const SVG_H    = 790;

/* Dimensiones intrínsecas del viewBox */
const VB_W = 1178;
const VB_H = 805;

/* Tamaño de la marca (ovillo mint pequeño) */
const MARCA_W = 57;
const MARCA_H = 51;

/* Dónde queremos aterrizar en el scroll cuando el usuario:
   - clickea un menu item (va a esa sección)
   - clickea Regresar al menú (vuelve al laberinto)                 */
const SCROLL_TARGETS = {
  menu:          760,   // instrucción + laberinto en vista
  quees:        1950,   // título ¿Qué es? + pastilla + tarjetas
  mision:       2900,   // fondo misión completo
  vision:       3560,   // fondo visión completo
  valores:      4180,   // título Valores + 4 tarjetas
  iniciarsesion: null   // abre modal, no scrollea
};

/* =========================================================
   MARCA: posicionar sobre la línea azul
   ========================================================= */

function positionMarcaAt(pct) {
  if (!path) return;
  const total = path.getTotalLength();
  const point = path.getPointAtLength(total * pct);

  // Convertir de viewBox a píxeles del stage
  const x = SVG_LEFT + (point.x / VB_W) * SVG_W;
  const y = SVG_TOP  + (point.y / VB_H) * SVG_H;

  marca.style.left = `${x - MARCA_W / 2}px`;
  marca.style.top  = `${y - MARCA_H / 2}px`;
}

/* Encuentra el % del path más cercano a un punto (stage coords) */
function closestPctToStagePoint(stageX, stageY) {
  if (!path) return 0;
  // Convertir stage coords a viewBox coords
  const vbX = ((stageX - SVG_LEFT) / SVG_W) * VB_W;
  const vbY = ((stageY - SVG_TOP)  / SVG_H) * VB_H;

  const total = path.getTotalLength();
  let bestPct = 0;
  let bestDist = Infinity;
  for (let i = 0; i <= 400; i++) {
    const pct = i / 400;
    const p = path.getPointAtLength(total * pct);
    const dist = Math.hypot(p.x - vbX, p.y - vbY);
    if (dist < bestDist) {
      bestDist = dist;
      bestPct  = pct;
    }
  }
  return bestPct;
}

/* Al cargar, calcular el % de cada menú (el punto de la línea azul más cercano al centro de cada botón) */
const menuItems = document.querySelectorAll('.menu-item');
const menuPercentages = new Map();

function initMenuPercentages() {
  menuItems.forEach(item => {
    const rect = item.getBoundingClientRect();
    const stage = document.querySelector('.stage').getBoundingClientRect();
    const centerX = rect.left - stage.left + rect.width / 2;
    const centerY = rect.top  - stage.top  + rect.height / 2;
    const pct = closestPctToStagePoint(centerX, centerY);
    menuPercentages.set(item, pct);
  });
}

// Esperar a que fuentes/layout calmen antes de medir posiciones
window.addEventListener('load', () => {
  initMenuPercentages();
  positionMarcaAt(0);
});

/* =========================================================
   MENU: click -> animar marca -> scroll
   ========================================================= */

menuItems.forEach(item => {
  item.addEventListener('click', () => {
    const target = item.dataset.target;
    const pct = menuPercentages.get(item) ?? parseFloat(item.dataset.percentage);
    positionMarcaAt(pct);

    if (target === 'iniciarsesion') {
      setTimeout(() => openModal(), 1200);
    } else {
      const targetY = SCROLL_TARGETS[target];
      if (targetY != null) {
        setTimeout(() => {
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        }, 1200);
      }
    }
  });
});

/* =========================================================
   REGRESAR AL MENÚ: vuelve al laberinto (no al header)
   ========================================================= */

document.querySelectorAll('.regresar-menu').forEach(btn => {
  btn.addEventListener('click', () => {
    window.scrollTo({ top: SCROLL_TARGETS.menu, behavior: 'smooth' });
    setTimeout(() => positionMarcaAt(0), 700);
  });
});

/* =========================================================
   INICIAR SESIÓN GRANDE (botón de abajo)
   ========================================================= */

const insesGrande = document.querySelector('.inses-grande');
if (insesGrande) {
  insesGrande.addEventListener('click', openModal);
}

/* =========================================================
   MODAL LOGIN
   ========================================================= */

const modal     = document.getElementById('modal-login');
const modalBox  = modal.querySelector('.modal-box');
const step1     = modal.querySelector('.modal-step-1');
const step2     = modal.querySelector('.modal-step-2');
const roleTitle = modal.querySelector('.role-title');
const emailIn   = document.getElementById('email-input');
const passIn    = document.getElementById('password-input');

let currentRole = null;

function openModal() {
  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  showStep(1);
}

function closeModal() {
  modal.classList.remove('active');
  modal.setAttribute('aria-hidden', 'true');
}

function showStep(n) {
  step1.classList.toggle('active', n === 1);
  step2.classList.toggle('active', n === 2);
  // La flecha "atrás" solo tiene sentido en el paso 2
  modalBox.classList.toggle('modal-step-1-active', n === 1);
}

modal.querySelector('.modal-close').addEventListener('click', closeModal);
modal.querySelector('.modal-back').addEventListener('click', () => showStep(1));

modal.addEventListener('click', e => {
  if (e.target === modal) closeModal();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
});

modal.querySelectorAll('.role-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    currentRole = btn.dataset.role;
    roleTitle.textContent = currentRole === 'estudiante' ? 'Estudiante' : 'Docente';
    emailIn.value = 'ejemploloop@gmail.com';
    passIn.value  = '••••••••';
    showStep(2);
  });
});

modal.querySelector('.login-form').addEventListener('submit', e => {
  e.preventDefault();
  if (currentRole === 'estudiante') {
    window.location.href = 'portal-estudiante.html';
  } else if (currentRole === 'docente') {
    window.location.href = 'portal-docente.html';
  }
});
