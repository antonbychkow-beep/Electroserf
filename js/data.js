// Товары — данные с electroserf.ru
export const PRODUCTS = [
  { cat:'surf', name:'Электросёрф JF02', badge:'Карбон', price:790000, img:'board-jf02', h:'98%', r:-68, chips:['65 км/ч','20 кВт','карбон'] },
  { cat:'surf', name:'Электросёрф RUSH WAVE ES0803', badge:'Карбон', price:590000, img:'board-es0803', h:'98%', r:-68, chips:['65 км/ч','7,5–20 кВт','карбон'] },
  { cat:'surf', name:'Электросёрф RX Sport', badge:'Карбон', price:810000, img:'board-rx', h:'98%', r:-68, chips:['до 60 км/ч','15–28 кВт','карбон'] },
  { cat:'surf', name:'Электросёрф Jetsurf', badge:'Карбон', price:1780000, img:'board-jetsurf', h:'98%', r:-68, chips:['55 км/ч','7,5–20 кВт','карбон'] },
  { cat:'foil', name:'Электрофойл Foil FREERIDE', badge:'Гидрофойл', price:980000, img:'foil-freeride', h:'84%', r:0, chips:['40 км/ч','36 кг','15 кВт'] },
  { cat:'foil', name:'Электрофойл E-foil GT', badge:'Гидрофойл', price:980000, img:'foil-gt', h:'84%', r:0, chips:['35 км/ч','37 кг','6 кВт'] },
  { cat:'boat', name:'Электрокатер TAIGA FORMULA EWE1', badge:'Катер', price:2350000, img:'taiga-formula', h:'80%', r:0, chips:['самый мощный','драйвовый'] },
  { cat:'sub', name:'Буксировщик SeaDart MAX', badge:'Под водой', price:1980000, img:'seadart-red', h:'78%', r:0, chips:['дайвинг','фрирайд'] },
  { cat:'sub', name:'Буксировщик SeaDart FUN', badge:'Под водой', price:1790000, img:'seadart-white', h:'78%', r:0, chips:['дайвинг','фрирайд'] },
];
export const fmt = n => n.toLocaleString('ru-RU').replace(/\s/g, ' ');
