// The Timeline shows when things happened, never when a book was written. Each test here fails on v257 (Timeline audit, 2026-12-30).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const load = (cross, year = 2026) => {
  const files = [...read('index.html').matchAll(/script src="([^"]+)"/g)].map(m => m[1].split('?')[0]).filter(f => f !== 'js/main.js');
  const fake = `const document={addEventListener(){}},localStorage={getItem(k){return k==='be-cross'?'${cross}':null},setItem(){}},navigator={language:'en'},innerWidth=1200,Real=globalThis.Date,Date=class extends Real{getFullYear(){return ${year}}};`;
  return new Function(fake + files.map(read).join('\n') + ';return {BOOK_STORY,BOOK_DATES,PROPHECIES,TIMELINE_PEOPLE,STREAMS,PHASES,SEGS,ENDS,FUT,pEnds,endName,streamYears,bookYears:typeof bookYears==="undefined"?null:bookYears,bookSpan:typeof bookSpan==="undefined"?null:bookSpan,evYear,HISTORY,NOW,BSTORY,TRAIL,BOOK_SURE,TIMELINE_BOOKS,TIMELINE_BOOK_EVENTS,linkYear,linkKind,parseRef,timesOf,FOT_TRANSLATED:globalThis.FOT_TRANSLATED}')();
};
const A = load(33), A30 = load(30);
const story = n => A.BOOK_STORY[A.BOOK_DATES.findIndex(b => b[0] === n)], span = n => A.bookSpan(A.BOOK_DATES.findIndex(b => b[0] === n));
const king = id => A.TIMELINE_PEOPLE.find(p => p.id === id).y, arc = (D, id) => D.pEnds(D.PROPHECIES.find(q => q.id === id));

