// Блок «Поймаем вашу волну»: three.js-волна, доски сменяются, плашка с моделью
import { $, $$, glue, lazy } from './core.js';

export const MODELS = [
  { n: 'Электросёрф JF02', s: '65 км/ч · 20 кВт · карбон', src: 'assets/img/board-jf02.webp' },
  { n: 'Электросёрф RUSH WAVE ES0803', s: '65 км/ч · 7,5–20 кВт · карбон', src: 'assets/img/board-es0803.webp' },
  { n: 'Электросёрф RX Sport', s: 'до 60 км/ч · 15–28 кВт · карбон', src: 'assets/img/board-rx.webp' },
  { n: 'Электросёрф Jetsurf', s: '55 км/ч · 7,5–20 кВт · карбон', src: 'assets/img/board-jetsurf.webp' },
];

export function initDive() {
  const canvas = $('#waveCanvas'); if (!canvas) return;
  let api = null, mi = 0, timer = 0;
  const dots = $('#diveDots');
  if (dots) {
    dots.innerHTML = MODELS.map((m, i) => `<button type="button" aria-label="${m.n}"${i ? '' : ' class="is-on"'}></button>`).join('');
    $$('button', dots).forEach((b, k) => b.addEventListener('click', () => show(k)));
  }
  function show(i) {
    mi = (i + MODELS.length) % MODELS.length;
    const box = $('#diveModel'), m = MODELS[mi];
    api && api.setBoard(m.src);
    if (box) {
      box.classList.add('is-swap');
      setTimeout(() => { $('#diveName').textContent = m.n; $('#diveSpec').textContent = m.s; glue(box); box.classList.remove('is-swap'); }, 420);
      $$('button', dots).forEach((b, k) => { b.classList.remove('is-on'); void b.offsetWidth; b.classList.toggle('is-on', k === mi); });
    }
    clearTimeout(timer); timer = setTimeout(() => show(mi + 1), 5000);
  }
  lazy($('#dive'), () => import('./wave.js').then(w => {
    api = w.createWave(canvas, { mode: 'top', board: true, boardSrc: MODELS[0].src });
    api.ready.then(() => canvas.classList.add('is-ready'));
    timer = setTimeout(() => show(1), 5000);
  }).catch(console.warn));
  // заранее подгружаем three.js и доски, пока браузер свободен
  const idle = window.requestIdleCallback || (f => setTimeout(f, 1500));
  const pre = () => idle(() => { import('./wave.js'); MODELS.forEach(m => { const i = new Image(); i.src = m.src; }); }, { timeout: 4000 });
  document.readyState === 'complete' ? pre() : addEventListener('load', pre, { once: true });
}
