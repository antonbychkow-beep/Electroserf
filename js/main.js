import { PRODUCTS, fmt } from './data.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

/* ---------- типографика: неразрывные пробелы после предлогов и перед тире ---------- */
const NB = ' ';
const PREP = /(^|[\s(«"])(в|во|и|с|со|к|ко|на|по|для|без|до|от|за|из|у|о|об|а|не|но|ни|или|при|под|над|от)\s+/giu;
function glue(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('script,style,textarea') ? 2 : 1 });
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(n => {
    let s = n.nodeValue;
    for (let i = 0; i < 2; i++) s = s.replace(PREP, (_, a, b) => a + b + NB);
    s = s.replace(/\s+([—–])/g, NB + '$1').replace(/(\d)\s+(?=\d{3}\b)/g, '$1' + NB).replace(/(\d)\s+(₽|км\/ч|кВт|кг|мин|ч)(?![а-яё])/gi, '$1' + NB + '$2');
    if (s !== n.nodeValue) n.nodeValue = s;
  });
}
glue(document.body);

/* ---------- шапка ---------- */
const head = $('#head');
const onScroll = () => head.classList.toggle('is-scrolled', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const spy = new Map($$('[data-spy]').map(a => [a.dataset.spy, []]));
$$('[data-spy]').forEach(a => spy.get(a.dataset.spy).push(a));
const spyIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  $$('[data-spy]').forEach(a => a.classList.remove('is-on'));
  (spy.get(e.target.id) || []).forEach(a => a.classList.add('is-on'));
}), { rootMargin: '-40% 0px -55% 0px' });
['catalog', 'rent', 'delivery'].forEach(id => $('#' + id) && spyIO.observe($('#' + id)));

/* ---------- заголовок: по буквам ---------- */
$$('.hero__line').forEach(line => {
  const under = $('.hero__under', line), txt = line.firstChild.nodeValue; line.firstChild.remove();
  [...txt].forEach((c, i) => { const s = document.createElement('span'); s.className = 'ch'; s.style.setProperty('--i', i + (line.classList.contains('hero__line--accent') ? 7 : 0)); s.textContent = c; line.insertBefore(s, under); });
});
requestAnimationFrame(() => requestAnimationFrame(() => $('#hero').classList.add('is-in')));

/* ---------- появление ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('is-in'); const sec = e.target.closest('.sec'); sec && sec.classList.add('is-seen'); io.unobserve(e.target);
}), { threshold: .12 });
$$('[data-reveal]').forEach((el, i) => { el.style.setProperty('--d', (i % 4) * 90 + 'ms'); io.observe(el); });
$$('.sec__head').forEach(h => io.observe(h));
$$('.sec__head').forEach(h => h.addEventListener('transitionend', () => {}));
new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.closest('.sec').classList.add('is-seen')), { threshold: .3 }).observe($('#catalog .h2'));
$$('.sec .h2').forEach(h => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { h.closest('.sec').classList.add('is-seen'); o.disconnect(); } }, { threshold: .4 }).observe(h));

/* ---------- магнитные кнопки, подсветка плиток, наклон карточек ---------- */
if (fine && !reduce) {
  $$('.btn--mag').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
    b.addEventListener('pointerleave', () => b.style.transform = '');
  });
}
$$('.tile').forEach(t => t.addEventListener('pointermove', e => { const r = t.getBoundingClientRect(); t.style.setProperty('--mx', e.clientX - r.left + 'px'); t.style.setProperty('--my', e.clientY - r.top + 'px'); }));

/* ---------- бегущая строка: скорость зависит от скролла ---------- */
const mq = $('#marquee'), g0 = $('.marquee__group', mq);
for (let i = 0; i < 3; i++) mq.appendChild(g0.cloneNode(true));
let mx = 0, speed = 1.1, lastY = scrollY;
if (!reduce) (function loop() {
  const dy = Math.abs(scrollY - lastY); lastY = scrollY;
  speed += (1.1 + Math.min(dy, 60) * .35 - speed) * .08;
  mx -= speed; const gw = g0.offsetWidth; if (-mx >= gw) mx += gw;
  mq.style.transform = `translate3d(${mx}px,0,0)`; requestAnimationFrame(loop);
})();

