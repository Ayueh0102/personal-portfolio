/**
 * PeakMind 3D Scene — Three.js
 * Hero  : animated terrain (right-half split) + Merkaba accent
 * Overlay: 3D comets, sacred geometry (Flower of Life, Sierpinski Tetrahedron,
 *           Golden Spiral, Merkaba), ambient particles
 */
import * as THREE from 'three';

// ─────────────────────────────────────────────────────────────
// FBM noise (no deps)
// ─────────────────────────────────────────────────────────────
function hash2(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}
function smoothNoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(hash2(ix, iy),   hash2(ix+1, iy),   ux),
    THREE.MathUtils.lerp(hash2(ix, iy+1), hash2(ix+1, iy+1), ux),
    uy
  );
}
function fbm(x, y, oct = 5) {
  let v = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) { v += a * smoothNoise(x * f, y * f); a *= 0.5; f *= 2; }
  return v;
}

// ─────────────────────────────────────────────────────────────
// Sacred Geometry builders (used in both scenes)
// ─────────────────────────────────────────────────────────────

/** Star tetrahedron (Merkaba) — two interlocked tetrahedra from cube diagonals */
function makeMerkaba(size, color, alpha) {
  const group = new THREE.Group();
  const s = size / Math.sqrt(3);
  // Two dual tetrahedra inscribed in the same cube
  const v1 = [
    new THREE.Vector3( s,  s,  s), new THREE.Vector3( s, -s, -s),
    new THREE.Vector3(-s,  s, -s), new THREE.Vector3(-s, -s,  s),
  ];
  const v2 = [
    new THREE.Vector3(-s, -s, -s), new THREE.Vector3(-s,  s,  s),
    new THREE.Vector3( s, -s,  s), new THREE.Vector3( s,  s, -s),
  ];
  const edges = [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];

  [v1, v2].forEach((verts, ti) => {
    const pts = [];
    edges.forEach(([a, b]) => pts.push(verts[a].clone(), verts[b].clone()));
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color, transparent: true, opacity: alpha * (ti === 0 ? 1 : 0.7),
    });
    group.add(new THREE.LineSegments(geo, mat));
  });
  return group;
}

/** Flower of Life — overlapping circles in hexagonal lattice */
function makeFlowerOfLife(radius, rings, color, alpha) {
  const group = new THREE.Group();
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: alpha });
  const SEGS = 64;

  const centers = [{ x: 0, y: 0 }];
  for (let ring = 1; ring <= rings; ring++) {
    for (let s = 0; s < 6; s++) {
      for (let j = 0; j < ring; j++) {
        const a0 = (s * Math.PI) / 3;
        const a1 = a0 + Math.PI / 3;
        centers.push({
          x: radius * ring * Math.cos(a0) + j * radius * Math.cos(a1),
          y: radius * ring * Math.sin(a0) + j * radius * Math.sin(a1),
        });
      }
    }
  }

  centers.forEach(({ x, y }) => {
    const pts = [];
    for (let i = 0; i <= SEGS; i++) {
      const a = (i / SEGS) * Math.PI * 2;
      pts.push(new THREE.Vector3(
        x + Math.cos(a) * radius,
        y + Math.sin(a) * radius,
        0
      ));
    }
    group.add(new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(pts), mat
    ));
  });
  return group;
}

/** Sierpinski tetrahedron (3D fractal) — recursive, depth 3 */
function makeSierpinskiTetra(size, depth, color, alpha) {
  const pts = [];
  const h  = Math.sqrt(2 / 3) * size * 2;
  const r  = size / Math.sqrt(3);
  const SQ3 = Math.sqrt(3);
  const apex = new THREE.Vector3(0, h / 2, 0);
  const b0   = new THREE.Vector3(r, -h / 4, 0);
  const b1   = new THREE.Vector3(-r / 2, -h / 4, r * SQ3 / 2);
  const b2   = new THREE.Vector3(-r / 2, -h / 4, -r * SQ3 / 2);

  function recurse(p1, p2, p3, p4, d) {
    if (d === 0) {
      [[p1,p2],[p1,p3],[p1,p4],[p2,p3],[p2,p4],[p3,p4]]
        .forEach(([a, b]) => pts.push(a.clone(), b.clone()));
      return;
    }
    const mid = (a, b) => a.clone().add(b).multiplyScalar(0.5);
    const m12 = mid(p1,p2), m13 = mid(p1,p3), m14 = mid(p1,p4);
    const m23 = mid(p2,p3), m24 = mid(p2,p4), m34 = mid(p3,p4);
    recurse(p1, m12, m13, m14, d-1);
    recurse(m12, p2, m23, m24, d-1);
    recurse(m13, m23, p3, m34, d-1);
    recurse(m14, m24, m34, p4, d-1);
  }
  recurse(apex, b0, b1, b2, depth);

  return new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: alpha })
  );
}

