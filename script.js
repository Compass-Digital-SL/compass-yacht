// Halyard House concept page. A realistic yacht on open water that comes apart as you scroll.
import * as THREE from 'three';
import { Water, Sky } from 'three';

// Contacts: Compass Digital's own details, since this is a Compass Digital concept page.
const CONFIG = {
  whatsapp: '94763651998',
  email: 'info@compassdigital.space',
  phone: '+94 76 365 1998',
  address: 'Colombo, Sri Lanka',
};

const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const smallScreen = () => innerWidth < 768;

fillContacts();
setupForm();
setupHeader();

let scene3d = null;
try { scene3d = createScene(document.getElementById('scene')); } catch (err) { scene3d = null; }
root.classList.add(scene3d ? 'has-3d' : 'no-3d');
if (scene3d) setupStory(scene3d);

/* ---------- contacts and form ---------- */

function fillContacts() {
  document.querySelectorAll('[data-config]').forEach((el) => {
    const value = CONFIG[el.dataset.config];
    el.textContent = value || 'To be added';
    el.classList.toggle('empty', !value);
  });
}

function setupForm() {
  const form = document.getElementById('plan-form');
  const status = document.getElementById('form-status');
  if (!form) return;
  const dateFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const channel = e.submitter?.dataset.send || 'whatsapp';
    const data = new FormData(form);
    const guestsEl = form.elements.guests;
    const nameEl = form.elements.name;
    const errors = [];

    const guests = Number(data.get('guests'));
    setError(guestsEl, 'guests-error', Number.isInteger(guests) && guests >= 1 && guests <= 8 ? '' : 'Enter a number of guests from 1 to 8');
    if (guestsEl.getAttribute('aria-invalid') === 'true') errors.push(guestsEl);
    const name = String(data.get('name') || '').trim();
    setError(nameEl, 'name-error', name ? '' : 'Add your name so the crew knows who is asking');
    if (!name) errors.push(nameEl);
    if (errors.length) { errors[0].focus(); status.textContent = 'Check the highlighted fields.'; return; }

    const dateValue = data.get('date');
    const date = dateValue ? dateFmt.format(new Date(dateValue + 'T00:00:00')) : 'Flexible';
    const lines = [
      'Hello Compass Digital, I saw the Halyard House concept and would like to plan a charter.',
      `Kind of sail: ${data.get('format')}`,
      `Coast: ${data.get('coast')}`,
      `Preferred date: ${date}`,
      `Guests: ${guests}`,
      `Name: ${name}`,
    ];
    const notes = String(data.get('notes') || '').trim();
    if (notes) lines.push(`Notes: ${notes}`);
    const text = lines.join('\n');

    if (channel === 'email') {
      const subject = encodeURIComponent('Charter request');
      location.href = `mailto:${CONFIG.email}?subject=${subject}&body=${encodeURIComponent(text)}`;
    } else {
      const number = CONFIG.whatsapp.replace(/\D/g, '');
      window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    }
    status.textContent = CONFIG[channel === 'email' ? 'email' : 'whatsapp']
      ? 'Your message is ready to send.'
      : 'Your message is ready. This is a concept brand with no contact yet, so choose who to send it to.';
  });

  function setError(input, id, message) {
    const el = document.getElementById(id);
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (message) input.setAttribute('aria-describedby', id); else input.removeAttribute('aria-describedby');
    el.textContent = message;
    el.hidden = !message;
  }
}

function setupHeader() {
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}


/* ---------- the scene: sky, sea and sun ---------- */

const WATER_Y = -0.94; // the yacht's waterline in world space
const SUN_DIR = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(64), THREE.MathUtils.degToRad(38));

