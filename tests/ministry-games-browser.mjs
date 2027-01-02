// All 46 activities on every kind of screen: nothing overlaps, is cut off, breaks a word, needs scrolling or has letters
// too small to read, before the answer and after it, right and wrong. Six screens, five themes, three languages, ages, one to
// four teams. The team whose turn it is stands out, and Exit, Restart, Pause and Full Screen are always there.
// Run:  node tests/ministry-games-browser.mjs [name of a screen]
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';
import {HOME, SIZES, look, play, leave, finish, seeded} from './ministry-play.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions), errors = [], played = new Set(); let cards = 0;
const JOBS = [
  ['1024x640', 'olive', 'tl', 'BA', 4], ['1280x720', 'classic', 'en', 'RT', 2], ['1920x1080', 'navy', 'ceb', 'RT', 3], ['phone', 'burgundy', 'en', 'BA', 3], ['phone, turned', 'white', 'tl', 'RT', 2], ['small phone', 'classic', 'ceb', 'BA', 1],
  ['small phone', 'navy', 'en', 'RT', 4], ['phone', 'olive', 'en', 'LE', 2], ['1280x720', 'white', 'ceb', 'LE', 4], ['1024x640', 'burgundy', 'en', 'LE', 1], ['320', 'classic', 'tl', 'LE', 1],
].filter(j => !process.argv[2] || j[0] === process.argv[2]);
// In the page, at 1024 and wider: a projector is read from the back of the room.
const seen = teams => {
  const box = document.querySelector('#game-stage'), out = [], size = e => parseFloat(getComputedStyle(e).fontSize), W = innerWidth;
  for (const act of ['exit', 'restart', 'pause', 'full', 'sound']) { const b = box.querySelector(`.gs-top [data-act=${act}]`), r = b?.getBoundingClientRect(); if (!r || r.width < 36 || r.height < 36 || r.right > W + 1 || r.left < 0 || !(b.getAttribute('aria-label') || '').trim()) out.push(`${act} is not there`); }
  const on = [...box.querySelectorAll('.gs-team')], now = on.filter(x => x.classList.contains('on')); if (on.length !== teams) out.push(`${on.length} teams`);
  if (teams > 1 && box.dataset.game !== 'drill') {
    if (now.length !== 1 || !now[0].querySelector('em')?.textContent.trim() || now[0].getAttribute('aria-current') !== 'true') out.push('whose turn is it?');
    else for (const other of on.filter(x => x !== now[0])) { const a = now[0].getBoundingClientRect(), b = other.getBoundingClientRect(); if (a.width * a.height <= b.width * b.height) out.push('the active team is not larger'); if (getComputedStyle(now[0]).backgroundColor === getComputedStyle(other).backgroundColor) out.push('the active team has no colour of its own'); }
  }
  if (W >= 1024) for (const x of on) { if (size(x.querySelector('b')) < W * 0.028) out.push(`the score is ${size(x.querySelector('b'))} px`); if (size(x.querySelector('h2')) < 15) out.push(`the name is ${size(x.querySelector('h2'))} px`); }
  return out;
};
const run = async ([name, theme, lang, age, teams]) => {
  const [width, height] = SIZES[name] || [320, 568], small = !SIZES[name], context = await browser.newContext({viewport: {width, height}, reducedMotion: 'reduce'}), faults = [], where = `${name} ${theme} ${lang} ${age} ${teams}`;
  await context.addInitScript(([t, l]) => { if (location.protocol !== 'about:') { localStorage.setItem('be-theme', t); localStorage.setItem('be-lang', l); } }, [theme, lang]);
  const open = async () => { const p = await context.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => errors.push(e.message)); await p.goto(app + `${HOME}/${age}/games`); await p.locator('#view [data-game]').first().waitFor(); await p.evaluate(() => document.fonts.ready); return p; };
  const p = await open(), list = await p.locator('#view [data-game]').evaluateAll(l => l.map(b => b.dataset.game)); assert.equal(list.length, age === 'LE' ? 32 : 46);
  // 320 px: the narrowest phone. True and False stay whole words on one line.
  if (small) list.splice(0, list.length, 'truefalse', 'facts', 'trivia', 'match', 'quizshow');
  const half = [p, await open()].map(async (q, k) => { for (let i = k; i < list.length; i += 2) {
    const kind = list[i], say = async at => { const f = [...await q.evaluate(look, true), ...await q.evaluate(seen, teams)]; cards++; if (f.length) faults.push(`${kind}, ${at}: ${f.slice(0, 3).join(' | ')}`); };
    try {
      await play(q, kind, {teams}); await say('open');
      if (kind === 'truefalse') { const lines = await q.locator('[data-pick] [data-fit]').evaluateAll(l => l.map(e => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map(x => Math.round(x.top))).size; })); if (lines.join() !== '1,1') faults.push(`true and false on ${lines} lines`); }
      if (await finish(q) === 'cross') { await q.locator('[data-check]').click(); await say('checked'); await leave(q); played.add(kind); continue; }
      await q.evaluate(() => document.querySelector('.gs-banner')?.remove()); await say('right');
      const next = q.locator('#game-stage .gs-play [data-act=next]'); await next.click();
      if (!await q.locator('.gs-end').count()) { await q.evaluate(() => document.querySelector('.gs-banner')?.remove()); if (await finish(q, false) !== 'cross') await say('wrong'); while (await next.count()) { await next.click(); if (!await q.locator('.gs-end').count()) { if (await finish(q, false) === 'cross') break; } } }
      if (await q.locator('.gs-end').count()) { const f = await q.evaluate(look, true); if (f.length) faults.push(`${kind}, results: ${f.slice(0, 3).join(' | ')}`); }
      await leave(q); played.add(kind);
    } catch (e) { faults.push(`${kind}: ${e.message.slice(0, 200)}`); await q.reload(); await q.locator('#view [data-game]').first().waitFor(); }
  } });
  await Promise.all(half); await context.close();
  console.log(`${faults.length ? 'FAIL' : 'PASS'} ${where}: ${list.length} activities`); return faults.map(f => `${where}: ${f}`);
};
// The longest verses of the lessons on the smallest screens, in every game with a verse.
const smallest = [];
const longest = async (name, lang, teams) => {
  const [width, height] = SIZES[name], context = await browser.newContext({viewport: {width, height}, reducedMotion: 'reduce'}), p = await context.newPage(), faults = []; p.setDefaultTimeout(15000); p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(l => localStorage.setItem('be-lang', l), lang); await p.goto(app + `${HOME}/RT/games`); await p.locator('#view [data-game]').first().waitFor();
  await play(p, 'trivia'); await leave(p);
  await p.evaluate(() => { const all = FOTGames.builders(), long = m => (m.verse || m.quote || m.before + m.after + m.why || '').length + (m.pieces || m.words || []).join(' ').length; for (const k of ['verse', 'scramble', 'disappear', 'flashcards', 'reference', 'correction', 'drill', 'secret', 'whosaid']) { const make = all[k]; all[k] = async c => (await make({...c, count: 9999})).sort((a, b) => long(b) - long(a)).slice(0, Math.min(c.count, 8)); } });
  for (const kind of ['verse', 'scramble', 'disappear', 'flashcards', 'reference', 'correction', 'drill', 'secret', 'whosaid']) {
    const say = async at => { const f = await p.evaluate(look, true); cards++; if (f.length) faults.push(`${name} ${lang}, the longest verse, ${kind}, ${at}: ${f.slice(0, 3).join(' | ')}`); };
    await play(p, kind, {teams}); for (let i = 0; i < 2 && !await p.locator('.gs-end').count(); i++) { await say('open'); await finish(p, !i); await say('answered'); await p.locator('#game-stage .gs-play [data-act=next]').click(); } await leave(p);
  }
  // Doctrine Matching: a round with the longest word, which alone decides the size of the letters (Pananampalataya: 10.9 px).
  // The longest pairs of Promise and Fulfilment, Doctrine Matching and Bible Matching: of many rounds, the one with the most words.
  await p.evaluate(() => { const all = FOTGames.builders(), wide = m => Math.max(...m.pairs.flatMap(x => x[0].split(' ').map(w => w.length))), long = m => m.pairs.flat().join('').length + (m.why || '').length; for (const k of ['prophecy', 'doctrine', 'match']) { const make = all[k]; all[k] = async c => { const some = []; for (let i = 0; i < 80; i++) some.push(...await make(c)); return some.sort((a, b) => (k === 'doctrine' ? wide(b) - wide(a) : 0) || long(b) - long(a)).slice(0, 2); }; } });
  for (const kind of ['prophecy', 'doctrine', 'match']) {
    const say = async at => { const f = await p.evaluate(look, true); cards++; if (f.length) faults.push(`${name} ${lang} ${teams}, the longest pairs, ${kind}, ${at}: ${f.slice(0, 3).join(' | ')}`); const px = await p.evaluate(() => Math.min(...[...document.querySelectorAll('#game-stage .gs-play [data-fit]')].map(e => parseFloat(getComputedStyle(e).fontSize)))); if (kind === 'prophecy') smallest.push([px, `${name} ${lang} ${teams}`]); };
    await play(p, kind, {teams, level: 3}); await say('open'); await finish(p, false); await say('answered');
    if (kind === 'match') { const share = await p.evaluate(() => { const list = document.querySelector('.gs-pairs'); return list.getBoundingClientRect().width / list.parentElement.getBoundingClientRect().width; }); if (share < 0.95) faults.push(`${name} ${lang}: the pairs take ${Math.round(share * 100)}% of the width`); }
    await leave(p);
  }
  await context.close(); console.log(`${faults.length ? 'FAIL' : 'PASS'} the longest verses, ${name} ${lang}`); return faults;
};
// Every memory verse with several missing words, before and after the answer: smaller letters can break a line at another
// place, and the game was then two pixels too high (one card in four hundred).
const everyVerse = async ([width, height], lang) => {
  const context = await browser.newContext({viewport: {width, height}, reducedMotion: 'reduce'}), p = await context.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(l => localStorage.setItem('be-lang', l), lang); await p.goto(app + `${HOME}/BA/games`); await p.locator('#view [data-game]').first().waitFor(); await play(p, 'verse', {level: 1});
  const r = await p.evaluate(async () => {
    const box = document.querySelector('#game-stage'), area = box.querySelector('.gs-play'), all = FOTGames.builders(), make = all.verse, some = [], out = [], tick = () => new Promise(go => setTimeout(go)); let seen = 0;
    for (let i = 0; i < 4; i++) some.push(...await make({...__made.at(-1).c, level: 1, count: 9999})); all.verse = async () => some; box.querySelector('[data-act=restart]').click(); box.querySelector('[data-act=replay]').click(); await tick(); await tick();
    const check = at => { seen++; if (area.scrollHeight > area.clientHeight + 1) out.push(`${at}: ${area.scrollHeight} in ${area.clientHeight}: ${area.innerText.slice(0, 120)}`); };
    for (const _ of some) { check('open'); area.querySelector('[data-pick]').click(); await tick(); check('answered'); area.querySelector('[data-act=next]').click(); await tick(); }
    return {seen, all: some.length * 2, out};
  });
  assert.equal(r.seen, r.all); cards += r.seen; await context.close(); console.log(`${r.out.length ? 'FAIL' : 'PASS'} every memory verse, ${width}x${height} ${lang}: ${r.seen} views`); return r.out.slice(0, 3).map(x => `${width}x${height} ${lang}, ${x}`);
};
// Every clue of twenty crosswords on a small phone with four teams. The letters were measured before the clue was written above the grid,
// so one clue in five pushed the game off the screen (found on Windows, 2027-01-02).
const everyClue = async lang => {
  const context = await browser.newContext({viewport: {width: 360, height: 640}, reducedMotion: 'reduce'}), p = await context.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(l => localStorage.setItem('be-lang', l), lang); await p.addInitScript(seeded, 7); await p.goto(app + `${HOME}/RT/games`); await p.locator('#view [data-game]').first().waitFor(); await play(p, 'crossword', {teams: 4, level: 2});
  const r = await p.evaluate(async () => {
    const box = document.querySelector('#game-stage'), area = box.querySelector('.gs-play'), all = FOTGames.builders(), make = all.crossword, some = [], out = [], tick = () => new Promise(go => setTimeout(go)); let seen = 0;
    while (some.length < 20) some.push(...await make(__made.at(-1).c));
    for (const card of some) {
      all.crossword = async () => [card]; box.querySelector('[data-act=restart]').click(); box.querySelector('[data-act=replay]').click(); await tick(); await tick();
      for (const _ of area.querySelectorAll('[data-clue-of]')) { seen++; const now = area.querySelector('[data-now]'); if (area.scrollHeight > area.clientHeight + 1) out.push(`${area.scrollHeight} in ${area.clientHeight}: ${now.innerText}`); if (now.querySelectorAll('b').length !== 1) out.push('more than one clue: ' + now.innerText.slice(0, 80)); now.click(); await tick(); }
    }
    return {seen, out};
  });
  assert.ok(r.seen >= 100, `only ${r.seen} clues`); cards += r.seen; await context.close(); console.log(`${r.out.length ? 'FAIL' : 'PASS'} every clue of the crosswords, small phone ${lang}: ${r.seen} clues, ${r.out.length} too tall`); return r.out.slice(0, 3).map(x => `crossword, small phone ${lang}, ${x}`);
};
try {
  const work = [...JOBS], faults = []; await Promise.all([0, 1, 2].map(async () => { for (let job; (job = work.shift());) faults.push(...await run(job)); }));
  if (!process.argv[2] || process.argv[2] === 'long') faults.push(...(await Promise.all([['small phone', 'en', 4], ['small phone', 'tl', 4], ['small phone', 'ceb', 4], ['phone, turned', 'tl', 2], ['phone, turned', 'tl', 4], ['phone, turned', 'ceb', 4], ['phone, turned', 'en', 4]].map(x => longest(...x)))).flat());
  if (!process.argv[2] || process.argv[2] === 'verses') faults.push(...(await Promise.all([[390, 844], [360, 740], [844, 390], [1280, 800]].map((size, i) => everyVerse(size, ['ceb', 'tl', 'ceb', 'en'][i])))).flat());
  if (!process.argv[2] || process.argv[2] === 'clues') faults.push(...(await Promise.all(['en', 'tl', 'ceb'].map(everyClue))).flat());
  if (smallest.length) console.log('Promise and Fulfilment, smallest letters:', smallest.sort((a, b) => a[0] - b[0]).slice(0, 3).map(([px, at]) => `${px.toFixed(1)} px (${at})`).join(', '));
  assert.deepEqual(faults, []); assert.deepEqual([...new Set(errors)], []); if (!process.argv[2]) assert.equal(played.size, 46);
  console.log(`PASS ${played.size} activities, ${cards} views`);
} finally { await browser.close(); }
