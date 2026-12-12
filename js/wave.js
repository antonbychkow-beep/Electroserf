// Electroserf — «Электрическая волна»: поле частиц с волнами Герстнера,
// кильватерным следом Кельвина за доской, брызгами и рябью от курсора.
import * as THREE from 'three';

export function createWave(canvas, opts = {}) {
  const params = Object.assign({
    mode: 'hero',          // hero | top
    board: true,
    boardSrc: 'board.png',
    still: false,
    time: 6.0,
    dpr: Math.min(window.devicePixelRatio || 1, 1.5),
  }, opts);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!params.preserve });
  renderer.setPixelRatio(params.dpr);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(params.mode === 'top' ? 40 : 38, 1, 0.1, 400);
  if (params.mode === 'top') {
    camera.position.set(2, 30, 9);
    camera.lookAt(2, 0, 2);
  } else {
    camera.position.set(0, 7.6, 30);
    camera.lookAt(0, 0.0, -4);
  }

  // Доска стоит на месте, вода и след бегут назад — так создаётся ощущение скорости
  const boat = params.wake === false ? new THREE.Vector2(900, 900) : new THREE.Vector2(params.mode === 'top' ? 7 : 5.4, params.mode === 'top' ? -2 : 13.0);
  const heading = new THREE.Vector2(params.mode === 'top' ? -0.42 : -0.55, params.mode === 'top' ? -1 : 1).normalize();

  // ---------- частицы воды ----------
  const SX = params.mode === 'top' ? 360 : 520, SZ = params.mode === 'top' ? 300 : 440;
  const X0 = params.mode === 'top' ? -40 : -70, X1 = params.mode === 'top' ? 48 : 70;
  const Z0 = params.mode === 'top' ? -30 : -90, Z1 = params.mode === 'top' ? 40 : 26;
  const count = SX * SZ;
  const pos = new Float32Array(count * 3);
  const rnd = new Float32Array(count);
  let i = 0;
  for (let z = 0; z < SZ; z++) for (let x = 0; x < SX; x++) {
    const jx = (Math.random() - 0.5) * 0.6, jz = (Math.random() - 0.5) * 0.6;
    pos[i * 3] = X0 + (x + 0.5 + jx) / SX * (X1 - X0);
    pos[i * 3 + 1] = 0;
    pos[i * 3 + 2] = Z0 + (z + 0.5 + jz) / SZ * (Z1 - Z0);
    rnd[i] = Math.random();
    i++;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 1));

  const WAVE_GLSL = /* glsl */`
    uniform float uTime;
    uniform vec2 uBoat;
    uniform vec2 uHead;
    uniform vec3 uMouse;   // xz, сила
    vec3 gerstner(vec2 p, vec2 d, float steep, float len, float speed, inout vec3 acc){
      float k = 6.28318 / len;
      float f = k * (dot(d, p) - speed * uTime);
      float a = steep / k;
      acc += vec3(d.x * a * cos(f), a * sin(f), d.y * a * cos(f));
      return acc;
    }
    vec3 ocean(vec2 p){
      vec3 acc = vec3(0.0);
      gerstner(p, normalize(vec2(0.15, 1.0)), 0.20, 14.0, 3.2, acc);
      gerstner(p, normalize(vec2(-0.6, 1.0)), 0.16, 9.0, 2.6, acc);
      gerstner(p, normalize(vec2(0.8, 0.6)), 0.10, 5.5, 2.0, acc);
      gerstner(p, normalize(vec2(-0.2, 0.9)), 0.07, 3.1, 1.6, acc);
      return acc;
    }
    // кильватер: угол Кельвина ~19.5°
    float wake(vec2 p, out float glow){
      vec2 rel = p - uBoat;
      vec2 back = -uHead;
      vec2 side = vec2(-uHead.y, uHead.x);
      float along = dot(rel, back);
      float lat = dot(rel, side);
      glow = 0.0;
      if (along < -0.6) return 0.0;
      float a = max(along, 0.0);
      float arm = abs(lat) - a * 0.36;
      float armW = 0.35 + a * 0.06;
      float arms = exp(-arm * arm / (armW * armW)) * exp(-a / 70.0);
      float core = exp(-lat * lat / (0.25 + a * 0.05)) * exp(-a / 22.0);
      float h = arms * sin(a * 1.6 - uTime * 7.0) * 0.55 + core * (0.5 + 0.35 * sin(a * 3.1 - uTime * 11.0));
      glow = clamp(arms * 1.3 + core * 1.5, 0.0, 1.8);
      return h;
    }
    float ripple(vec2 p){
      float d = distance(p, uMouse.xy);
      return sin(d * 2.4 - uTime * 6.0) * exp(-d * 0.22) * uMouse.z * 0.7;
    }
  `;

  const uniforms = {
    uTime: { value: params.time },
    uBoat: { value: boat },
    uHead: { value: heading },
    uMouse: { value: new THREE.Vector3(999, 999, 0) },
    uPx: { value: renderer.getPixelRatio() },
    uDeep: { value: new THREE.Color('#164c8c') },
    uMid: { value: new THREE.Color('#1f8fe8') },
    uCrest: { value: new THREE.Color('#7af3ff') },
    uSpark: { value: new THREE.Color('#d9fff7') },
    uTop: { value: params.mode === 'top' ? 1 : 0 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: WAVE_GLSL + /* glsl */`
      uniform float uPx;
      uniform float uTop;
      attribute float aRnd;
      varying float vH;
      varying float vGlow;
      varying float vFade;
      varying float vRnd;
      void main(){
        vec3 p = position;
        vec3 o = ocean(p.xz);
        float g;
        float w = wake(p.xz + o.xz, g);
        float r = ripple(p.xz);
        p += o;
        p.y += w + r;
        vH = o.y + w * 0.8 + r;
        vGlow = g + abs(r) * 0.8;
        vRnd = aRnd;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float dist = -mv.z;
        vFade = uTop > 0.5 ? 0.85 + 0.3 * vH : smoothstep(118.0, 30.0, dist) * smoothstep(1.0, 9.0, dist);
        float twinkle = 0.75 + 0.5 * fract(aRnd * 91.7 + uTime * 0.6);
        gl_PointSize = (uTop > 0.5 ? 2.9 : 3.1) * uPx * (22.0 / max(dist, 1.0)) * twinkle * (1.0 + vGlow * 0.9) + 0.6 * uPx;
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uDeep; uniform vec3 uMid; uniform vec3 uCrest; uniform vec3 uSpark; uniform float uTop;
      varying float vH; varying float vGlow; varying float vFade; varying float vRnd;
      void main(){
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;
        float soft = smoothstep(0.5, 0.0, d);
        float h = clamp(vH * 0.75 + 0.5, 0.0, 1.0);
        vec3 col = mix(uDeep, uMid, smoothstep(0.0, 0.6, h));
        col = mix(col, uCrest, smoothstep(0.55, 1.0, h));
        col = mix(col, uSpark, clamp(vGlow * 0.75, 0.0, 1.0));
        float a = (0.5 + 0.6 * smoothstep(0.2, 1.0, h) + vGlow * 0.9) * vFade * soft;
        if (uTop > 0.5) a *= 1.7;
        gl_FragColor = vec4(col * a, a);
      }
    `,
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  // ---------- брызги за кормой ----------
  const SPN = 1400;
  const sp = new Float32Array(SPN * 3), sseed = new Float32Array(SPN * 4);
  for (let k = 0; k < SPN; k++) { sseed.set([Math.random(), Math.random(), Math.random(), Math.random()], k * 4); }
  const sgeo = new THREE.BufferGeometry();
  sgeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  sgeo.setAttribute('aSeed', new THREE.BufferAttribute(sseed, 4));
  const smat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      uniform float uTime; uniform vec2 uBoat; uniform vec2 uHead; uniform float uPx;
      attribute vec4 aSeed;
      varying float vA;
      void main(){
        float life = fract(aSeed.x + uTime * (0.55 + aSeed.y * 0.5));
        vec2 back = -uHead; vec2 side = vec2(-uHead.y, uHead.x);
        float sgn = aSeed.z < 0.5 ? -1.0 : 1.0;
        vec2 start = uBoat + back * 1.5;
        vec2 vel = back * (5.0 + aSeed.w * 7.0) + side * sgn * (1.5 + aSeed.y * 3.5);
        vec2 xz = start + vel * life;
        float y = 0.2 + (2.6 + aSeed.w * 2.2) * life - 6.5 * life * life;
        vec4 mv = modelViewMatrix * vec4(xz.x, max(y, 0.0), xz.y, 1.0);
        gl_Position = projectionMatrix * mv;
        vA = (1.0 - life) * smoothstep(0.0, 0.08, life) * step(0.0, y);
        gl_PointSize = (1.4 + aSeed.y * 2.6) * uPx * (22.0 / -mv.z) + uPx;
      }
    `,
    fragmentShader: /* glsl */`
      varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.0, d) * vA * 0.9;
        gl_FragColor = vec4(vec3(0.85, 1.0, 0.98) * a, a);
      }
    `,
  });
  scene.add(new THREE.Points(sgeo, smat));

  // ---------- доска ----------
  let boardMesh = null, glowMesh = null;
  const fade = { v: 1, to: 1 };
  const BL = params.mode === 'top' ? 6.2 : 5.6;
  const boardReady = new Promise((resolve) => {
    if (!params.board) return resolve();
    new THREE.TextureLoader().load(params.boardSrc, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      const ar = tex.image.width / tex.image.height;
      const L = params.mode === 'top' ? 6.2 : 5.6;
      const bm = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.04, depthWrite: false, side: THREE.DoubleSide });
      boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(L * ar, L), bm);
      boardMesh.renderOrder = 5;
      scene.add(boardMesh);
      // подсветка под доской
      const gc = document.createElement('canvas'); gc.width = gc.height = 128;
      const g = gc.getContext('2d');
      const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grd.addColorStop(0, 'rgba(120,245,255,0.16)'); grd.addColorStop(1, 'rgba(120,245,255,0)');
      g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
      glowMesh = new THREE.Mesh(new THREE.PlaneGeometry(L * 0.7, L * 1.25), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      glowMesh.renderOrder = 4;
      scene.add(glowMesh);
      resolve();
    }, undefined, () => resolve());
  });

  // те же волны на CPU — чтобы доска качалась вместе с водой
  const W = [
    [0.15, 1.0, 0.20, 14.0, 3.2], [-0.6, 1.0, 0.16, 9.0, 2.6],
    [0.8, 0.6, 0.10, 5.5, 2.0], [-0.2, 0.9, 0.07, 3.1, 1.6],
  ].map(([dx, dz, s, l, v]) => { const n = Math.hypot(dx, dz); return [dx / n, dz / n, s, l, v]; });
  function heightAt(x, z, t) {
    let y = 0;
    for (const [dx, dz, s, l, v] of W) { const k = 6.28318 / l; y += (s / k) * Math.sin(k * (dx * x + dz * z - v * t)); }
    return y;
  }

  function placeBoard(t) {
    if (!boardMesh) return;
    const x = boat.x, z = boat.y;
    const y = heightAt(x, z, t) + 0.35;
    const e = 0.8;
    const sx = (heightAt(x + e, z, t) - heightAt(x - e, z, t)) / (2 * e);
    const sz = (heightAt(x, z + e, t) - heightAt(x, z - e, t)) / (2 * e);
    fade.v += (fade.to - fade.v) * 0.14;
    boardMesh.material.opacity = fade.v; glowMesh.material.opacity = fade.v;
    boardMesh.position.set(x, y, z);
    boardMesh.rotation.set(0, 0, 0);
    // лёжа на воде, нос по курсу
    const yaw = Math.atan2(heading.x, heading.y);
    boardMesh.rotation.order = 'YXZ';
    boardMesh.rotation.y = yaw + Math.PI;
    boardMesh.rotation.x = -Math.PI / 2 + Math.atan(sz) * 0.6 + (params.mode === 'top' ? 0.1 : 0.62); // нос приподнят на глиссировании
    boardMesh.rotation.z = Math.atan(sx) * 0.8 + Math.sin(t * 1.3) * 0.05;
    glowMesh.position.set(x, y - 0.3, z);
    glowMesh.rotation.copy(boardMesh.rotation);
  }

  // ---------- курсор ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  let mouseStrength = 0;
  window.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(plane, hit)) { uniforms.uMouse.value.x = hit.x; uniforms.uMouse.value.y = hit.z; mouseStrength = 1; }
  });

  // лёгкий параллакс камеры
  const camBase = camera.position.clone();
  const look = params.mode === 'top' ? new THREE.Vector3(2, 0, 2) : new THREE.Vector3(0, 0.0, -4);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  new ResizeObserver(resize).observe(canvas);

  function frame(t) {
    uniforms.uTime.value = t;
    mouseStrength *= 0.985;
    uniforms.uMouse.value.z = mouseStrength;
    if (params.mode !== 'top') {
      camera.position.x = camBase.x + ndc.x * 1.2;
      camera.position.y = camBase.y + ndc.y * 0.5 + Math.sin(t * 0.4) * 0.15;
      camera.lookAt(look);
    }
    placeBoard(t);
    renderer.render(scene, camera);
    if (params.onFrame) params.onFrame(t);
  }

  function boardScreen() {
    const v = new THREE.Vector3(boat.x, 0.3, boat.y).project(camera);
    return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 };
  }

  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // рендер идёт только пока блок на экране
  let visible = false, raf = 0, ready = false;
  const clock = new THREE.Clock();
  const loop = () => { raf = requestAnimationFrame(loop); frame(params.time + clock.getElapsedTime()); };
  const sync = () => {
    if (!ready) return;
    if (reduce || params.still) { frame(params.time); return; }
    if (visible && !raf) { clock.start(); loop(); }
    if (!visible && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { rootMargin: '120px' }).observe(canvas);
  boardReady.then(() => { ready = true; sync(); window.__waveReady = true; });

  function boardAt(t) {
    const y = heightAt(boat.x, boat.y, t);
    const v = new THREE.Vector3(boat.x, y + 0.3, boat.y).project(camera);
    const e = 0.8;
    const sx = (heightAt(boat.x + e, boat.y, t) - heightAt(boat.x - e, boat.y, t)) / (2 * e);
    return { x: (v.x + 1) / 2, y: (1 - v.y) / 2, tilt: Math.atan(sx) };
  }
  function setBoard(src) {
    if (!boardMesh) return;
    fade.to = 0;
    setTimeout(() => {
      new THREE.TextureLoader().load(src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
        const ar = tex.image.width / tex.image.height;
        boardMesh.material.map.dispose(); boardMesh.material.map = tex; boardMesh.material.needsUpdate = true;
        boardMesh.geometry.dispose(); boardMesh.geometry = new THREE.PlaneGeometry(BL * ar, BL);
        fade.to = 1;
      }, undefined, () => { fade.to = 1; });
    }, 420);
  }
  return { frame, boardScreen, boardAt, renderer, setBoard, ready: boardReady };
}