function createScene(canvas) {
  const mobile = smallScreen();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
  if (!renderer.getContext()) throw new Error('no webgl');
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.35 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.56;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.3, 20000);

  // physically based sky: clear tropical late morning
  const sky = new Sky();
  sky.scale.setScalar(10000);
  const su = sky.material.uniforms;
  su.turbidity.value = 4.5;
  su.rayleigh.value = 1.3;
  su.mieCoefficient.value = 0.004;
  su.mieDirectionalG.value = 0.84;
  su.sunPosition.value.copy(SUN_DIR);
  su.cloudCoverage.value = 0.32;
  su.cloudDensity.value = 0.35;

  // the environment light comes from that same sky, so reflections match it
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(sky);
  su.showSunDisc.value = 0;
  scene.environment = pmrem.fromScene(envScene).texture;
  su.showSunDisc.value = 1;
  scene.add(sky);

  // reflective, moving sea
  const normals = new THREE.TextureLoader().load('assets/img/water-normals.jpg');
  normals.wrapS = normals.wrapT = THREE.RepeatWrapping;
  const water = new Water(new THREE.PlaneGeometry(10000, 10000), {
    textureWidth: mobile ? 256 : 512,
    textureHeight: mobile ? 256 : 512,
    waterNormals: normals,
    sunDirection: SUN_DIR.clone(),
    sunColor: 0xfff4e0,
    waterColor: 0x08364a,
    distortionScale: 2.4,
    fog: false,
  });
  water.rotation.x = -Math.PI / 2;
  water.position.y = WATER_Y;
  water.material.uniforms.size.value = 4.2;
  scene.add(water);

  scene.add(new THREE.HemisphereLight(0xcfe4f2, 0x0b3446, 0.35));
  const sun = new THREE.DirectionalLight(0xfff1dc, 3.4);
  sun.position.copy(SUN_DIR).multiplyScalar(40);
  sun.castShadow = true;
  sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 13, bottom: -9, near: 5, far: 90 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const yacht = buildYacht(renderer.capabilities.getMaxAnisotropy());
  scene.add(yacht.group);

  return { renderer, scene, camera, yacht, water, sky };
}

/* ---------- surface textures, drawn once at load ---------- */

function teakTexture(aniso) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 256;
  const g = c.getContext('2d');
  const planks = 16, h = c.height / planks;
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < planks; i++) {
    const l = 38 + rnd() * 9;
    g.fillStyle = `hsl(${27 + rnd() * 6}, ${44 + rnd() * 10}%, ${l}%)`;
    g.fillRect(0, i * h, c.width, h);
    for (let k = 0; k < 26; k++) {
      g.strokeStyle = `rgba(${rnd() > 0.5 ? '60,38,20' : '214,170,120'}, ${0.08 + rnd() * 0.12})`;
      g.lineWidth = 0.6 + rnd() * 1.2;
      const y0 = i * h + rnd() * h;
      g.beginPath();
      g.moveTo(0, y0);
      for (let x = 0; x <= c.width; x += 64) g.lineTo(x, y0 + Math.sin(x * 0.01 + k) * (rnd() * 1.6));
      g.stroke();
    }
    // butt joints between plank lengths
    g.fillStyle = 'rgba(32,24,16,0.85)';
    g.fillRect(((i * 397) % 900) + 40, i * h, 2, h);
  }
  g.fillStyle = '#1f1812';
  for (let i = 0; i <= planks; i++) g.fillRect(0, i * h - 1, c.width, 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = aniso;
  return t;
}

function sailTexture(aniso) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = '#f7f5ef';
  g.fillRect(0, 0, c.width, c.height);
  // faint weave
  g.fillStyle = 'rgba(120,115,100,0.035)';
  for (let y = 0; y < c.height; y += 3) g.fillRect(0, y, c.width, 1);
  // cross-cut panel seams with stitching
  for (let y = 40; y < c.height; y += 74) {
    g.fillStyle = 'rgba(150,142,124,0.28)';
    g.fillRect(0, y, c.width, 3);
    g.fillStyle = 'rgba(120,112,96,0.22)';
    for (let x = 0; x < c.width; x += 6) g.fillRect(x, y + 5, 3, 1);
  }
  // reinforced leech and foot tape
  g.fillStyle = 'rgba(200,192,172,0.6)';
  g.fillRect(c.width - 10, 0, 10, c.height);
  g.fillRect(0, 0, c.width, 8);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

/* ---------- the yacht ---------- */

