// Виды сверху для блока «Поймаем вашу волну»: техника рисуется на canvas, нос вверху.
const W = 360, H = 1000, CX = W / 2;

function canvas() {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  return [c, c.getContext('2d')];
}
function grad(g, x0, y0, x1, y1, stops) {
  const r = g.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, col]) => r.addColorStop(o, col));
  return r;
}
// симметричный контур: точки только для правой половины (x от оси), сверху вниз
function sym(g, pts) {
  g.beginPath();
  g.moveTo(CX, pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [x, y, cx1, cy1, cx2, cy2] = pts[i];
    cx1 === undefined ? g.lineTo(CX + x, y) : g.bezierCurveTo(CX + cx1, cy1, CX + cx2, cy2, CX + x, y);
  }
  const last = pts[pts.length - 1]; g.lineTo(CX - last[0], last[1]);
  for (let i = pts.length - 1; i > 0; i--) {
    const p = pts[i - 1];
    const cur = pts[i];
    if (cur[2] === undefined) g.lineTo(CX - p[0], p[1]);
    else g.bezierCurveTo(CX - cur[4], cur[5], CX - cur[2], cur[3], CX - p[0], p[1]);
  }
  g.closePath();
}
function soft(g, f, blur = 24, a = .5) {
  g.save(); g.shadowColor = `rgba(0,0,0,${a})`; g.shadowBlur = blur; g.shadowOffsetY = 6; f(); g.restore();
}

