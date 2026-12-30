// How to Play (owner, 2026-12-29): each of the 46 activities says how it is played, before it starts and at any moment of the game, in
// three languages. What the instructions say is compared with the game as it is really played: points, turns, numbers of cards, clock.
// Run:  node tests/ministry-guide-browser.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {chromium, launchOptions, fileURL, root} from './browser-support.mjs';
import {start, finish, cards, scores, turn, leave} from './ministry-play.mjs';

const guides = Object.fromEntries(['en', 'tl', 'ceb'].map(l => { const t = fs.readFileSync(path.join(root, `ministry/guide.${l}.js`), 'utf8'); return [l, JSON.parse(t.slice(t.indexOf(',', t.indexOf('FOTChildren.add(')) + 1, t.lastIndexOf(')')))]; }));
const en = guides.en, kinds = Object.keys(en.game), words = x => JSON.stringify(x).match(/\{\w+\}/g)?.sort().join() || '';
assert.equal(kinds.length, 46);
for (const [lang, g] of Object.entries(guides)) {
  assert.deepEqual(Object.keys(g.game), kinds, lang);
  for (const part of ['labels', 'turns', 'time', 'win', 'print']) assert.deepEqual(Object.keys(g[part]), Object.keys(en[part]), `${lang} ${part}`);
  for (const f of ['brief', 'aim', 'steps', 'points', 'end', 'teacher']) {
    // Every activity has its own words: nothing general is repeated for all of them.
    const all = kinds.map(k => JSON.stringify(g.game[k][f])); assert.ok(all.every(x => x && x.length > 12), `${lang} ${f}`);
    if (['brief', 'aim', 'steps'].includes(f)) assert.equal(new Set(all).size, 46, `${lang}: two activities have the same ${f}`);
  }
  for (const k of kinds) { assert.ok(g.game[k].steps.length >= 3, `${lang} ${k}`); assert.equal(words(g.game[k]), words(en.game[k]), `${lang} ${k}: names of buttons`); assert.deepEqual(Object.keys(g.game[k]), Object.keys(en.game[k]), `${lang} ${k}`); }
  if (lang !== 'en') for (const k of kinds) assert.notEqual(g.game[k].brief, en.game[k].brief);
}
console.log('PASS 46 activities have their own instructions in three languages');

