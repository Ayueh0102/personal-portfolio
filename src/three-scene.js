/**
 * PeakMind 3D Scene — Three.js
 * - Hero: 3D terrain mountains (PlaneGeometry + FBM noise, flat shading, gold wireframe)
 * - Overlay: 3D comets (scroll-linked CatmullRomCurve3), ambient particles, wireframe icosahedra
 */
import * as THREE from 'three';

// ─────────────────────────────────────────────────────────────
// Shared: FBM noise (no external dep)
// ─────────────────────────────────────────────────────────────
function hash2(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}
function smoothNoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(hash2(ix,   iy),   hash2(ix+1, iy),   ux),
    THREE.MathUtils.lerp(hash2(ix,   iy+1), hash2(ix+1, iy+1), ux),
    uy
  );
}
function fbm(x, y, oct = 5) {
  let v = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) { v += a * smoothNoise(x * f, y * f); a *= 0.5; f *= 2; }
  return v;
}

// ─────────────────────────────────────────────────────────────
// Part 1 — Hero Mountain Canvas
// ─────────────────────────────────────────────────────────────
function initMountain() {
  const el = document.getElementById('hero-3d');
  if (!el) return;

  let W = el.clientWidth || window.innerWidth;
  let H = el.clientHeight || 280;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(W, H);
  renderer.setClearColor(0x000000, 0);
  Object.assign(renderer.domElement.style, { display:'block', width:'100%', height:'100%' });
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, W / H, 0.1, 300);
  camera.position.set(0, 18, 34);
  camera.lookAt(0, 2, 0);

  // Lighting — gold sun + blue-silver rim
  scene.add(new THREE.AmbientLight(0xd8e8f5, 0.55));
  const sun = new THREE.DirectionalLight(0xe9c176, 1.5);
  sun.position.set(-7, 14, 10);
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x8bb4d6, 0.45);
  rim.position.set(9, 2, -10);
  scene.add(rim);

  // Build terrain mesh from FBM noise
  function buildTerrain(xSegs, zSegs, width, depth, hScale, baseColor) {
    const geo = new THREE.PlaneGeometry(width, depth, xSegs, zSegs);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      // Two noise layers: macro range shape + fine detail
      const h =
        fbm(x * 0.16 + 5.3, z * 0.20 + 2.1, 5) * hScale +
        fbm(x * 0.04 + 1.1, z * 0.05 + 3.7, 3) * hScale * 0.5;
      pos.setY(i, Math.max(0, h - hScale * 0.28));
    }
    geo.computeVertexNormals();
    return new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        color: baseColor, roughness: 0.88, metalness: 0.07, flatShading: true,
      })
    );
  }

  // Background range: smoother, lighter, pushed back
  const bgMtn = buildTerrain(50, 25, 74, 34, 5.0, 0x354d66);
  bgMtn.position.set(0, 0, -14);
  scene.add(bgMtn);

  // Foreground range: sharper peaks, darker
  const fgMtn = buildTerrain(100, 50, 86, 30, 8.5, 0x2c3e54);
  fgMtn.position.set(0, 0, -3);
  scene.add(fgMtn);

  // Sparse gold wireframe overlay on foreground peaks
  const wMesh = new THREE.Mesh(
    fgMtn.geometry.clone(),
    new THREE.MeshBasicMaterial({ color: 0xe9c176, wireframe: true, transparent: true, opacity: 0.055 })
  );
  wMesh.position.set(0, 0.06, -3);
  scene.add(wMesh);

  // Dark ground fill at the base
  const gnd = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 40),
    new THREE.MeshStandardMaterial({ color: 0x1e2d40, roughness: 1 })
  );
  gnd.rotation.x = -Math.PI / 2;
  gnd.position.set(0, -0.3, 8);
  scene.add(gnd);

  // Small floating geometry: icosahedron accent near right peak
  const ico = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.2, 0),
    new THREE.MeshBasicMaterial({ color: 0xe9c176, wireframe: true, transparent: true, opacity: 0.18 })
  );
  ico.position.set(6, 10, -8);
  scene.add(ico);

  // Floating diamond accent (octahedron) left side
  const octa = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.9, 0),
    new THREE.MeshBasicMaterial({ color: 0x8bb4d6, wireframe: true, transparent: true, opacity: 0.22 })
  );
  octa.position.set(-9, 8, -10);
  scene.add(octa);

  let scrollY = 0, mouseX = 0;
  window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });
  window.addEventListener('mousemove', e => { mouseX = e.clientX / innerWidth - 0.5; }, { passive: true });

  new ResizeObserver(() => {
    W = el.clientWidth; H = el.clientHeight;
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    renderer.setSize(W, H);
  }).observe(el);

  const clk = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    const t = clk.getElapsedTime();
    // Slow scroll parallax — mountain base sinks
    const py = -scrollY * 0.006;
    fgMtn.position.y = py;
    wMesh.position.y = py + 0.06;
    bgMtn.position.y = -scrollY * 0.003;
    // Mouse parallax — camera drifts
    camera.position.x += (mouseX * 5 - camera.position.x) * 0.04;
    camera.lookAt(0, 2, 0);
    // Accent geometry: slow float + rotate
    ico.position.y  = 10 + Math.sin(t * 0.6) * 0.5;
    ico.rotation.y  = t * 0.5;
    octa.position.y =  8 + Math.sin(t * 0.4 + 1.2) * 0.4;
    octa.rotation.x = t * 0.35;
    octa.rotation.z = t * 0.2;
    renderer.render(scene, camera);
  })();
}