test('a book bar tells the years of its story, and its writing date is only in the popup', () => {
  assert.equal(span('Matthew'), 'c. 5 BC – AD 33'); assert.equal(span('John'), 'c. AD 29–33'); assert.equal(span('Genesis'), 'c. 4004–1805 BC'); assert.equal(span('Haggai'), '520 BC', 'the book gives its own date'); assert.equal(span('Job'), 'No date given');
  const src = read('js/timeline.js'); assert.doesNotMatch(src, /✎ \$\{/); assert.doesNotMatch(src, /bookYear\(y\)/); assert.match(read('js/timeline-books.js'), /Written about'\)\} \$\{bookYear\(y\)\}/);
});
test('prophets stand in the reigns their books name', () => {
  assert.ok(story('Zephaniah')[0] <= king('josiah')[1] && story('Zephaniah')[1] <= -612, 'Zephaniah 1:1; 2:13: under Josiah, before Nineveh fell');
  assert.ok(story('Habakkuk')[0] >= story('Zephaniah')[0] && story('Habakkuk')[1] >= -609, 'Habakkuk 1:6: the Chaldeans are about to come');
  assert.ok(story('Amos')[1] <= -753 && story('Jonah')[1] <= -753, 'Amos 1:1; 2 Kings 14:25: Jeroboam II died in 753 BC');
  assert.deepEqual(story('Revelation'), [95, 95]); assert.deepEqual(A.bookYears(65), [95, 95]);
});
test('the choice of AD 30 moves the Cross, the Gospels, the church bar and the era edge together', () => {
  for (const [D, y] of [[A, 33], [A30, 30]]) {
    assert.equal(D.bookYears(39)[1], y); assert.equal(D.evYear(D.HISTORY.find(e => e.id === 'cross')), y);
    assert.equal(D.PHASES[5][2], y, 'end of the Jesus era'); assert.equal(D.PHASES[6][1], y, 'start of the Church era');
    assert.equal(arc(D, 'cross').b, y); assert.equal(arc(D, 'weeks').b, 33, 'the seventy weeks are counted to AD 33');
  }
});
// Owner, 2026-12-30: AD 33 is the default and authoritative year of the Cross; AD 30 is for comparison only.
test('AD 33 is the default, and every prophecy fulfilled in Christ ends on it', () => {
  const D = load(''); assert.match(read('js/core.js'), /const crossYear = \(\) => store\.get\('be-cross', 33\);/); assert.equal(D.evYear(D.HISTORY.find(e => e.id === 'cross')), 33);
  const birth = '4 BC', want = {seed: [birth, 'AD 33', 'AD 33'], abraham: ['AD 33'], passover: Array(4).fill('AD 33'), brazen: ['AD 33'], sceptre: Array(3).fill(birth), virgin: Array(3).fill(birth), donkey: Array(4).fill('AD 33'), cross: Array(5).fill('AD 33'), servant: ['AD 29', ...Array(4).fill('AD 33')], resurrection: Array(4).fill('AD 33'), feasts: Array(4).fill('AD 33'), weeks: ['AD 33', 'AD 33'], pentecost: ['AD 33', 'AD 33']};
  const christ = a => ['birth', 'baptism', 'cross', 'pentecost'].includes(a.e) && D.linkKind(a) === 'fulfil', got = {};
  for (const q of D.PROPHECIES) { const l = q.steps.flatMap(s => s.at.filter(christ).map(a => D.endName(D.linkYear(a, q)))); if (l.length) got[q.id] = l; }
  assert.deepEqual(got, want);
  for (const q of D.PROPHECIES) for (const s of q.steps) assert.doesNotMatch(JSON.stringify(s), /AD 30\b/, q.id);
});
test('no prophecy line runs backwards, and each one ends where its own last step stands', () => {
  for (const q of A.PROPHECIES) { const { a, b, c } = A.pEnds(q); assert.ok(b >= a, q.id); assert.ok(c == null || c > b, q.id); }
  const at = x => A.endName(x);
  assert.equal(at(arc(A, 'seed').c), 'Final Gog and Magog Rebellion', 'Revelation 20:10'); assert.equal(at(arc(A, 'throne').b), 'Rapture'); assert.equal(at(arc(A, 'woman').b), 'Tribulation');
  const trib = ['seals', 'trumpets', 'vials', 'babylon'].map(id => arc(A, id).b); assert.deepEqual([...trib].sort((x, y) => x - y), trib, 'seals, trumpets, bowls, then Babylon'); assert.equal(new Set(trib).size, 4);
});

// Owner decisions for v259 (2026-12-30). Each test fails on v258.
const steps = id => A.PROPHECIES.find(q => q.id === id).steps, part = id => A.PROPHECIES.find(q => q.id === id), lands = (id, D = A) => D.PROPHECIES.find(q => q.id === id).steps.map(s => s.at.map(a => [D.linkKind(a), a.y == null && !a.e && a.f == null ? null : A.endName(D.linkYear(a, D.PROPHECIES.find(q => q.id === id)))]));
test('Daniel 12:2 has two resurrections with the 1,000 years between them, and only the second is at the Great White Throne', () => {
  const [life, contempt] = steps('timeend').slice(2, 4);
  assert.match(life.t, /everlasting life/); assert.match(life.r, /Revelation 20:4-6/); assert.match(contempt.t, /contempt/); assert.match(contempt.r, /Revelation 20:11-15/);
  assert.deepEqual(lands('timeend').slice(2, 4), [[['future', 'Armageddon']], [['future', 'Great White Throne']]]);
  assert.ok(A.linkYear(life.at[0], part('timeend')) < A.PHASES[A.FUT + 3][1], 'before the 1,000 years'); assert.ok(A.linkYear(contempt.at[0], part('timeend')) > A.PHASES[A.FUT + 3][2], 'after them');
  assert.equal(A.endName(arc(A, 'timeend').c), 'Great White Throne'); assert.ok(steps('timeend').every(s => s.at.every(a => a.f !== 0)), 'not at the Rapture');
});
test('Daniel 3 and 6 are pictures, not prophecies fulfilled in part', () => {
  for (const id of ['furnace', 'lions']) { assert.equal(part(id).status, 'type'); assert.equal(part(id).done, null); assert.deepEqual(lands(id).at(-1), [['shadow', 'Tribulation']]); assert.ok(steps(id).slice(0, -1).every(s => s.at.every(a => a.k === 'given'))); }
  assert.deepEqual(A.PROPHECIES.filter(q => q.status === 'type').map(q => q.id), ['furnace', 'lions']);
});
test('Daniel 2 and 7 run through Babylon, Medo-Persia, Greece and Rome, and end in the future', () => {
  for (const [id, year] of [['statue', '603 BC'], ['beasts', '553 BC']]) {
    assert.deepEqual(lands(id).slice(0, 4).map(l => l[0]), [['given', year], ['fulfil', '539 BC'], ['fulfil', '332 BC'], ['fulfil', '146 BC']], id);
    assert.equal(A.endName(arc(A, id).b), '146 BC', 'Rome'); assert.equal(A.endName(arc(A, id).c), 'Armageddon'); assert.ok(lands(id).slice(4).flat().every(l => l[0] === 'future'));
  }
});
test('Revelation 12 looks back to the birth and ascension of Christ, and ahead to the Tribulation', () => {
  assert.deepEqual(lands('woman').slice(1), [[['past', '4 BC']], [['past', '4 BC'], ['past', 'AD 33']], [['future', 'Tribulation']], [['future', 'Tribulation']]]);
  assert.equal(lands('woman', A30)[2][1][1], 'AD 30', 'the Ascension follows the year chosen for the Cross');
});
test('Israel in 1948 is a beginning in history, and the turning to Christ is still to come', () => {
  assert.equal(part('bones').status, 'partly'); assert.deepEqual(lands('bones').slice(1).map(l => l[0]), [['part', 'AD 1948'], ['future', 'Armageddon'], ['future', 'Millennium']]);
  const e = A.HISTORY.find(e => e.id === 'israel1948'); assert.match(e.text, /does not name this year/); assert.match(e.text, /still to come/);
});
test('today moves with the calendar, and the years of history do not', () => {
  const B = load(33, 2031); assert.equal(A.NOW, 2026); assert.equal(B.NOW, 2031); assert.equal(load(33, 1999).NOW, 2026, 'a wrong clock never moves today back');
  assert.equal(B.PHASES[B.FUT][1], 2031); assert.equal(B.PHASES[B.FUT - 1][2], 2031); assert.equal(B.BSTORY[14].b, 2031); assert.ok(B.STREAMS.some(s => s[2] === 2031) && !B.STREAMS.some(s => s[1] === 2026 || s[2] === 2026)); assert.equal(B.TRAIL.at(-1)[2], 2031);
  assert.deepEqual(B.PROPHECIES.map(q => B.endName(B.pEnds(q).b)), A.PROPHECIES.map(q => A.endName(A.pEnds(q).b)));
  for (const f of ['js/biblestory.js', 'js/trail.js', 'js/fot-library.js']) assert.ok(!read(f).includes('2026'), f);
});
test('each book says how its years are known, in three languages, and the chart uses the same years', () => {
  assert.equal(A.TIMELINE_BOOKS.length, 66); assert.deepEqual(A.TIMELINE_BOOKS.map(b => b.slice(0, 2)), A.BOOK_STORY); assert.equal(A.TIMELINE_BOOKS.map(b => b[3][0]).join(''), A.BOOK_SURE);
  for (const l of ['tl', 'ceb']) { const own = A.FOT_TRANSLATED['timeline-books.' + l]; assert.equal(Object.keys(own.books).length, 66); assert.equal(own.status, 'draft'); assert.ok(A.TIMELINE_BOOK_EVENTS.every(e => own.events[e.id]?.every(Boolean)), l); }
});
test('Isaiah and Jeremiah: the ministry and the events are told apart, and no event has an invented date', () => {
  const of = n => A.TIMELINE_BOOK_EVENTS.filter(e => e.bk === n), [isa, jer] = [of(22), of(23)]; assert.equal(isa.length + jer.length, A.TIMELINE_BOOK_EVENTS.length); assert.ok(isa.length >= 14 && jer.length >= 27);
  for (const e of A.TIMELINE_BOOK_EVENTS) { assert.ok(e.s && e.r.every(r => A.parseRef(r)), e.id); if (e.y == null) assert.equal(e.c, 'disputed', e.id); if (e.e) assert.equal(A.HISTORY.find(h => h.id === e.e)?.year, e.y, e.id); }
  for (const e of [...isa, ...jer]) if (e.y != null && e.y < story(e.bk === 22 ? 'Isaiah' : 'Jeremiah')[0]) assert.fail(e.id);
  assert.deepEqual(A.TIMELINE_BOOK_EVENTS.filter(e => e.y == null).map(e => e.id), ['isa-shebna', 'jer-anathoth', 'jer-drought', 'jer-stocks']);
  // Kings' years on this Timeline: Josiah's 13th year, Jehoiakim's 4th, Zedekiah's 4th, 9th, 10th and 11th, Nebuchadnezzar's 23rd.
  const y = id => A.TIMELINE_BOOK_EVENTS.find(e => e.id === id).y; assert.equal(y('jer-call'), king('josiah')[0] + 13); assert.ok(Math.abs(y('jer-carchemish') - king('jehoiakim')[0] - 4) <= 1); assert.equal(y('jer-yokes'), king('zedekiah')[0] + 4); assert.equal(y('jer-siege'), king('zedekiah')[0] + 9); assert.equal(y('jer-field'), king('zedekiah')[0] + 10); assert.equal(y('jer-fall'), king('zedekiah')[0] + 11); assert.equal(y('jer-third'), king('nebuchadnezzar')[0] + 23);
});
