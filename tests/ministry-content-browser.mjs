// The ministry's activities say what the lessons and the Bible say. Every question, answer, verse, name, order and pair
// that a game can show is compared with the source files, read here on their own; and each single lesson gives only its
// own questions and verses. Three ages, three languages. The bugs of BUGS-FIXED.md about content are tested here.
// Run:  node tests/ministry-content-browser.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';
import {HOME, play, leave} from './ministry-play.mjs';

const read = name => { const t = fs.readFileSync(path.join(root, `ministry/data/${name}.js`), 'utf8'); return JSON.parse(t.slice(t.indexOf(',', t.indexOf('FOTChildren.add(')) + 1, t.lastIndexOf(')'))); };
const course = read('course'), app = fileURL(root), browser = await chromium.launch(launchOptions), LANGS = ['en', 'tl', 'ceb'], AGES = ['LE', 'BA', 'RT'];
let compared = 0, lessons = 0;

// In the page: every card that the builders can make, with its source.
const check = async ({quiz, more, play, course, age, lang, only, memory}) => {
  const c = globalThis.__made.at(-1).c, B = FOTGames.builders(), faults = []; let n = 0;
  const text = html => { const d = document.createElement('div'); d.innerHTML = html ?? ''; return d.textContent.replace(/\s+/g, ' ').trim(); };
  // A mark such as [John 3:16] is shown as a link with the book's name in the reader's language.
  const shown = s => text(c.rich(s)), ok = (yes, what) => { n++; if (!yes) faults.push(what); };
  const bible = async ref => { const out = []; for (const r of refList(ref)) out.push(...(await verses(r, LANG_ED[lang], 6)).map(v => v.t)); return out.join(' '); };
  const name = ref => refName(refList(ref)[0], LANG_ED[lang]);
  const plain = s => String(s).replace(/\s*\[[^\]]+\]/g, '').trim() || String(s).replace(/[[\]]/g, '');
  const cites = (html, ref) => { const d = document.createElement('div'); d.innerHTML = html; const got = [...d.querySelectorAll('a[data-ref]')].map(a => a.dataset.ref); return ref.split(';').every(r => got.includes(refData(parseRef(r.trim())))); };
  const offered = kind => FOTMore.available(kind, {age, only, more, play}), make = async (kind, level = 3) => offered(kind) ? B[kind]({...c, level, count: 5000}) : [];
  const well = (m, where) => { ok(new Set(m.choices).size === m.choices.length && m.choices.length > 1, `${where}: choices ${m.choices}`); };
  const asked = (m, where) => {
    // Two lessons may ask with the same words: the question is known by its words, its answers and its reason together.
    ok(quiz.some(q => shown(q.q) === text(m.ask) && m.choices[m.correct] === plain(q.choices[q.correct]) && text(m.why) === shown(q.why) && m.choices.every(x => q.choices.map(plain).includes(x))), `${where}: not a question of these lessons with its answer: ${text(m.ask)} → ${m.choices[m.correct]}`);
  };
  for (const kind of FOTMore.GROUPS.flat().filter(offered)) for (const level of [1, 2, 3]) ok((await B[kind]({...c, level, count: level === 1 ? 5 : 10})).length > 0, `${kind}, level ${level}: offered, with nothing to play`);
  for (const level of [1, 2, 3]) { const all = await make('trivia', level); all.forEach(m => { well(m, 'trivia'); asked(m, 'trivia'); }); const different = new Set(quiz.map(q => q.q.replace(/[[\]]/g, ''))).size; ok(all.length === different, `trivia: ${all.length} of ${different} questions`); }
  // Bug 23: two lessons may ask with the same words. One round asks it once.
  for (const kind of ['trivia', 'truefalse', 'salvation', 'escape', 'challenge', 'progressive'].filter(k => B[k] && offered(k))) for (let i = 0; i < 3; i++) { const all = (await make(kind)).map(m => (m.quote ? 'where: ' : '') + text(m.truth || m.ask || m.quote || m.before + m.after) + (m.clues || []).join()); ok(new Set(all).size === all.length, `${kind}: the same question twice: ${all.filter((x, k) => all.indexOf(x) !== k)}`); }
  for (const kind of ['salvation', 'escape']) (await make(kind)).forEach(m => { well(m, kind); asked(m, kind); });
  for (const m of [...await make('truefalse'), ...await make('truefalse')]) {
    const stem = q => shown(q.q.split(/_{2,}/)[0].replace(/\s*(\.\.\.|…|-)$/, '')), says = (s, q, i) => text(s).startsWith(stem(q)) && text(s).includes(shown(q.choices[i]));
    ok((m.correct === 0) === (text(m.ask) === text(m.truth)), `truefalse, the wrong answer counts: ${text(m.ask)}`);
    ok(quiz.some(q => shown(q.why) === text(m.why) && says(m.truth, q, q.correct) && q.choices.some((_, i) => (i === q.correct) === (m.correct === 0) && says(m.ask, q, i))), `truefalse: ${text(m.ask)}`);
    ok(!/undefined/.test(text(m.ask)) && (!/_{2}/.test(text(m.ask)) || /\?/.test(text(m.ask))), `truefalse: ${text(m.ask)}`);
  }
  for (const kind of ['riddles', 'mysteries', 'places', 'family', 'kings', 'prophets', 'rightly', 'apologetics']) { const all = await make(kind); for (const m of all) {
    well(m, kind); const x = more[kind].find(x => x.q === text(m.ask) && x.answer === m.choices[m.correct]); ok(x && (!only || x.lessons.includes(only)) && cites(m.why, x.ref) && m.choices.every((y, i) => i === m.correct || x.wrong.includes(y)) && (kind !== 'rightly' || cites(m.passage, x.ref)), `${kind}: ${text(m.ask)} → ${m.choices[m.correct]}`); }
    ok(!offered(kind) || only || all.length === more[kind].length, `${kind}: ${all.length} of ${more[kind].length}`); }
  for (const m of await make('facts')) { const x = more.facts.find(x => x.statement === text(m.ask)); ok(x && (m.correct === 0) === x.bible && cites(m.why, x.ref), `facts: ${text(m.ask)}`); }
  for (const level of [1, 3]) for (const m of await make('who', level)) { const x = play.who.find(x => x.name === m.choices[m.correct]); well(m, 'who'); ok(x && [...m.clues].sort().join() === x.clues.map(esc).sort().join() && cites(m.why, x.ref) && !m.clues.some(y => text(y).includes(x.name)), `who: ${m.choices[m.correct]}`); }
  for (const m of await make('detective')) { const x = play.cases.find(x => x.case === text(m.story)); well(m, 'detective'); ok(x && x.q === text(m.ask) && x.choices[0] === m.choices[m.correct] && cites(m.why, x.ref), `detective: ${text(m.story)}`); }
  // Bug 1: the KJV writes Zacchæus, and the name stood in the verse. No part of the speaker's name may be seen.
  for (const m of await make('whosaid')) {
    const right = m.choices[m.correct], x = more.whosaid.find(x => x.name === right && cites(m.why, x.ref)), flat = s => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/æ/gi, 'ae').toLowerCase(); well(m, 'whosaid');
    const parts = flat(right).split(' ').filter(p => p.length > 2 && !/^(the|nga)$/.test(p)), words = flat(text(m.quote)).split(/[^\p{L}]+/u); ok(x && !parts.some(p => words.includes(p)), `whosaid: ${right} is in the verse: ${text(m.quote)}`);
    const whole = await bible(x.ref); let at = 0; ok(text(m.quote).split('_____').every(piece => { const k = whole.indexOf(piece.trim(), at); at = k + 1; return k >= 0; }), `whosaid: not the words of ${x.ref}`);
  }
  // The verses: exactly the text of the Bible, and only the verses of these lessons.
  const refs = [...new Set(memory)], texts = new Map(); for (const r of refs) texts.set(await bible(r), r);
  const own = (verse, ref, where) => { ok(texts.has(verse), `${where}: not a memory verse of these lessons: ${verse.slice(0, 60)}`); if (ref !== undefined && texts.has(verse)) ok(cites(ref, texts.get(verse)), `${where}: ${texts.get(verse)} has another reference`); };
  for (const m of await make('verse')) { well(m, 'verse'); own(text(m.before + esc(m.choices[m.correct]) + m.after), m.why, 'verse'); ok(m.choices.every((x, i) => i === m.correct || x.toLowerCase() !== m.choices[m.correct].toLowerCase()), 'verse: two right words'); }
  for (const kind of ['disappear', 'flashcards', 'review', 'secret']) for (const m of await make(kind)) { own(m.verse, m.ref, kind); if (m.front) ok(name(texts.get(m.verse)) === m.front, `${kind}: ${m.front}`); }
  for (const m of await make('scramble')) own(m.pieces.join(' '), m.why, 'scramble');
  for (const m of await make('correction')) { own(m.words.join(' '), m.ref, 'correction'); ok(m.wrong !== m.words[m.at], 'correction: nothing is wrong'); }
  for (const m of await make('reference')) { well(m, 'reference'); const verse = text(m.quote); own(verse, m.why, 'reference'); ok(name(texts.get(verse)) === m.choices[m.correct], `reference: ${m.choices[m.correct]}`); for (const [i, x] of m.choices.entries()) if (i !== m.correct) { const r = refList(x)[0]; ok(r && !(await verses(r, LANG_ED[lang], 200)).map(v => v.t).join(' ').includes(verse), `reference: ${x} is right too`); } }
  for (const m of await make('drill')) { const ref = [...refs, ...course].find(r => name(r) === m.name); ok(ref && m.verse === await bible(ref) && cites(m.ref, ref), `drill: ${m.name}`); }
  // Orders and pairs.
  for (let i = 0; i < 12; i++) for (const m of await make('timeline')) { const at = m.pieces.map(x => play.events.findIndex(y => y.name === x)); ok(at.every((x, k) => x >= 0 && (!k || x > at[k - 1])) && at.every(k => cites(m.why, play.events[k].ref)), `timeline: ${m.pieces}`); if (only) ok(at.some(k => play.events[k].lessons.includes(only)), 'timeline: nothing of this lesson'); }
  for (const m of await make('journeys')) { const x = more.journeys.find(x => x.name === text(m.title)); ok(x && x.stops.join() === m.pieces.join() && cites(m.why, x.ref), `journeys: ${text(m.title)}`); }
  for (let i = 0; i < 8; i++) {
    for (const m of await make('prophecy')) ok(m.pairs.length > 2 && new Set(m.pairs.map(p => p[1])).size === m.pairs.length && m.pairs.every(([a, b]) => more.prophecy.some(x => a === `${x.name} (${name(x.promise)})` && b === name(x.fulfilled))), `prophecy: ${JSON.stringify(m.pairs)}`);
    for (const m of await make('doctrine')) ok(m.pairs.every(([a, b], k) => more.terms.some(x => x.word === a && x.meaning === b && cites(m.refs[k], x.ref))), `doctrine: ${JSON.stringify(m.pairs)}`);
    for (const m of await make('match')) ok(m.pairs.every(([a, b], k) => a.file ? a.word === b : play.who.some(x => x.name === a && x.clues.at(-1) === b && cites(m.refs[k], x.ref))), `match: ${JSON.stringify(m.pairs)}`);
    for (const m of await make('crossword')) { const made = FOTMore.crossword(m.items); ok(made.words.length >= 4 && made.words.every(p => more.terms.some(x => x.meaning === p.clue && x.word.toUpperCase().replace(/[^\p{L}]/gu, '') === p.letters.join(''))), 'crossword'); }
    for (const m of await make('quizshow')) m.columns.forEach((col, k) => col.forEach(x => { well(x, 'quizshow'); if (k === 0) asked(x, 'quizshow'); }));
  }
  for (const m of await make('taboo')) ok(more.terms.some(x => x.word === text(m.ask) && x.avoid.join() === m.avoid.map(text).join() && cites(m.notes, x.ref)), `taboo: ${text(m.ask)}`);
  for (const kind of ['charades', 'drawing', 'treasure', 'gospel', 'peer']) for (const m of await make(kind)) ok(more[kind].some(x => x.prompt === text(m.ask) && text(m.notes).startsWith(x.notes) && cites(m.notes, x.ref) && (!only || x.lessons.includes(only))), `${kind}: ${text(m.ask)}`);
  // The books of the Bible: the order and the groups, counted here on their own.
  const books = BIBLE_BOOKS.map(b => b[LANG_ED[lang]]), GROUP = i => [5, 17, 22, 27, 39, 43, 44, 57, 65, 66].findIndex(last => i < last), W = FOTGames.WORDS[lang]; ok(books.length === 66 && BIBLE_BOOKS[0].KJV === 'Genesis' && BIBLE_BOOKS[39].KJV === 'Matthew' && BIBLE_BOOKS[65].KJV === 'Revelation', 'books');
  for (const level of [1, 2, 3]) for (const m of await make('books', level)) { well(m, 'books'); const right = m.choices[m.correct], k = m.shelf.indexOf(null), at = books.indexOf(m.shelf[0]); ok(level === 1 ? (right === W.ot) === (at < 39) : k > 0 && books[at + k] === right && (m.shelf.length < 3 || books[at + 2] === m.shelf[2]), `books: ${m.shelf} → ${right}`); }
  for (const m of await make('categories')) { well(m, 'categories'); ok(m.choices[m.correct] === W.groups[GROUP(books.indexOf(m.shelf[0]))], `categories: ${m.shelf} → ${m.choices[m.correct]}`); }
  return {faults: [...new Set(faults)].slice(0, 12), n};
};
const open = async lang => {
  const context = await browser.newContext({viewport: {width: 1024, height: 640}, reducedMotion: 'reduce'}), p = await context.newPage(); p.setDefaultTimeout(20000);
  await p.addInitScript(l => { if (location.protocol !== 'about:') localStorage.setItem('be-lang', l); }, lang); await p.goto(app + HOME); return p;
};
const source = (age, lang, one) => { const ready = course.lessons.filter(l => course.ready[`${age}-${l.id}`] && (!one || l.id === one)), of = key => [...new Set(ready.flatMap(l => l[key][age].split(';').map(r => r.trim())))]; const q = one ? read(`${age}-${one}.${lang}`).quiz : Object.values(read(`quiz.${age}.${lang}`).quiz).flat(); return {quiz: q, more: read(`more.${lang}`), play: read(`play.${lang}`), age, lang, only: one, memory: of('memory'), course: of('reading')}; };
const run = async (p, age, lang, one) => {
  await p.evaluate(h => { location.hash = h; }, `${HOME}/${age}/games${one ? '/' + one : ''}`);
  await p.waitForFunction(([a, id]) => document.querySelector(`#view .mh[data-age=${a}] [data-game="trivia"]`) && (!id || document.querySelector(`#view .mh-head a[href$="/${a}/${id}"]`)), [age, one]);
  await play(p, 'trivia'); const r = await p.evaluate(check, source(age, lang, one)); await leave(p);
  assert.deepEqual(r.faults, [], `${age} ${one || ''} ${lang}`); compared += r.n;
};
try {
  // The question index of each age holds exactly the questions of its lesson files.
  for (const age of AGES) for (const lang of LANGS) { const index = read(`quiz.${age}.${lang}`).quiz, ids = course.lessons.filter(l => course.ready[`${age}-${l.id}`]).map(l => l.id); assert.deepEqual(Object.keys(index).sort(), [...ids].sort()); for (const id of ids) assert.deepEqual(index[id].map(q => [q.q, q.choices, q.correct, q.why]), read(`${age}-${id}.${lang}`).quiz.map(q => [q.q, q.choices, q.correct, q.why]), `${age}-${id} ${lang}`); }
  // Bugs 2 and 3: the verse of a place question names the place.
  const place = id => read('more.en').places.find(x => x.id === id); assert.equal(place('PLC-04').ref, 'Joshua 6:20'); assert.equal(place('PLC-08').ref, 'Acts 16:12-24');
  await Promise.all(LANGS.map(async lang => { const p = await open(lang); for (const age of AGES) await run(p, age, lang); await p.context().close(); }));
  console.log(`PASS every activity of three ages in three languages: ${compared} comparisons with the source`);
  // Each lesson on its own, its language by turns: only its own questions, verses and cards; every game it offers has something to play.
  const all = AGES.flatMap(age => course.lessons.filter(l => course.ready[`${age}-${l.id}`]).map(l => [age, l.id])), before = compared; assert.equal(all.length, 335);
  await Promise.all(LANGS.map(async (lang, k) => { const p = await open(lang); for (const [i, [age, id]] of all.entries()) if (i % 3 === k) { await run(p, age, lang, id); lessons++; } await p.context().close(); }));
  console.log(`PASS ${lessons} lessons, each with its own activities: ${compared - before} comparisons`);
  // Bug 9: a round of one short lesson that is filled up, so that each team gets as many questions, never asks the same thing twice.
  let rounds = 0;
  await Promise.all([['LE', 'F01', 'en'], ['BA', 'F10', 'ceb'], ['RT', 'J05', 'tl']].map(async ([age, id, lang]) => {
    const p = await open(lang); await p.evaluate(h => { location.hash = h; }, `${HOME}/${age}/games/${id}`); await p.locator(`#view .mh-head a[href$="/${age}/${id}"]`).waitFor();
    await play(p, 'trivia'); await leave(p); await p.evaluate(() => { const all = globalThis.FOTScenes; globalThis.FOTScenes = c => { globalThis.__stage = c; return all(c); }; }); // the round as it is played
    for (const kind of ['truefalse', 'trivia', 'verse', 'scramble', 'challenge']) if (await p.locator(`#view [data-game="${kind}"]`).count()) for (const teams of [2, 3, 4]) for (let i = 0; i < 3; i++) {
      await play(p, kind, {teams});
      const r = await p.evaluate(kind => { const {cards} = __stage, text = h => { const d = document.createElement('div'); d.innerHTML = h ?? ''; return d.textContent.trim(); }; return {n: cards.length, facts: cards.map(m => m.clues ? m.clues.join() : m.quote ? 'where: ' + text(m.quote) : kind === 'verse' || m.look === 'verse' ? text(m.why) : m.pieces ? [...m.pieces].join(' ') : text(m.truth || m.ask || m.quote || m.why))}; }, kind);
      assert.equal(new Set(r.facts).size, r.facts.length, `${age} ${id} ${kind}, ${teams} teams: the same twice: ${r.facts.join(' | ')}`); assert.ok(r.n > 0, `${age} ${id} ${kind}: no card`); rounds++; assert.ok(r.n % teams === 0 || r.n < teams, `${age} ${id} ${kind}: ${r.n} cards for ${teams} teams`);
      await leave(p);
    }
    await p.context().close();
  }));
  console.log(`PASS ${rounds} rounds of one lesson for two to four teams: nothing asked twice, the same number for each team`);
} finally { await browser.close(); }
