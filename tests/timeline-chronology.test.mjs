// The Timeline shows when things happened, never when a book was written. Each test here fails on v257 (Timeline audit, 2026-12-30).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const load = cross => {
  const files = [...read('index.html').matchAll(/script src="([^"]+)"/g)].map(m => m[1].split('?')[0]).filter(f => f !== 'js/main.js');
  const fake = `const document={addEventListener(){}},localStorage={getItem(k){return k==='be-cross'?'${cross}':null},setItem(){}},navigator={language:'en'},innerWidth=1200;`;
  return new Function(fake + files.map(read).join('\n') + ';return {BOOK_STORY,BOOK_DATES,PROPHECIES,TIMELINE_PEOPLE,STREAMS,PHASES,SEGS,ENDS,FUT,pEnds,endName,streamYears,bookYears:typeof bookYears==="undefined"?null:bookYears,bookSpan:typeof bookSpan==="undefined"?null:bookSpan,evYear,HISTORY}')();
};
const A = load(33), A30 = load(30);
const story = n => A.BOOK_STORY[A.BOOK_DATES.findIndex(b => b[0] === n)], span = n => A.bookSpan(A.BOOK_DATES.findIndex(b => b[0] === n));
const king = id => A.TIMELINE_PEOPLE.find(p => p.id === id).y, arc = (D, id) => D.pEnds(D.PROPHECIES.find(q => q.id === id));

test('a book bar tells the years of its story, and its writing date is only in the popup', () => {
  assert.equal(span('Matthew'), '5 BC – AD 33'); assert.equal(span('John'), 'AD 29–33'); assert.equal(span('Genesis'), '4004–1805 BC'); assert.equal(span('Job'), 'No date given');
  const src = read('js/timeline.js'); assert.doesNotMatch(src, /✎ \$\{/); assert.match(src, /Written about \$\{bookYear\(y\)\}/);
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
test('no prophecy line runs backwards, and each one ends where its own last step stands', () => {
  for (const q of A.PROPHECIES) { const { a, b, c } = A.pEnds(q); assert.ok(b >= a, q.id); assert.ok(c == null || c > b, q.id); }
  const at = x => A.endName(x);
  assert.equal(at(arc(A, 'seed').c), 'Final Gog and Magog Rebellion', 'Revelation 20:10'); assert.equal(at(arc(A, 'throne').b), 'Rapture'); assert.equal(at(arc(A, 'woman').b), 'Tribulation');
  const trib = ['seals', 'trumpets', 'vials', 'babylon'].map(id => arc(A, id).b); assert.deepEqual([...trib].sort((x, y) => x - y), trib, 'seals, trumpets, bowls, then Babylon'); assert.equal(new Set(trib).size, 4);
});
