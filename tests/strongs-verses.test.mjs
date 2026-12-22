// Highlighting follows the Strong's tags of the KJV+ data, over every tagged word in the Bible.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const context = vm.createContext({ esc: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;') });
vm.runInContext(read('js/word-verses.js') + ';this.W=WordVerses', context);
const plus = {}, kjv = {};
context.BE_PLUS = (b, d) => { plus[b] = d; };
context.BE_BOOK = (e, b, d) => { kjv[b] = d; };
for (let b = 1; b <= 66; b++) for (const file of [`data/plus/${b}.js`, `data/bible/KJV/${b}.js`]) vm.runInContext(read(file), context);
const marks = html => [...html.matchAll(/<mark class="sn-hit">(.*?)<\/mark>/g)].map(m => m[1]);
const hit = (b, c, v, n) => Array.from(marks(context.W.kjvHtml(kjv[b][c - 1][v - 1], plus[b][c - 1][v - 1], n, b < 40 ? 'H' : 'G')));

test('only the tagged words are marked, not other words spelled alike', () => {
  // John 21:15: agapao (G25) is the question; the answer "love" is phileo (G5368).
  const verse = kjv[43][20][14], love = hit(43, 21, 15, 'G25').join(' '), friend = hit(43, 21, 15, 'G5368').join(' ');
  assert.match(love, /lovest/); assert.doesNotMatch(love, /I love/);
  assert.match(friend, /I love/); assert.doesNotMatch(friend, /lovest/);
  assert.ok(verse.includes('lovest') && verse.includes('I love'));
  assert.deepEqual(hit(43, 21, 15, 'H25'), [], 'a Hebrew number never matches a New Testament verse');
});

test('every tagged verse maps onto the plain KJV text without changing it', () => {
  let tagged = 0, inTitle = 0;
  const differ = new Set(), letters = s => s.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
  for (let b = 1; b <= 66; b++) kjv[b].forEach((chapter, c) => chapter.forEach((text, v) => {
    const words = plus[b][c]?.[v] || '', testament = b < 40 ? 'H' : 'G';
    for (const number of new Set(words.match(/\d+(?=\})/g))) {
      const n = testament + number, { ranges, all } = context.W.marked(words, n, testament);
      if (!ranges.length) continue;
      tagged++;
      const html = context.W.kjvHtml(text, words, n, testament);
      assert.equal(html.replace(/<\/?mark[^>]*>/g, ''), context.esc(text), 'the words are never changed');
      if (html.includes('<mark')) continue;
      const at = all.indexOf(letters(text));
      if (at > 0 && ranges.every(([, end]) => end <= at)) inTitle++;        // a word of the psalm title only
      else differ.add([b, c + 1, v + 1].join(' '));
    }
  }));
  console.log(`tagged ${tagged}, title only ${inTitle}, verses whose spelling differs ${differ.size}: ${[...differ].slice(0, 6).join(' | ')}`);
  // Where the two sources spell a verse differently, KJV says so and KJV+ still marks the word.
  assert.ok(differ.size <= 150, [...differ].slice(0, 20).join(' | '));
});
