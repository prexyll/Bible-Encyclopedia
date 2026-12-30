// Run: node --test tests/print-studio.test.mjs   (sheet sizes, front-to-back positions, folds, tract data, drawings, QR)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sandbox = vm.createContext({ store: { get: (k, d) => d }, TextEncoder });
for (const f of ['js/print-layout.js', 'js/print-qr.js', 'js/art.js', 'js/print-art.js', 'data/print-tracts.js'])
  vm.runInContext(read(f) + `\n;globalThis.__ = typeof PrintLayout !== 'undefined' ? PrintLayout : 0;`, sandbox, { filename: f });
const get = name => vm.runInContext(name, sandbox);
const L = get('PrintLayout'), QR = get('PrintQR'), Art = get('PrintArt'), DATA = get('PRINT_TRACTS');
const base = { format: 'double', paper: 'a4', orient: 'portrait', mode: 'count', count: 4, margin: 8, gap: 0, duplex: 'long' };
const plain = x => JSON.parse(JSON.stringify(x));
const inside = (l, c) => c.x >= l.margin - 1e-6 && c.y >= l.margin - 1e-6 && c.x + c.w <= l.W - l.margin + 1e-6 && c.y + c.h <= l.H - l.margin + 1e-6;
const overlap = (a, b) => a.x < b.x + b.w - 1e-6 && b.x < a.x + a.w - 1e-6 && a.y < b.y + b.h - 1e-6 && b.y < a.y + a.h - 1e-6;

test('every count on every paper stays inside the margins without overlapping', () => {
  for (const paper of Object.keys(plain(L.PAPERS))) for (const orient of ['portrait', 'landscape']) for (const count of [1, 2, 4, 6, 8, 9, 12]) for (const gap of [0, 4]) {
    const l = L.sheet({ ...base, paper, orient, count, gap });
    assert.equal(l.error, undefined, `${paper} ${orient} ${count}`);
    assert.equal(l.cells.length, count);
    assert.equal(orient === 'portrait', l.H >= l.W);
    l.cells.forEach((c, i) => { assert.ok(inside(l, c)); for (const d of l.cells.slice(i + 1)) assert.ok(!overlap(c, d)); });
  }
});

test('custom paper, rows and columns, and exact tract sizes', () => {
  const custom = L.sheet({ ...base, paper: 'custom', customW: 210, customH: 330 });
  assert.deepEqual([custom.W, custom.H], [210, 330]);
  const grid = L.sheet({ ...base, mode: 'grid', cols: 3, rows: 4 });
  assert.deepEqual([grid.cols, grid.rows, grid.cells.length], [3, 4, 12]);
  const sized = L.sheet({ ...base, mode: 'size', tractW: 90, tractH: 140 });
  assert.deepEqual([sized.cols, sized.rows, sized.w, sized.h], [2, 2, 90, 140]);
  sized.cells.forEach(c => assert.ok(inside(sized, c)));
  assert.match(L.sheet({ ...base, mode: 'size', tractW: 300, tractH: 300 }).error, /does not fit/);
  assert.match(L.sheet({ ...base, mode: 'grid', cols: 12, rows: 12 }).error, /smaller than 2 cm/);
});

test('each back lands exactly behind its front, on long and short edge', () => {
  for (const orient of ['portrait', 'landscape']) for (const duplex of ['long', 'short']) for (const count of [2, 4, 6, 9]) {
    const l = L.sheet({ ...base, orient, duplex, count, gap: 3 });
    const axis = L.flipAxis(l.W, l.H, duplex);
    // Turning a sheet on its long edge mirrors left-right when upright, top-bottom when sideways.
    assert.equal(axis, (orient === 'portrait') === (duplex === 'long') ? 'x' : 'y');
    for (const front of l.cells) {
      const back = L.backCell(front, l.W, l.H, axis);
      // Where the back print shows through the paper after the sheet is turned over.
      const through = axis === 'x' ? { x: l.W - back.x - back.w, y: back.y } : { x: back.x, y: l.H - back.y - back.h };
      assert.ok(Math.abs(through.x - front.x) < 1e-9 && Math.abs(through.y - front.y) < 1e-9);
      assert.equal(back.turn, axis === 'x' ? 0 : 180);
    }
  }
});

