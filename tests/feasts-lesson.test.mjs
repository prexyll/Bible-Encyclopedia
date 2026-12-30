// The Seven Feasts of Israel — Jesus Christ Revealed (v257): the seven feasts of Leviticus 23 in order, plain fulfilment
// kept apart from typology, no date-setting, exact KJV.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const load = (file, name) => vm.runInNewContext(read(file) + ';' + name);
const lesson = load('data/topic-lessons.js', 'TOPIC_LESSONS').find(x => x.slug === 'seven-feasts');
const books = load('data/books.js', 'BIBLE_BOOKS'), blocks = lesson.blocks, chapters = new Map();
const kjv = id => chapters.get(id) || chapters.set(id, (() => {
  let found; vm.runInNewContext(read(`data/bible/KJV/${id}.js`), { BE_BOOK: (_, __, c) => { found = c; } }); return found;
})()).get(id);
const heads = level => blocks.filter(b => b[0] === 'heading' && b[1] === level).map(b => b[2]);
const words = blocks.filter(b => b[0] !== 'passage').flatMap(b => b[0] === 'list' ? JSON.parse(b[2]) : b[2]).join('\n');

test('all seven feasts of Leviticus 23 stand in order, each with its observance', () => {
  const names = ['Passover', 'Unleavened Bread', 'Firstfruits', 'Pentecost', 'Trumpets', 'The Day of Atonement', 'Tabernacles'];
  const at = names.map((n, i) => blocks.findIndex(b => b[0] === 'heading' && b[2].startsWith(`${i + 1}. ${n}`)));
  assert.ok(at.every((x, i) => x >= 0 && (!i || x > at[i - 1])), at.join());
  at.forEach((from, i) => {
    const own = blocks.slice(from + 1), end = own.findIndex(b => b[0] === 'heading'), text = own.slice(0, end < 0 ? undefined : end);
    assert.ok(text.some(b => /^Israel's observance:/.test(b[2])), names[i] + ': observance');
    assert.ok(text.some(b => /^(Plainly stated|Typology)/.test(b[2])), names[i] + ': plain or typology');
    assert.ok(text.some(b => b[0] === 'passage' && b[2].includes('Leviticus 23:')), names[i] + ': Leviticus 23');
  });
});

test('it runs from the first coming to the Kingdom, with no date set', () => {
  const all = heads(1).join('\n') + '\n' + words;
  for (const need of [/Rapture/, /Tribulation/, /Kingdom|kingdom/, /thousand years/, /typology/i]) assert.match(all, need);
  assert.doesNotMatch(all, /\b(19|20)\d\d\b|AD \d{3,}/);
  assert.match(words, /not by|not of works|only by trusting/i);
});

test('five truths stay apart: the finished sacrifice, the Rapture, the coming in glory, Israel\'s repentance, the Kingdom', () => {
  // Owner, 2026-12-30. The same five, in the same order, in each language.
  const local = l => { const w = {}; vm.runInNewContext(read(`data/topic-lessons.${l}.js`).replaceAll('globalThis.', 'w.'), { w }); return w.FOT_TRANSLATED[`topic-lessons.${l}`]['seven-feasts'].blocks; };
  const at = blocks.findIndex(b => b[0] === 'heading' && b[2] === 'Five truths to keep apart'), refs = ['John 19:30', '1 Thessalonians 4:16-17', 'Matthew 24:29-30', 'Zechariah 12:10', 'Revelation 20:4-6'];
  assert.ok(at > 0);
  for (const [own, need] of [
    [blocks, [/completed sacrifice.*finished/, /Rapture.*Church.*in the air, before the Tribulation.*any time/, /coming in glory.*to the earth, after the Tribulation/, /national repentance.*not a new sacrifice/, /Millennial Kingdom.*thousand years.*Church today is not this Kingdom/]],
    [local('tl'), [/natapos na hain.*tapos na/, /Rapture.*Iglesia.*bago ang Kapighatian/, /kaluwalhatian.*sa lupa, pagkatapos ng Kapighatian/, /pagsisisi.*Hindi ito bagong hain/, /isang libong taon.*Hindi ang Iglesia ngayon/]],
    [local('ceb'), [/nahuman nga halad.*nahuman na/, /Rapture.*Iglesia.*sa wala pa ang Kasakitan/, /himaya.*sa yuta, human sa Kasakitan/, /paghinulsol.*Dili kini bag-ong halad/, /libo ka tuig.*Ang Iglesia karon dili/]]]) {
    const items = JSON.parse(own[at + 2][2]);
    assert.equal(items.length, 5);
    need.forEach((x, i) => { assert.match(items[i], x); assert.ok(items[i].includes(refs[i]), refs[i]); });
  }
  // The Rapture is supported by its own hope, not by a verse about the coming in glory; Part 5 keeps John 7 with Tabernacles.
  const trumpets = blocks.findIndex(b => /^Is this the Rapture\?/.test(b[2]));
  assert.equal(blocks[trumpets + 1][2], '1 Thessalonians 4:16-17|Titus 2:13');
  assert.match(blocks[blocks.findIndex(b => b[2] === 'Plainly stated in Scripture') + 1][2], /John 7:37-39/);
});

test('every passage exists and every quotation is exact KJV', () => {
  const plain = s => s.replace(/<[^>]+>|[[\]¶]/g, '').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
  const refs = blocks.filter(b => b[0] === 'passage').flatMap(b => b[2].split('|'));
  assert.ok(refs.length > 40, String(refs.length));
  for (const r of refs) { const m = r.match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/); assert.ok(m, r); const c = kjv(books.findIndex(b => b.KJV === m[1]) + 1)[m[2] - 1]; assert.ok(c?.[m[3] - 1] && c[(m[4] || m[3]) - 1], r); }
  const bible = plain(Array.from({ length: 66 }, (_, i) => kjv(i + 1).flat().join(' ')).join(' '));
  for (const [, q] of words.matchAll(/"([^"]+)"/g)) if (!/^(Plainly stated|Typology)$/.test(q)) assert.ok(bible.includes(plain(q).replace(/[.,;:!?]$/, '')), q);
});

test('Study and the Calendar lead to it, and it links to the lessons that were already there', () => {
  assert.match(read('js/menus.js'), /study\/lesson\/seven-feasts/);
  assert.match(read('js/study.js'), /study\/lesson\/seven-feasts/);
  assert.match(read('js/topic-lessons.js'), /#\/study\/lesson\/90/);
});
