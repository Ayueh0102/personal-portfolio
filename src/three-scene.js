/**
 * PeakMind 3D Scene — Three.js
 * Hero  : animated terrain (endless flight + moon + raindrop ripples)
 * Overlay: 3D comets tied to scroll progress (full page) + ambient stars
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

// ─────────────────────────────────────────────────────────────
// Part 1 — Hero Mountain
// ─────────────────────────────────────────────────────────────
function initMountain() {
  const el = document.getElementById('hero-3d');
  if (!el) return;

  let W = el.clientWidth  || window.innerWidth;
  let H = el.clientHeight || window.innerHeight;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(W, H);
  Object.assign(renderer.domElement.style, { display:'block', width:'100%', height:'100%' });
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x101d30, 0.015);

  const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 1000);
  camera.position.set(0, 10, 45);
  camera.lookAt(0, 8, -100);

  const vertexShader = `
    uniform float uvOffset;
    varying float vElevation;
    varying vec2 vUv;
    varying float vDist;
    varying vec2 vModelPos;

    float random(in vec2 st) {
        return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
    }
    float noise (in vec2 st) {
        vec2 i = floor(st);
        vec2 f = fract(st);
        float a = random(i);
        float b = random(i + vec2(1.0, 0.0));
        float c = random(i + vec2(0.0, 1.0));
        float d = random(i + vec2(1.0, 1.0));
        vec2 u = f*f*(3.0-2.0*f);
        return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
    }

    float smoothRidgedFBM(vec2 st) {
        float value = 0.0;
        float amplitude = 0.5;
        float weight = 1.0;
        for (int i = 0; i < 6; i++) {
            float n = 1.0 - abs(noise(st) * 2.0 - 1.0); 
            n = smoothstep(0.0, 1.0, n); 
            n *= n; 
            n *= weight;
            weight = clamp(n * 2.0, 0.0, 1.0);
            value += amplitude * n;
            st *= 2.0;
            amplitude *= 0.5;
        }
        return value;
    }

    void main() {
        vUv = uv;
        // Physical mapping: uv.y plus uvOffset to create an infinite continuous FBM coordinate
        vec2 pos = vec2(uv.x * 4.0, (uv.y + uvOffset) * 4.0); 
        
        float elevation = smoothRidgedFBM(pos) * 45.0;
        
        float distFromCenter = abs(uv.x - 0.5) * 2.0; 
        float valley = pow(distFromCenter, 1.5);
        elevation *= (0.15 + valley * 0.85);

        vElevation = elevation;
        vec3 newPosition = position;
        newPosition.y += elevation;
        
        vModelPos = newPosition.xz;
        
        vec4 mvPosition = modelViewMatrix * vec4(newPosition, 1.0);
        vDist = -mvPosition.z;
        
        gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const fragmentShader = `
    uniform vec3 baseColor;
    uniform vec3 peakColor;
    uniform vec3 fogColor;
    uniform float uvOffset;

    varying float vElevation;
    varying vec2 vUv;
    varying float vDist;
    varying vec2 vModelPos;

    void main() {
        vec3 color = baseColor;
        
        float contourFreq = 0.4;
        float contour = fract(vElevation * contourFreq);
        float lineWeight = 0.03;
        float glowLine = smoothstep(lineWeight + 0.05, lineWeight, contour) + 
                         smoothstep(1.0 - lineWeight - 0.05, 1.0 - lineWeight, contour);
        
        // Grid seamlessly tied to FBM physical map
        float terrainTrackY = (vUv.y + uvOffset) * 4.0; 
        float gridY = fract(terrainTrackY * 4.0);
        float flowGrid = smoothstep(0.04, 0.0, gridY) + smoothstep(0.96, 1.0, gridY);

        color = mix(color, peakColor * 0.65, glowLine * 0.6);
        color = mix(color, peakColor * 0.4, flowGrid * 0.3);
        
        float heightRatio = smoothstep(2.0, 30.0, vElevation);
        color = mix(color, peakColor, heightRatio * 0.85);

        color *= 1.15; // Global brightness boost

        float edgeX = smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x);
        float fogFactor = smoothstep(30.0, 180.0, vDist);
        color = mix(color, fogColor, fogFactor);

        gl_FragColor = vec4(color, edgeX);
    }
  `;

  // Use 3 identical chunks that cycle front-to-back to simulate perfectly stable infinite terrain
  const chunkLength = 200;
  // Reduced geometry density to eliminate GPU spike heavily (120x80 is ~90% less vertices than 250x250)
  const geometry = new THREE.PlaneGeometry(300, chunkLength, 120, 80); 
  geometry.rotateX(-Math.PI / 2);

  const chunks = [];
  const numChunks = 3;

  for(let i=0; i<numChunks; i++) {
      const mat = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          uvOffset:  { value: i }, // Offset sequentially starts at 0, 1, 2
          baseColor: { value: new THREE.Color(0x284166) }, 
          peakColor: { value: new THREE.Color(0xffe6b0) }, 
          fogColor:  { value: new THREE.Color(0x1a2b45) }  
        },
        transparent: true,
        side: THREE.FrontSide
      });

      const mesh = new THREE.Mesh(geometry, mat);
      // Chunk layout: 0 is at Z=0 (spanning +100 to -100)
      // chunk 1 is at Z=-200 (spanning -100 to -300)
      mesh.position.set(0, -18, -i * chunkLength); 
      scene.add(mesh);

      chunks.push({
          mesh: mesh,
          mat: mat,
          uvOffset: i
      });
  }

  // -------------------------------------------------------------
  // Flowing Dust
  // -------------------------------------------------------------
  const pGeo = new THREE.BufferGeometry();
  const pCount = 400;
  const pPos = new Float32Array(pCount * 3);
  for(let i=0; i < pCount; i++) {
    pPos[i*3]   = (Math.random() - 0.5) * 250;
    pPos[i*3+1] = Math.random() * 80;
    pPos[i*3+2] = (Math.random() - 1.0) * 350; 
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xc4d8f5, size: 0.4, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // -------------------------------------------------------------
  // Hero Moon (皓月)
  // -------------------------------------------------------------
  const moonGroup = new THREE.Group();
  moonGroup.position.set(0, 42, -180);
  
  const moonGeo = new THREE.SphereGeometry(15, 64, 64);
  const moonMat = new THREE.MeshBasicMaterial({ color: 0xfff3d0 });
  moonGroup.add(new THREE.Mesh(moonGeo, moonMat));
  
  const glowGeo = new THREE.SphereGeometry(18, 32, 32);
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0xe9c176, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending
  });
  moonGroup.add(new THREE.Mesh(glowGeo, glowMat));

  const auraGeo = new THREE.SphereGeometry(30, 32, 32);
  const auraMat = new THREE.MeshBasicMaterial({
    color: 0x8bb4d6, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending
  });
  moonGroup.add(new THREE.Mesh(auraGeo, auraMat));

  scene.add(moonGroup);

  let scrollY = 0, mouseX = 0, mouseY = 0;
  window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });
  window.addEventListener('mousemove', e => { 
    mouseX = e.clientX / window.innerWidth - 0.5; 
    mouseY = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });

  new ResizeObserver(() => {
    W = el.clientWidth || window.innerWidth;
    H = el.clientHeight || window.innerHeight;
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    renderer.setSize(W, H);
  }).observe(el);

  const clk = new THREE.Clock();
  let lastTime = 0;

  (function loop() {
    requestAnimationFrame(loop);
    const t = clk.getElapsedTime();
    const dt = t - lastTime;
    lastTime = t;

    // Physical Flight: Mesh moves forward (+Z). Gives perfect shape stability
    const SPEED = 16.0; 
    for(let i=0; i<numChunks; i++) {
        const chunk = chunks[i];
        chunk.mesh.position.z += SPEED * dt;
        chunk.mesh.position.y = -18 - scrollY * 0.005;

        // Passed totally behind camera? Recycle to back of line
        // Camera is ~Z=45. Chunk extends to length/2 in front of its center
        if (chunk.mesh.position.z - chunkLength / 2 > 60) {
            chunk.mesh.position.z -= numChunks * chunkLength;
            chunk.uvOffset += numChunks;
            chunk.mat.uniforms.uvOffset.value = chunk.uvOffset;
        }
    }

    particles.position.z = (t * 8.0) % 100;
    
    moonGroup.position.y = 42 - scrollY * 0.01 + Math.sin(t * 0.4) * 1.5;

    camera.position.x += (mouseX * 5 - camera.position.x) * 0.02;
    const flightBob = Math.sin(t * 2.0) * 0.4;
    camera.position.y += ((10 - mouseY * 4 + flightBob) - camera.position.y) * 0.05;
    camera.lookAt(0, 8, -100);

    renderer.render(scene, camera);
  })();
}

// ─────────────────────────────────────────────────────────────
// Part 2 — Full-page Overlay: Original Continuous Scroll Comets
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

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setSize(W, H);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const FOV  = 60;
  const camZ = H / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
  const camera = new THREE.PerspectiveCamera(FOV, W / H, 0.1, camZ * 3);
  camera.position.set(0, 0, camZ);

  function ndc(nx, ny, z = 0) {
    return new THREE.Vector3((nx - 0.5) * W, (0.5 - ny) * H, z);
  }

  // ── 3D Comet class (Restored & Optimized) ────────────────
  class Comet3D {
    constructor(pts3D, hexColor, trailLen = 40) {
      this.curve    = new THREE.CatmullRomCurve3(pts3D, false, 'catmullrom', 0.5);
      this.trailLen = trailLen;
      const tPos = new Float32Array(trailLen * 3);
      const tCol = new Float32Array(trailLen * 3);
      
      const c = new THREE.Color(hexColor);
      for (let i = 0; i < trailLen; i++) {
        // Taper color to black for additive blending to completely prevent hanging thread-like residues
        const alpha = Math.pow(1.0 - (i / trailLen), 1.5);
        tCol[i*3]   = c.r * alpha;
        tCol[i*3+1] = c.g * alpha;
        tCol[i*3+2] = c.b * alpha;
      }

      const tGeo = new THREE.BufferGeometry();
      tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
      tGeo.setAttribute('color', new THREE.BufferAttribute(tCol, 3));
      this.tPos = tPos; this.tGeo = tGeo;

      this.trailMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
      this.trail    = new THREE.Line(tGeo, this.trailMat);
      
      this.glowMat  = new THREE.MeshBasicMaterial({ color: hexColor, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      this.glow     = new THREE.Mesh(new THREE.SphereGeometry(18, 10, 10), this.glowMat);
      
      this.coreMat  = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
      this.core     = new THREE.Mesh(new THREE.SphereGeometry(3.5, 8, 8), this.coreMat);
      
      scene.add(this.trail, this.glow, this.core);
    }
    
    update(prog) {
      // Allow slight overshoots for complete exit from screen
      const p = Math.max(0, Math.min(prog, 1.0));
      for (let i = 0; i < this.trailLen; i++) {
        let pp = p - i * 0.015;
        if (pp < 0) pp = 0;
        if (pp > 1) pp = 1;
        const pt = this.curve.getPoint(pp);
        this.tPos[i*3] = pt.x; this.tPos[i*3+1] = pt.y; this.tPos[i*3+2] = pt.z;
      }
      this.tGeo.attributes.position.needsUpdate = true;
      const h = this.curve.getPoint(p);
      this.glow.position.copy(h);
      this.core.position.copy(h);

      // Power fade to ensure absolute zero opacity near edges
      const fade = Math.pow(Math.sin(p * Math.PI), 2.5);
      
      // Steady, luminous, non-blinking opacities
      this.trailMat.opacity = 0.9 * fade;
      this.glowMat.opacity  = 0.45 * fade;
      this.coreMat.opacity  = 1.0 * fade;
    }
  }

  // Restored the original dynamic "freestyle" curves loved by the user!
  const c1 = new Comet3D([
    ndc(0.382,-0.05,-90), ndc(0.375,0.14,-60), ndc(0.390,0.30,-30),
    ndc(0.378,0.48,0),    ndc(0.385,0.66,18),  ndc(0.372,0.82,-10),
    ndc(0.380,1.05,-50),
  ], 0xe9c176, 30); 

  const c2 = new Comet3D([
    ndc(0.618,-0.05,-100), ndc(0.625,0.18,-70), ndc(0.610,0.33,-40),
    ndc(0.622,0.50,-10),   ndc(0.615,0.67,15),  ndc(0.628,0.84,-20),
    ndc(0.618,1.05,-60),
  ], 0x8bb4d6, 30);

  const N = 400;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pPos[i*3]   = (Math.random() - 0.5) * W * 1.4;
    pPos[i*3+1] = (Math.random() - 0.5) * H * 1.6;
    pPos[i*3+2] = (Math.random() - 0.8) * camZ * 0.55;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const stars = new THREE.Points(pGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 1.2, sizeAttenuation: true, transparent: true, opacity: 0.15 })
  );
  scene.add(stars);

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

  const clk = new THREE.Clock();
  
  (function loop() {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    const t = clk.getElapsedTime();

    scrollY += (tScrollY - scrollY) * 0.07;
    
    // Evaluate full page scroll progress
    const docH = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const prog = Math.min(1.0, Math.max(0.0, scrollY / docH));

    c1.update(prog + 0.05); 
    c2.update(prog);

    stars.position.y = -scrollY * 0.07;
    stars.rotation.y = t * 0.002;
    
    camera.position.x += (mX * 10 - camera.position.x) * 0.04;
    camera.position.y += (-mY * 7 - camera.position.y) * 0.04;
    camera.lookAt(camera.position.x * 0.08, camera.position.y * 0.08, 0);

    renderer.render(scene, camera);
  })();
}

// Boot
initMountain();
initOverlay();
