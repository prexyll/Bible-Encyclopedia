// The prophets, servants and rulers of the Timeline (v257): every link leads somewhere, no year is given where the
// record says there is none, and overlapping reigns really overlap. Quotations are exact KJV.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const load = (files, name) => vm.runInNewContext(files.map(read).join('\n') + ';' + name);
const people = load(['data/timeline-people.js'], 'TIMELINE_PEOPLE'), byId = new Map(people.map(x => [x.id, x]));
const books = load(['data/books.js'], 'BIBLE_BOOKS');
const events = new Set([...read('data/history.js').matchAll(/"?id"?: ?"([\w-]+)"/g)].map(m => m[1]));
const chapters = new Map();
const kjv = id => chapters.get(id) || chapters.set(id, (() => {
  let found; vm.runInNewContext(read(`data/bible/KJV/${id}.js`), { BE_BOOK: (_, __, c) => { found = c; } }); return found;
})()).get(id);
const parse = r => { const m = r.match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/); assert.ok(m, r); return { b: books.findIndex(b => b.KJV === m[1]) + 1, c: +m[2], v: +m[3], v2: +(m[4] || m[3]) }; };
const plain = s => s.replace(/<[^>]+>|[[\]¶]/g, '').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();

test('every reference, book, event and king exists', () => {
  assert.equal(byId.size, people.length);
  assert.deepEqual(['people', 'kings'].map(row => people.filter(x => x.row === row).length), [59, 68]);
  for (const x of people) {
    assert.ok(x.r?.length && x.t && x.b, x.id);
    for (const r of x.r) { const { b, c, v, v2 } = parse(r); assert.ok(b && kjv(b)[c - 1]?.[v - 1] && kjv(b)[c - 1][v2 - 1], x.n + ': ' + r); }
    for (const k of x.bk || []) assert.ok(books.some(b => b.KJV === k), x.n + ': ' + k);
    for (const e of x.e || []) assert.ok(events.has(e), x.n + ': ' + e);
    for (const k of x.kg || []) assert.equal(byId.get(k)?.row, 'kings', x.n + ': ' + k);
  }
});

test('no year is given where Scripture and history give none, and no lifetime runs backwards', () => {
  for (const x of people) {
    if (x.p === 'none') { assert.equal(x.y, undefined, x.n); continue; }
    assert.ok(x.y.every(y => Number.isInteger(y) && y) && x.y[0] <= x.y[1], x.n);
    assert.ok(['exact', 'about', 'disputed'].includes(x.c), x.n);
  }
  for (const id of ['job', 'joel', 'obadiah']) assert.equal(byId.get(id).p, 'none', id);
});

test('a king named beside a prophet ruled in the prophet’s years', () => {
  for (const x of people) if (x.y) for (const k of (x.kg || []).map(id => byId.get(id))) if (k.y) assert.ok(k.y[0] <= x.y[1] && k.y[1] >= x.y[0], `${x.n} and ${k.n}`);
});

test('quotations are exact KJV words from the verses named', () => {
  for (const x of people) for (const [, q] of (x.t + ' ' + x.b).matchAll(/"([^"]{12,})"/g)) {
    const text = plain(x.r.map(parse).map(({ b, c, v, v2 }) => kjv(b)[c - 1].slice(v - 1, v2).join(' ')).join(' ')).toLowerCase();
    assert.ok(text.includes(plain(q).replace(/[.,;:!?]$/, '').toLowerCase()), `${x.n}: ${q}`);
  }
});

test('the files wait until the Timeline is opened, and are saved for offline use', () => {
  const saved = new Function('self', 'caches', read('sw.js') + ';return CORE')({ addEventListener() {} }, {});
  const html = read('index.html'), first = html.replace(/<template id="later">[\s\S]*?<\/template>/, '');
  for (const f of ['data/timeline-people.js', 'js/timeline-people.js']) { assert.ok(!first.includes(f) && html.includes(f), f); assert.ok(saved.includes(f), f); }
});
