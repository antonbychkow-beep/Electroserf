// Простые страницы: аренда, доставка, контакты, политика, 404
import { $ } from './core.js';
if ($('#waveCanvas')) import('./dive.js').then(m => m.initDive());

// карта: подгружаем виджет только по клику
const map = $('#map');
if (map) $('.map__load', map).addEventListener('click', () => {
  map.innerHTML = `<iframe src="${map.dataset.src}" title="Карта: Москва, Сельскохозяйственная ул., 16а" loading="lazy" allowfullscreen></iframe>`;
});
