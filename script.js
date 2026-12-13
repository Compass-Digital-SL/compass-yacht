// Halyard House concept page. One day aboard a yacht, told in 3D as you scroll, sunrise to dusk.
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
      'Hello Compass Digital, I saw the Halyard House concept and would like to request a charter booking.',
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

  const hemi = new THREE.HemisphereLight(0xcfe4f2, 0x0b3446, 0.35);
  scene.add(hemi);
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

  return { renderer, scene, camera, yacht, water, sky, sun, hemi, pmrem, envScene };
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

// The story: one day aboard, told by a camera that flies from sunrise out at sea, skims the hull,
// stands on deck, climbs the mast and settles at dusk at anchor. Each key is one chapter.
// pos and look are world positions; orbit 1 = drag circles the boat, 0 = drag looks around from on board.
const KEYS = [
  { pos: [-27, 0.9, 31], look: [1.5, 1.9, 0], fov: 30, orbit: 1, shift: 0.2, sunT: 128, sunE: 3, exp: 0.62, turb: 8, ray: 2.6, cloud: 0.4,
    via: { pos: [-6, 0.1, 17], look: [1, 0.6, 0] } },
  { pos: [6.6, -0.48, 5.4], look: [0.4, -0.3, 0], fov: 36, orbit: 1, shift: 0.2, sunT: 118, sunE: 16, exp: 0.56, turb: 5.5, ray: 1.8, cloud: 0.34,
    via: { pos: [0.6, 2.1, 2.7], look: [2.2, 0.1, 0] } }, // climb over the rail, not through it
  { pos: [-3.0, 1.2, 0.3], look: [3.4, 0.4, -0.2], fov: 52, orbit: 0, shift: -0.14, sunT: 95, sunE: 62, exp: 0.5, turb: 4, ray: 1.2, cloud: 0.3 },
  { pos: [0.4, 9.4, 2.6], look: [0.2, -0.7, -0.5], fov: 50, orbit: 0, shift: 0.14, sunT: 72, sunE: 30, exp: 0.54, turb: 4.5, ray: 1.4, cloud: 0.32 },
  { pos: [-9, 0.25, -11], look: [0.3, 1.5, 0], fov: 34, orbit: 1, shift: -0.2, sunT: 48, sunE: -2.5, exp: 1.05, turb: 9, ray: 3, cloud: 0.36 },
  { pos: [-15, 6, -22], look: [1.5, 0.6, 3.5], fov: 34, orbit: 1, shift: -0.22, sunT: 44, sunE: -5.5, exp: 1.45, turb: 10, ray: 3.2, cloud: 0.3 },
];

function sunVector(thetaDeg, elevDeg, out = new THREE.Vector3()) {
  return out.setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - elevDeg), THREE.MathUtils.degToRad(thetaDeg));
}

// the camera path, also used by the build checks. A key's via point bends the flight to the next key.
function cameraPath() {
  const pos = [], look = [], at = [];
  KEYS.forEach((key) => {
    at.push(pos.length);
    pos.push(new THREE.Vector3(...key.pos)); look.push(new THREE.Vector3(...key.look));
    if (key.via) { pos.push(new THREE.Vector3(...key.via.pos)); look.push(new THREE.Vector3(...key.via.look)); }
  });
  const posCurve = new THREE.CatmullRomCurve3(pos, false, 'centripetal');
  const lookCurve = new THREE.CatmullRomCurve3(look, false, 'centripetal');
  const n = pos.length - 1;
  const param = (v) => {
    const i = Math.min(KEYS.length - 2, Math.max(0, Math.floor(v)));
    const f = Math.min(1, Math.max(0, v - i));
    return (at[i] + f * (at[i + 1] - at[i])) / n;
  };
  return { pos: { getPoint: (v, out) => posCurve.getPoint(param(v), out) }, look: { getPoint: (v, out) => lookCurve.getPoint(param(v), out) } };
}