function buildYacht(aniso = 4) {
  const L = 6.4, B = 2.0, D = 0.78, WL = -0.34;
  const sheer = (u) => 0.08 * (1 - u) + 0.32 * u * u;
  const halfBeam = (u) => (B / 2) * Math.max(0.002, u < 0.45
    ? 0.8 + 0.2 * Math.sin((u / 0.45) * Math.PI / 2)
    : Math.pow(Math.cos(((u - 0.45) / 0.55) * Math.PI / 2), 0.75));
  const depth = (u) => D * (u < 0.4 ? 0.5 + 0.5 * Math.sin((u / 0.4) * Math.PI / 2) : 1 - 0.85 * Math.pow((u - 0.4) / 0.6, 1.5));
  const xAt = (u) => -L / 2 + u * L;
  const uAt = (x) => (x + L / 2) / L;
  const hasDom = typeof document !== 'undefined';

  const teakMap = hasDom ? teakTexture(aniso) : null;
  const sailMap = hasDom ? sailTexture(aniso) : null;
  const mat = {
    topside: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.22, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.FrontSide }),
    inner: new THREE.MeshStandardMaterial({ color: 0xe9e6de, roughness: 0.6, side: THREE.BackSide }),
    gold: new THREE.MeshStandardMaterial({ color: 0xc89b45, metalness: 1, roughness: 0.24 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xe1e3e6, metalness: 1, roughness: 0.16 }),
    alloy: new THREE.MeshStandardMaterial({ color: 0xcfd2d6, metalness: 0.9, roughness: 0.32 }),
    foil: new THREE.MeshPhysicalMaterial({ color: 0x1b1d22, roughness: 0.4, clearcoat: 0.6 }),
    teak: new THREE.MeshStandardMaterial({ color: 0xffffff, map: teakMap, roughness: 0.78 }),
    trim: new THREE.MeshStandardMaterial({ color: 0x9a6a3f, roughness: 0.55 }),
    gelcoat: new THREE.MeshPhysicalMaterial({ color: 0xf3f1ec, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x0d1620, roughness: 0.02, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0 }),
    sail: new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: sailMap, roughness: 0.82, sheen: 0.6, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.7, side: THREE.DoubleSide }),
    line: new THREE.MeshStandardMaterial({ color: 0xece6d8, roughness: 0.9 }),
  };

  const parts = { hull: new THREE.Group(), deck: new THREE.Group(), cabin: new THREE.Group(), rig: new THREE.Group() };
  const add = (part, geo, material, cast = true) => {
    const m = new THREE.Mesh(geo, material);
    m.castShadow = cast; m.receiveShadow = true;
    parts[part].add(m);
    return m;
  };
  const tube = (pts, r, material, part, seg = 64, radial = 8) =>
    add(part, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, radial, false), material);
  const rod = (a, b, r, material, part) => tube([a, b], r, material, part, 1, 8);

  /* Hull: lofted from cross-sections. Navy topsides, antifouling below the waterline. */
  {
    const segU = 112, segV = 56, pos = [], col = [], idx = [];
    const navy = new THREE.Color(0x101a30), bottom = new THREE.Color(0x4a1f1a), boot = new THREE.Color(0xf2f0ea);
    for (let i = 0; i <= segU; i++) {
      const u = i / segU, x = xAt(u), w = halfBeam(u), d = depth(u), s = sheer(u);
      for (let j = 0; j <= segV; j++) {
        const t = -Math.PI / 2 + (j / segV) * Math.PI;
        const y = s - d * Math.pow(Math.max(0, Math.cos(t)), 0.6);
        pos.push(x, y, w * Math.sin(t));
        const c = y < WL ? bottom : y < WL + 0.07 ? boot : navy;
        col.push(c.r, c.g, c.b);
      }
    }
    for (let i = 0; i < segU; i++) for (let j = 0; j < segV; j++) {
      const a = i * (segV + 1) + j, b = a + segV + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    // transom: fan from a centre point at the stern
    const c0 = pos.length / 3;
    pos.push(xAt(0), sheer(0) - depth(0) * 0.45, 0); col.push(navy.r, navy.g, navy.b);
    for (let j = 0; j < segV; j++) idx.push(c0, j, j + 1);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    add('hull', g, mat.topside);
    add('hull', g, mat.inner, false);

    // gold cove stripe just under the sheer, both sides
    for (const side of [-1, 1]) {
      const pts = [];
      for (let i = 3; i <= segU - 4; i += 2) {
        const u = i / segU, d = depth(u), s = sheer(u), yy = s - 0.09;
        const ratio = (s - yy) / d;
        const t = Math.acos(Math.pow(Math.min(1, ratio), 1 / 0.6));
        pts.push([xAt(u), yy, side * halfBeam(u) * Math.sin(t) * 1.003]);
      }
      tube(pts, 0.008, mat.gold, 'hull', 120, 5);
    }
    // keel fin and bulb, rudder
    const kTop = sheer(0.45) - depth(0.45) + 0.05;
    const keelShape = new THREE.Shape([new THREE.Vector2(-0.55, 0), new THREE.Vector2(0.4, 0), new THREE.Vector2(0.08, -1.35), new THREE.Vector2(-0.32, -1.35)]);
    const keel = add('hull', new THREE.ExtrudeGeometry(keelShape, { depth: 0.09, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3 }), mat.foil);
    keel.position.set(0.1, kTop, -0.045);
    const bulb = add('hull', new THREE.SphereGeometry(1, 32, 16), mat.foil);
    bulb.scale.set(0.62, 0.15, 0.16);
    bulb.position.set(-0.02, kTop - 1.38, 0);
    const rTop = sheer(0.1) - depth(0.1) + 0.04;
    const rudderShape = new THREE.Shape([new THREE.Vector2(-0.1, 0), new THREE.Vector2(0.28, 0), new THREE.Vector2(0.14, -0.78), new THREE.Vector2(-0.06, -0.74)]);
    const rudder = add('hull', new THREE.ExtrudeGeometry(rudderShape, { depth: 0.06, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3 }), mat.foil);
    rudder.position.set(xAt(0.1), rTop, -0.03);
  }

  /* Deck: laid teak with caulked seams, toe rails, pulpits, lifelines, wheel and winches */
  {
    const seg = 96, pos = [], uv = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const u = i / seg, x = xAt(u), w = halfBeam(u) * 0.985, s = sheer(u) + 0.006;
      for (const [z, y] of [[-w, s], [0, s + 0.045], [w, s]]) {
        pos.push(x, y, z);
        uv.push(u * 3, (z / B + 0.5) * 5);
      }
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 3, b = a + 3;
      idx.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const deck = add('deck', g, mat.teak);
    deck.material.side = THREE.DoubleSide;

    for (const side of [-1, 1]) {
      // teak toe rail on the deck edge
      const rail = [];
      for (let u = 0.01; u <= 0.985; u += 0.02) rail.push([xAt(u), sheer(u) + 0.03, side * halfBeam(u) * 0.975]);
      tube(rail, 0.022, mat.trim, 'deck', 120, 6);
      // stanchions and double lifelines
      const top = [], mid = [];
      for (let u = 0.08; u <= 0.8; u += 0.12) {
        const x = xAt(u), z = side * halfBeam(u) * 0.9, y = sheer(u);
        rod([x, y, z], [x, y + 0.5, z], 0.011, mat.steel, 'deck');
        top.push([x, y + 0.5, z]);
        mid.push([x, y + 0.26, z]);
      }
      top.push([xAt(0.9), sheer(0.9) + 0.5, side * halfBeam(0.9) * 0.88]);
      mid.push([xAt(0.9), sheer(0.9) + 0.26, side * halfBeam(0.9) * 0.88]);
      tube(top, 0.006, mat.steel, 'deck', 80, 5).castShadow = false;
      tube(mid, 0.006, mat.steel, 'deck', 80, 5).castShadow = false;
      // stern pulpit corner
      tube([[xAt(0.08), sheer(0.08) + 0.5, side * halfBeam(0.08) * 0.9], [xAt(0.02), sheer(0.02) + 0.52, side * halfBeam(0.02) * 0.7], [xAt(0.005), sheer(0.005) + 0.5, side * 0.12]], 0.013, mat.steel, 'deck', 24, 8);
    }
    // bow pulpit
    const bx = (u) => xAt(u), by = (u) => sheer(u);
    tube([[bx(0.9), by(0.9) + 0.5, -halfBeam(0.9) * 0.88], [bx(0.965), by(0.965) + 0.54, -0.18], [bx(0.985), by(0.985) + 0.55, 0], [bx(0.965), by(0.965) + 0.54, 0.18], [bx(0.9), by(0.9) + 0.5, halfBeam(0.9) * 0.88]], 0.013, mat.steel, 'deck', 40, 8);
    for (const z of [-0.18, 0.18]) rod([bx(0.965), by(0.965), z], [bx(0.965), by(0.965) + 0.54, z], 0.012, mat.steel, 'deck');

    // wheel on its pedestal
    const wx = xAt(0.12), wy = sheer(0.12);
    rod([wx, wy, 0], [wx, wy + 0.62, 0], 0.05, mat.steel, 'deck');
    const wheel = add('deck', new THREE.TorusGeometry(0.36, 0.022, 12, 64), mat.steel);
    wheel.position.set(wx + 0.06, wy + 0.72, 0);
    wheel.rotation.y = Math.PI / 2;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      rod([wx + 0.06, wy + 0.72, 0], [wx + 0.06, wy + 0.72 + Math.sin(a) * 0.36, Math.cos(a) * 0.36], 0.009, mat.steel, 'deck');
    }
    const hub = add('deck', new THREE.CylinderGeometry(0.06, 0.06, 0.06, 24), mat.gold);
    hub.position.set(wx + 0.06, wy + 0.72, 0); hub.rotation.z = Math.PI / 2;
    // cockpit seats in teak
    for (const side of [-1, 1]) {
      const seat = add('deck', new THREE.BoxGeometry(1.25, 0.05, 0.34), mat.teak);
      seat.position.set(xAt(0.24), sheer(0.24) + 0.2, side * 0.56);
    }
    // winches and cleats
    for (const side of [-1, 1]) {
      const x = xAt(0.27), y = sheer(0.27);
      const winch = add('deck', new THREE.CylinderGeometry(0.07, 0.095, 0.13, 32), mat.steel);
      winch.position.set(x, y + 0.09, side * halfBeam(0.27) * 0.74);
      const cap = add('deck', new THREE.CylinderGeometry(0.05, 0.05, 0.02, 24), mat.gold);
      cap.position.set(x, y + 0.165, side * halfBeam(0.27) * 0.74);
      for (const u of [0.03, 0.9]) {
        const cleat = add('deck', new THREE.BoxGeometry(0.16, 0.035, 0.035), mat.steel);
        cleat.position.set(xAt(u), sheer(u) + 0.04, side * halfBeam(u) * 0.7);
      }
    }
  }

  /* Cabin: white coach roof, frameless dark glass, teak grab rails and hatch */
  {
    const shape = new THREE.Shape();
    shape.moveTo(-1.25, -0.64);
    shape.lineTo(1.0, -0.56);
    shape.quadraticCurveTo(1.55, -0.45, 1.6, 0);
    shape.quadraticCurveTo(1.55, 0.45, 1.0, 0.56);
    shape.lineTo(-1.25, 0.64);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 6, curveSegments: 24 });
    g.rotateX(-Math.PI / 2);
    const base = sheer(uAt(0.2)) + 0.03;
    add('cabin', g, mat.gelcoat);
    for (const side of [-1, 1]) {
      for (const [x, len] of [[-0.55, 1.0], [0.65, 0.6]]) {
        const win = add('cabin', new THREE.BoxGeometry(len, 0.1, 0.02), mat.glass, false);
        win.position.set(x, base + 0.19, side * (x > 0 ? 0.62 : 0.695));
        win.rotation.y = side * (x > 0 ? 0.05 : 0.02);
      }
      tube([[-1.05, base + 0.43, side * 0.5], [0.2, base + 0.43, side * 0.47], [1.0, base + 0.43, side * 0.4]], 0.02, mat.trim, 'cabin', 30, 6);
    }
    for (const z of [0]) {
      const hatch = add('cabin', new THREE.BoxGeometry(0.5, 0.05, 0.5), mat.glass);
      hatch.position.set(0.75, base + 0.385, z);
    }
    const companion = add('cabin', new THREE.BoxGeometry(0.06, 0.28, 0.52), mat.teak);
    companion.position.set(-1.31, base + 0.17, 0);
    const dodge = add('cabin', new THREE.BoxGeometry(0.4, 0.04, 0.6), mat.trim);
    dodge.position.set(-1.05, base + 0.4, 0);
    parts.cabin.children[0].position.set(0, base, 0);
  }

  /* Rig: alloy mast and boom, cross-cut sails, stainless standing rigging, sheets */
  {
    const mx = 0.55, deckY = sheer(uAt(mx)) + 0.38, top = 7.75;
    const mast = add('rig', new THREE.CylinderGeometry(0.038, 0.06, top - deckY, 24), mat.alloy);
    mast.position.set(mx, (top + deckY) / 2, 0);
    // spreaders
    for (const [y, w] of [[3.9, 0.62], [6.0, 0.42]]) {
      for (const side of [-1, 1]) rod([mx, y, 0], [mx - 0.05, y, side * w], 0.014, mat.alloy, 'rig');
    }
    const boomY = deckY + 0.85;
    rod([mx, boomY, 0], [-2.05, boomY + 0.1, 0], 0.05, mat.alloy, 'rig');
    add('rig', sailGeometry([mx - 0.06, boomY + 0.1, 0], [mx - 0.06, top - 0.3, 0], [-2.0, boomY + 0.16, 0], 0.07, 1), mat.sail);
    const tack = [xAt(0.985), sheer(0.985) + 0.12, 0];
    add('rig', sailGeometry(tack, [mx + 0.12, 6.55, 0], [0.85, deckY + 0.55, 0], 0.09, 1), mat.sail);
    const wire = 0.0075;
    rod(tack, [mx, 6.75, 0], wire, mat.steel, 'rig');
    rod([mx, top, 0], [xAt(0.005), sheer(0) + 0.1, 0], wire, mat.steel, 'rig');
    for (const side of [-1, 1]) {
      const chain = [mx - 0.2, sheer(uAt(mx)) + 0.02, side * halfBeam(uAt(mx)) * 0.94];
      tube([chain, [mx - 0.05, 3.9, side * 0.62], [mx - 0.05, 6.0, side * 0.42], [mx, 7.3, 0]], wire, mat.steel, 'rig', 48, 4);
      rod([mx, 4.0, 0], [mx + 0.35, sheer(uAt(mx)) + 0.02, side * halfBeam(uAt(mx)) * 0.92], wire, mat.steel, 'rig');
    }
    // mainsheet and jib sheets in white rope
    tube([[-1.8, boomY + 0.08, 0], [-1.85, boomY - 0.4, 0], [-1.9, sheer(uAt(-1.9)) + 0.45, 0]], 0.01, mat.line, 'rig', 12, 5);
    for (const side of [-1, 1]) {
      tube([[0.85, deckY + 0.55, 0.02 * side], [0.2, sheer(uAt(0.2)) + 0.5, side * 0.72], [xAt(0.27), sheer(0.27) + 0.17, side * halfBeam(0.27) * 0.74]], 0.008, mat.line, 'rig', 24, 5);
    }
    const crown = add('rig', new THREE.SphereGeometry(0.06, 16, 8), mat.gold);
    crown.position.set(mx, top + 0.02, 0);
  }

  // every part gets its own material copies so it can fade on its own
  const partList = Object.entries(parts).map(([name, group]) => {
    const mats = [];
    group.traverse((o) => {
      if (!o.isMesh) return;
      o.material = o.material.clone();
      mats.push(o.material);
    });
    return { name, group, mats, opacity: 1 };
  });

  const group = new THREE.Group();
  partList.forEach((p) => group.add(p.group));
  group.position.y = -0.6;
  return { group, parts: partList };
}

