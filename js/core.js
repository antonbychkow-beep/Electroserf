// Общее для всех страниц: типографика, шапка, появление блоков, ховеры, заявки, частицы логотипа в подвале.
import { CATS, fmt } from './data.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const NB = ' ';

/* ---------- типографика: неразрывные пробелы после предлогов, перед тире, в числах ---------- */
const PREP = /(^|[\s(«"])(в|во|и|с|со|к|ко|на|по|для|без|до|от|за|из|у|о|об|а|не|но|ни|или|при|под|над)\s+/giu;
export function glue(root = document.body) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('script,style,textarea') ? 2 : 1 });
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(n => {
    let s = n.nodeValue;
    for (let i = 0; i < 2; i++) s = s.replace(PREP, (_, a, b) => a + b + NB);
    s = s.replace(/\s+([—–])/g, NB + '$1').replace(/(\d)\s+(?=\d{3}\b)/g, '$1' + NB).replace(/(\d)\s+(₽|км\/ч|кВт|кг|мин|ч|час|часа)(?![а-яё])/gi, '$1' + NB + '$2');
    if (s !== n.nodeValue) n.nodeValue = s;
  });
}

/* ---------- фон-волны для карточек (SVG в data-URI) ---------- */
const waves = (() => {
  const p = d => `<path d='${d}' fill='none' stroke='%235cf5e6' stroke-opacity='%OP%' stroke-width='1.4'/>`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='312' height='120' viewBox='0 0 312 120'>` +
    [[70, .5], [84, .32], [98, .18]].map(([y, o]) => p(`M0 ${y} C52 ${y - 22} 104 ${y + 22} 156 ${y} S260 ${y - 22} 312 ${y}`).replace('%OP%', o)).join('') + '</svg>';
  return `url("data:image/svg+xml,${svg.replace(/</g, '%3C').replace(/>/g, '%3E').replace(/#/g, '%23')}")`;
})();
document.documentElement.style.setProperty('--waves', waves);

/* ---------- карточка товара ---------- */
export const productUrl = p => p.id === 'opt' ? 'opt.html' : `product.html?id=${p.id}`;
export const imgUrl = path => `assets/img/${path}.webp`;
export function card(p) {
  const meta = p.chips.length ? `<ul class="chips">${p.chips.map(c => `<li>${c}</li>`).join('')}</ul>` : `<p class="pcard__tag">${p.lead || CATS[p.cat]}</p>`;
  const img = p.photo
    ? `<img class="is-photo" src="${imgUrl(p.img)}" alt="${p.name}" loading="lazy">`
    : `<img src="${imgUrl(p.img)}" alt="${p.name}" loading="lazy">`;
  return `
  <article class="pcard${p.photo ? ' pcard--photo' : ''}" data-cat="${p.cat}" style="--h:${p.h || '80%'};--r:${p.r}deg">
    <a class="pcard__link" href="${productUrl(p)}" aria-label="${p.name}"></a>
    <div class="pcard__stage"><span class="pcard__badge">${p.badge}</span>${img}</div>
    <div class="pcard__body"><h3>${p.name}</h3>${meta}
    <div class="pcard__foot"><span class="price">${fmt(p.price)}${NB}₽</span><button class="pcard__more" type="button" data-order="Заказ: ${p.name}" aria-label="Заказать ${p.name}">↗</button></div></div>
  </article>`;
}
export function bindCards(root = document) {
  $$('.pcard', root).forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--gx', (e.clientX - r.left) / r.width * 100 + '%'); c.style.setProperty('--gy', (e.clientY - r.top) / r.height * 100 + '%');
  }));
  bindOrders(root);
  glue(root);
}

/* ---------- шапка ---------- */
const head = $('#head');
const onScroll = () => head.classList.toggle('is-scrolled', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
// мобильное меню
const burger = $('.head__burger');
const setMenu = open => {
  head.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
};
burger?.addEventListener('click', () => setMenu(!head.classList.contains('is-open')));
$$('.nav a, .nav button', head).forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
matchMedia('(min-width:1181px)').addEventListener('change', e => e.matches && setMenu(false));
// на странице каталога подсвечиваем выбранную категорию
const qcat = new URLSearchParams(location.search).get('cat');
if (document.body.dataset.page === 'catalog' && qcat) {
  $$('.nav a').forEach(a => a.removeAttribute('aria-current'));
  const a = $(`.nav [data-cat-link="${qcat}"]`) || $('.nav [data-page="catalog"]'); a && a.setAttribute('aria-current', 'page');
}

/* ---------- появление блоков ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('is-in'); const sec = e.target.closest('.sec'); sec && sec.classList.add('is-seen'); io.unobserve(e.target);
}), { threshold: .12 });
export function reveal(root = document) {
  $$('[data-reveal]', root).forEach((el, i) => { el.style.setProperty('--d', (i % 4) * 90 + 'ms'); io.observe(el); });
}
reveal();
$$('.sec .h2, .phero .h2').forEach(h => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { (h.closest('.sec') || h.closest('.phero')).classList.add('is-seen'); o.disconnect(); } }, { threshold: .4 }).observe(h));

/* ---------- круги на воде и подсветка под курсором ---------- */
export function spot(sel) {
  $$(sel).forEach(t => {
    t.addEventListener('pointerenter', e => {
      if (reduce) return;
      const r = t.getBoundingClientRect(), s = document.createElement('span'); s.className = 'ripple';
      s.style.left = e.clientX - r.left + 'px'; s.style.top = e.clientY - r.top + 'px';
      t.appendChild(s); setTimeout(() => s.remove(), 1300);
    });
    t.addEventListener('pointermove', e => { const r = t.getBoundingClientRect(); t.style.setProperty('--mx', e.clientX - r.left + 'px'); t.style.setProperty('--my', e.clientY - r.top + 'px'); });
  });
}
spot('.tile, .step, .spot');

/* ---------- заявки ---------- */
const dlg = $('#order');
export function bindOrders(root = document) {
  $$('[data-order]', root).forEach(b => {
    if (b.dataset.bound) return; b.dataset.bound = 1;
    b.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation(); const t = b.dataset.order;
      $('#orderTitle').textContent = /Подбор/.test(t) ? 'Подберём за 3 минуты' : t.replace(/^[^:]+:\s*/, '');
      $('#orderTopic').value = t; $('.form__ok', dlg).hidden = true;
      dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', '');
    });
  });
}
bindOrders();
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
document.addEventListener('input', e => {
  const i = e.target; if (i.type !== 'tel') return;
  let d = i.value.replace(/\D/g, ''); if (d[0] === '8' || d[0] === '7') d = d.slice(1); d = d.slice(0, 10);
  i.value = d ? '+7 (' + d.slice(0, 3) + (d.length > 3 ? ') ' + d.slice(3, 6) : '') + (d.length > 6 ? '-' + d.slice(6, 8) : '') + (d.length > 8 ? '-' + d.slice(8, 10) : '') : '';
});
$$('[data-form]').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault(); // демо: бэкенда нет
  const ck = $('.check input', f); if (ck && !ck.checked) { ck.closest('.check').classList.add('is-bad'); ck.focus(); return; }
  $('.form__ok', f).hidden = false; f.reset();
}));
$$('.check input').forEach(i => {
  i.addEventListener('change', () => i.closest('.check').classList.remove('is-bad'));
  i.addEventListener('invalid', () => i.closest('.check').classList.add('is-bad'));
});

/* ---------- счётчики ---------- */
$$('[data-count]').forEach(el => new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return; o.disconnect();
  const to = +el.dataset.count, t0 = performance.now();
  (function f(n) { const k = Math.min(1, (n - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0);
}, { threshold: .6 }).observe(el));

/* ---------- аккордеон (вопросы) ---------- */
$$('.faq details').forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('.faq details').forEach(o => o !== d && (o.open = false)); }));

/* ---------- ленивый запуск тяжёлого ---------- */
export const lazy = (el, fn, margin = '300px') => el && new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: margin }).observe(el);
lazy($('#footLogo'), () => import('./logo-particles.js').then(m => m.initLogo($('#logoCanvas'), $('#footLogo'))).catch(console.warn));

glue();
