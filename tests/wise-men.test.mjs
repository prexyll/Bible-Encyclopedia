// The wise men study: what it must say, and what it must not claim. Run: node --test tests/wise-men.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const data = (file, name) => new Function(read(file) + ';return ' + name)();
const lesson = data('data/jesus-lessons.js', 'JESUS_LESSONS')[2];
const at = text => lesson.blocks.findIndex(b => b[2].startsWith(text));

test('the wise men study stands inside section 4 of lesson 3, with the star questions in order', () => {
  const start = at('4. The wise men'), end = at('5. Egypt and Nazareth'), star = at('The Star of Bethlehem — What Did the Wise Men See?');
  assert.ok(start < star && star < end);
  const items = lesson.blocks.slice(star + 1, end).filter(b => b[0] === 'heading').map(b => +b[2].split('.')[0]);
  assert.deepEqual(items, [1, 2, 3, 4, 5, 6, 7, 8]);
  const passages = lesson.blocks.slice(start, end).filter(b => b[0] === 'passage').map(b => b[2]);
  for (const ref of ['Matthew 2:2|Matthew 2:7|Matthew 2:9-10', 'Daniel 2:48', 'Numbers 24:17']) assert.ok(passages.includes(ref), ref);
  const words = lesson.blocks.slice(start, end).map(b => b[2]).join(' ');
  assert.match(words, /Matthew does not say that only the wise men could see the star/);
  assert.match(words, /Matthew never mentions Daniel or Babylon/);
  assert.match(words, /nothing says that the wise men knew it/);
});

test('the map keeps Jerusalem to Bethlehem and shows Babylon only as background', () => {
  const event = data('data/map-study.js', 'MAP_STUDY').events.find(e => e.id === 'wise-men');
  assert.deepEqual(event.p, ['jerusalem', 'bethlehem']);
  assert.deepEqual(event.back.map(b => [b.p, b.label]), [['babylon', 'Babylon — Possible eastern connection']]);
  assert.match(event.back[0].x, /Scripture does not name Babylon as their country/);
});

test('Isaiah 60:3 is a possible connection, never a named fulfilment', () => {
  const steps = data('data/history.js', 'PROPHECIES').flatMap(p => p.steps).filter(s => /Isaiah 60:3/.test(s.r));
  assert.equal(steps.length, 1);
  assert.deepEqual(steps[0].at.map(a => a.k), ['possible']);
  assert.match(steps[0].x, /possible connection only/);
});