/** Golden spiral — logarithmic (φ-based) in 3D */
function makeGoldenSpiral(maxR, turns, color, alpha) {
  const PHI = (1 + Math.sqrt(5)) / 2;
  const b   = Math.log(PHI) / (Math.PI / 2);
  const pts = [];
  const N   = 600;
  const endA = turns * Math.PI * 2;
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * endA;
    const ro = Math.exp(b * t) * (maxR / Math.exp(b * endA));
    const y  = (i / N - 0.5) * maxR * 0.6;  // gentle vertical rise
    pts.push(new THREE.Vector3(ro * Math.cos(t), y, ro * Math.sin(t)));
  }
  return new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: alpha })
  );
}

// ─────────────────────────────────────────────────────────────
// Part 1 — Hero Mountain (right-half canvas)
// ─────────────────────────────────────────────────────────────
function initMountain() {
  const el = document.getElementById('hero-3d');
  if (!el) return;

  let W = el.clientWidth  || 700;
  let H = el.clientHeight || window.innerHeight;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(W, H);
  renderer.setClearColor(0x060f1a, 1); // deep navy sky
  Object.assign(renderer.domElement.style, { display:'block', width:'100%', height:'100%' });
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  // Atmospheric fog blending peaks into sky
  scene.fog = new THREE.FogExp2(0x060f1a, 0.012);

  // Camera: pull back and up so mountains fill lower half, sky fills upper half
  const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 300);
  camera.position.set(0, 22, 42);
  camera.lookAt(0, 0, 0);

  // Lighting
  scene.add(new THREE.AmbientLight(0x0d1f33, 0.8));
  const sun = new THREE.DirectionalLight(0xe9c176, 2.2);
  sun.position.set(-6, 18, 8);
  scene.add(sun);
  const rimL = new THREE.DirectionalLight(0x8bb4d6, 0.6);
  rimL.position.set(10, 4, -12);
  scene.add(rimL);

  // Build terrain and store base heights for animation
  function buildTerrain(xSegs, zSegs, w, d, hScale, baseColor) {
    const geo = new THREE.PlaneGeometry(w, d, xSegs, zSegs);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const base = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const h =
        fbm(x * 0.16 + 5.3, z * 0.20 + 2.1, 5) * hScale +
        fbm(x * 0.04 + 1.1, z * 0.05 + 3.7, 3) * hScale * 0.45;
      const final = Math.max(0, h - hScale * 0.28);
      pos.setY(i, final);
      base[i] = final;
    }
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      color: baseColor, roughness: 0.9, metalness: 0.06, flatShading: true,
    });
    return { mesh: new THREE.Mesh(geo, mat), base };
  }

  const bgData = buildTerrain(48, 24, 72, 34, 4.5, 0x1e3248);
  bgData.mesh.position.set(0, 0, -14);
  scene.add(bgData.mesh);

  const fgData = buildTerrain(90, 45, 86, 30, 9.0, 0x2c3e54);
  fgData.mesh.position.set(0, 0, -3);
  scene.add(fgData.mesh);

  // Wireframe overlay — gold ridge lines
  const wMesh = new THREE.Mesh(
    fgData.mesh.geometry.clone(),
    new THREE.MeshBasicMaterial({ color: 0xe9c176, wireframe: true, transparent: true, opacity: 0.05 })
  );
  wMesh.position.set(0, 0.06, -3);
  scene.add(wMesh);

  // Dark ground plate
  const gnd = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 50),
    new THREE.MeshStandardMaterial({ color: 0x060f1a, roughness: 1 })
  );
  gnd.rotation.x = -Math.PI / 2;
  gnd.position.set(0, -0.4, 10);
  scene.add(gnd);

  // Merkaba above right peak of the mountain
  const heroMerkaba = makeMerkaba(3.5, 0xe9c176, 0.35);
  heroMerkaba.position.set(5, 12, -6);
  scene.add(heroMerkaba);

  // Particle mist rising from peaks (static BufferGeometry)
  const MIST_N = 400;
  const mistGeo = new THREE.BufferGeometry();
  const mPos = new Float32Array(MIST_N * 3);
  for (let i = 0; i < MIST_N; i++) {
    mPos[i*3]   = (Math.random() - 0.5) * 60;
    mPos[i*3+1] = Math.random() * 14;
    mPos[i*3+2] = (Math.random() - 0.5) * 20 - 8;
  }
  mistGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3));
  scene.add(new THREE.Points(mistGeo,
    new THREE.PointsMaterial({ color: 0xe9c176, size: 0.15, sizeAttenuation: true, transparent: true, opacity: 0.28 })
  ));

  // Animate terrain — wave displacement on base heights
  function animateTerrain(mesh, base, t, freq, amp) {
    const p = mesh.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      if (base[i] > 0.3) {
        const x = p.getX(i), z = p.getZ(i);
        const wave =
          Math.sin(t * freq + x * 0.18 + z * 0.14) * amp +
          Math.sin(t * freq * 1.7 + x * 0.32) * amp * 0.35;
        p.setY(i, base[i] + wave * (base[i] / 9.0));
      }
    }
    p.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
  }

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
    animateTerrain(fgData.mesh, fgData.base, t, 0.38, 0.55);
    animateTerrain(bgData.mesh, bgData.base, t, 0.25, 0.35);
    wMesh.geometry.copy(fgData.mesh.geometry);

    // Scroll & mouse parallax
    fgData.mesh.position.y = -scrollY * 0.007;
    bgData.mesh.position.y = -scrollY * 0.003;
    wMesh.position.y = fgData.mesh.position.y + 0.06;

    camera.position.x += (mouseX * 4 - camera.position.x) * 0.04;
    camera.lookAt(0, 3, 0);

    // Merkaba slow spin
    heroMerkaba.rotation.y = t * 0.4;
    heroMerkaba.rotation.x = t * 0.22;

    renderer.render(scene, camera);
  })();
}

