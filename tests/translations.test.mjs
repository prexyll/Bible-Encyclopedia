// Tagalog and Cebuano of the Seven Feasts lesson and the Timeline people (v257, drafts waiting for a native reader):
// complete, the same shape, numbers and references as the English, Scripture quoted from Ang Dating Biblia and Bugna,
// marked as drafts, and loaded only in their own language.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const load = (file, name) => vm.runInNewContext(read(file) + ';' + name);
const lesson = load('data/topic-lessons.js', 'TOPIC_LESSONS').find(x => x.slug === 'seven-feasts'), people = load('data/timeline-people.js', 'TIMELINE_PEOPLE');
const FILES = ['topic-lessons', 'timeline-people'].flatMap(k => ['tl', 'ceb'].map(l => `data/${k}.${l}.js`));
const local = Object.fromEntries(['tl', 'ceb'].map(l => { const w = {}; for (const f of FILES.filter(f => f.includes(`.${l}.`))) vm.runInNewContext(read(f).replaceAll('globalThis.', 'w.'), { w }); return [l, { lesson: w.FOT_TRANSLATED[`topic-lessons.${l}`]['seven-feasts'], people: w.FOT_TRANSLATED[`timeline-people.${l}`] }]; }));
const numbers = s => (s.match(/\d+(?::\d+)?(?:-\d+(?::\d+)?)?/g) || []).sort();
const plain = s => s.replace(/<[^>]+>|[[\]¶]/g, '').replace(/[‘’]/g, "'").replace(/[“”"]/g, '').replace(/[.,;:!?]/g, '').replace(/\s+/g, ' ').trim().toLowerCase().replaceAll('cristo', 'kristo');
const bible = ed => plain(Array.from({ length: 66 }, (_, i) => { let c; vm.runInNewContext(read(`data/bible/${ed}/${i + 1}.js`), { BE_BOOK: (_, __, x) => { c = x; } }); return c.flat().join(' '); }).join(' '));
// Words of our own that stand in quotation marks: the lesson's three labels, an Assyrian or Greek "we" and "Caesar".
const LABELS = /^(Hayagang sinasabi|Tipolohiya|Dayag nga giingon|Klarong giingon|Tin-aw nga giingon|kami,|Cesar)$/;

for (const [l, ed] of [['tl', 'ADB'], ['ceb', 'BUGNA']]) {
  test(`${l}: the whole lesson, block for block, marked as a draft`, () => {
    const x = local[l].lesson;
    assert.equal(x.status, 'draft'); assert.equal(x.blocks.length, lesson.blocks.length);
    lesson.blocks.forEach(([kind, level, body], i) => {
      const [k, v, text] = x.blocks[i];
      assert.deepEqual([k, v], [kind, level]); assert.deepEqual(numbers(text), numbers(body), text.slice(0, 80));
      if (kind === 'passage') return assert.equal(text, body);
      if (kind === 'list') assert.equal(JSON.parse(text).length, JSON.parse(body).length);
      assert.notEqual(text, body, 'still English: ' + body.slice(0, 80));
    });
  });

  test(`${l}: every person and king of the Timeline, with the same years and references`, () => {
    const { status, terms, people: own } = local[l].people;
    assert.equal(status, 'draft'); assert.deepEqual(Object.keys(own), Array.from(people, x => x.id));
    assert.equal(new Set(Object.values(own).map(x => x[0])).size, people.length, 'no two share a name');
    for (const x of people) {
      const [name, text, basis] = own[x.id];
      assert.ok(name && terms[x.g] && terms[x.m], x.n);
      assert.deepEqual([numbers(text), numbers(basis)], [numbers(x.t), numbers(x.b)], x.n); assert.ok(text !== x.t && basis !== x.b, x.n);
    }
  });

  test(`${l}: quotations are the words of ${ed}`, () => {
    const words = bible(ed), all = [local[l].lesson.summary, ...local[l].lesson.blocks.flatMap(b => b[0] === 'list' ? JSON.parse(b[2]) : b[2]), ...Object.values(local[l].people.people).flat()].join('\n');
    const quotes = [...all.matchAll(/"([^"\n]+)"/g)].map(m => m[1]).filter(q => !LABELS.test(q));
    assert.ok(quotes.length > 15, String(quotes.length));
    assert.deepEqual(quotes.filter(q => !words.includes(plain(q))), []);
  });
}

test('each file waits for its own page and language, and is saved for offline use', () => {
  const html = read('index.html'), first = html.replace(/<template id="later">[\s\S]*?<\/template>/, ''), core = read('js/core.js');
  const saved = new Function('self', 'caches', read('sw.js') + ';return CORE')({ addEventListener() {} }, {});
  for (const f of FILES) { assert.ok(!first.includes(f) && html.includes(f), f); assert.ok(saved.includes(f), f); }
  assert.match(core, /TRANSLATED = \{ timelinePeople: 'data\/timeline-people', timelineBooks: 'data\/timeline-books', discipleship: 'data\/topic-lessons', timeline: 'js\/timeline-words' \}/);
});

test('three groups of dates: established, approximate, and unknown', () => {
  // Established: Assyrian, Babylonian, Persian and Roman records, and prophets who date their own messages by them.
  assert.deepEqual(Array.from(people).filter(x => x.c === 'exact' && x.y).map(x => x.id).sort(), ['ahasuerus', 'artaxerxes', 'augustus', 'claudius', 'darius1', 'esarhaddon', 'evil-merodach', 'ezekiel', 'haggai',
    'nebuchadnezzar', 'nero', 'pul', 'sargon', 'sennacherib', 'shalmaneser', 'tiberius', 'zechariah']);
  assert.deepEqual(Array.from(people).filter(x => x.p === 'none').map(x => x.id).sort(), ['job', 'joel', 'obadiah', 'other-apostles', 'pharaohs']);
  // Everything counted back from the Exodus, whose date is debated, says that writers differ.
  for (const id of ['abraham', 'isaac', 'jacob', 'joseph', 'moses', 'aaron', 'miriam', 'caleb', 'joshua']) assert.equal(people.find(x => x.id === id).c, 'disputed', id);
  // The hard places are named, not hidden: Hezekiah's two counts, and the writing from Elijah to Jehoram (owner, 2026-12-30).
  const hezekiah = people.find(x => x.id === 'hezekiah'), elijah = people.find(x => x.id === 'elijah');
  assert.equal(hezekiah.c, 'disputed');
  for (const verse of ['2 Kings 18:1)', '2 Kings 18:10)', '2 Kings 18:13)']) assert.ok(hezekiah.b.includes(verse), verse);
  assert.equal(elijah.c, 'about'); assert.ok(elijah.b.includes('2 Chronicles 21:12'));
});
