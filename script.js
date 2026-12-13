// Keelwright concept page. A procedural yacht that comes apart as you scroll.
import * as THREE from 'three';
import { RoomEnvironment } from 'three';

// Contacts: Harsha fills these in for a real launch. Empty values show "To be added".
const CONFIG = {
  whatsapp: '',
  email: '',
  phone: '',
  address: '',
  instagram: '',
};

const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const smallScreen = () => innerWidth < 768;
const lowPower = (navigator.hardwareConcurrency || 8) <= 4 && smallScreen();

fillContacts();
setupForm();
setupHeader();

let scene3d = null;
if (!reduceMotion && !lowPower) {
  try { scene3d = createScene(document.getElementById('scene')); } catch (err) { scene3d = null; }
}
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
      'Hello Keelwright, I would like to plan a charter.',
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

/* ---------- the yacht ---------- */

function createScene(canvas) {
  const mobile = smallScreen();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: 'high-performance' });
  if (!renderer.getContext()) throw new Error('no webgl');
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;

  const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.1, 200);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9d2c3, 0.7));
  const sun = new THREE.DirectionalLight(0xfff6e6, 2.2);
  sun.position.set(6, 14, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
  sun.shadow.radius = 6;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: 0x14213d, opacity: 0.1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -3.7;
  ground.receiveShadow = true;
  scene.add(ground);

  const yacht = buildYacht();
  scene.add(yacht.group);

  return { renderer, scene, camera, yacht, pmrem };
}

