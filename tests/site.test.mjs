import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const js = readFileSync(join(root, 'script.js'), 'utf8');
const css = readFileSync(join(root, 'style.css'), 'utf8');

test('one h1', () => {
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
});

test('title and description lengths', () => {
  const title = html.match(/<title>([^<]+)<\/title>/)[1];
  assert.ok(title.length >= 30 && title.length <= 60, `title is ${title.length}`);
  const desc = html.match(/<meta name="description" content="([^"]+)"/)[1];
  assert.ok(desc.length >= 120 && desc.length <= 160, `description is ${desc.length}`);
  assert.match(desc, /concept/i);
});

test('canonical matches og:url', () => {
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)[1];
  const og = html.match(/<meta property="og:url" content="([^"]+)"/)[1];
  assert.equal(canonical, og);
});

test('every img has alt, width and height', () => {
  for (const tag of html.match(/<img\b[^>]*>/g) || []) {
    assert.match(tag, /\salt="/, tag);
    assert.match(tag, /\swidth="\d+"/, tag);
    assert.match(tag, /\sheight="\d+"/, tag);
  }
});

test('local asset paths exist', () => {
  const refs = [...html.matchAll(/(?:src|href)="([^"#:]+?)(?:\?[^"]*)?"/g), ...css.matchAll(/url\("?([^")]+)"?\)/g)]
    .map((m) => m[1]).filter((p) => !p.startsWith('http') && !p.startsWith('mailto'));
  const importmap = html.match(/"three":"\.\/([^"]+)"/)[1];
  for (const p of [...refs, importmap]) assert.ok(existsSync(join(root, p)), `missing ${p}`);
});

test('no placeholder text or invented contacts', () => {
  const text = html + js;
  assert.doesNotMatch(text, /TODO|lorem|\[X\]/i);
  const visible = html.replace(/<svg[\s\S]*?<\/svg>/g, '');
  assert.doesNotMatch(visible, /\+?\d[\d\s-]{8,}\d/, 'phone-like digits in HTML');
  const outsideConfig = js.replace(/const CONFIG = \{[\s\S]*?\};/, '');
  assert.doesNotMatch(html + outsideConfig, /[\w.-]+@[\w-]+\.[a-z]{2,}/i, 'email address found');
  assert.doesNotMatch(html, /★|rating|testimonial|reviews?\b/i);
});

test('CONFIG holds Compass Digital contacts only', () => {
  const block = js.match(/const CONFIG = \{([\s\S]*?)\};/)[1];
  const values = Object.fromEntries([...block.matchAll(/(\w+):\s*'([^']*)'/g)].map((m) => [m[1], m[2]]));
  assert.deepEqual(values, {
    whatsapp: '94763651998',
    email: 'info@compassdigital.space',
    phone: '+94 76 365 1998',
    address: 'Colombo, Sri Lanka',
  });
});

test('JSON-LD parses and says concept', () => {
  const raw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
  const data = JSON.parse(raw);
  assert.match(JSON.stringify(data), /fictional/);
});

test('sample data is labelled', () => {
  assert.ok((html.match(/data-sample/g) || []).length >= 3);
  assert.match(html, /illustrative/);
});

test('3D starts only after every constant it uses is declared', () => {
  const start = js.indexOf("createScene(document.getElementById('scene'))");
  for (const name of ['const WATER_Y', 'const SUN_DIR', 'const KEYS']) {
    assert.ok(js.indexOf(name) > -1 && js.indexOf(name) < start, `${name} must come before the start block`);
  }
});

test('every logbook photo is credited and listed in CREDITS.md', () => {
  const credits = readFileSync(join(root, 'CREDITS.md'), 'utf8');
  const cards = html.match(/<li class="log-card[\s\S]*?<\/li>/g) || [];
  assert.ok(cards.length >= 6, `found ${cards.length} logbook cards`);
  for (const card of cards) {
    const full = card.match(/data-full="([^"]+)"/)[1];
    assert.ok(existsSync(join(root, full)), full);
    assert.match(card, /data-credit="Photo: [^"]+ on Unsplash"/);
    const link = card.match(/href="(https:\/\/unsplash\.com\/photos\/[\w-]+)"/)[1];
    assert.ok(credits.includes(link), `${link} missing from CREDITS.md`);
    assert.ok(credits.includes(full), `${full} missing from CREDITS.md`);
  }
  for (const m of html.matchAll(/srcset="([^"]+)"/g)) {
    for (const part of m[1].split(',')) assert.ok(existsSync(join(root, part.trim().split(' ')[0])), part);
  }
});
