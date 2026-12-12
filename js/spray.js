// Брызги над первым экраном: капли летят за курсором, по клику — всплеск.
import * as THREE from 'three';
export function initSpray(canvas, host) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const N = 900;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1);
  const pos = new Float32Array(N * 3), vel = new Float32Array(N * 2), life = new Float32Array(N), size = new Float32Array(N);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('life', new THREE.BufferAttribute(life, 1));
  geo.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { k: { value: renderer.getPixelRatio() } },
    vertexShader: 'attribute float life;attribute float size;varying float v;uniform float k;void main(){v=life;gl_PointSize=size*k*(.4+life);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float v;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float a=smoothstep(.5,.05,d)*v;gl_FragColor=vec4(mix(vec3(.36,.96,.9),vec3(1.),.5),a*.7);}',
  });
  scene.add(new THREE.Points(geo, mat));
  let w = 1, h = 1, cursor = 0, last = null, visible = true, raf = 0, prev = performance.now();
  const resize = () => {
    const r = canvas.getBoundingClientRect(); w = r.width; h = r.height;
    renderer.setSize(w, h, false); cam.right = w; cam.top = 0; cam.bottom = h; cam.left = 0; cam.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas); resize();
  const emit = (x, y, vx, vy, n) => {
    for (let k = 0; k < n; k++) {
      const i = cursor = (cursor + 1) % N, a = Math.random() * Math.PI * 2, s = Math.random();
      pos[i*3] = x; pos[i*3+1] = y;
      vel[i*2] = vx * .25 + Math.cos(a) * s * 90; vel[i*2+1] = vy * .25 + Math.sin(a) * s * 90 - 60;
      life[i] = .6 + Math.random() * .4; size[i] = 2 + Math.random() * 5;
    }
  };
  host.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (last) { const dx = x - last.x, dy = y - last.y, d = Math.hypot(dx, dy); if (d > 2) emit(x, y, dx * 8, dy * 8, Math.min(8, 1 + d / 6)); }
    last = { x, y };
  });
  host.addEventListener('pointerleave', () => last = null);
  host.addEventListener('pointerdown', e => {
    if (e.target.closest('a,button')) return;
    const r = canvas.getBoundingClientRect(); emit(e.clientX - r.left, e.clientY - r.top, 0, -200, 90);
  });
  const tick = now => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(.04, (now - prev) / 1000); prev = now;
    for (let i = 0; i < N; i++) {
      if (life[i] <= 0) continue;
      vel[i*2+1] += 420 * dt; vel[i*2] *= .985;
      pos[i*3] += vel[i*2] * dt; pos[i*3+1] += vel[i*2+1] * dt;
      life[i] -= dt * 1.1;
      if (life[i] <= 0) { life[i] = 0; pos[i*3+1] = -999; }
    }
    geo.attributes.position.needsUpdate = geo.attributes.life.needsUpdate = geo.attributes.size.needsUpdate = true;
    renderer.render(scene, cam);
  };
  for (let i = 0; i < N; i++) pos[i*3+1] = -999;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { prev = performance.now(); raf = requestAnimationFrame(tick); } if (!visible && raf) { cancelAnimationFrame(raf); raf = 0; } }).observe(canvas);
}