// Folds a flat piece the way a person does and checks the reading order.
test('bi-fold, tri-fold and booklet pages read in order', () => {
  const f = plain(L.FORMATS);
  // Bi-fold: outside is [back cover, cover], inside is pages 2 and 3.
  assert.deepEqual(f.bifold.pieces, [{ front: [3, 0], back: [1, 2] }]);
  // Tri-fold: cover on the outside right, the narrow flap on the outside left, inside read left to right.
  assert.deepEqual(f.trifold.pieces, [{ front: [1, 5, 0], back: [2, 3, 4] }]);
  const [flap, mid, cover] = L.panels('trifold', 297, 'front'), inner = L.panels('trifold', 297, 'back');
  assert.ok(flap < mid && Math.abs(mid - cover) < 1e-9 && Math.abs(flap + mid + cover - 297) < 1e-9);
  // Seen from the back the flap is on the right, behind the same paper.
  assert.deepEqual(plain(inner), [mid, cover, flap]);
  // Booklet: piece A wraps piece B, both folded in the middle. Turn the pages and read.
  const [a, b] = f.booklet.pieces;
  const order = [a.front[1], a.back[0], b.front[1], b.back[0], b.back[1], b.front[0], a.back[1], a.front[0]];
  assert.deepEqual(order, [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(plain(L.sheetPlan('booklet', 2)), [[0, 1]]);
  assert.deepEqual(plain(L.sheetPlan('booklet', 1)), [[0], [1]]);
  assert.deepEqual(plain(L.yieldOf('booklet', 2, 100)), { per: 1, sheets: 1, copies: 100 });
  assert.deepEqual(plain(L.yieldOf('double', 4, 101)), { per: 4, sheets: 1, copies: 26 });
});

test('cutting guides never cross a tract', () => {
  for (const kind of ['marks', 'lines']) for (const gap of [0, 4]) for (const count of [2, 4, 8]) {
    const l = L.sheet({ ...base, count, gap });
    for (const [x1, y1, x2, y2] of L.guides(l, kind, 2)) for (const c of l.cells) {
      const cross = x1 === x2 ? x1 > c.x + 1e-6 && x1 < c.x + c.w - 1e-6 && Math.min(y2, c.y + c.h) - Math.max(y1, c.y) > 1e-6
        : y1 > c.y + 1e-6 && y1 < c.y + c.h - 1e-6 && Math.min(x2, c.x + c.w) - Math.max(x1, c.x) > 1e-6;
      assert.ok(!cross, `${kind} gap ${gap} count ${count}`);
    }
  }
  assert.equal(L.guides(L.sheet(base), 'none').length, 0);
});

test('bleed stops half way to the next tract', () => {
  const l = L.sheet({ ...base, gap: 3 }), first = L.bleeds(l, l.cells[0], 3);
  assert.deepEqual(plain(first), { left: 3, right: 1.5, top: 3, bottom: 1.5 });
});

test('all twenty tracts are complete in all three languages', () => {
  assert.equal(DATA.library.length, 20);
  assert.equal(DATA.library.filter(t => t.ready).length, 20);
  assert.equal(Object.keys(DATA.tracts).length, 20);
  // No two tracts share a cover picture.
  assert.equal(new Set(Object.values(DATA.tracts).map(t => t.cover)).size, 20);
  for (const entry of DATA.library) for (const lang of ['en', 'tl', 'ceb']) assert.ok(entry.title[lang]);
  const keys = Object.keys(DATA.labels.en).sort();
  for (const lang of ['tl', 'ceb']) assert.deepEqual(Object.keys(DATA.labels[lang]).sort(), keys);
  for (const [slug, tract] of Object.entries(plain(DATA.tracts))) {
    assert.ok(Art.has(tract.cover), slug);
    assert.equal(tract.card[0].kind, 'cover', slug);
    for (const block of [...tract.blocks, ...tract.card]) {
      assert.ok(!block.art || Art.has(block.art), `${slug} ${block.art}`);
      const fields = Object.keys(block.en).sort();
      for (const lang of ['tl', 'ceb']) assert.deepEqual(Object.keys(block[lang]).sort(), fields, `${slug} ${lang}`);
      assert.ok(block.refs.length || block.kind === 'cover', `${slug}: a part has no Scripture`);
    }
  }
});

test('every format of every tract teaches salvation by grace through faith, in all three languages', () => {
  const grace = { en: /grace/i, tl: /biyaya/i, ceb: /grasya/i }, faith = { en: /faith/i, tl: /pananampalataya/i, ceb: /pagtoo|pagtuo/i };
  // Ephesians 2:8-9, Romans 3:24 or Romans 4:5, written out (not only named) by the format.
  const stated = ([role, b, c, v]) => role !== 'more' && ((b === 49 && c === 2 && v === 8) || (b === 45 && c === 3 && v === 24) || (b === 45 && c === 4 && v === 5));
  for (const [slug, tract] of Object.entries(plain(DATA.tracts))) for (const [format, blocks] of [['tract', tract.blocks], ['card', tract.card]]) {
    assert.ok(blocks.some(block => block.refs.some(stated)), `${slug} ${format}: no verse on grace and faith is written out`);
    for (const lang of ['en', 'tl', 'ceb']) {
      // In the short lines the Compact and Card formats print, not only in the Full explanations.
      const short = blocks.flatMap(block => [block[lang].brief, block[lang].abrief]).filter(Boolean);
      assert.ok(short.some(words => grace[lang].test(words) && faith[lang].test(words)), `${slug} ${format} ${lang}`);
    }
  }
});

test('every verse a tract prints exists in all three Bibles', () => {
  const books = {};
  const book = (ed, b) => books[`${ed}/${b}`] ||= (() => {
    let got; vm.runInNewContext(read(`data/bible/${ed}/${b}.js`), { BE_BOOK: (e, id, chapters) => { got = chapters; } });
    return got;
  })();
  for (const tract of Object.values(plain(DATA.tracts))) for (const block of [...tract.blocks, ...tract.card]) for (const [, b, c, v, end] of block.refs)
    for (const ed of ['KJV', 'ADB', 'BUGNA']) for (let verse = v; verse <= end; verse++) assert.ok(book(ed, b)?.[c - 1]?.[verse - 1], `${ed} ${b} ${c}:${verse}`);
});

test('the drawings listed in the database are the drawings the app has', () => {
  const listed = [...read('tools/fot_print_v46.sql').matchAll(/INSERT INTO print_art VALUES\('(\w+)'/g)].map(m => m[1]);
  assert.deepEqual(listed.sort(), [...Art.keys()].sort());
});

test('the drawings use classes only, so every design can colour them', () => {
  for (const key of Art.keys()) for (const html of [Art.scene(key), Art.mark(key)]) {
    assert.doesNotMatch(html, /(fill|stroke|stop-color)="#|@\w|NaN|undefined/, key);
    assert.doesNotMatch(Art.own(html), /§/, key);
  }
  const css = read('css/print-studio.css');
  for (const token of new Set([...Art.keys()].flatMap(k => [...Art.scene(k).matchAll(/class="[^"]*?\b([fsg])-([a-z]+\d?)\b/g)].map(m => m[1] + '-' + m[2]))))
    assert.ok(css.includes('.' + token + '{'), `${token} has no colour rule`);
  for (const [id] of DATA.designs) assert.ok(css.includes(`.t-${id}{`), id);
});

test('a crop window has the asked shape and stays on the drawing', () => {
  for (const key of new Set(['tomb', 'gift', 'ways', 'light', ...Object.values(DATA.tracts).map(t => t.cover)])) for (const ratio of [.5, 1, 4 / 3, 2, 5]) {
    const [x, y, w, h] = Art.viewBox(key, ratio).split(' ').map(Number);
    assert.ok(Math.abs(w / h - ratio) < .01 && x >= 0 && y >= 0 && x + w <= 400.1 && y + h <= 300.1, `${key} ${ratio}`);
  }
});

test('the QR code keeps its three finder squares and refuses text that is too long', () => {
  for (const text of ['a', 'https://example.org/visit', 'x'.repeat(213)]) {
    const m = QR.matrix(text), n = m.length;
    assert.equal((n - 21) % 4, 0);
    for (const [r, c] of [[0, 0], [0, n - 7], [n - 7, 0]]) for (let i = 0; i < 7; i++) assert.ok(m[r][c + i] && m[r + 6][c + i] && m[r + i][c] && m[r + i][c + 6] && m[r + 3][c + 3]);
  }
  assert.equal(QR.matrix('x'.repeat(214)), null);
});

test('the studio asks nothing from outside and builds no page from unescaped church words', () => {
  for (const f of ['js/print-home.js', 'js/print-studio.js', 'js/print-art.js', 'js/print-qr.js', 'js/print-layout.js', 'css/print-studio.css'])
    assert.doesNotMatch(read(f).replaceAll('http://www.w3.org/', ''), /https?:\/\/|fetch\(|XMLHttpRequest|sendBeacon/, f);
  const studio = read('js/print-studio.js');
  assert.match(studio, /esc\(has\(k\)\)/);
  assert.match(studio, /\^data:image\\\/png;base64,/);
});