function sailGeometry(a, b, c, camber, side) {
  const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), C = new THREE.Vector3(...c);
  const rows = 40, cols = 16, pos = [], uv = [], idx = [];
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    const luff = A.clone().lerp(Bv, t), leech = C.clone().lerp(Bv, t);
    const chord = luff.distanceTo(leech);
    for (let j = 0; j <= cols; j++) {
      const s = j / cols;
      const p = luff.clone().lerp(leech, s);
      p.z += side * camber * chord * 4 * s * (1 - s) * (1.15 - 0.4 * s);
      pos.push(p.x, p.y, p.z);
      uv.push(s, t);
    }
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const k = i * (cols + 1) + j, n = k + cols + 1;
    idx.push(k, n, k + 1, k + 1, n, n + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ---------- scroll story ---------- */

// One camera and explode state per chapter: hero, hull, deck, cabin, rig, plan.
const FRAMES = [
  { ex: 0, focus: -1, yaw: -0.62, pitch: 0.05, dist: 24, ty: 3.0, shift: 0.22 },
  { ex: 1, focus: 0, yaw: -1.05, pitch: 0.16, dist: 13.5, ty: -0.45, shift: 0.24 },
  { ex: 1, focus: 1, yaw: 0.7, pitch: 0.62, dist: 15, ty: 0.7, shift: -0.24 },
  { ex: 1, focus: 2, yaw: -0.4, pitch: 0.42, dist: 10.5, ty: 2.15, shift: 0.22 },
  { ex: 1, focus: 3, yaw: 0.85, pitch: 0.1, dist: 27, ty: 7.0, shift: -0.22 },
  { ex: 0, focus: -1, yaw: -2.55, pitch: 0.06, dist: 24, ty: 3.0, shift: 0.24 },
];
const EXPLODE = [0, 1.15, 2.35, 3.6];
const CALLOUTS = [
  { text: 'Hull and keel', at: [1.4, -0.1, 0.95] },
  { text: 'Teak deck and wheel', at: [-2.25, 0.78, 0] },
  { text: 'Coach roof', at: [0.5, 0.5, 0.55] },
  { text: 'Mast, boom and sails', at: [0.55, 5.2, 0] },
];

function setupStory(ctx) {
  const { renderer, scene, camera, yacht, water, sky } = ctx;
  const canvas = renderer.domElement;
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const callout = document.querySelector('.callout');
  const calloutText = callout.querySelector('.callout-text');
  const fill = document.querySelector('.draught-fill');
  const marks = [...document.querySelectorAll('.draught-marks li')];
  const hotspots = [...document.querySelectorAll('.hotspot')];
  const hint = document.querySelector('.drag-hint');
  const target = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  let anchors = [];
  let p = 0, pTarget = 0, intro = reduceMotion ? 1 : 0, clock = 0;
  let pointer = 0, pointerTarget = 0;
  let dragYaw = 0, dragPitch = 0, velYaw = 0, dragging = false, lastDrag = -10, dragChapter = -1;
  let lastCallout = -1;

  function measure() {
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    anchors = chapters.map((el, i) => {
      if (i === 0) return 0;
      if (i === chapters.length - 1) return Math.min(el.offsetTop - innerHeight * 0.12, maxScroll);
      return el.offsetTop + el.offsetHeight / 2 - innerHeight / 2;
    });
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }

  function scrollToP() {
    const y = scrollY;
    if (y <= anchors[0]) return 0;
    for (let i = 0; i < anchors.length - 1; i++) {
      if (y <= anchors[i + 1]) {
        const f = (y - anchors[i]) / Math.max(1, anchors[i + 1] - anchors[i]);
        return i + smooth(0.15, 0.85, f);
      }
    }
    return anchors.length - 1;
  }

  function frameAt(v) {
    const i = Math.min(FRAMES.length - 2, Math.floor(v));
    const f = v - i, a = FRAMES[i], b = FRAMES[i + 1];
    const mix = (k) => a[k] + (b[k] - a[k]) * f;
    const weights = [0, 1, 2, 3].map((n) => {
      const wa = a.focus === -1 || a.focus === n ? 1 : 0;
      const wb = b.focus === -1 || b.focus === n ? 1 : 0;
      return wa + (wb - wa) * f;
    });
    return { ex: mix('ex'), yaw: mix('yaw'), pitch: mix('pitch'), dist: mix('dist'), ty: mix('ty'), shift: mix('shift'), weights };
  }

  function project(part, at) {
    tmp.set(...at);
    yacht.parts[part].group.localToWorld(tmp);
    tmp.project(camera);
    return [(tmp.x * 0.5 + 0.5) * innerWidth, (-tmp.y * 0.5 + 0.5) * innerHeight, tmp.z < 1];
  }

  function render(dt) {
    clock += dt;
    const k = 1 - Math.exp(-dt * 5.5);
    p += (pTarget - p) * k;
    pointer += (pointerTarget - pointer) * k;
    if (Math.abs(pTarget - p) < 0.0004) p = pTarget;
    const s = frameAt(p);
    const mobile = smallScreen();
    const nearest = Math.round(p);

    // a drag holds until the reader moves on to another chapter or leaves it alone for a while
    if (!dragging) {
      yawFree(dt);
      if (nearest !== dragChapter || clock - lastDrag > 6) {
        const r = 1 - Math.exp(-dt * 1.4);
        dragYaw -= dragYaw * r;
        dragPitch -= dragPitch * r;
      }
    }

    // the boat rides the swell
    const bob = reduceMotion ? 0 : 1;
    yacht.group.position.y = -0.6 + bob * (0.035 * Math.sin(clock * 0.8) + 0.015 * Math.sin(clock * 1.7 + 1));
    yacht.group.rotation.x = bob * 0.022 * Math.sin(clock * 0.63);
    yacht.group.rotation.z = bob * 0.01 * Math.sin(clock * 0.91 + 1.2);
    yacht.group.rotation.y = (1 - intro) * 0.5;
    if (!reduceMotion) {
      water.material.uniforms.time.value += dt * 0.55;
      sky.material.uniforms.time.value = clock * 1000;
    }

    yacht.parts.forEach((part, n) => {
      part.group.position.y = EXPLODE[n] * s.ex + (1 - intro) * (n === 0 ? 0 : -0.8);
      const op = 0.14 + 0.86 * s.weights[n];
      if (Math.abs(op - part.opacity) > 0.001) {
        part.opacity = op;
        part.mats.forEach((m) => { m.opacity = op; m.transparent = op < 0.999; m.depthWrite = op > 0.5; });
      }
    });

    const yaw = s.yaw + dragYaw + pointer * 0.045;
    const dist = s.dist * (mobile ? 1.75 : 1) * (1 + (1 - intro) * 0.18);
    let pitch = Math.min(1.2, Math.max(0.03, s.pitch + dragPitch));
    // keep the camera above the sea
    const minY = WATER_Y + 0.45;
    if (s.ty + Math.sin(pitch) * dist < minY) pitch = Math.asin(Math.min(1, (minY - s.ty) / dist));
    target.set(0, s.ty, 0);
    camera.position.set(
      Math.sin(yaw) * Math.cos(pitch) * dist,
      s.ty + Math.sin(pitch) * dist,
      Math.cos(yaw) * Math.cos(pitch) * dist,
    );
    camera.lookAt(target);
    const w = innerWidth, h = innerHeight;
    camera.setViewOffset(w, h, mobile ? 0 : -s.shift * w, mobile ? h * 0.25 : 0, w, h);
    renderer.render(scene, camera);

    fill.style.transform = `scaleY(${(p / (FRAMES.length - 1)).toFixed(4)})`;
    marks.forEach((m, i) => m.classList.toggle('on', i <= nearest));

    // label on the part this chapter is about
    const ci = nearest - 1;
    const strength = ci >= 0 && ci < CALLOUTS.length ? Math.max(0, 1 - Math.abs(p - nearest) * 4) : 0;
    if (strength > 0) {
      if (ci !== lastCallout) { calloutText.textContent = CALLOUTS[ci].text; lastCallout = ci; }
      const [x, y] = project(ci, CALLOUTS[ci].at);
      callout.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      callout.classList.toggle('flip', x > w * 0.72);
    }
    callout.style.opacity = strength.toFixed(3);

    // tappable part markers on the whole boat (opening and closing views)
    const whole = Math.max(0, 1 - Math.min(Math.abs(p), Math.abs(p - (FRAMES.length - 1))) * 4) * intro;
    hotspots.forEach((el, n) => {
      const [x, y, front] = project(n, CALLOUTS[n].at);
      const on = whole > 0.05 && front;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      el.style.opacity = on ? whole.toFixed(3) : '0';
      if (on !== !el.hidden) el.hidden = !on;
    });
  }

  function yawFree(dt) {
    if (Math.abs(velYaw) < 0.00005) { velYaw = 0; return; }
    dragYaw += velYaw;
    velYaw *= Math.exp(-dt * 4);
  }

  // drag to turn the boat
  let lastX = 0, lastY = 0, startX = 0;
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true; lastX = startX = e.clientX; lastY = e.clientY; velYaw = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('grabbing');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    velYaw = -dx * 0.0065;
    dragYaw += velYaw;
    if (e.pointerType === 'mouse') dragPitch = Math.min(0.7, Math.max(-0.12, dragPitch + dy * 0.003));
    lastDrag = clock; dragChapter = Math.round(p);
    if (hint && Math.abs(e.clientX - startX) > 24) hint.classList.add('gone');
  });
  const endDrag = () => { dragging = false; canvas.classList.remove('grabbing'); lastDrag = clock; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  hotspots.forEach((el) => el.addEventListener('click', () => {
    document.querySelector(el.dataset.go)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  }));

  measure();
  pTarget = p = scrollToP();

  let running = true;
  const tick = (time, deltaMs) => {
    if (!running) return;
    render(Math.min(0.05, (deltaMs || 16) / 1000));
  };

  const hasGsap = typeof window.gsap !== 'undefined';
  if (hasGsap) {
    gsap.ticker.add(tick);
    if (!reduceMotion) {
      const state = { v: 0 };
      gsap.to(state, { v: 1, duration: 1.8, ease: 'power3.out', delay: 0.1, onUpdate: () => { intro = state.v; } });
      gsap.from('.hero-copy > *', { y: 22, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 });
    }
    if (window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: () => { pTarget = scrollToP(); } });
      ScrollTrigger.addEventListener('refresh', measure);
    }
  } else {
    intro = 1;
    let last = performance.now();
    const loop = (now) => { tick(now, now - last); last = now; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  addEventListener('scroll', () => { pTarget = scrollToP(); }, { passive: true });
  addEventListener('resize', () => { measure(); pTarget = scrollToP(); });
  if (matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (e) => { pointerTarget = (e.clientX / innerWidth) * 2 - 1; }, { passive: true });
  }
  document.addEventListener('visibilitychange', () => { running = !document.hidden; });
}

function smooth(e0, e1, x) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}
