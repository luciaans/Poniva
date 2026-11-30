import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(import.meta.dirname, '..');

// 1. Verify js/data.js sums and structure
const dataSrc = fs.readFileSync(path.join(root, 'js', 'data.js'), 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(dataSrc, sandbox);
const data = sandbox.window.PONIVA_DATA;

assert.ok(data, 'PONIVA_DATA must be defined');
assert.equal(data.districts.length, 6, 'Expected 6 districts');

let sumPenduduk = 0;
let sumRw = 0;
let sumRt = 0;
let sumKel = 0;

for (const d of data.districts) {
  const pSum = d.points.reduce((a, p) => a + p.penduduk, 0);
  const rwSum = d.points.reduce((a, p) => a + p.rw, 0);
  const rtSum = d.points.reduce((a, p) => a + p.rt, 0);
  assert.equal(d.penduduk, pSum, `${d.name} penduduk mismatch`);
  assert.equal(d.rw, rwSum, `${d.name} rw mismatch`);
  assert.equal(d.rt, rtSum, `${d.name} rt mismatch`);
  assert.equal(d.kelurahanCount, d.points.length, `${d.name} kelurahanCount mismatch`);
  sumPenduduk += pSum;
  sumRw += rwSum;
  sumRt += rtSum;
  sumKel += d.points.length;
}

assert.equal(sumKel, 29, 'Expected 29 kelurahan');
assert.equal(data.totals.penduduk, sumPenduduk);
assert.equal(data.totals.rw, sumRw);
assert.equal(data.totals.rt, sumRt);
assert.equal(data.totals.kecamatan, 6);
assert.equal(data.totals.kelurahan, 29);

// 2. Verify data/6171.geojson matches all 29 kelurahan across 6 districts
const geo = JSON.parse(fs.readFileSync(path.join(root, 'data', '6171.geojson'), 'utf8'));
assert.equal(geo.type, 'FeatureCollection');
assert.equal(geo.features.length, 29, 'GeoJSON must contain 29 kelurahan features');

for (const f of geo.features) {
  const dist = data.districts.find(
    (d) => d.name.toLowerCase() === String(f.properties.district).toLowerCase()
  );
  assert.ok(dist, `GeoJSON district not found in data.js: ${f.properties.district}`);
  const vNorm = data.normalizeName(f.properties.village);
  const point = dist.points.find((p) => data.normalizeName(p.name) === vNorm);
  assert.ok(point, `GeoJSON village not matched in ${dist.name}: ${f.properties.village}`);
}

// 3. Verify HTML files hygiene and local assets
for (const page of ['index.html', 'dashboard.html', 'peta.html']) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  assert.ok(!html.includes('cdn.tailwindcss.com'), `${page} must not load Tailwind Play CDN`);
  assert.ok(!html.includes('src="/img/'), `${page} must not use root-relative /img/ paths`);
  assert.ok(html.includes('<main '), `${page} must have a <main> landmark`);

  const blankLinks = html.match(/<a\b[^>]*target="_blank"[^>]*>/g) || [];
  for (const tag of blankLinks) {
    assert.ok(tag.includes('noopener') && tag.includes('noreferrer'), `${page} missing noopener noreferrer on ${tag}`);
  }

  const localRefs = [...html.matchAll(/(?:src|href)="(img\/[^"]+|js\/[^"]+|style\.css)"/g)].map((m) => m[1]);
  for (const ref of localRefs) {
    assert.ok(fs.existsSync(path.join(root, ref)), `${page} references missing local file: ${ref}`);
  }
}

console.log('check.mjs PASSED: 6 districts, 29 kelurahan, GeoJSON parity, and HTML hygiene verified.');
