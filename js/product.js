// Карточка товара: галерея, характеристики, видео, похожие модели
import { PRODUCTS, CATS, fmt, byId } from './data.js';
import { $, $$, NB, card, bindCards, bindOrders, glue, imgUrl, reveal } from './core.js';

const id = new URLSearchParams(location.search).get('id');
const p = byId(id) || PRODUCTS[1];
document.title = `${p.name} — купить в Москве за ${fmt(p.price)} ₽ · Electroserf`;

// хлебные крошки
$('#crumbCat').textContent = CATS[p.cat]; $('#crumbCat').href = `catalog.html?cat=${p.cat}`;
$('#crumbName').textContent = p.name;

// заголовок, цена, кнопки
$('#pBadge').textContent = p.badge;
$('#pName').textContent = p.name;
$('#pPrice').textContent = `${fmt(p.price)}${NB}₽`;
const lead = $('#pLead');
if (p.lead) lead.textContent = p.lead; else lead.remove();
$('#pChips').innerHTML = p.chips.map(c => `<li>${c}</li>`).join('');
if (!p.chips.length) $('#pChips').remove();
$$('[data-order-product]').forEach(b => b.dataset.order = `${b.dataset.orderProduct}: ${p.name}`);
bindOrders();

// галерея: сначала вырезка на «сцене», дальше фото
const slides = (p.photo ? [] : [{ src: imgUrl(p.img), cut: true }]).concat(p.gallery.map(g => ({ src: imgUrl(g), cut: false })));
const stage = $('#gStage'), thumbs = $('#gThumbs');
let cur = 0;
function show(i) {
  cur = (i + slides.length) % slides.length;
  const s = slides[cur];
  stage.classList.toggle('is-cut', s.cut);
  const img = new Image(); img.src = s.src; img.alt = p.name; img.className = 'g__img';
  if (s.cut) { img.style.setProperty('--r', p.r + 'deg'); img.style.setProperty('--h', p.h || '80%'); }
  img.onload = () => { const old = $('.g__img', stage); stage.appendChild(img); requestAnimationFrame(() => img.classList.add('is-on')); old && (old.classList.remove('is-on'), setTimeout(() => old.remove(), 500)); };
  $$('button', thumbs).forEach((b, k) => b.classList.toggle('is-on', k === cur));
  $('#gCount').textContent = `${cur + 1} / ${slides.length}`;
}
thumbs.innerHTML = slides.map((s, i) => `<button type="button" class="${s.cut ? 'is-cut' : ''}" aria-label="Фото ${i + 1}"><img src="${s.src}" alt="" loading="lazy"></button>`).join('');
$$('button', thumbs).forEach((b, k) => b.addEventListener('click', () => show(k)));
$('#gPrev').onclick = () => show(cur - 1); $('#gNext').onclick = () => show(cur + 1);
if (slides.length < 2) { $('#gPrev').hidden = $('#gNext').hidden = true; thumbs.hidden = true; }
show(0);
document.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });

// характеристики
const specs = [['Категория', CATS[p.cat]], ...p.specs, ['Гарантия', '1 год'], ['Доставка', 'по Москве и МО — 0 ₽']];
$('#specs').innerHTML = specs.map(([k, v]) => `<div class="spec"><dt>${k}</dt><dd>${v}</dd></div>`).join('');

// видео Rutube: грузим плеер только по клику
const vbox = $('#video');
const vid = p.video && p.video.match(/rutube\.ru\/(?:video|shorts)\/([0-9a-f]+)/);
if (vid) {
  const vp = $('#videoPoster'); vp.src = imgUrl(p.img);
  if (!p.photo) { vbox.classList.add('video--cut'); vp.style.setProperty('--r', (p.r || 0) + 'deg'); }
  vbox.addEventListener('click', () => {
    vbox.innerHTML = `<iframe src="https://rutube.ru/play/embed/${vid[1]}/?autoplay=1" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen title="Видео: ${p.name}"></iframe>`;
    vbox.classList.add('is-on');
  }, { once: true });
} else $('#videoSec').remove();

// похожие модели
const sim = PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id);
const more = sim.length >= 4 ? sim : sim.concat(PRODUCTS.filter(x => x.featured && x.cat !== p.cat)).slice(0, 8);
const track = $('#track');
track.innerHTML = more.map(card).join('');
bindCards(track);
const step = () => ($('.pcard', track) || track).offsetWidth + 16;
$('#prev').onclick = () => track.scrollBy({ left: -step(), behavior: 'smooth' });
$('#next').onclick = () => track.scrollBy({ left: step(), behavior: 'smooth' });
$('#simTitle').innerHTML = sim.length ? `Ещё<br><span class="acc">${CATS[p.cat].toLowerCase()}</span>` : `Смотрите<br><span class="acc">также</span>`;

glue($('main')); reveal();