function keyAt(v) {
  const i = Math.min(KEYS.length - 2, Math.max(0, Math.floor(v)));
  const f = Math.min(1, Math.max(0, v - i)), a = KEYS[i], b = KEYS[i + 1];
  const out = {};
  for (const k of ['fov', 'orbit', 'shift', 'sunT', 'sunE', 'exp', 'turb', 'ray', 'cloud']) out[k] = a[k] + (b[k] - a[k]) * f;
  return out;
}

function foamTexture(aniso) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 1400; i++) {
    const x = rnd() * 512, y = rnd() * 256, len = 8 + rnd() * 60, a = 0.05 + rnd() * 0.3;
    g.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`;
    g.lineWidth = 0.6 + rnd() * 2.2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y + (rnd() - 0.5) * 6); g.stroke();
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(255,255,255,${(0.08 + rnd() * 0.25).toFixed(3)})`;
    g.beginPath(); g.arc(rnd() * 512, rnd() * 256, 1 + rnd() * 5, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.18, 'rgba(255,244,220,0.7)');
  r.addColorStop(1, 'rgba(255,230,190,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// a strip on the sea: rows of [x, zInner, zOuter, alpha], with uv running along it
function stripGeometry(rows, side) {
  const pos = [], uv = [], col = [], idx = [];
  rows.forEach(([x, z0, z1, a], i) => {
    pos.push(x, 0, z0 * side, x, 0, z1 * side);
    const u = (rows[0][0] - x) / 4;
    uv.push(u, 0, u, 1);
    col.push(1, 1, 1, a, 1, 1, 1, a * 0.25);
    if (i) {
      const k = (i - 1) * 2;
      if (side > 0) idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      else idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  g.setIndex(idx);
  return g;
}

// the hull's half-beam at the waterline, read from its own geometry
function waterlineBeam(yacht) {
  const hull = yacht.parts[0].group.children[0];
  const p = hull.geometry.attributes.position;
  const wl = WATER_Y - yacht.group.position.y;
  const bins = new Map();
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(p.getY(i) - wl) > 0.05) continue;
    const key = Math.round(p.getX(i) * 4) / 4;
    bins.set(key, Math.max(bins.get(key) || 0, Math.abs(p.getZ(i))));
  }
  return (x) => bins.get(Math.round(x * 4) / 4) || 0.05;
}

function addSeaLife(ctx) {
  const { scene, yacht, renderer } = ctx;
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const foamMap = foamTexture(aniso);

  // wake behind the stern and foam peeling off the bow, both on the water
  const wakeRows = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24, x = -3.0 - t * 24;
    wakeRows.push([x, 0.05 + t * 0.4, 0.55 + t * 4.2, Math.pow(1 - t, 1.4)]);
  }
  const foamMat = new THREE.MeshBasicMaterial({ map: foamMap, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, opacity: 0.8 });
  const foam = new THREE.Group();
  foam.position.y = WATER_Y + 0.012;
  for (const side of [-1, 1]) foam.add(new THREE.Mesh(stripGeometry(wakeRows, side), foamMat));
  const beam = waterlineBeam(yacht);
  const bowRows = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14, x = 3.15 - t * 3.6, z = beam(x) + 0.02;
    bowRows.push([x, z, z + 0.08 + t * 0.55, Math.sin(Math.min(1, t * 3) * Math.PI / 2) * (1 - t * 0.6)]);
  }
  const bowMat = foamMat.clone();
  bowMat.map = foamMap.clone();
  bowMat.map.repeat.set(2, 1);
  for (const side of [-1, 1]) foam.add(new THREE.Mesh(stripGeometry(bowRows, side), bowMat));
  scene.add(foam);

  // stars that come out at dusk, on a dome far away
  const starCount = 1600, sp = [];
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < starCount; i++) {
    const az = rnd() * Math.PI * 2, el = Math.asin(0.04 + rnd() * 0.96);
    sp.push(Math.cos(el) * Math.sin(az) * 4000, Math.sin(el) * 4000, Math.cos(el) * Math.cos(az) * 4000);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xf4f1ff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const stars = new THREE.Points(starGeo, starMat);
  stars.visible = false;
  scene.add(stars);

  // cabin lamps, the cockpit light and the anchor light at the masthead
  const windows = [], sails = [];
  yacht.group.traverse((o) => {
    if (!o.isMesh) return;
    if (o.material.color && o.material.color.getHex() === 0x0d1620) {
      o.material = o.material.clone();
      o.material.emissive = new THREE.Color(0xffa94d);
      o.material.emissiveIntensity = 0;
      windows.push(o.material);
    }
    if (o.material.sheen > 0) sails.push(o);
  });
  const lamp = new THREE.PointLight(0xffb066, 0, 5.5, 2);
  lamp.position.set(-1.9, 1.35, 0);
  yacht.group.add(lamp);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: 0xfff3dc, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.position.set(0.55, 7.95, 0);
  glow.scale.setScalar(0.9);
  yacht.group.add(glow);

  return { foam, foamMat, bowMat, stars, starMat, windows, sails, lamp, glow };
}

function setupStory(ctx) {
  const { renderer, scene, camera, yacht, water, sky, sun, hemi, pmrem, envScene } = ctx;
  const canvas = renderer.domElement;
  const sea = addSeaLife(ctx);
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const caps = chapters.map((el) => el.querySelector('.cap'));
  const railLinks = [...document.querySelectorAll('[data-rail]')];
  const hint = document.querySelector('.drag-hint');
  const cue = document.querySelector('.scroll-cue');
  const path = cameraPath();
  const su = sky.material.uniforms, wu = water.material.uniforms;
  const camPos = new THREE.Vector3(), look = new THREE.Vector3(), v = new THREE.Vector3(), sunDir = new THREE.Vector3();
  const warm = new THREE.Color(0xff9a52), noon = new THREE.Color(0xfff1dc), hemiDay = new THREE.Color(0xcfe4f2), hemiNight = new THREE.Color(0x3d5482);
  const waterDay = new THREE.Color(0x08364a), waterNight = new THREE.Color(0x041a28);
  let anchors = [];
  let p = 0, pTarget = 0, intro = reduceMotion ? 1 : 0, clock = 0;
  let px = 0, py = 0, pxT = 0, pyT = 0;
  let dragYaw = 0, dragPitch = 0, velYaw = 0, dragging = false, lastDrag = -10, dragChapter = -1;
  let lastRail = -1;

  // one environment light per chapter, made from that chapter's own sky, built a few at a time
  const envs = new Array(KEYS.length).fill(null);
  function setSky(k) {
    sunVector(k.sunT, k.sunE, sunDir);
    su.sunPosition.value.copy(sunDir);
    su.turbidity.value = k.turb;
    su.rayleigh.value = k.ray;
    su.cloudCoverage.value = k.cloud;
  }
  function buildEnv(i) {
    setSky(KEYS[i]);
    su.showSunDisc.value = 0;
    envScene.add(sky);
    envs[i] = pmrem.fromScene(envScene).texture;
    scene.add(sky);
    su.showSunDisc.value = 1;
  }
  buildEnv(0);
  scene.environment = envs[0];
  let envQueue = [1, 4, 2, 3, 5];
  const buildNextEnv = () => { if (envQueue.length) buildEnv(envQueue.shift()); };

  function measure() {
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    anchors = chapters.map((el, i) => {
      if (i === 0) return 0;
      if (i === chapters.length - 1) return Math.min(el.offsetTop - innerHeight * 0.1, maxScroll);
      return el.offsetTop + Math.max(0, el.offsetHeight - innerHeight) * 0.5;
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
        return i + smooth(0.1, 0.9, f);
      }
    }
    return anchors.length - 1;
  }

  function render(dt) {
    clock += dt;
    const k = 1 - Math.exp(-dt * 4.2);
    p += (pTarget - p) * k;
    if (Math.abs(pTarget - p) < 0.0004) p = pTarget;
    px += (pxT - px) * k; py += (pyT - py) * k;
    const mobile = smallScreen();
    const portrait = innerWidth < innerHeight;
    const nearest = Math.round(p);
    const s = keyAt(p);

    if (!dragging) {
      if (Math.abs(velYaw) > 0.00005) { dragYaw += velYaw; velYaw *= Math.exp(-dt * 4); } else velYaw = 0;
      if (nearest !== dragChapter || clock - lastDrag > 6) {
        const r = 1 - Math.exp(-dt * 1.2);
        dragYaw -= dragYaw * r; dragPitch -= dragPitch * r;
      }
    }

    // time of day
    setSky(s);
    const E = s.sunE;
    const night = smooth(1, -5, E);
    const dayLight = smooth(-1, 10, E);
    sun.position.copy(sunDir).multiplyScalar(40);
    sun.intensity = 3.4 * dayLight;
    sun.color.copy(warm).lerp(noon, smooth(2, 32, E));
    sun.castShadow = dayLight > 0.05;
    hemi.color.copy(hemiDay).lerp(hemiNight, night);
    hemi.intensity = 0.35 - 0.1 * night;
    renderer.toneMappingExposure = s.exp;
    wu.sunDirection.value.copy(sunDir);
    wu.sunColor.value.copy(sun.color).multiplyScalar(dayLight);
    wu.waterColor.value.copy(waterDay).lerp(waterNight, night);
    const envI = Math.min(KEYS.length - 1, nearest);
    if (envs[envI] && scene.environment !== envs[envI]) scene.environment = envs[envI];

    // sailing by day, at anchor by dusk: sails come down, wake fades, lamps come on
    const sailing = 1 - smooth(3.15, 3.8, p);
    sea.sails.forEach((m) => {
      const o = sailing;
      m.visible = o > 0.01;
      m.material.transparent = o < 0.999;
      m.material.opacity = o;
      m.material.depthWrite = o > 0.6;
    });
    sea.foamMat.opacity = 0.8 * sailing;
    sea.bowMat.opacity = 0.75 * sailing;
    sea.foam.visible = sailing > 0.01;
    if (!reduceMotion) {
      sea.foamMat.map.offset.x -= dt * 0.22 * sailing;
      sea.bowMat.map.offset.x -= dt * 0.35 * sailing;
    }
    sea.stars.visible = night > 0.02;
    sea.starMat.opacity = night * 0.95;
    sea.windows.forEach((m) => { m.emissiveIntensity = night * 3.2; });
    sea.lamp.intensity = night * 5;
    sea.glow.material.opacity = night;

    // the boat rides the swell and leans a little while it sails
    const bob = reduceMotion ? 0 : 1;
    yacht.group.position.y = -0.6 + bob * (0.035 * Math.sin(clock * 0.8) + 0.015 * Math.sin(clock * 1.7 + 1));
    yacht.group.rotation.x = 0.055 * sailing + bob * 0.02 * Math.sin(clock * 0.63);
    yacht.group.rotation.z = bob * 0.01 * Math.sin(clock * 0.91 + 1.2);
    if (!reduceMotion) {
      wu.time.value += dt * (0.45 + 0.25 * sailing);
      su.time.value = clock * 1000;
    }

    // camera on its path
    path.pos.getPoint(p, camPos);
    path.look.getPoint(p, look);
    const grow = (portrait ? 1.45 : 1) * (1 + (1 - intro) * 0.35);
    v.subVectors(camPos, look).multiplyScalar(1 + (grow - 1) * s.orbit);
    const yaw = dragYaw + px * 0.05, pitch = dragPitch + py * 0.025;
    // orbit views turn around the boat; on-board views turn the head
    const orbitPos = v.clone().applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw);
    const orbitLen = orbitPos.length();
    orbitPos.y = Math.min(orbitLen * 0.95, orbitPos.y + pitch * orbitLen);
    orbitPos.setLength(orbitLen).add(look);
    const headDir = v.clone().negate().applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw);
    headDir.y += pitch * headDir.length();
    const headLook = camPos.clone().add(headDir);
    camera.position.copy(camPos).lerp(orbitPos, s.orbit);
    camera.position.y = Math.max(WATER_Y + 0.22, camera.position.y);
    camera.lookAt(headLook.lerp(look, s.orbit));
    camera.fov = s.fov + (portrait ? 14 * (1 - s.orbit) + 6 * s.orbit : 0);
    camera.updateProjectionMatrix();
    const w = innerWidth, h = innerHeight;
    camera.setViewOffset(w, h, mobile ? 0 : -s.shift * w, mobile ? h * 0.16 : 0, w, h);
    renderer.render(scene, camera);

    // captions fade with the chapter they belong to
    caps.forEach((cap, i) => {
      if (!cap || i === chapters.length - 1) return;
      const o = 1 - smooth(0.16, 0.4, Math.abs(p - i));
      cap.style.opacity = o.toFixed(3);
      cap.style.transform = `translate3d(0, ${((p - i) * -40).toFixed(1)}px, 0)`;
      cap.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    });
    if (nearest !== lastRail) {
      railLinks.forEach((a, i) => a.toggleAttribute('aria-current', i === nearest));
      lastRail = nearest;
    }
    if (cue) cue.style.opacity = (1 - Math.min(1, p * 4)).toFixed(3);
  }

  // drag to look around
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
    velYaw = -dx * 0.006;
    dragYaw += velYaw;
    if (e.pointerType === 'mouse') dragPitch = Math.min(0.5, Math.max(-0.25, dragPitch + dy * 0.003));
    lastDrag = clock; dragChapter = Math.round(p);
    if (hint && Math.abs(e.clientX - startX) > 24) hint.classList.add('gone');
  });
  const endDrag = () => { dragging = false; canvas.classList.remove('grabbing'); lastDrag = clock; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  if (matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (e) => { pxT = (e.clientX / innerWidth) * 2 - 1; pyT = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
  }

  measure();
  pTarget = p = scrollToP();
  const onScroll = () => { pTarget = reduceMotion ? Math.round(scrollToP()) : scrollToP(); if (reduceMotion) p = pTarget; };

  let running = true, frames = 0;
  const tick = (time, deltaMs) => {
    if (!running) return;
    render(Math.min(0.05, (deltaMs || 16) / 1000));
    if (++frames > 20 && frames % 12 === 0) buildNextEnv();
  };

  if (typeof window.gsap !== 'undefined') {
    gsap.ticker.add(tick);
    if (!reduceMotion) {
      const st = { v: 0 };
      gsap.to(st, { v: 1, duration: 2.4, ease: 'power3.out', delay: 0.1, onUpdate: () => { intro = st.v; } });
      gsap.from('.cap-hero > *', { y: 28, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.1, delay: 0.3 });
    }
    if (window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.addEventListener('refresh', measure);
    }
  } else {
    intro = 1;
    let last = performance.now();
    const loop = (now) => { tick(now, now - last); last = now; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measure(); onScroll(); });
  document.addEventListener('visibilitychange', () => { running = !document.hidden; });
}

// Without WebGL the same day still turns: the sky behind the text changes with each chapter.
function setupFlatStory() {
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const railLinks = [...document.querySelectorAll('[data-rail]')];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const n = Number(e.target.dataset.chapter);
      root.dataset.ch = String(n);
      railLinks.forEach((a, i) => a.toggleAttribute('aria-current', i === n));
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  chapters.forEach((c) => io.observe(c));
}

// Logbook: the scroll flies you forward through six photos, each one rushing past as the next comes in.
function setupLogbook() {
  const section = document.getElementById('logbook');
  if (!section) return;
  const cards = [...section.querySelectorAll('.log-card')];
  const intro = section.querySelector('.logbook-intro');
  const now = section.querySelector('.log-now');
  const viewer = document.querySelector('.log-viewer');
  setupViewer(cards, viewer);
  if (reduceMotion) { section.classList.add('is-grid'); return; }

  const n = cards.length;
  let top = 0, span = 1, tiltX = 0, tiltY = 0, tx = 0, ty = 0, queued = false, shown = -1;
  const measure = () => { top = section.offsetTop; span = Math.max(1, section.offsetHeight - innerHeight); };
  const render = () => {
    queued = false;
    tiltX += (tx - tiltX) * 0.12; tiltY += (ty - tiltY) * 0.12;
    const t = Math.min(1, Math.max(0, (scrollY - top) / span));
    const side = smallScreen() ? 0.06 : 0.22;
    let front = 0;
    const fade = 1 - smooth(0.02, 0.1, t);
    cards.forEach((card, i) => {
      const d = t * (n + 0.6) - i - 0.3; // 0 = the card is at the screen, below 0 still far ahead, above 0 flying past
      const z = d * 1000;
      const x = (i % 2 ? -1 : 1) * side * innerWidth * (1 - Math.min(1, Math.max(0, d + 0.15)) * 0.85);
      const y = (i % 3 - 1) * innerHeight * 0.04;
      const rot = (i % 2 ? 1 : -1) * 10 * Math.max(0, -d) + tiltX * 6;
      const op = d < -1.6 ? 0 : d < -0.9 ? (d + 1.6) / 0.7 : d < 0.2 ? 1 : Math.max(0, 1 - (d - 0.2) / 0.3);
      card.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rot.toFixed(2)}deg) rotateX(${(-tiltY * 5).toFixed(2)}deg)`;
      card.style.opacity = (i ? op * (1 - fade) : op).toFixed(3);
      card.style.zIndex = String(100 - i); // nearer photos (lower i) stay in front of the ones still coming
      card.style.visibility = card.style.opacity < 0.01 ? 'hidden' : 'visible';
      card.dataset.depth = d.toFixed(3);
      if (d > -0.5) front = i;
    });
    intro.style.opacity = fade.toFixed(3);
    intro.style.translate = `0 ${((1 - fade) * -40).toFixed(1)}px`;
    intro.style.visibility = fade < 0.01 ? 'hidden' : 'visible';
    if (front !== shown) { shown = front; now.textContent = String(front + 1).padStart(2, '0'); }
    if (Math.abs(tx - tiltX) > 0.001 || Math.abs(ty - tiltY) > 0.001) queue();
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(render); } };
  section.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; queue();
  });
  section.addEventListener('pointerleave', () => { tx = 0; ty = 0; queue(); });
  // A tap on a tilted 3D photo can miss its button in some browsers, so the stage finds the nearest photo under the pointer.
  section.querySelector('.logbook-stage').addEventListener('click', (e) => {
    if (e.target.closest('.log-open, a')) return;
    const hit = cards
      .filter((c) => c.style.visibility !== 'hidden' && Number(c.style.opacity) > 0.4)
      .filter((c) => { const r = c.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; })
      .sort((a, b) => Number(b.dataset.depth) - Number(a.dataset.depth))[0];
    if (hit) hit.querySelector('.log-open').click();
  });
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', () => { measure(); queue(); });
  addEventListener('load', () => { measure(); queue(); });
  measure(); render();
}

// Tap a photo to see it full size; arrows and Esc work too, and focus goes back to the photo you opened.
function setupViewer(cards, viewer) {
  if (!viewer || typeof viewer.showModal !== 'function') return;
  const img = viewer.querySelector('img');
  const credit = viewer.querySelector('.log-viewer-credit');
  let at = 0, opener = null;
  const show = (i) => {
    at = (i + cards.length) % cards.length;
    const card = cards[at], thumb = card.querySelector('img');
    img.src = card.dataset.full; img.alt = thumb.alt;
    img.width = Number(thumb.getAttribute('width')); img.height = Number(thumb.getAttribute('height'));
    credit.textContent = `${at + 1} of ${cards.length}. ${card.dataset.credit}`;
  };
  cards.forEach((card, i) => card.querySelector('.log-open').addEventListener('click', (e) => {
    opener = e.currentTarget; show(i); viewer.showModal();
  }));
  viewer.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => show(at + Number(b.dataset.step))));
  viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  });
  viewer.addEventListener('close', () => { if (opener) opener.focus(); });
}

function smooth(e0, e1, x) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/* ---------- start, after every constant above exists ---------- */

fillContacts();
setupForm();
try { setupLogbook(); } catch (err) { console.warn('Logbook motion unavailable, showing the photo grid', err); document.getElementById('logbook')?.classList.add('is-grid'); }

let scene3d = null;
try { scene3d = createScene(document.getElementById('scene')); } catch (err) { console.warn('3D scene unavailable, showing the still version', err); scene3d = null; }
root.classList.add(scene3d ? 'has-3d' : 'no-3d');
if (scene3d) setupStory(scene3d); else setupFlatStory();