function buildYacht() {
  const L = 6.4, B = 2.0, D = 0.78, WL = -0.34;
  const sheer = (u) => 0.08 * (1 - u) + 0.32 * u * u;
  const halfBeam = (u) => (B / 2) * Math.max(0.002, u < 0.45
    ? 0.8 + 0.2 * Math.sin((u / 0.45) * Math.PI / 2)
    : Math.pow(Math.cos(((u - 0.45) / 0.55) * Math.PI / 2), 0.75));
  const depth = (u) => D * (u < 0.4 ? 0.5 + 0.5 * Math.sin((u / 0.4) * Math.PI / 2) : 1 - 0.85 * Math.pow((u - 0.4) / 0.6, 1.5));
  const xAt = (u) => -L / 2 + u * L;
  const uAt = (x) => (x + L / 2) / L;

  const mat = {
    topside: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xb58a3e, metalness: 1, roughness: 0.28 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xc9c7c1, metalness: 0.9, roughness: 0.3 }),
    graphite: new THREE.MeshStandardMaterial({ color: 0x3f3d3a, metalness: 0.2, roughness: 0.6 }),
    teak: new THREE.MeshStandardMaterial({ color: 0xa77b4f, roughness: 0.72 }),
    gelcoat: new THREE.MeshPhysicalMaterial({ color: 0xf1efe9, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x232833, roughness: 0.08, metalness: 0.1, clearcoat: 1 }),
    sail: new THREE.MeshPhysicalMaterial({ color: 0xf4efe4, roughness: 0.85, sheen: 1, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.6, side: THREE.DoubleSide }),
  };

  const parts = { hull: new THREE.Group(), deck: new THREE.Group(), cabin: new THREE.Group(), rig: new THREE.Group() };
  const add = (part, geo, material, cast = true) => {
    const m = new THREE.Mesh(geo, material);
    m.castShadow = cast; m.receiveShadow = true;
    parts[part].add(m);
    return m;
  };
  const rod = (a, b, r, material, part) => {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(...a), new THREE.Vector3(...b)]);
    return add(part, new THREE.TubeGeometry(curve, 1, r, 6, false), material);
  };

  /* Hull: lofted from cross-sections, topsides sand, antifouling graphite */
  {
    const segU = 64, segV = 40, pos = [], col = [], idx = [];
    const top = new THREE.Color(0xdcd5c6), bottom = new THREE.Color(0x3f3d3a);
    for (let i = 0; i <= segU; i++) {
      const u = i / segU, x = xAt(u), w = halfBeam(u), d = depth(u), s = sheer(u);
      for (let j = 0; j <= segV; j++) {
        const t = -Math.PI / 2 + (j / segV) * Math.PI;
        const y = s - d * Math.pow(Math.max(0, Math.cos(t)), 0.6);
        pos.push(x, y, w * Math.sin(t));
        const c = y < WL ? bottom : top;
        col.push(c.r, c.g, c.b);
      }
    }
    for (let i = 0; i < segU; i++) for (let j = 0; j < segV; j++) {
      const a = i * (segV + 1) + j, b = a + segV + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
    // transom: fan from a centre point at the stern
    const c0 = pos.length / 3;
    pos.push(xAt(0), sheer(0) - depth(0) * 0.45, 0); col.push(top.r, top.g, top.b);
    for (let j = 0; j < segV; j++) idx.push(c0, j + 1, j);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const hull = add('hull', g, mat.topside);
    hull.material.side = THREE.DoubleSide;

    // brass boot stripe along the waterline, both sides
    for (const side of [-1, 1]) {
      const pts = [];
      for (let i = 2; i <= segU - 3; i++) {
        const u = i / segU, d = depth(u), s = sheer(u);
        const ratio = (s - WL) / d;
        if (ratio > 1) continue;
        const t = Math.acos(Math.pow(ratio, 1 / 0.6));
        pts.push(new THREE.Vector3(xAt(u), WL + 0.01, side * halfBeam(u) * Math.sin(t) * 1.004));
      }
      add('hull', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.016, 6, false), mat.brass, false);
    }
    // keel fin and bulb
    const kTop = sheer(0.45) - depth(0.45) + 0.05;
    const keelShape = new THREE.Shape([new THREE.Vector2(-0.55, 0), new THREE.Vector2(0.4, 0), new THREE.Vector2(0.08, -1.35), new THREE.Vector2(-0.32, -1.35)]);
    const keel = add('hull', new THREE.ExtrudeGeometry(keelShape, { depth: 0.09, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), mat.graphite);
    keel.position.set(0.1, kTop, -0.045);
    const bulb = add('hull', new THREE.SphereGeometry(1, 24, 12), mat.graphite);
    bulb.scale.set(0.62, 0.15, 0.16);
    bulb.position.set(-0.02, kTop - 1.38, 0);
    // rudder
    const rTop = sheer(0.1) - depth(0.1) + 0.04;
    const rudderShape = new THREE.Shape([new THREE.Vector2(-0.1, 0), new THREE.Vector2(0.28, 0), new THREE.Vector2(0.14, -0.78), new THREE.Vector2(-0.06, -0.74)]);
    const rudder = add('hull', new THREE.ExtrudeGeometry(rudderShape, { depth: 0.06, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), mat.graphite);
    rudder.position.set(xAt(0.1), rTop, -0.03);
  }

  /* Deck: teak surface, stanchions and lifelines, brass wheel and winches */
  {
    const seg = 64, pos = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const u = i / seg, x = xAt(u), w = halfBeam(u) * 0.985, s = sheer(u) + 0.006;
      pos.push(x, s, -w, x, s + 0.045, 0, x, s, w);
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 3, b = a + 3;
      idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const deck = add('deck', g, mat.teak);
    deck.material.side = THREE.DoubleSide;

    // stanchions and lifelines
    for (const side of [-1, 1]) {
      const tops = [];
      for (let u = 0.06; u <= 0.84; u += 0.13) {
        const x = xAt(u), z = side * halfBeam(u) * 0.9, y = sheer(u);
        rod([x, y, z], [x, y + 0.52, z], 0.012, mat.steel, 'deck');
        tops.push(new THREE.Vector3(x, y + 0.52, z));
      }
      tops.push(new THREE.Vector3(xAt(0.96), sheer(0.96) + 0.52, side * 0.06));
      add('deck', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tops), 60, 0.008, 5, false), mat.steel, false);
    }
    // wheel on its pedestal
    const wx = xAt(0.12), wy = sheer(0.12);
    rod([wx, wy, 0], [wx, wy + 0.62, 0], 0.045, mat.steel, 'deck');
    const wheel = add('deck', new THREE.TorusGeometry(0.36, 0.02, 10, 48), mat.brass);
    wheel.position.set(wx + 0.06, wy + 0.72, 0);
    wheel.rotation.y = Math.PI / 2;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      rod([wx + 0.06, wy + 0.72, 0], [wx + 0.06, wy + 0.72 + Math.sin(a) * 0.36, Math.cos(a) * 0.36], 0.009, mat.brass, 'deck');
    }
    const hub = add('deck', new THREE.CylinderGeometry(0.06, 0.06, 0.06, 20), mat.brass);
    hub.position.set(wx + 0.06, wy + 0.72, 0); hub.rotation.z = Math.PI / 2;
    // winches and cleats
    for (const side of [-1, 1]) {
      const x = xAt(0.27), y = sheer(0.27);
      const winch = add('deck', new THREE.CylinderGeometry(0.075, 0.095, 0.12, 24), mat.brass);
      winch.position.set(x, y + 0.08, side * halfBeam(0.27) * 0.72);
      for (const u of [0.03, 0.9]) {
        const cleat = add('deck', new THREE.BoxGeometry(0.16, 0.035, 0.035), mat.brass);
        cleat.position.set(xAt(u), sheer(u) + 0.035, side * halfBeam(u) * 0.7);
      }
    }
  }

  /* Cabin: coach roof with dark glass and a forward hatch */
  {
    const shape = new THREE.Shape();
    shape.moveTo(-1.25, -0.64);
    shape.lineTo(1.0, -0.56);
    shape.quadraticCurveTo(1.55, -0.45, 1.6, 0);
    shape.quadraticCurveTo(1.55, 0.45, 1.0, 0.56);
    shape.lineTo(-1.25, 0.64);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 16 });
    g.rotateX(-Math.PI / 2);
    const base = sheer(uAt(0.2)) + 0.03;
    const roof = add('cabin', g, mat.gelcoat);
    roof.position.set(0, base, 0);
    for (const side of [-1, 1]) {
      for (const [x, len] of [[-0.55, 0.9], [0.65, 0.55]]) {
        const win = add('cabin', new THREE.BoxGeometry(len, 0.09, 0.02), mat.glass, false);
        win.position.set(x, base + 0.2, side * (x > 0 ? 0.615 : 0.69));
        win.rotation.y = side * (x > 0 ? 0.05 : 0.02);
      }
    }
    const hatch = add('cabin', new THREE.BoxGeometry(0.5, 0.06, 0.5), mat.glass);
    hatch.position.set(0.7, base + 0.38, 0);
    const companion = add('cabin', new THREE.BoxGeometry(0.06, 0.26, 0.5), mat.teak);
    companion.position.set(-1.3, base + 0.17, 0);
  }

  /* Rig: mast, boom, mainsail, jib and standing rigging */
  {
    const mx = 0.55, deckY = sheer(uAt(mx)) + 0.38, top = 7.75;
    const mast = add('rig', new THREE.CylinderGeometry(0.035, 0.058, top - deckY, 16), mat.steel);
    mast.position.set(mx, (top + deckY) / 2, 0);
    const boomY = deckY + 0.85;
    rod([mx, boomY, 0], [-2.05, boomY + 0.1, 0], 0.045, mat.steel, 'rig');
    add('rig', sailGeometry([mx - 0.06, boomY + 0.1, 0], [mx - 0.06, top - 0.3, 0], [-2.0, boomY + 0.16, 0], 0.07, 1), mat.sail);
    const tack = [xAt(0.985), sheer(0.985) + 0.12, 0];
    add('rig', sailGeometry(tack, [mx + 0.12, 6.55, 0], [0.85, deckY + 0.55, 0], 0.09, 1), mat.sail);
    const wire = 0.007;
    rod(tack, [mx, 6.75, 0], wire, mat.steel, 'rig');
    rod([mx, top, 0], [xAt(0.005), sheer(0) + 0.1, 0], wire, mat.steel, 'rig');
    for (const side of [-1, 1]) {
      rod([mx, 6.2, 0], [mx - 0.2, sheer(uAt(mx)) + 0.02, side * halfBeam(uAt(mx)) * 0.94], wire, mat.steel, 'rig');
      rod([mx, 4.0, 0], [mx + 0.35, sheer(uAt(mx)) + 0.02, side * halfBeam(uAt(mx)) * 0.92], wire, mat.steel, 'rig');
    }
    const crown = add('rig', new THREE.SphereGeometry(0.06, 16, 8), mat.brass);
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
  const rows = 24, cols = 12, pos = [], idx = [];
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    const luff = A.clone().lerp(Bv, t), leech = C.clone().lerp(Bv, t);
    const chord = luff.distanceTo(leech);
    for (let j = 0; j <= cols; j++) {
      const s = j / cols;
      const p = luff.clone().lerp(leech, s);
      p.z += side * camber * chord * 4 * s * (1 - s) * (1.15 - 0.4 * s);
      pos.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const k = i * (cols + 1) + j, n = k + cols + 1;
    idx.push(k, n, k + 1, k + 1, n, n + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ---------- scroll story ---------- */

// One camera and explode state per chapter: hero, hull, deck, cabin, rig, plan.
const FRAMES = [
  { ex: 0, focus: -1, yaw: -0.62, pitch: 0.16, dist: 23.5, ty: 2.3, shift: 0.22 },
  { ex: 1, focus: 0, yaw: -1.0, pitch: 0.02, dist: 12.5, ty: -1.9, shift: 0.24 },
  { ex: 1, focus: 1, yaw: 0.7, pitch: 0.62, dist: 14.5, ty: -0.2, shift: -0.24 },
  { ex: 1, focus: 2, yaw: -0.4, pitch: 0.42, dist: 9.5, ty: 1.0, shift: 0.22 },
  { ex: 1, focus: 3, yaw: 0.85, pitch: 0.1, dist: 22, ty: 4.6, shift: -0.22 },
  { ex: 0, focus: -1, yaw: -2.55, pitch: 0.18, dist: 23.5, ty: 2.3, shift: 0.24 },
];
const EXPLODE = [-1.25, 0, 1.05, 2.25];
const CALLOUTS = [
  { text: 'Hull and keel', at: [1.4, -0.35, 0.95] },
  { text: 'Teak deck and brass wheel', at: [-2.25, 0.78, 0] },
  { text: 'Coach roof', at: [0.5, 0.5, 0.55] },
  { text: 'Mast, boom and sails', at: [0.55, 5.2, 0] },
];

function setupStory(ctx) {
  const { renderer, scene, camera, yacht } = ctx;
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const callout = document.querySelector('.callout');
  const calloutText = callout.querySelector('.callout-text');
  const fill = document.querySelector('.draught-fill');
  const marks = [...document.querySelectorAll('.draught-marks li')];
  const target = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  let anchors = [];
  let p = 0, pTarget = 0, intro = 0, needsRender = true;
  let pointer = 0, pointerTarget = 0;
  let lastCallout = -1;

  function measure() {
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    anchors = chapters.map((el, i) => {
      if (i === 0) return 0;
      if (i === chapters.length - 1) return Math.min(el.offsetTop - innerHeight * 0.12, maxScroll);
      return el.offsetTop + el.offsetHeight / 2 - innerHeight / 2;
    });
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    needsRender = true;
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

  function render(dt) {
    const k = 1 - Math.exp(-dt * 5.5);
    p += (pTarget - p) * k;
    pointer += (pointerTarget - pointer) * k;
    if (Math.abs(pTarget - p) < 0.0004) p = pTarget;
    const s = frameAt(p);
    const mobile = smallScreen();

    yacht.parts.forEach((part, n) => {
      part.group.position.y = EXPLODE[n] * s.ex + (1 - intro) * -1.2;
      const op = 0.12 + 0.88 * s.weights[n];
      if (Math.abs(op - part.opacity) > 0.001) {
        part.opacity = op;
        part.mats.forEach((m) => { m.opacity = op; m.transparent = op < 0.999; m.depthWrite = op > 0.5; });
      }
    });
    yacht.group.rotation.y = (1 - intro) * 0.5;

    const yaw = s.yaw + pointer * 0.05;
    const dist = s.dist * (mobile ? 1.75 : 1);
    target.set(0, s.ty, 0);
    camera.position.set(
      Math.sin(yaw) * Math.cos(s.pitch) * dist,
      s.ty + Math.sin(s.pitch) * dist,
      Math.cos(yaw) * Math.cos(s.pitch) * dist,
    );
    camera.lookAt(target);
    const w = innerWidth, h = innerHeight;
    const shiftX = mobile ? 0 : -s.shift * w;
    const shiftY = mobile ? h * 0.25 : 0;
    camera.setViewOffset(w, h, shiftX, shiftY, w, h);
    renderer.render(scene, camera);

    fill.style.transform = `scaleY(${(p / (FRAMES.length - 1)).toFixed(4)})`;
    const nearest = Math.round(p);
    marks.forEach((m, i) => m.classList.toggle('on', i <= nearest));

    // callout follows the focused part
    const ci = nearest - 1;
    const strength = ci >= 0 && ci < CALLOUTS.length ? Math.max(0, 1 - Math.abs(p - nearest) * 4) : 0;
    if (strength > 0) {
      if (ci !== lastCallout) { calloutText.textContent = CALLOUTS[ci].text; lastCallout = ci; }
      tmp.set(...CALLOUTS[ci].at);
      tmp.y += EXPLODE[ci] * s.ex + yacht.group.position.y;
      tmp.project(camera);
      const x = (tmp.x * 0.5 + 0.5) * w, y = (-tmp.y * 0.5 + 0.5) * h;
      callout.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      callout.classList.toggle('flip', x > w * 0.72);
    }
    callout.style.opacity = strength.toFixed(3);
  }

  measure();
  pTarget = p = scrollToP();

  const tick = (time, deltaMs) => {
    const moving = Math.abs(pTarget - p) > 0 || Math.abs(pointerTarget - pointer) > 0.0005 || intro < 1;
    if (!moving && !needsRender) return;
    needsRender = false;
    render(Math.min(0.05, (deltaMs || 16) / 1000));
  };

  const hasGsap = typeof window.gsap !== 'undefined';
  if (hasGsap) {
    gsap.ticker.add(tick);
    const state = { v: 0 };
    gsap.to(state, { v: 1, duration: 1.4, ease: 'power3.out', delay: 0.1, onUpdate: () => { intro = state.v; } });
    gsap.from('.hero-copy > *', { y: 22, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 });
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
  document.addEventListener('visibilitychange', () => { needsRender = true; });
}

function smooth(e0, e1, x) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}