// ─────────────────────────────────────────────────────────────
// Part 2 — Fixed Overlay: 3D Comets + Particles + Wireframe
// ─────────────────────────────────────────────────────────────
function initOverlay() {
  if (window.innerWidth < 768) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const W = window.innerWidth, H = window.innerHeight;

  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, {
    position: 'fixed', inset: '0',
    width: '100%', height: '100%',
    pointerEvents: 'none',
    zIndex: '11',
  });
  document.body.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setSize(W, H);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();

  // "Pixel-perfect" perspective: at z=0, 1 world unit ≈ 1 CSS pixel
  const FOV  = 60;
  const camZ = H / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
  const camera = new THREE.PerspectiveCamera(FOV, W / H, 0.1, camZ * 3);
  camera.position.set(0, 0, camZ);

  // Convert 0-1 normalized screen coords to world coords at z=0
  function ndc(nx, ny, z = 0) {
    return new THREE.Vector3(
      (nx - 0.5) * W,
      (0.5 - ny) * H,
      z
    );
  }

  // ── 3D Comet class ───────────────────────────────────────────
  class Comet3D {
    constructor(points3D, color, trailLen = 20) {
      this.curve   = new THREE.CatmullRomCurve3(points3D, false, 'catmullrom', 0.5);
      this.trailLen = trailLen;

      // Trail: Line with gradient-like fade via vertex alpha (LineBasicMaterial doesn't support)
      // We'll fake the fade with multiple short segments at reduced opacity
      const tGeo = new THREE.BufferGeometry();
      const tPos = new Float32Array(trailLen * 3);
      tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
      this.tPos = tPos; this.tGeo = tGeo;

      this.trailMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0 });
      this.trail    = new THREE.Line(tGeo, this.trailMat);
      scene.add(this.trail);

      // Glow: large semi-transparent sphere
      this.glowMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0 });
      this.glow    = new THREE.Mesh(new THREE.SphereGeometry(20, 10, 10), this.glowMat);
      scene.add(this.glow);

      // Core: small bright sphere
      this.coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
      this.core    = new THREE.Mesh(new THREE.SphereGeometry(3.5, 8, 8), this.coreMat);
      scene.add(this.core);

      // Outer halo ring (torus for 3D feel)
      const haloGeo = new THREE.TorusGeometry(22, 1.5, 6, 20);
      this.haloMat  = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0 });
      this.halo     = new THREE.Mesh(haloGeo, this.haloMat);
      scene.add(this.halo);
    }

    update(progress, fade) {
      const p    = Math.min(progress, 0.98);
      const STEP = 0.018;
      for (let i = 0; i < this.trailLen; i++) {
        const pt = this.curve.getPoint(Math.max(0, p - i * STEP));
        this.tPos[i * 3]     = pt.x;
        this.tPos[i * 3 + 1] = pt.y;
        this.tPos[i * 3 + 2] = pt.z;
      }
      this.tGeo.attributes.position.needsUpdate = true;

      const head = this.curve.getPoint(p);
      this.glow.position.copy(head);
      this.core.position.copy(head);
      this.halo.position.copy(head);
      this.halo.rotation.x = head.z * 0.05;
      this.halo.rotation.z = head.x * 0.02;

      this.trailMat.opacity = 0.55 * fade;
      this.glowMat.opacity  = 0.18 * fade;
      this.coreMat.opacity  = 0.88 * fade;
      this.haloMat.opacity  = 0.10 * fade;
    }
  }

  // Phi-ratio paths in 3D (38.2% and 61.8% horizontally)
  // Z variation adds real depth/perspective to the comet movement
  const c1 = new Comet3D([
    ndc(0.382, -0.05, -90), ndc(0.375, 0.15, -60), ndc(0.390, 0.30, -30),
    ndc(0.378, 0.48,   0),  ndc(0.385, 0.65,  20), ndc(0.372, 0.82, -10),
    ndc(0.380, 1.05,  -50),
  ], 0xe9c176);

  const c2 = new Comet3D([
    ndc(0.618, -0.05, -100), ndc(0.625, 0.18, -70), ndc(0.610, 0.33, -40),
    ndc(0.622, 0.50,  -10),  ndc(0.615, 0.67,  15), ndc(0.628, 0.84, -20),
    ndc(0.618, 1.05,  -60),
  ], 0x8bb4d6);

  // ── Ambient Star Particles ───────────────────────────────────
  const N   = 900;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pPos[i*3]   = (Math.random() - 0.5) * W * 1.3;
    pPos[i*3+1] = (Math.random() - 0.5) * H * 1.5;
    pPos[i*3+2] = (Math.random() - 0.8) * camZ * 0.5;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xe9c176, size: 2.0, sizeAttenuation: true,
    transparent: true, opacity: 0.22,
  });
  const stars = new THREE.Points(pGeo, pMat);
  scene.add(stars);

  // ── Wireframe Icosahedra (dark section accents) ──────────────
  function makeWireIco(radius, pos, col, alpha) {
    const m = new THREE.Mesh(
      new THREE.IcosahedronGeometry(radius, 1),
      new THREE.MeshBasicMaterial({ color: col, wireframe: true, transparent: true, opacity: alpha })
    );
    m.position.copy(pos);
    scene.add(m);
    return m;
  }
  // Positioned in screen-space world coords where dark sections live (scroll ~40-60% and ~80-100%)
  const ico1 = makeWireIco(90,  ndc(0.82, 0.48, -180), 0xe9c176, 0.045);
  const ico2 = makeWireIco(110, ndc(0.12, 0.75, -220), 0x8bb4d6, 0.04);
  const ico3 = makeWireIco(65,  ndc(0.72, 0.90, -150), 0xe9c176, 0.05);

  // ── Floating geometric lines (torusknot silhouette) ──────────
  const tkMat = new THREE.MeshBasicMaterial({ color: 0x8bb4d6, wireframe: true, transparent: true, opacity: 0.035 });
  const tk    = new THREE.Mesh(new THREE.TorusKnotGeometry(55, 14, 80, 12), tkMat);
  tk.position.copy(ndc(0.88, 0.62, -200));
  scene.add(tk);

  // ── Scroll + Mouse ───────────────────────────────────────────
  let scrollY = 0, tScrollY = 0, mX = 0, mY = 0;
  window.addEventListener('scroll', () => { tScrollY = window.scrollY; }, { passive: true });
  window.addEventListener('mousemove', e => {
    mX = e.clientX / innerWidth  - 0.5;
    mY = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  window.addEventListener('resize', () => {
    const W2 = innerWidth, H2 = innerHeight;
    camera.aspect = W2 / H2;
    camera.updateProjectionMatrix();
    renderer.setSize(W2, H2);
  });

  // ── Render loop ──────────────────────────────────────────────
  const clk = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (document.hidden) return;

    const t   = clk.getElapsedTime();
    scrollY  += (tScrollY - scrollY) * 0.07;

    const docH = document.documentElement.scrollHeight - innerHeight;
    const prog = docH > 0 ? scrollY / docH : 0;
    const fade = Math.min(prog / 0.02, 1);

    // Subtle camera sway with mouse (parallax feel)
    camera.position.x += (mX * 12 - camera.position.x) * 0.04;
    camera.position.y += (-mY * 8 - camera.position.y) * 0.04;
    camera.lookAt(camera.position.x * 0.1, camera.position.y * 0.1, 0);

    // Comets
    if (fade > 0) {
      c1.update(prog, fade);
      c2.update(prog, fade);
    }

    // Star drift — slow float + scroll parallax
    stars.position.y = -scrollY * 0.08;
    stars.rotation.y = t * 0.006;

    // Icosahedra slow rotation
    ico1.rotation.x = t * 0.08;  ico1.rotation.y = t * 0.13;
    ico2.rotation.x = -t * 0.06; ico2.rotation.y = t * 0.10;
    ico3.rotation.x = t * 0.09;  ico3.rotation.z = t * 0.07;
    tk.rotation.x   = t * 0.05;  tk.rotation.y   = t * 0.08;

    renderer.render(scene, camera);
  })();
}

// ─────────────────────────────────────────────────────────────
// Boot
// ─────────────────────────────────────────────────────────────
initMountain();
initOverlay();