// ─────────────────────────────────────────────────────────────
// Part 2 — Full-page Overlay: sacred geometry + comets + stars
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
  const FOV  = 60;
  const camZ = H / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
  const camera = new THREE.PerspectiveCamera(FOV, W / H, 0.1, camZ * 3);
  camera.position.set(0, 0, camZ);

  // Map normalized screen coords (0..1) to world space at depth z
  function ndc(nx, ny, z = 0) {
    return new THREE.Vector3((nx - 0.5) * W, (0.5 - ny) * H, z);
  }

  // ── 3D Comet class ───────────────────────────────────────
  class Comet3D {
    constructor(pts3D, color, trailLen = 22) {
      this.curve    = new THREE.CatmullRomCurve3(pts3D, false, 'catmullrom', 0.5);
      this.trailLen = trailLen;
      const tPos = new Float32Array(trailLen * 3);
      const tGeo = new THREE.BufferGeometry();
      tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
      this.tPos = tPos; this.tGeo = tGeo;
      this.trailMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0 });
      this.trail    = new THREE.Line(tGeo, this.trailMat);
      this.glowMat  = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0 });
      this.glow     = new THREE.Mesh(new THREE.SphereGeometry(18, 10, 10), this.glowMat);
      this.coreMat  = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
      this.core     = new THREE.Mesh(new THREE.SphereGeometry(3.5, 8, 8), this.coreMat);
      // Torus halo for 3D depth feel
      this.haloMat  = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0 });
      this.halo     = new THREE.Mesh(new THREE.TorusGeometry(20, 1.5, 6, 22), this.haloMat);
      scene.add(this.trail, this.glow, this.core, this.halo);
    }
    update(prog, fade) {
      const p = Math.min(prog, 0.98);
      for (let i = 0; i < this.trailLen; i++) {
        const pt = this.curve.getPoint(Math.max(0, p - i * 0.018));
        this.tPos[i*3] = pt.x; this.tPos[i*3+1] = pt.y; this.tPos[i*3+2] = pt.z;
      }
      this.tGeo.attributes.position.needsUpdate = true;
      const h = this.curve.getPoint(p);
      this.glow.position.copy(h);
      this.core.position.copy(h);
      this.halo.position.copy(h);
      this.halo.rotation.x = h.z * 0.05;
      this.trailMat.opacity = 0.52 * fade;
      this.glowMat.opacity  = 0.16 * fade;
      this.coreMat.opacity  = 0.90 * fade;
      this.haloMat.opacity  = 0.10 * fade;
    }
  }

  const c1 = new Comet3D([
    ndc(0.382,-0.05,-90), ndc(0.375,0.14,-60), ndc(0.390,0.30,-30),
    ndc(0.378,0.48,0),    ndc(0.385,0.66,18),  ndc(0.372,0.82,-10),
    ndc(0.380,1.05,-50),
  ], 0xe9c176);

  const c2 = new Comet3D([
    ndc(0.618,-0.05,-100), ndc(0.625,0.18,-70), ndc(0.610,0.33,-40),
    ndc(0.622,0.50,-10),   ndc(0.615,0.67,15),  ndc(0.628,0.84,-20),
    ndc(0.618,1.05,-60),
  ], 0x8bb4d6);

  // ── Sacred Geometry — spread across the page ─────────────
  // Merkaba — top-right quadrant (hero/数据 sections)
  const merkaba1 = makeMerkaba(95, 0xe9c176, 0.12);
  merkaba1.position.copy(ndc(0.84, 0.28, -180));
  scene.add(merkaba1);

  // Smaller Merkaba — bottom-left (服務 section)
  const merkaba2 = makeMerkaba(70, 0x8bb4d6, 0.10);
  merkaba2.position.copy(ndc(0.14, 0.72, -150));
  scene.add(merkaba2);

  // Flower of Life — center-right (AI 能力 section)
  const flower = makeFlowerOfLife(32, 2, 0xe9c176, 0.08);
  flower.position.copy(ndc(0.80, 0.56, -200));
  flower.rotation.x = 0.45;  // slight 3D tilt
  scene.add(flower);

  // Sierpinski Tetrahedron — left side (數據 section)
  const sierp = makeSierpinskiTetra(110, 3, 0x8bb4d6, 0.07);
  sierp.position.copy(ndc(0.12, 0.44, -220));
  scene.add(sierp);

  // Golden Spiral — CTA area, prominent
  const spiral1 = makeGoldenSpiral(130, 5, 0xe9c176, 0.12);
  spiral1.position.copy(ndc(0.75, 0.88, -170));
  spiral1.rotation.y = Math.PI / 4;
  scene.add(spiral1);

  // Mirror spiral
  const spiral2 = makeGoldenSpiral(90, 4, 0x8bb4d6, 0.09);
  spiral2.position.copy(ndc(0.22, 0.62, -190));
  spiral2.rotation.y = -Math.PI / 3;
  spiral2.rotation.z = 0.4;
  scene.add(spiral2);

  // Small Flower of Life — bottom center
  const flower2 = makeFlowerOfLife(22, 1, 0x8bb4d6, 0.07);
  flower2.position.copy(ndc(0.50, 0.95, -160));
  flower2.rotation.x = 0.6;
  scene.add(flower2);

  // ── Ambient star particles ────────────────────────────────
  const N = 1000;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pPos[i*3]   = (Math.random() - 0.5) * W * 1.4;
    pPos[i*3+1] = (Math.random() - 0.5) * H * 1.6;
    pPos[i*3+2] = (Math.random() - 0.8) * camZ * 0.55;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const stars = new THREE.Points(pGeo,
    new THREE.PointsMaterial({ color: 0xe9c176, size: 1.8, sizeAttenuation: true, transparent: true, opacity: 0.20 })
  );
  scene.add(stars);

  // ── Scroll + Mouse ────────────────────────────────────────
  let scrollY = 0, tScrollY = 0, mX = 0, mY = 0;
  window.addEventListener('scroll', () => { tScrollY = window.scrollY; }, { passive: true });
  window.addEventListener('mousemove', e => {
    mX = e.clientX / innerWidth  - 0.5;
    mY = e.clientY / innerHeight - 0.5;
  }, { passive: true });
  window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  // ── Render loop ───────────────────────────────────────────
  const clk = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    const t = clk.getElapsedTime();

    scrollY += (tScrollY - scrollY) * 0.07;
    const docH = document.documentElement.scrollHeight - innerHeight;
    const prog = docH > 0 ? scrollY / docH : 0;
    const fade = Math.min(prog / 0.02, 1);

    // Camera sway
    camera.position.x += (mX * 10 - camera.position.x) * 0.04;
    camera.position.y += (-mY * 7 - camera.position.y) * 0.04;
    camera.lookAt(camera.position.x * 0.08, camera.position.y * 0.08, 0);

    // Comets
    if (fade > 0) { c1.update(prog, fade); c2.update(prog, fade); }

    // Stars parallax drift
    stars.position.y = -scrollY * 0.07;
    stars.rotation.y = t * 0.005;

    // Sacred geometry rotations — each shape has its own rhythm
    merkaba1.rotation.y = t * 0.32; merkaba1.rotation.x = t * 0.18;
    merkaba2.rotation.y = -t * 0.28; merkaba2.rotation.z = t * 0.12;
    flower.rotation.z   = t * 0.08;
    flower2.rotation.z  = -t * 0.10;
    sierp.rotation.y    = t * 0.14; sierp.rotation.x = t * 0.07;
    spiral1.rotation.y  = t * 0.18;
    spiral2.rotation.y  = -t * 0.15; spiral2.rotation.x = t * 0.06;

    renderer.render(scene, camera);
  })();
}

// Boot
initMountain();
initOverlay();
