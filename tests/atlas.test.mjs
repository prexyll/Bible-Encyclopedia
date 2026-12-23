// The atlas drawing: loads, stays small, and every exact place stands on its real coastline.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const ATLAS = new Function(read('data/atlas.js') + ';return ATLAS')();
const PLACES = new Function(read('data/places.js') + ';return PLACES')();
const merc = lat => -Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180000 / Math.PI;
const rings = [...ATLAS.land.matchAll(/M(-?\d+) ?(-?\d+)l([-\d ]+)z/g)].map(m => {
  let x = +m[1], y = +m[2];
  const n = m[3].match(/-?\d+/g).map(Number), r = [[x, y]];
  for (let i = 0; i < n.length; i += 2) r.push([x += n[i], y += n[i + 1]]);
  return r;
});

test('every exact place is on land or within a few km of the shore', () => {
  const hit = (p, x, y) => p.reduce((c, [a, b], i) => { const [m, n] = p[(i || p.length) - 1]; return (b > y) !== (n > y) && x < (m - a) * (y - b) / (n - b) + a ? !c : c; }, false);
  const near = (p, x, y, d) => p.some(([a, b], i) => { const [m, n] = p[(i || p.length) - 1], l = (m - a) ** 2 + (n - b) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - a) * (m - a) + (y - b) * (n - b)) / l)); return Math.hypot(x - a - t * (m - a), y - b - t * (n - b)) < d; });
  const wet = Object.values(PLACES).filter(p => p.sure !== 'region' && p.id !== 'redsea').filter(p => {
    const x = p.lon * 1000, y = merc(p.lat), d = p.lon < -11 ? 200 : 100;
    return !rings.some(r => hit(r, x, y) || near(r, x, y, d));
  });
  assert.deepEqual(wet.map(p => p.id), []);
});

test('the atlas is complete and small enough to load with a map', () => {
  assert.equal(new Function(read('data/atlas-hills.js') + ';return ATLAS_HILLS')().length, 3);
  assert.equal(new Function(read('data/atlas-holy.js') + ';return ATLAS_HOLY')().holy.length, 3);
  for (const name of ['Nile', 'Jordan River', 'Tigris', 'Euphrates']) assert.ok(ATLAS.rivers[name], name);
  assert.ok(['data/atlas.js', 'data/atlas-hills.js', 'data/atlas-holy.js', 'js/atlas.js'].reduce((n, f) => n + gzipSync(read(f)).length, 0) < 70 * 1024);
});
