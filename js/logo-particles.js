// Подвал: слово «Electroserf» собрано из частиц. Курсор расталкивает их, пружина возвращает.
import * as THREE from 'three';
export function initLogo(canvas, host) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  const dpr = Math.min(devicePixelRatio, 2); renderer.setPixelRatio(dpr);
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, 1, 0, 1, -1, 1);
  let W = 1, H = 1, N = 0, home, pos, vel, geo, pts, mouse = { x: -999, y: -999, v: 0 }, visible = false, raf = 0, t0 = performance.now();
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { k: { value: dpr } },
    vertexShader: 'attribute float mix_;varying float m;uniform float k;void main(){m=mix_;gl_PointSize=2.4*k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float m;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(mix(vec3(.95,.97,.98),vec3(.36,.96,.9),m),.9);}',
  });
  function build() {
    const r = host.getBoundingClientRect(); W = r.width; H = r.height;
    renderer.setSize(W, H, false); cam.right = W; cam.bottom = H; cam.updateProjectionMatrix();
    const o = document.createElement('canvas'); o.width = W; o.height = H;
    const c = o.getContext('2d'); let fs = H * .82;
    c.font = `italic 900 ${fs}px Literata, Georgia, serif`;
    const tw = c.measureText('Electroserf').width; if (tw > W * .9) { fs *= W * .9 / tw; c.font = `italic 900 ${fs}px Literata, Georgia, serif`; }
    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff';
    c.fillText('Electroserf', W / 2, H * .5 + fs * .3);
    const d = c.getImageData(0, 0, W, H).data, step = Math.max(3, Math.round(W / 420)), list = [];
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (d[(y * W + x) * 4 + 3] > 128) list.push(x + (Math.random() - .5) * step, y + (Math.random() - .5) * step);
    N = list.length / 2; home = new Float32Array(list); pos = new Float32Array(N * 3); vel = new Float32Array(N * 2);
    const m = new Float32Array(N);
    for (let i = 0; i < N; i++) { pos[i*3] = Math.random() * W; pos[i*3+1] = H + Math.random() * H; m[i] = home[i*2] / W; }
    if (pts) { scene.remove(pts); geo.dispose(); }
    geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('mix_', new THREE.BufferAttribute(m, 1));
    pts = new THREE.Points(geo, mat); scene.add(pts); t0 = performance.now();
  }
  const tick = now => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(.033, (now - (tick.p || now)) / 1000); tick.p = now;
    const rise = Math.min(1, (now - t0) / 1600);
    mouse.v *= .92;
    for (let i = 0; i < N; i++) {
      const hx = home[i*2], hy = home[i*2+1];
      let ax = (hx - pos[i*3]) * (rise * 26), ay = (hy - pos[i*3+1]) * (rise * 26);
      const dx = pos[i*3] - mouse.x, dy = pos[i*3+1] - mouse.y, d2 = dx*dx + dy*dy, R = 130;
      if (d2 < R * R) { const d = Math.sqrt(d2) + .001, f = (1 - d / R) * 5200; ax += dx / d * f; ay += dy / d * f; }
      vel[i*2] = (vel[i*2] + ax * dt) * .9; vel[i*2+1] = (vel[i*2+1] + ay * dt) * .9;
      pos[i*3] += vel[i*2] * dt * 3.2; pos[i*3+1] += vel[i*2+1] * dt * 3.2;
    }
    geo.attributes.position.needsUpdate = true;
    renderer.render(scene, cam);
  };
  host.addEventListener('pointermove', e => { const r = host.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  host.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  host.addEventListener('pointerdown', e => { const r = host.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; for (let i = 0; i < N; i++) { const dx = pos[i*3]-x, dy = pos[i*3+1]-y, d = Math.hypot(dx,dy)+1; vel[i*2] += dx/d*260*Math.random(); vel[i*2+1] += dy/d*260*Math.random(); } });
  let rb; new ResizeObserver(() => { clearTimeout(rb); rb = setTimeout(build, 150); }).observe(host);
  (document.fonts ? document.fonts.load('italic 900 100px Literata', 'Electroserf') : Promise.resolve()).then(() => {
    build(); host.classList.add('is-live');
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { raf = requestAnimationFrame(tick); } if (!visible && raf) { cancelAnimationFrame(raf); raf = 0; tick.p = 0; } }).observe(host);
  });
  return true;
}