const KINDS = {
  // электрофойл: доска + крыло и стабилизатор под ней
  foil() {
    const [c, g] = canvas();
    // переднее крыло и стабилизатор (под доской)
    g.fillStyle = grad(g, 0, 560, 0, 640, [[0, '#6c8191'], [1, '#3d4d5a']]);
    g.beginPath(); g.moveTo(CX, 560); g.bezierCurveTo(CX + 90, 580, CX + 170, 610, CX + 172, 640); g.bezierCurveTo(CX + 100, 628, CX + 40, 626, CX, 628);
    g.bezierCurveTo(CX - 40, 626, CX - 100, 628, CX - 172, 640); g.bezierCurveTo(CX - 170, 610, CX - 90, 580, CX, 560); g.fill();
    g.beginPath(); g.moveTo(CX, 900); g.bezierCurveTo(CX + 60, 906, CX + 105, 920, CX + 108, 938); g.bezierCurveTo(CX + 50, 934, CX + 20, 934, CX, 936);
    g.bezierCurveTo(CX - 20, 934, CX - 50, 934, CX - 108, 938); g.bezierCurveTo(CX - 105, 920, CX - 60, 906, CX, 900); g.fill();
    // доска
    soft(g, () => { sym(g, [[0, 30], [60, 70, 36, 34, 56, 48], [86, 230, 90, 120, 90, 180], [90, 520, 90, 340, 92, 430], [72, 880, 90, 700, 82, 800], [44, 960, 60, 930, 54, 950], [0, 972, 24, 972, 14, 972]]); g.fillStyle = grad(g, 0, 0, W, 0, [[0, '#cdd8df'], [.5, '#f1f6f9'], [1, '#aab8c1']]); g.fill(); }, 30, .55);
    sym(g, [[0, 48], [52, 84, 30, 52, 48, 62], [76, 236, 80, 124, 78, 184], [80, 520, 80, 340, 82, 430], [62, 870, 80, 700, 72, 800], [36, 944, 50, 916, 46, 934], [0, 956, 20, 956, 12, 956]]);
    g.fillStyle = grad(g, 0, 0, W, 0, [[0, '#2c3944'], [.5, '#4a5b69'], [1, '#27323c']]); g.fill();
    // рифление и стойка мачты
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2;
    for (let y = 210; y < 800; y += 22) { g.beginPath(); g.moveTo(CX - 54, y); g.lineTo(CX + 54, y); g.stroke(); }
    g.fillStyle = '#5cf5e6'; g.beginPath(); g.roundRect(CX - 3, 90, 6, 130, 3); g.fill();
    g.fillStyle = '#1f2a33'; g.beginPath(); g.roundRect(CX - 26, 560, 52, 70, 12); g.fill();
    g.strokeStyle = 'rgba(92,245,230,.55)'; g.lineWidth = 3; g.strokeRect(CX - 26, 560, 52, 70);
    return c.toDataURL();
  },

  // электрокатер Taiga Formula: корпус с красной полосой, лобовое стекло, сиденье
  boat() {
    const [c, g] = canvas();
    soft(g, () => { sym(g, [[0, 20], [40, 120, 14, 50, 30, 80], [138, 420, 138, 210, 146, 320], [150, 700, 150, 520, 156, 620], [126, 960, 150, 850, 138, 920]]); g.fillStyle = '#e9eef1'; g.fill(); }, 32, .55);
    sym(g, [[0, 26], [38, 124, 14, 54, 28, 84], [132, 424, 132, 212, 140, 324], [144, 700, 144, 520, 150, 620], [120, 954, 144, 850, 132, 918]]);
    g.fillStyle = grad(g, 0, 0, W, 0, [[0, '#aeb9c1'], [.5, '#f6f9fb'], [1, '#9fadb7']]); g.fill();
    // красные боковые полосы
    g.save(); sym(g, [[0, 26], [38, 124, 14, 54, 28, 84], [132, 424, 132, 212, 140, 324], [144, 700, 144, 520, 150, 620], [120, 954, 144, 850, 132, 918]]); g.clip();
    g.fillStyle = '#e03a24';
    g.beginPath(); g.moveTo(CX + 118, 420); g.bezierCurveTo(CX + 130, 560, CX + 136, 760, CX + 108, 960); g.lineTo(CX + 150, 960); g.lineTo(CX + 150, 420); g.fill();
    g.beginPath(); g.moveTo(CX - 118, 420); g.bezierCurveTo(CX - 130, 560, CX - 136, 760, CX - 108, 960); g.lineTo(CX - 150, 960); g.lineTo(CX - 150, 420); g.fill();
    g.restore();
    // палуба
    sym(g, [[0, 150], [58, 330, 30, 190, 52, 260], [96, 600, 100, 420, 98, 520], [84, 900, 96, 740, 90, 840]]);
    g.fillStyle = grad(g, 0, 0, W, 0, [[0, '#cfd8de'], [.5, '#eef3f6'], [1, '#c4cfd6']]); g.fill();
    // лобовое стекло
    sym(g, [[0, 300], [52, 340, 26, 306, 46, 320], [60, 400, 60, 360, 60, 380], [0, 392]]);
    g.fillStyle = 'rgba(20,34,46,.9)'; g.fill();
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.stroke();
    // водитель — сиденье и руль
    g.fillStyle = '#141b21'; g.beginPath(); g.roundRect(CX - 44, 470, 88, 250, 40); g.fill();
    g.fillStyle = '#1e2830'; g.beginPath(); g.roundRect(CX - 30, 490, 60, 200, 30); g.fill();
    g.strokeStyle = '#141b21'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(CX - 64, 434); g.lineTo(CX + 64, 434); g.stroke();
    g.fillStyle = '#5cf5e6'; g.beginPath(); g.arc(CX, 780, 8, 0, 7); g.fill();
    return c.toDataURL();
  },

  // буксировщик SeaDart: торпеда, ручки по бокам, винт в кольце
  dart(body, trim) {
    return () => {
      const [c, g] = canvas();
      const shape = [[0, 90], [52, 190, 22, 110, 44, 150], [108, 430, 108, 260, 112, 340], [100, 720, 108, 560, 104, 640], [64, 880, 96, 800, 82, 850]];
      soft(g, () => { sym(g, shape); g.fillStyle = body; g.fill(); }, 30, .55);
      sym(g, shape);
      g.fillStyle = grad(g, 0, 0, W, 0, [[0, shade(body, -.35)], [.35, body], [.55, shade(body, .25)], [1, shade(body, -.4)]]); g.fill();
      // кольцо винта
      g.strokeStyle = '#11181e'; g.lineWidth = 22; g.beginPath(); g.ellipse(CX, 900, 58, 40, 0, 0, 7); g.stroke();
      g.fillStyle = '#0c1115'; g.beginPath(); g.ellipse(CX, 900, 40, 26, 0, 0, 7); g.fill();
      g.strokeStyle = trim; g.lineWidth = 4; for (let k = 0; k < 3; k++) { const a = k * 2.094; g.beginPath(); g.moveTo(CX, 900); g.lineTo(CX + Math.cos(a) * 34, 900 + Math.sin(a) * 22); g.stroke(); }
      // ручки
      g.strokeStyle = '#11181e'; g.lineWidth = 14; g.lineCap = 'round';
      g.beginPath(); g.moveTo(CX - 90, 560); g.lineTo(CX - 150, 600); g.lineTo(CX - 150, 700); g.stroke();
      g.beginPath(); g.moveTo(CX + 90, 560); g.lineTo(CX + 150, 600); g.lineTo(CX + 150, 700); g.stroke();
      g.strokeStyle = trim; g.lineWidth = 5; g.beginPath(); g.moveTo(CX - 150, 610); g.lineTo(CX - 150, 690); g.moveTo(CX + 150, 610); g.lineTo(CX + 150, 690); g.stroke();
      // носовой отсек, акцентная полоса
      g.fillStyle = '#0e151a'; g.beginPath(); g.roundRect(CX - 40, 300, 80, 150, 26); g.fill();
      g.fillStyle = trim; g.beginPath(); g.roundRect(CX - 5, 150, 10, 600, 5); g.fill();
      return c.toDataURL();
    };
  },
};
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return `rgb(${f(r)},${f(gg)},${f(b)})`;
}

const cache = {};
export function topView(kind) {
  if (!cache[kind]) {
    const fn = kind === 'dartRed' ? KINDS.dart('#d8321f', '#ffffff')
      : kind === 'dartWhite' ? KINDS.dart('#e9eef1', '#1f8fe8') : KINDS[kind];
    cache[kind] = fn();
  }
  return cache[kind];
}
