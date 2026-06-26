gsap.registerPlugin(ScrollTrigger);

// ═══════════════════════════════════════════════
// HEX LOGO — genera "TRAMA" con hexágonos
// ═══════════════════════════════════════════════
(function generateHexLogo() {
  const s  = 22;                    // radio del hexágono (vértice a centro)
  const sr = s * 0.80;              // radio visual (más pequeño = gap entre hexágonos)
  const dx = s * 1.5;               // espaciado horizontal entre columnas
  const dy = s * Math.sqrt(3);      // espaciado vertical entre filas

  // Centro de cada hex en el grid (flat-top)
  function center(col, row) {
    return {
      x: col * dx,
      y: row * dy + (col % 2 ? dy / 2 : 0)
    };
  }

  // String de puntos para <polygon> (usa sr para el radio visual)
  function hexPoly(cx, cy) {
    return Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i;
      return `${(cx + sr * Math.cos(a)).toFixed(1)},${(cy + sr * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
  }

  // Definición de letras: [col_local, row]
  const GLYPHS = {
    T: { w: 4, cells: [
      [0,0],[1,0],[2,0],[3,0],
      [1,1],[2,1],[1,2],[2,2],
      [1,3],[2,3],[1,4],[2,4],[1,5],[2,5]
    ]},
    R: { w: 4, cells: [
      [0,0],[1,0],[2,0],
      [0,1],[3,1],
      [0,2],[1,2],[2,2],
      [0,3],[2,3],
      [0,4],[3,4],
      [0,5],[3,5]
    ]},
    A: { w: 4, cells: [
      [1,0],[2,0],
      [0,1],[3,1],[0,2],[3,2],
      [0,3],[1,3],[2,3],[3,3],
      [0,4],[3,4],[0,5],[3,5]
    ]},
    M: { w: 5, cells: [
      [0,0],[1,0],[3,0],[4,0],
      [0,1],[2,1],[4,1],
      [0,2],[4,2],[0,3],[4,3],
      [0,4],[4,4],[0,5],[4,5]
    ]},
  };

  let ox = 0;
  const polys = [];
  const xs = [], ys = [];

  'TRAMA'.split('').forEach(ch => {
    const g = GLYPHS[ch];
    g.cells.forEach(([c, r]) => {
      const col = c + ox;
      const {x, y} = center(col, r);
      xs.push(x); ys.push(y);
      polys.push(hexPoly(x, y));
    });
    ox += g.w + 1; // 1 columna de gap
  });

  const pad = s;
  const minX = Math.min(...xs) - s - pad;
  const minY = Math.min(...ys) - s - pad;
  const vw   = Math.max(...xs) - Math.min(...xs) + 2 * s + 2 * pad;
  const vh   = Math.max(...ys) - Math.min(...ys) + 2 * s + 2 * pad;

  const svg = document.getElementById('hex-logo');
  svg.setAttribute('viewBox', `${minX.toFixed(1)} ${minY.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`);
  // Ancho máximo = 72vw, altura proporcional
  const logoW = Math.min(vw, window.innerWidth * 0.72);
  svg.setAttribute('width',  Math.round(logoW));
  svg.setAttribute('height', Math.round(logoW * (vh / vw)));
  svg.innerHTML = polys.map(pts => `<polygon points="${pts}" fill="#0a0a0a"/>`).join('');
})();

// ═══════════════════════════════════════════════
// CONSTANTES DE ANIMACIÓN
// ═══════════════════════════════════════════════
const SCRUB    = 0.3;
const SCROLL_H = 6000;
const EASE     = 'power2.out';
const SCALE_F  = 0.75;
const Y_F      = 15;
const FADE_START = 0.92;

// Todos los canvases invisibles al inicio
gsap.set('#canvas-t2',  { opacity: 0 });
gsap.set('#canvas-t3c', { opacity: 0 });
gsap.set('#canvas-t4',  { opacity: 0 });

// ── Botón flotante de detalle ──────────────────────────────
const infoLink = document.getElementById('info-link');

function setInfoLink(num) {
  if (num) {
    infoLink.href = `detail-${num}.html`;
    infoLink.querySelector('.info-num').textContent = ['I','II','III'][num - 1];
    infoLink.classList.add('visible');
  } else {
    infoLink.classList.remove('visible');
  }
}

// Guarda la posición de scroll antes de ir al detalle
infoLink.addEventListener('click', () => {
  sessionStorage.setItem('trama-restore', window.scrollY);
});

// ── Fade-in canvas-t2 cuando el hero sale
gsap.timeline({
  scrollTrigger: {
    trigger: '.hero',
    start: '60% top',
    end: 'bottom top',
    scrub: SCRUB,
  }
}).to('#canvas-t2', { opacity: 1, ease: 'power1.inOut' });

// ═══════════════════════════════════════════════
// TRAMA 2 — build
// ═══════════════════════════════════════════════
const t2_m1 = gsap.utils.toArray('#t2_MODULO_1 rect, #t2_MODULO_1 polygon, #t2_MODULO_1 path');
const t2_m2 = gsap.utils.toArray('#t2_MODULO_2 rect, #t2_MODULO_2 polygon, #t2_MODULO_2 path');
const t2_m3 = gsap.utils.toArray('#t2_MODULO_3 rect, #t2_MODULO_3 polygon, #t2_MODULO_3 path');
const t2_m4 = gsap.utils.toArray('#t2_MODULO_4 rect, #t2_MODULO_4 polygon, #t2_MODULO_4 path');

gsap.set([...t2_m1, ...t2_m2, ...t2_m3, ...t2_m4], {
  opacity: 0, scale: SCALE_F, y: Y_F, transformOrigin: 'center center'
});

const tl2 = gsap.timeline({
  scrollTrigger: {
    trigger: '#driver-t2',
    start: 'top top',
    end: 'bottom top',
    scrub: SCRUB,
  }
});

const t2_A = [3, 2.5, 2.5, 3];
[t2_m1, t2_m2, t2_m3, t2_m4].forEach((mod, i) => {
  const prevDur = i > 0 ? 1 + t2_A[i - 1] : 0;
  tl2.to(mod, {
    opacity: 1, scale: 1, y: 0, ease: EASE,
    stagger: { amount: t2_A[i], from: 'start' }, duration: 1,
  }, i === 0 ? undefined : `-=${prevDur * 0.55}`);
});

// Cross-fade t2 → t3c
gsap.timeline({
  scrollTrigger: {
    trigger: '#driver-t2',
    start: `${FADE_START * 100}% top`,
    end: 'bottom top',
    scrub: SCRUB,
  }
})
.to('#canvas-t2',  { opacity: 0, ease: 'power1.inOut' })
.to('#canvas-t3c', { opacity: 1, ease: 'power1.inOut' }, 0);

// ═══════════════════════════════════════════════
// TRAMA 3C — build
// ═══════════════════════════════════════════════
const t3c_m3 = gsap.utils.toArray('#t3c_Modulo_3 rect, #t3c_Modulo_3 polygon, #t3c_Modulo_3 path');
const t3c_m2 = gsap.utils.toArray('#t3c_Modulo_2 path');
const t3c_m1 = gsap.utils.toArray('#t3c_Modulo_1 polygon, #t3c_Modulo_1 rect');

gsap.set([...t3c_m3, ...t3c_m2, ...t3c_m1], {
  opacity: 0, scale: SCALE_F, y: Y_F, transformOrigin: 'center center'
});

const tl3c = gsap.timeline({
  scrollTrigger: {
    trigger: '#driver-t3c',
    start: 'top top',
    end: 'bottom top',
    scrub: SCRUB,
  }
});

const t3c_A = [3, 2, 2];
[t3c_m3, t3c_m2, t3c_m1].forEach((mod, i) => {
  const prevDur = i > 0 ? 1 + t3c_A[i - 1] : 0;
  tl3c.to(mod, {
    opacity: 1, scale: 1, y: 0, ease: EASE,
    stagger: { amount: t3c_A[i], from: 'start' }, duration: 1,
  }, i === 0 ? undefined : `-=${prevDur * 0.55}`);
});

// Cross-fade t3c → t4
gsap.timeline({
  scrollTrigger: {
    trigger: '#driver-t3c',
    start: `${FADE_START * 100}% top`,
    end: 'bottom top',
    scrub: SCRUB,
  }
})
.to('#canvas-t3c', { opacity: 0, ease: 'power1.inOut' })
.to('#canvas-t4',  { opacity: 1, ease: 'power1.inOut' }, 0);

// ═══════════════════════════════════════════════
// TRAMA 4 — build
// ═══════════════════════════════════════════════
const t4_mods = [1,2,3,4,5,6].map(n => gsap.utils.toArray(`#t4_Modulo_${n} rect`));

const T4_DIRS = [
  { x: -60, y: 0  }, { x: 0, y: 50  },
  { x: 60,  y: 0  }, { x: 0, y: -50 },
  { x: -60, y: 0  }, { x: 0, y: 50  },
];

t4_mods.forEach((mod, i) => {
  gsap.set(mod, {
    opacity: 0, scale: SCALE_F,
    x: T4_DIRS[i].x, y: T4_DIRS[i].y,
    transformOrigin: 'center center'
  });
});

const tl4 = gsap.timeline({
  scrollTrigger: {
    trigger: '#driver-t4',
    start: 'top top',
    end: 'bottom top',
    scrub: SCRUB,
  }
});

const t4_A = 1.5;
const t4_Dur = 1 + t4_A;
t4_mods.forEach((mod, i) => {
  tl4.to(mod, {
    opacity: 1, scale: 1, x: 0, y: 0, ease: EASE,
    stagger: { amount: t4_A, from: 'start' }, duration: 1,
  }, i === 0 ? undefined : `-=${t4_Dur * 0.5}`);
});

// Cross-fade t4 → outro (blanco con TRAMA)
gsap.set('#canvas-outro', { opacity: 0 });

gsap.timeline({
  scrollTrigger: {
    trigger: '#driver-outro',
    start: 'top top',
    end: '25% top',
    scrub: SCRUB,
  }
})
.to('#canvas-t4',    { opacity: 0, ease: 'power1.inOut' })
.to('#canvas-outro', { opacity: 1, ease: 'power1.inOut' }, 0);

// ═══════════════════════════════════════════════
// BOTÓN DETALLE — aparece cuando la trama está activa
// ═══════════════════════════════════════════════
[
  { trigger: '#driver-t2',  num: 1 },
  { trigger: '#driver-t3c', num: 2 },
  { trigger: '#driver-t4',  num: 3 },
].forEach(({ trigger, num }) => {
  ScrollTrigger.create({
    trigger,
    start: '15% top',
    end: `${FADE_START * 100}% top`,
    onEnter:     () => setInfoLink(num),
    onLeave:     () => setInfoLink(null),
    onEnterBack: () => setInfoLink(num),
    onLeaveBack: () => setInfoLink(null),
  });
});
