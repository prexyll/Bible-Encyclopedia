// Smart Bible Search against the real KJV, Ang Dating Biblia and Bugna files.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const root = new URL('..', import.meta.url);
const read = p => fs.readFileSync(new URL(p, root), 'utf8');

function app() {
  const c = vm.createContext({ console, setTimeout, BE_BOOK: null });
  const books = {};
  c.BE_BOOK = (edition, id, chapters) => { books[edition + id] = chapters; };
  vm.runInContext(read('data/books.js') + ';this.BIBLE_BOOKS=BIBLE_BOOKS', c);
  const core = read('js/core.js');
  const from = core.indexOf('const CODES'), to = core.indexOf('function loadBook');
  vm.runInContext('const EDITIONS = { KJV: 1, ADB: 1, BUGNA: 1 };' + core.slice(from, to) + ';this.parseRef=parseRef', c);
  vm.runInContext('this.BE_BOOK = undefined', c);
  c.BE_BOOK = (edition, id, chapters) => { books[edition + id] = chapters; };
  vm.runInContext(read('js/fot-bible-search.js') + ';this.FOTBibleSearch=FOTBibleSearch', c);
  const load = async (edition, id) => { if (!books[edition + id]) vm.runInContext(read(`data/bible/${edition}/${id}.js`), c); return books[edition + id]; };
  return c.FOTBibleSearch.create({ load, books: c.BIBLE_BOOKS, parse: c.parseRef, pause: async () => {} });
}

test('references, abbreviations, ranges and Tagalog or Cebuano book names', async () => {
  const search = app();
  for (const [query, want] of [['John 3:16', [43, 3, 16, 16]], ['Jn 3:16', [43, 3, 16, 16]], ['john 3 16', [43, 3, 16, 16]], ['John 3:16-18', [43, 3, 16, 18]],
    ['Gen 1', [1, 1, 0]], ['Rom 8:28', [45, 8, 28, 28]], ['Psalm 23', [19, 23, 0]], ['Awit 23', [19, 23, 0]], ['Jhon 3:16', [43, 3, 16, 16]]]) {
    const [hit] = await search.search(query);
    assert.equal(hit?.type, 'reference', query);
    assert.deepEqual([hit.ref.b, hit.ref.c, hit.ref.v, hit.ref.v2].slice(0, want.length), want, query);
  }
});

test('words in all three editions, typing and spelling mistakes, one result per verse', async () => {
  const search = app();
  await search.prepare();
  for (const [query, want, edition] of [['for god so loved', '43:3:16', 'KJV'], ['for god so loved the wrold', '43:3:16', 'KJV'], ['the lord is my sheph', '19:23:1', 'KJV'],
    ['ang panginoon ay aking pastor', '19:23:1', 'ADB'], ['gihigugma sa Dios ang kalibutan', '43:3:16', 'BUGNA']]) {
    const hits = await search.search(query);
    assert.equal([hits[0].ref.b, hits[0].ref.c, hits[0].ref.v].join(':'), want, query);
    assert.ok(hits[0].editions.includes(edition), query);
    const keys = hits.map(h => `${h.ref.b}:${h.ref.c}:${h.ref.v}`);
    assert.equal(new Set(keys).size, keys.length, query + ' duplicates');
  }
  assert.equal((await search.search('zzzzqqq')).length, 0);
});
