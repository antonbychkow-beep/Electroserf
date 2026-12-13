// Каталог: категории, сортировка, сетка карточек
import { PRODUCTS, CATS } from './data.js';
import { $, $$, card, bindCards, reveal, glue } from './core.js';

const grid = $('#grid'), title = $('#catTitle'), count = $('#catCount'), lead = $('#catLead');
const LEADS = {
  all: 'Над водой, по воде и под ней — 28 моделей водного электротранспорта. В наличии или под заказ за 2 недели.',
  surf: 'Электросёрфы из карбона, EPP и ABS: от прогулочных до гоночных, до 88 км/ч. Опт и розница.',
  foil: 'Электрофойлы поднимают доску над водой на подводном крыле — тихо, плавно и без волн.',
  boat: 'Электрокатера и электрогидроциклы Taiga: сидя, с рулём и без бензина.',
  sub: 'Подводные буксировщики iAQUA SeaDart и SEABOB для дайвинга, снорклинга и фрирайда.',
  acc: 'Аккумуляторы и аксессуары к электросёрфам: батареи, надувная лодка.',
};
const TITLE = { all: ['Весь', 'каталог'], surf: ['Электро', 'сёрфы'], foil: ['Гидро', 'фойлы'], boat: ['Электро', 'катера'], sub: ['Букси', 'ровщики'], acc: ['Аксессуары', 'и батареи'] };

// счётчики на вкладках
$$('#cats [data-cat]').forEach(b => {
  const n = b.dataset.cat === 'all' ? PRODUCTS.length : PRODUCTS.filter(p => p.cat === b.dataset.cat).length;
  const el = $('.cat__n', b); if (el) el.textContent = n;
});

let cat = new URLSearchParams(location.search).get('cat');
if (!CATS[cat]) cat = 'all';
let sort = 'pop';

function render() {
  let list = PRODUCTS.filter(p => cat === 'all' || p.cat === cat);
  if (sort === 'asc') list = [...list].sort((a, b) => a.price - b.price);
  if (sort === 'desc') list = [...list].sort((a, b) => b.price - a.price);
  if (sort === 'pop') list = [...list].sort((a, b) => b.featured - a.featured);
  grid.innerHTML = list.map(card).join('');
  $$('.pcard', grid).forEach((c, i) => { c.setAttribute('data-reveal', ''); });
  bindCards(grid); reveal(grid);
  const [a, b] = TITLE[cat];
  title.innerHTML = `${a}<span class="acc">${b}</span>`;
  lead.textContent = LEADS[cat]; glue(lead);
  const n = list.length;
  count.textContent = `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'модель' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'модели' : 'моделей'}`;
  $$('#cats [data-cat]').forEach(b => { const on = b.dataset.cat === cat; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); });
  document.title = (cat === 'all' ? 'Каталог' : CATS[cat]) + ' — Electroserf';
  $$('.nav a').forEach(a => a.removeAttribute('aria-current'));
  ($(`.nav [data-cat-link="${cat}"]`) || $('.nav [data-page="catalog"]')).setAttribute('aria-current', 'page');
}
$('#cats').addEventListener('click', e => {
  const b = e.target.closest('[data-cat]'); if (!b) return;
  cat = b.dataset.cat; history.replaceState(null, '', cat === 'all' ? 'catalog.html' : `catalog.html?cat=${cat}`); render();
});
$('#sort').addEventListener('change', e => { sort = e.target.value; render(); });
render();