const TURNS = {match: 'match', doctrine: 'match', prophecy: 'match', wordsearch: 'search', bingo: 'bingo', crossword: 'cross', escape: 'lock', drill: 'drill', quizshow: 'board', ...Object.fromEntries(['situations', 'discussion', 'gospel', 'peer', 'treasure'].map(k => [k, 'talk']))};
// The numbers of cards on Easy, Medium and Hard that the instructions name.
const COUNTS = {match: [1, 2, 2], crossword: [1, 2, 2], escape: [3, 5, 5], secret: [3, 4, 5], timeline: [3, 3, 3], prophecy: [2, 2, 2], doctrine: [2, 2, 2], progressive: [6, 9, 9], trivia: [5, 10, 10]};
const browser = await chromium.launch(launchOptions), errors = [], faults = [], app = fileURL(root);
const open = async (lang, size = {width: 1280, height: 720}) => { const p = await browser.newPage({viewport: size}); p.on('pageerror', e => errors.push(e.message)); await p.addInitScript(l => { localStorage.setItem('be-lang', l); }, lang); await p.goto(app + '#/teach/children'); return p; };
const games = async (p, age) => { await p.evaluate(h => { location.hash = h; }, `#/teach/children/${age}/games`); await p.locator(`#view .mh[data-age=${age}] [data-game]`).first().waitFor(); return p.$$eval('#view [data-game]', l => l.map(b => b.dataset.game)); };
const plain = s => s.replace(/\s+/g, ' ').trim();
try {
  let seen = 0;
  // In every language, for every age and activity: the short words before the start, and the whole text behind the button.
  await Promise.all(['en', 'tl', 'ceb'].map(async (lang, i) => {
    const p = await open(lang, [{width: 1280, height: 720}, {width: 360, height: 640}, {width: 844, height: 390}][i]), g = guides[lang];
    for (const age of ['LE', 'BA', 'RT']) {
      const list = await games(p, age); assert.equal(list.length, age === 'LE' ? 32 : 46);
      for (const kind of list) {
        const got = await p.evaluate(async kind => {
          document.querySelector(`#view [data-game="${kind}"]`).click(); const box = document.querySelector('#game-stage'), one = q => box.querySelector(q), brief = one('[data-brief]').textContent;
          document.getAnimations().forEach(a => { try { a.finish(); } catch { /* endless */ } }); const play = one('.gs-play'), fits = play.scrollHeight <= play.clientHeight + 1 && play.scrollWidth <= play.clientWidth + 1, small = parseFloat(getComputedStyle(one('[data-brief]')).fontSize), b = one('[data-act=how]').getBoundingClientRect();
          one('[data-act=how]').click(); const panel = one('.gs-panel'), r = panel.getBoundingClientRect(), out = {brief, fits, small, button: [b.width, b.height, b.right <= innerWidth], heads: [...panel.querySelectorAll('h3')].map(x => x.textContent), steps: [...panel.querySelectorAll('ol li')].map(x => x.textContent), text: panel.textContent, inside: r.top >= 0 && r.bottom <= innerHeight + 1 && panel.scrollWidth <= panel.clientWidth + 1, back: !!panel.querySelector('[data-act=close]')};
          one('[data-act=close]').click(); out.closed = one('[data-over]').hidden && !!one('.gs-setup'); one('[data-act=exit]').click(); return out;
        }, kind);
        seen++; const x = g.game[kind], bad = s => faults.push(`${lang} ${age} ${kind}: ${s}`), short = age === 'LE' ? x.young : x.brief;
        if (plain(got.brief).slice(0, 25) !== plain(short.replace(/\{.*/, '')).slice(0, 25)) bad(`before the start: ${got.brief}`);
        if (!got.fits) bad('the first screen does not fit'); if (got.small < 11) bad(`letters of ${got.small} px`); if (got.button[0] < 40 || got.button[1] < 39 || !got.button[2]) bad(`button ${got.button}`);
        const want = [age === 'LE' && 'young', 'aim', 'steps', 'points', 'turns', 'time', 'end', 'teacher', x.need && 'need'].filter(Boolean).map(k => g.labels[k]);
        if (got.heads.join() !== want.join()) bad(`parts: ${got.heads}`); if (got.steps.length !== x.steps.length) bad('steps are missing');
        if (/[{}]|undefined|NaN/.test(got.text)) bad(`a button has no name: ${got.text.match(/.{20}[{}].{10}/)?.[0]}`); if (!got.inside || !got.back || !got.closed) bad('the panel');
      }
    }
    await p.close();
  }));
  assert.deepEqual(faults.slice(0, 15), []); console.log(`PASS ${seen} times: short words before the start and the button with all of them`);

  // Played for real, two teams: points and turns are as the instructions say.
  const jobs = kinds.slice(), play = async () => {
    const p = await open('en'); await games(p, 'BA');
    for (let kind; (kind = jobs.shift());) {
      const bad = s => faults.push(`${kind}: ${s}`), g = en.game[kind], family = TURNS[kind] || 'card';
      await p.locator(`#view [data-game="${kind}"]`).click(); await p.keyboard.press('h'); const told = await p.locator('.gs-panel').textContent(); await p.keyboard.press('Escape');
      if (!told.includes(en.turns[family].split('{')[0])) bad(`another rule of turns than ${family}`);
      await start(p, {teams: 2, level: 1}); const first = (await cards(p))[0], from = await turn(p); if (await finish(p, true) === 'cross') await p.evaluate(items => { // each clue with its number of letters names one word; its first empty box is ready after a tap
        for (const li of document.querySelectorAll('.gs-play [data-clue-of]')) {
          const word = items.find(x => li.textContent.includes(x.clue)).word.toUpperCase().replace(/[^\p{L}]/gu, ''); li.click();
          [...document.querySelectorAll('.gs-play [data-cell].on')].forEach((x, i) => { x.value = word[i]; });
        }
        document.querySelector('.gs-play [data-check]').click();
      }, first.items);
      const total = (await scores(p)).reduce((a, b) => a + b, 0), want = first.kind === 'match' ? first.pairs.length : first.kind === 'search' ? total : first.kind === 'board' ? total : 1;
      if (total !== want || total < 1) bad(`${total} points for the first card, not ${want}`);
      if (['card', 'talk', 'lock'].includes(family)) { await p.locator('.gs-play [data-act=next]').click(); if (await turn(p) !== 1 - from) bad('the next team does not play'); }
      if (family === 'drill' && await turn(p) !== -1) bad('a team has the turn');
      await leave(p);
      if (COUNTS[kind]) for (const level of [1, 2, 3]) { await p.locator(`#view [data-game="${kind}"]`).click(); await start(p, {level}); const n = (await cards(p)).length; if (n !== COUNTS[kind][level - 1]) bad(`${n} cards on level ${level}`); if (kind !== 'timeline' && kind !== 'match' && !g.end.includes(String(n))) bad(`the text does not say ${n}`); await leave(p); }
    }
    await p.close();
  };
  await Promise.all([play(), play(), play()]);
  assert.deepEqual(faults, []); console.log('PASS points, turns and numbers of cards as the instructions say');

  // The clock stops while the instructions are read, the card stays the same, and the clock goes on afterwards.
  const p = await open('en'); await games(p, 'BA'); await p.locator('#view [data-game="trivia"]').click(); await start(p, {seconds: 15});
  const left = () => p.locator('[data-time] span').textContent().then(Number), ask = await p.locator('.gs-ask').textContent();
  await p.locator('[data-act=how]').click(); const at = await left(); await p.waitForTimeout(2300); assert.equal(await left(), at); assert.equal(await p.locator('.gs-play').isVisible(), false);
  await p.locator('.gs-panel [data-act=close]').click(); assert.equal(await p.locator('.gs-ask').textContent(), ask); await p.waitForFunction(n => +document.querySelector('[data-time] span').textContent < n, at);
  // A game that has a clock at first says so; the others say that there is none.
  await leave(p);
  for (const kind of kinds) { await p.locator(`#view [data-game="${kind}"]`).click(); const s = +await p.locator('[name=seconds]').inputValue(); await p.keyboard.press('h'); const text = await p.locator('.gs-panel').textContent(); assert.equal(/No time limit/.test(text), s === 0, kind); if (s) assert.ok(text.includes(s === 60 ? '1 minute' : '2 minutes'), kind); await p.keyboard.press('Escape'); await leave(p); }
  await p.close(); assert.deepEqual(errors, []);
  console.log('PASS the clock waits while the instructions are read');

  // The header holds all its buttons with four teams and the clock, at every width (v256: the new button pushed the last one out at 1024).
  const wide = [];
  await Promise.all(['en', 'tl', 'ceb'].map(async lang => {
    const p = await open(lang);
    for (const kind of await games(p, 'RT')) {
      await p.locator(`#view [data-game="${kind}"]`).click(); await start(p, {teams: 4, seconds: 300});
      for (const w of [320, 360, 480, 600, 601, 641, 768, 900, 961, 1024, 1101, 1251, 1366]) {
        await p.setViewportSize({width: w, height: 768});
        const over = await p.evaluate(() => Math.max(...[...document.querySelectorAll('.gs-top button')].map(b => b.getBoundingClientRect().right - innerWidth))); if (over > 0) wide.push(`${lang} ${kind} ${w}: ${Math.round(over)} px`);
      }
      await p.setViewportSize({width: 1280, height: 720}); await leave(p);
    }
    await p.close();
  }));
  assert.deepEqual(wide, []); console.log('PASS the header holds its buttons at every width');
} finally { await browser.close(); }
