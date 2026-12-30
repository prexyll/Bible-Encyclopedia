// The lesson on Biblical prayer (v220): one record, every requested point, KJV references and quotations.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const load = (file, name) => vm.runInNewContext(read(file) + ';' + name);
const lessons = load('data/topic-lessons.js', 'TOPIC_LESSONS'), lesson = lessons[0];
const books = load('data/books.js', 'BIBLE_BOOKS');
const chapters = new Map();
const kjv = id => chapters.get(id) || chapters.set(id, (() => {
  let found; vm.runInNewContext(read(`data/bible/KJV/${id}.js`), { BE_BOOK: (_, __, c) => { found = c; } }); return found;
})()).get(id);
const refs = lesson.blocks.filter(b => b[0] === 'passage').flatMap(b => b[2].split('|'));
const heads = level => lesson.blocks.filter(b => b[0] === 'heading' && b[1] === level).map(b => b[2]);

test('there is one lesson record, linked to New Believers step 5', () => {
  assert.equal(lessons.filter(x => x.slug === 'biblical-prayer').length, 1);
  assert.equal(lesson.slug, 'biblical-prayer');
  assert.equal(lesson.t, "The DON'Ts and DO's of Biblical Prayer");
  assert.equal(lesson.step, 5);
  assert.equal(load('data/discipleship.js', 'DISCIPLESHIP').steps[4].title, 'Daily Bible Reading and Prayer');
  assert.match(read('js/discipleship.js'), /TopicLessons\.stepSection\(s\.step\)/);
});

test('the eight parts, the ten DON’Ts and the twelve DO’s are in order', () => {
  assert.equal(heads(1).length, 8);
  const points = heads(2), from = points.indexOf("1. Don't pray to impress people"), to = points.indexOf('1. Pray sincerely and privately');
  assert.ok(from >= 0 && to > from, 'DON’Ts come before DO’s');
  assert.equal(points.slice(from, from + 10).filter((t, i) => t.startsWith(`${i + 1}. Don't`)).length, 10);
  const dos = points.slice(to, to + 12);
  assert.ok(dos.every((t, i) => t.startsWith(`${i + 1}. `)) && dos[11] === '12. Pray for others');
  assert.deepEqual(Array.from(heads(3)), ['"Enter into thy closet"', '"Shut thy door"', '"Thy Father which is in secret"', '"Shall reward thee openly"']);
});

test('Matthew 6 is explained verse by verse and every requested passage is shown', () => {
  for (const v of [5, 6, 7, 8, 9, 10, 11, 13]) assert.ok(refs.includes('Matthew 6:' + v), 'Matthew 6:' + v);
  for (const r of ['Matthew 6:5-15', 'Matthew 6:9-13', 'Matthew 6:12', 'Matthew 6:14-15', '1 Timothy 2:5', 'John 16:23-24', 'Philippians 4:6',
    'James 4:3', 'Mark 11:25', 'Psalm 66:18', '1 John 5:14', 'James 5:13', 'Proverbs 28:9', '1 John 5:14-15', '1 John 1:9', 'James 1:5-6',
    '1 Thessalonians 5:17', 'Luke 18:9-14', '1 Timothy 2:1-2', '2 Corinthians 12:7-10', 'Luke 22:41-44', '1 Samuel 1:9-18', 'Daniel 6:10',
    'Matthew 26:36-44', 'Acts 4:23-31', 'Matthew 26:44']) assert.ok(refs.includes(r), r);
});

test('every Scripture reference exists in the King James Bible', () => {
  const all = [...refs, ...[...JSON.stringify([lesson.summary, lesson.blocks]).matchAll(/((?:[1-3] )?[A-Z][a-z]+) (\d+):(\d+)(?:-(\d+))?/g)].map(m => m[0])];
  for (const ref of all) {
    const [, name, chapter, first, last = first] = ref.match(/^(.+) (\d+):(\d+)(?:-(\d+))?$/);
    const book = books.find(b => b.KJV === (name === 'Psalm' ? 'Psalms' : name));
    assert.ok(book, ref);
    const verses = kjv(book.id)[chapter - 1];
    assert.ok(verses && +first >= 1 && +last >= +first && +last <= verses.length, ref);
  }
});

test('every quotation in the teaching is word for word from the King James Bible', () => {
  const clean = s => s.toLowerCase().replace(/[^a-z ]/g, '').replace(/ +/g, ' ').trim();
  const bible = clean(books.map(b => kjv(b.id).flat().join(' ')).join(' '));
  const teaching = lesson.blocks.filter(b => b[0] !== 'passage').flatMap(b => b[0] === 'list' ? JSON.parse(b[2]) : [b[2]]);
  const quotes = teaching.flatMap(t => [...t.matchAll(/"([^"]+)"/g)].map(m => m[1]));
  assert.ok(quotes.length > 30);
  for (const q of quotes) assert.ok(bible.includes(clean(q)), q);
});

test('no reflection or discussion questions, and no promise of healing or prosperity', () => {
  const words = JSON.stringify(lesson.blocks);
  assert.doesNotMatch(words, /reflection|discussion|review question/i);
  // The only questions are the Part 1 title and a verse quoted from James 5:13.
  assert.deepEqual(words.match(/[^".]*\?/g).map(q => q.replace(/\\/g, '').trim()), ['Part 1 — What Is Biblical Prayer?', 'Is any among you afflicted?']);
  assert.match(words, /He has not promised that every prayer will bring healing, prosperity or the removal of suffering\./);
  assert.match(words, /These verses do not teach that forgiving others earns eternal salvation\./);
  assert.match(words, /Biblical prayer is sincere communication with God, offered in faith, humility, thanksgiving and submission to His will—not a performance to impress people or a method of controlling God\./);
});

test('Lessons, search, the Teaching Library and offline all use the one record', () => {
  assert.match(read('js/study.js'), /TopicLessons\.lessonSections\(\)/);
  assert.match(read('js/bible.js'), /TopicLessons\.search\(hit\)/);
  const index = load('data/teaching-library.js', 'FOT_LIBRARY');
  assert.equal(index.items.filter(x => x[0] === 'topic:biblical-prayer').length, 1);
  assert.ok(index.subs[0].includes('Prayer and Christian Living'));
  const sw = read('sw.js');
  assert.ok(sw.includes("'topic-lessons'"));
  assert.equal(sw.match(/'topic-lessons'/g).length, 2, 'the data file and the page file');
});