/* ---------- товары ---------- */
const waves = (() => {
  const p = d => `<path d="${d}" fill="none" stroke="%235cf5e6" stroke-opacity="%OP%" stroke-width="1.4"/>`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='312' height='120' viewBox='0 0 312 120'>` +
    [[70,.5],[84,.32],[98,.18]].map(([y,o]) => p(`M0 ${y} C52 ${y-22} 104 ${y+22} 156 ${y} S260 ${y-22} 312 ${y}`).replace('%OP%', o)).join('') + '</svg>';
  return `url("data:image/svg+xml,${svg.replace(/</g,'%3C').replace(/>/g,'%3E').replace(/#/g,'%23')}")`;
})();
const track = $('#track');
track.style.setProperty('--waves', waves);
document.documentElement.style.setProperty('--waves', waves);
track.innerHTML = PRODUCTS.map((p, i) => `
  <article class="pcard" data-cat="${p.cat}" style="--h:${p.h};--r:${p.r}deg">
    <div class="pcard__stage"><span class="pcard__badge">${p.badge}</span><img src="assets/img/${p.img}.webp" alt="${p.name}" loading="lazy"></div>
    <div class="pcard__body"><h3>${p.name}</h3><ul class="chips">${p.chips.map(c => `<li>${c}</li>`).join('')}</ul>
    <div class="pcard__foot"><span class="price">${fmt(p.price)}${NB}₽</span><button class="pcard__more" type="button" data-order="Заказ: ${p.name}" aria-label="Заказать ${p.name}">↗</button></div></div>
  </article>`).join('');
glue(track);
$$('.pcard').forEach(c => {
  c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.style.setProperty('--gx', x * 100 + '%'); c.style.setProperty('--gy', y * 100 + '%');
    if (fine && !reduce) c.style.transform = `perspective(900px) rotateY(${(x - .5) * 7}deg) rotateX(${(.5 - y) * 7}deg) translateY(-4px)`;
  });
  c.addEventListener('pointerleave', () => c.style.transform = '');
});
function filter(cat) {
  $$('#tabs .tab').forEach(t => { const on = t.dataset.cat === cat; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on); });
  $$('.pcard').forEach(c => c.hidden = cat !== 'all' && c.dataset.cat !== cat);
  track.scrollTo({ left: 0 });
}
$('#tabs').addEventListener('click', e => { const t = e.target.closest('.tab'); t && filter(t.dataset.cat); });
$$('[data-filter]').forEach(a => a.addEventListener('click', () => filter(a.dataset.filter)));
const step = () => ($('.pcard:not([hidden])') || track).offsetWidth + 16;
$('#prev').onclick = () => track.scrollBy({ left: -step(), behavior: 'smooth' });
$('#next').onclick = () => track.scrollBy({ left: step(), behavior: 'smooth' });

/* ---------- доставка: волновая линия ---------- */
function drawSteps() {
  const box = $('#steps'), w = box.offsetWidth, n = 3, cw = (w - 120) / 3;
  const pts = Array.from({ length: n }, (_, i) => i * (cw + 60) + 21);
  let d = `M0 50`; let x = 0;
  pts.forEach((px, i) => { const y = i % 2 ? 66 : 34; d += ` C${(x + px) / 2} 50 ${(x + px) / 2} ${y} ${px} ${y}`; x = px; $$('.dot', box)[i].style.setProperty('--dy', y - 7 + 'px'); $$('.dot', box)[i].style.left = px - 7 + 'px'; });
  d += ` C${(x + w) / 2} ${50} ${(x + w) / 2} 50 ${w} 50`;
  $('#stepsPath').setAttribute('d', d); $('#stepsLine').setAttribute('viewBox', `0 0 ${w} 90`);
}
drawSteps(); new ResizeObserver(drawSteps).observe($('#steps'));

/* ---------- видео первого экрана ---------- */
(function hero() {
  const media = $('#heroMedia'), box = $('#heroVideo'), btn = $('#sound'), label = $('b', btn);
  let setMute = () => {}, muted = true;
  const ready = () => box.classList.add('is-playing');
  const yt = () => {
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
    const holder = document.createElement('div'); box.appendChild(holder);
    const start = +media.dataset.ytStart, end = +media.dataset.ytEnd;
    window.onYouTubeIframeAPIReady = () => {
      const p = new YT.Player(holder, { videoId: media.dataset.yt, playerVars: { autoplay: 1, controls: 0, mute: 1, playsinline: 1, rel: 0, modestbranding: 1, disablekb: 1, start, end, iv_load_policy: 3 },
        events: { onReady: e => { e.target.mute(); e.target.playVideo(); },
          onStateChange: e => { if (e.data === 1) { ready(); } if (e.data === 0) { p.seekTo(start); p.playVideo(); } } } });
      setMute = m => m ? p.mute() : (p.unMute(), p.setVolume(60));
      setInterval(() => { try { if (p.getCurrentTime() >= end - .2) p.seekTo(start); } catch (e) {} }, 400);
    };
  };
  const v = document.createElement('video');
  v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = 'auto'; v.setAttribute('aria-hidden', 'true');
  v.addEventListener('playing', ready); v.addEventListener('error', () => { v.remove(); yt(); });
  v.src = media.dataset.src; box.appendChild(v);
  const pl = v.play(); pl && pl.catch(() => {});
  setMute = m => { v.muted = m; };
  btn.addEventListener('click', () => {
    muted = !muted; setMute(muted); btn.setAttribute('aria-pressed', !muted);
    label.textContent = muted ? label.dataset.off : label.dataset.on;
  });
  new IntersectionObserver(([e]) => { const m = $('video', box); if (m) e.isIntersecting ? m.play().catch(() => {}) : m.pause(); }).observe(media);
})();

/* ---------- заявки ---------- */
const dlg = $('#order');
$$('[data-order]').forEach(b => b.addEventListener('click', e => {
  e.preventDefault(); const t = b.dataset.order;
  $('#orderTitle').textContent = /Подбор/.test(t) ? 'Подберём за 3 минуты' : t.replace(/^[^:]+:\s*/, '');
  $('#orderTopic').value = t; $('.form__ok', dlg).hidden = true;
  dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', '');
}));
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
$$('input[type=tel]').forEach(i => i.addEventListener('input', () => {
  let d = i.value.replace(/\D/g, ''); if (d[0] === '8' || d[0] === '7') d = d.slice(1); d = d.slice(0, 10);
  const f = [['+7', 0, 0], [' (', 0, 3], [') ', 3, 6], ['-', 6, 8], ['-', 8, 10]];
  i.value = d ? '+7 (' + d.slice(0, 3) + (d.length > 3 ? ') ' + d.slice(3, 6) : '') + (d.length > 6 ? '-' + d.slice(6, 8) : '') + (d.length > 8 ? '-' + d.slice(8, 10) : '') : '';
}));
$$('[data-form]').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault(); // демо: бэкенда нет
  $('.form__ok', f).hidden = false; f.reset();
}));

/* ---------- three.js: волна, брызги, логотип ---------- */
const lazy = (el, fn, margin = '300px') => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: margin }).observe(el);
lazy($('#hero'), () => import('./spray.js').then(m => m.initSpray($('#spray'), $('#hero'))).catch(console.warn), '0px');
lazy($('#dive'), () => import('./wave.js').then(m => m.createWave($('#waveCanvas'), { mode: 'top', board: true, boardSrc: 'assets/img/board-wave.webp' })).catch(console.warn));
lazy($('#footLogo'), () => import('./logo-particles.js').then(m => m.initLogo($('#logoCanvas'), $('#footLogo'))).catch(console.warn));
