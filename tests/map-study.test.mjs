// Run: node --test tests/map-study.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const books = new Function(read('data/books.js') + ';return BIBLE_BOOKS')();
const { PLACES, MAP_EVENTS, PLACE_SAME } = new Function(read('data/places.js') + ';return {PLACES,MAP_EVENTS,PLACE_SAME}')();
const STUDY = new Function(read('data/map-study.js') + ';return MAP_STUDY')();
const WILD = new Function(read('data/map-wild.js') + ';return MAP_WILD')();
const ATLAS = new Function(read('data/atlas.js') + ';return ATLAS')();
const place = id => STUDY.places[id] || PLACES[PLACE_SAME[id] || id];

// Every reference must be a real book, chapter and verse.
function checkRefs(refs, label) {
  for (const ref of refs.split(';').map(s => s.trim())) {
    const m = ref.match(/^(.+?) (\d+)(?::(\d+))?(?:-(?:(\d+):)?(\d+))?$/);
    assert.ok(m, `${label}: ${ref}`);
    const book = books.find(b => b.KJV === m[1] || (m[1] === 'Psalm' && b.KJV === 'Psalms'));
    assert.ok(book, `${label}: book ${m[1]}`);
    const c = +m[2], c2 = +(m[4] || c);
    assert.ok(c >= 1 && c2 >= c && c2 <= book.counts.length, `${label}: chapter ${ref}`);
    if (m[3]) assert.ok(+m[3] <= book.counts[c - 1] && +(m[5] || m[3]) <= book.counts[c2 - 1], `${label}: verse ${ref}`);
  }
}

test('study events use known places, real verses and stay in period order', () => {
  const ids = new Set(MAP_EVENTS.map((e, i) => String(i + 1)));
  const list = MAP_EVENTS.map((e, i) => ({ ...e, ...STUDY.patch[i + 1], id: String(i + 1) }));
  for (const e of STUDY.events) {
    assert.ok(!ids.has(e.id), 'duplicate id ' + e.id);
    assert.ok(ids.has(e.a), e.id + ' follows an unknown event ' + e.a);
    ids.add(e.id);
    let at = list.findIndex(x => x.id === e.a);
    const under = new Set([e.a]);
    while (under.has(list[at + 1]?.a)) under.add(list[++at].id);
    list.splice(at + 1, 0, e);
  }
  const g = list.map(e => e.g);
  assert.deepEqual(g, [...g].sort((a, b) => a - b), 'events out of period order');
  for (const e of list) {
    assert.ok(e.t && e.c && e.x && e.y, e.id);
    for (const p of [...e.p, ...(e.side || [])]) assert.ok(place(p), `${e.id}: ${p}`);
    if (e.r) checkRefs(e.r, e.id);
  }
});

test('added places are complete', () => {
  for (const p of Object.values(STUDY.places)) {
    assert.ok(p.n && p.now && p.land, p.id);
    assert.match(p.sure, /^(sure|likely|debated|region)$/, p.id);
    assert.ok(Math.abs(p.lat) < 70 && Math.abs(p.lon) < 180, p.id);
  }
});

// Rings of an atlas path, in degrees east and Mercator thousandths.
const rings = d => [...d.matchAll(/M(-?\d+) ?(-?\d+)l([-\d ]+)/g)].map(m => {
  let x = +m[1], y = +m[2];
  const ring = [[x, y]], n = m[3].match(/-?\d+/g).map(Number);
  for (let i = 0; i + 1 < n.length; i += 2) ring.push([x += n[i], y += n[i + 1]]);
  return ring;
});
const merc = lat => -Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180000 / Math.PI;
const inside = (all, lon, lat) => {
  let hit = false;
  const X = lon * 1000, Y = merc(lat);
  for (const r of all) for (let i = 0, j = r.length - 1; i < r.length; j = i++)
    if ((r[i][1] > Y) !== (r[j][1] > Y) && X < (r[j][0] - r[i][0]) * (Y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) hit = !hit;
  return hit;
};

test('each water crossing runs from one side of the water to the other', () => {
  const land = rings(ATLAS.land), jordan = rings(ATLAS.rivers['Jordan River']).flatMap(r => r.slice(1).map((b, i) => [r[i], b]));
  const crossings = [...Object.values(STUDY.patch), ...STUDY.events].flatMap(e => e.over || []);
  assert.equal(crossings.length, 6);
  const sea = crossings.find(c => c.from === 'west shore'), river = crossings.filter(c => / bank$/.test(c.from));
  assert.equal(river.length, 4);
  assert.ok(inside(land, ...sea.a) && inside(land, ...sea.b), 'sea banks are on land');
  assert.ok(!inside(land, (sea.a[0] + sea.b[0]) / 2, sea.a[1]), 'the middle of the sea crossing is water');
  for (const c of river) {
    const Y = merc(c.a[1]);
    const at = jordan.filter(([p, q]) => (p[1] > Y) !== (q[1] > Y)).map(([p, q]) => (p[0] + (Y - p[1]) / (q[1] - p[1]) * (q[0] - p[0])) / 1000);
    assert.ok(at.some(x => x > Math.min(c.a[0], c.b[0]) && x < Math.max(c.a[0], c.b[0])), 'the Jordan lies between the banks');
  }
});

test('the wilderness journey lists all 42 camps of Numbers 33 in order, placing only identified ones', () => {
  assert.deepEqual(WILD.camps.map(c => c.n), Array.from({ length: 42 }, (_, i) => i + 1));
  const verses = WILD.camps.map(c => c.v);
  assert.deepEqual(verses, [...verses].sort((a, b) => a - b));
  assert.ok(verses.every(v => v >= 3 && v <= 49));
  for (const c of WILD.camps) if (c.place) assert.ok(place(c.place), c.name);
  assert.ok(WILD.camps.filter(c => !c.place).length >= 15, 'unidentified camps must not be given positions');
  for (const s of WILD.stages) checkRefs(s.r, s.id);
});

test('the voyage to Rome keeps the order of Acts 27 and 28, and Jonah claims no unknown place', () => {
  const rome = STUDY.patch['48'];
  assert.deepEqual(rome.p, ['caesarea', 'sidon', 'myra', 'cnidus', 'salmone', 'fairhavens', 'clauda', 'melita_i', 'syracuse', 'rhegium', 'puteoli', 'appii', 'taverns', 'rome']);
  assert.equal(rome.v.length, rome.p.length);
  const order = rome.v.map(v => { const m = v.match(/^Acts (\d+):(\d+)/); return +m[1] * 100 + +m[2]; });
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  for (const v of rome.v) checkRefs(v, 'rome');
  assert.deepEqual(STUDY.patch['24'].p, ['joppa', 'nineveh']);
  assert.ok(!Object.values(STUDY.places).some(p => /tarshish|fish/i.test(p.n)));
});

test("Saul's early travels follow Acts and Galatians without marking the place of the encounter", () => {
  const e = STUDY.events.find(x => x.id === 'saul-leaves');
  assert.deepEqual(e.p, ['damascus', 'arabia', 'damascus', 'jerusalem', 'caesarea', 'tarsus', 'antioch']);
  assert.equal(e.v.length, e.p.length);
  for (const v of [...e.v, ...STUDY.patch['43'].v]) checkRefs(v, 'saul');
  assert.equal(STUDY.places.arabia.sure, 'region');
  assert.ok(!STUDY.patch['43'].p, 'the encounter adds no new place to the road');
});

test('the study files stay small and load only with the map', () => {
  assert.ok(!/<script src="data\/map-/.test(read('index.html').split('<template id="later">')[0]));
});
