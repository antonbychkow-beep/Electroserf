// Главная страница
import { PRODUCTS } from './data.js';
import { $, $$, reduce, card, bindCards } from './core.js';

/* ---------- заголовок: по буквам ---------- */
$$('.hero__line').forEach(line => {
  const under = $('.hero__under', line), txt = line.firstChild.nodeValue; line.firstChild.remove();
  [...txt].forEach((c, i) => { const s = document.createElement('span'); s.className = 'ch'; s.style.setProperty('--i', i + (line.classList.contains('hero__line--accent') ? 7 : 0)); s.textContent = c; line.insertBefore(s, under); });
});
requestAnimationFrame(() => requestAnimationFrame(() => $('#hero').classList.add('is-in')));

/* ---------- бегущая строка: постоянная скорость ---------- */
const mq = $('#marquee'), g0 = $('.marquee__group', mq);
for (let i = 0; i < 3; i++) mq.appendChild(g0.cloneNode(true));
let mx = 0;
if (!reduce) (function loop() {
  mx -= 1; const gw = g0.offsetWidth; if (-mx >= gw) mx += gw;
  mq.style.transform = `translate3d(${mx}px,0,0)`; requestAnimationFrame(loop);
})();

/* ---------- хиты ---------- */
const track = $('#track');
track.innerHTML = PRODUCTS.filter(p => p.featured).map(card).join('');
bindCards(track);
function filter(cat) {
  $$('#tabs .tab').forEach(t => { const on = t.dataset.cat === cat; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on); });
  $$('.pcard', track).forEach(c => c.hidden = cat !== 'all' && c.dataset.cat !== cat);
  track.scrollTo({ left: 0 });
}
$('#tabs').addEventListener('click', e => { const t = e.target.closest('.tab'); t && filter(t.dataset.cat); });
const step = () => ($('.pcard:not([hidden])', track) || track).offsetWidth + 16;
$('#prev').onclick = () => track.scrollBy({ left: -step(), behavior: 'smooth' });
$('#next').onclick = () => track.scrollBy({ left: step(), behavior: 'smooth' });

/* ---------- видео первого экрана ---------- */
(function hero() {
  const media = $('#heroMedia'), box = $('#heroVideo');
  const ready = () => box.classList.add('is-playing');
  const yt = () => {
    const go = () => { const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s); };
    document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true });
    const holder = document.createElement('div'); box.appendChild(holder);
    const start = +media.dataset.ytStart, end = +media.dataset.ytEnd;
    window.onYouTubeIframeAPIReady = () => {
      const p = new YT.Player(holder, { videoId: media.dataset.yt, playerVars: { autoplay: 1, controls: 0, mute: 1, playsinline: 1, rel: 0, modestbranding: 1, disablekb: 1, start, end, iv_load_policy: 3 },
        events: { onReady: e => { e.target.mute(); e.target.playVideo(); },
          onStateChange: e => { if (e.data === 1) ready(); if (e.data === 0) { p.seekTo(start); p.playVideo(); } } } });
      setInterval(() => { try { if (p.getCurrentTime() >= end - .2) p.seekTo(start); } catch (e) {} }, 400);
    };
  };
  const v = document.createElement('video');
  v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = 'auto'; v.setAttribute('aria-hidden', 'true');
  v.addEventListener('playing', ready); v.addEventListener('error', () => { v.remove(); yt(); });
  v.src = media.dataset.src; box.appendChild(v);
  const pl = v.play(); pl && pl.catch(() => {});
  new IntersectionObserver(([e]) => { const m = $('video', box); if (m) e.isIntersecting ? m.play().catch(() => {}) : m.pause(); }).observe(media);
})();

/* ---------- брызги над первым экраном: по первому движению курсора ---------- */
$('#hero').addEventListener('pointermove', () => import('./spray.js').then(m => m.initSpray($('#spray'), $('#hero'))).catch(console.warn), { once: true });

/* ---------- волна с досками ---------- */
import('./dive.js').then(m => m.initDive());
