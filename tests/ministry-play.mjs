// Shared by the ministry's browser tests: opens an activity on the game stage, plays its cards, and checks its layout.
export const HOME = '#/teach/children';
export const SIZES = {'1024x640': [1024, 640], '1280x720': [1280, 720], '1920x1080': [1920, 1080], 'phone': [390, 844], 'phone, turned': [844, 390], 'small phone': [360, 640]};
export const THEMES = ['classic', 'olive', 'navy', 'burgundy', 'white'];

// In the page: what overlaps, is cut off, breaks a word, or lies outside the screen.
export const look = game => {
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const name = e => `${e.className?.baseVal ?? e.className} "${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30)}"`, box = document.querySelector(game ? '#game-stage' : '.mh'), faults = [];
  document.getAnimations().forEach(a => { try { a.finish(); } catch { /* endless */ } });
  const things = [...box.querySelectorAll('button, a:not(.ref), select, input:not([type=radio]):not([data-cell]), .gs-ask, .gs-why, .gs-team, .gs-order ol, .gs-who label, .gs-scroll, .gs-shelf, .gs-bubble, .gs-clues li, .gs-prompt, .gs-notes, .gs-call, .gs-label, .gs-code, .gs-clue-list, .gs-door, .gs-climb, .gs-tree .t')].filter(shown).filter(e => !e.closest('[data-offline], article, .gs-banner, .gs-cross .gs-letters'));
  const at = things.map(e => e.getBoundingClientRect());
  things.forEach((a, i) => things.slice(i + 1).forEach((b, k) => {
    if (a.contains(b) || b.contains(a) || a.closest('.mh-lesson') && a.closest('.mh-lesson') === b.closest('.mh-lesson')) return;
    if ([a, b].some(e => e.closest('.mh-nav'))) return; // it stays at the top while the page moves under it
    const p = at[i], q = at[i + 1 + k]; if (p.right - q.left > 1.5 && q.right - p.left > 1.5 && p.bottom - q.top > 1.5 && q.bottom - p.top > 1.5) faults.push(`${name(a)} / ${name(b)}: overlap`);
  }));
  things.forEach((e, i) => { const r = at[i]; if (r.left < -1 || r.right > innerWidth + 1 || game && (r.top < -1 || r.bottom > innerHeight + 1)) faults.push(`${name(e)}: outside the screen`); if (e.matches('button, a') && e.scrollWidth > e.clientWidth + 2) faults.push(`${name(e)}: its words do not fit`); });
  if (document.documentElement.scrollWidth > innerWidth + 1) faults.push('the page scrolls sideways');
  // A word may not be broken in two: "TRU E".
  for (const e of box.querySelectorAll('[data-fit], .mh-game b, .mh-age b, .mh-level span, .gs-team h2')) { if (!shown(e) || getComputedStyle(e).display === 'inline') continue; const old = e.style.cssText, high = e.getBoundingClientRect().height; e.style.cssText += ';overflow-wrap:normal!important'; if (e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().height < high - 2) faults.push(`${name(e)}: a word is broken`); e.style.cssText = old; }
  if (game) {
    const p = box.querySelector('.gs-play'); if (p.scrollHeight > p.clientHeight + 1 && !p.contains(document.activeElement?.closest('input'))) faults.push(`the game scrolls (${p.scrollHeight} in ${p.clientHeight})`);
    // Letters that nobody can read are a fault too. The words of a verse are tapped like a line of text.
    for (const e of p.querySelectorAll('[data-fit]')) if (shown(e) && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 11) { faults.push(`${name(e)}: letters of ${parseFloat(getComputedStyle(e).fontSize).toFixed(1)} px`); break; }
    for (const e of p.querySelectorAll('button')) if (shown(e) && !e.disabled && !e.closest('.gs-search')) { const r = e.getBoundingClientRect(); if (e.closest('.gs-words') ? r.height < 27 : e.matches('.gs-piece') ? r.height < 33 : Math.min(r.width, r.height) < 37) { faults.push(`${name(e)}: a button of ${r.width.toFixed(0)}×${r.height.toFixed(0)}`); break; } }
  }
  return faults;
};

// The cards of a round, as the builders made them: the test knows the answers from here, never from the screen.
export const record = () => { if (globalThis.__kept) return; globalThis.__kept = true; const all = FOTGames.builders(); for (const k of Object.keys(all)) { const make = all[k]; all[k] = async c => { const cards = await make(c); (globalThis.__made ||= []).push({ kind: k, cards, c }); return cards; }; } };

// Makes chance the same in every run (mulberry32): for addInitScript, before the page's own scripts.
export const seeded = seed => { let a = seed >>> 0; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

export const start = async (p, {teams = 1, seconds, level} = {}) => {
  await p.waitForSelector('.gs-setup'); await p.evaluate(record);
  await p.click(`.gs-who label:has(input[value="${teams}"])`); await p.waitForSelector(`.gs-who input[value="${teams}"]:checked`, {state: 'attached'});
  if (seconds !== undefined) await p.selectOption('[name=seconds]', String(seconds));
  if (level) await p.selectOption('[name=level]', String(level));
  await p.evaluate(() => { const box = document.querySelector('#game-stage'), log = window.__presses = []; for (const k of ['pointerdown', 'pointerup', 'click']) box.addEventListener(k, e => { const r = box.querySelector('[data-act=start]')?.getBoundingClientRect(); log.push([k, Math.round(performance.now()), Math.round(e.clientX), Math.round(e.clientY), e.target.tagName + '.' + e.target.className, r && [r.left, r.top, r.width, r.height].map(Math.round).join()]); }, true); });
  await p.click('.gs-play [data-act=start]');
  // Start can read 37 books of the Bible first. On a slow computer they came 16 to 33 seconds later (Windows, 2027-01-02). The app gives
  // each file a minute (STALL_MS in js/core.js), then says so: the same here. From then on the game has the usual time to begin.
  await p.waitForFunction(() => document.querySelector('.gs-play:not(:has(form)):not(:empty)') || !Object.keys(onTheWay).length, null, {timeout: 62000}).catch(() => {});
  await p.waitForSelector('.gs-play:not(:has(form)):not(:empty)').catch(async e => {
    const seen = () => p.evaluate(() => ({at: Math.round(performance.now()), made: (window.__made || []).length, fonts: document.fonts.status, note: document.querySelector('.gs-play [role=alert]')?.textContent, waiting: Object.keys(onTheWay), presses: __presses}));
    const first = await seen(), late = await p.waitForFunction(() => document.querySelector('.gs-play:not(:has(form)):not(:empty)') || document.querySelector('.gs-play [role=alert]')?.textContent, null, {timeout: 75000}).then(() => 'later', () => 'never');
    throw new Error(`${e.message}; what the page saw: ${JSON.stringify(first)}; it went on ${late}: ${JSON.stringify(await seen())}`);
  });
  await p.evaluate(() => document.querySelector('.gs-banner')?.remove());
};
export const open = async (p, age, kind, options = {}, lesson = '') => { await p.at(`${HOME}/${age}/games${lesson ? `/${lesson}` : ''}`); await p.click(`[data-game="${kind}"]`); await start(p, options); };
// From the Activities Center that is on the screen: open an activity and start it; and leave it again.
export const play = async (p, kind, options) => { await p.locator(`#view [data-game="${kind}"]`).click(); await start(p, options); };
export const leave = async p => { await p.locator('#game-stage [data-act=exit]').click(); const sure = p.locator('#game-stage .gs-over [data-act=leave]'); if (await sure.count()) await sure.click(); await p.locator('#game-stage').waitFor({state: 'detached'}); };
export const cards = p => p.evaluate(() => JSON.parse(JSON.stringify(__made.at(-1).cards)));
export const scores = p => p.$$eval('[data-score]', l => l.map(b => +b.textContent));
export const turn = p => p.$$eval('.gs-team', l => l.findIndex(x => x.classList.contains('on')));

// Finishes the card on the screen. right: the correct way, or the wrong way where the game knows one.
export const finish = (p, right = true) => p.evaluate(async right => {
  const $ = q => document.querySelector(`#game-stage .gs-play ${q}`), $$ = q => [...document.querySelectorAll(`#game-stage .gs-play ${q}`)], stage = document.querySelector('#game-stage');
  const kind = stage.dataset.card, count = (document.querySelector('.gs-count')?.textContent || '1 / 1').split('/').map(Number), pool = __made.flatMap(x => x.cards);
  const text = html => { const d = document.createElement('div'); d.innerHTML = html ?? ''; return d.textContent.replace(/\s+/g, ' ').trim(); }, all = () => text(stage.querySelector('.gs-play').innerHTML), has = x => x && all().includes(text(x));
  const pickChoice = (list, attr) => {
    const words = $$(`[${attr}]`).map(b => b.querySelector('[data-fit]').textContent), m = list.find(m => m.choices?.join('|') === words.join('|') && [m.ask, m.quote, m.before, m.story, ...(m.clues || []).slice(0, 1), ...(m.shelf || [])].filter(Boolean).every(has));
    if (!m) throw new Error(`no such card: ${words} in ${all().slice(0, 200)}`); return m;
  };
  if (kind === 'choice') { const m = pickChoice(pool, 'data-pick'); $$('[data-pick]')[right ? m.correct : (m.correct + 1) % m.choices.length].click(); }
  else if (kind === 'lock') { const m = pickChoice(pool, 'data-lock'), b = $$('[data-lock]'); if (!right) b[(m.correct + 1) % b.length].click(); b[m.correct].click(); }
  else if (kind === 'order') { const m = pool.find(m => m.pieces && [...m.pieces].sort().join('|') === $$('[data-piece] span').map(x => x.textContent).sort().join('|')); if (!right) $$('[data-piece]').find(b => b.querySelector('span').textContent !== m.pieces[0]).click(); for (const x of m.pieces) $$('[data-piece]').find(b => b.querySelector('span').textContent === x).click(); }
  else if (kind === 'match') { const n = $$('[data-side="0"]').length; for (let i = 0; i < n; i++) { const a = $$('[data-side="0"]:not(:disabled)')[0]; a.click(); if (!right && !i && n > 1) { $$('[data-side="1"]').find(b => b.dataset.pair !== a.dataset.pair).click(); } $(`[data-side="1"][data-pair="${a.dataset.pair}"]`).click(); } }
  else if (kind === 'hide') { while ($('[data-hide]')) $('[data-hide]').click(); $('[data-check]').click(); $(`[data-said="${+right}"]`).click(); }
  else if (kind === 'flash') { $('[data-flip]').click(); $(`[data-said="${+right}"]`).click(); }
  else if (kind === 'secret') { $('[data-letter]').click(); $('[data-flip]').click(); $(`[data-said="${+right}"]`).click(); }
  else if (kind === 'spot') { const words = $$('[data-word]').map(b => b.textContent), m = pool.find(m => m.words && m.words.map((x, i) => i === m.at ? m.wrong : x).join(' ') === words.join(' ')); $$('[data-word]')[right ? m.at : (m.at + 1) % m.words.length].click(); }
  else if (kind === 'drill') { $('[data-go]').click(); $('[data-check]').click(); $(right ? '[data-team="0"]' : '[data-team="-1"]').click(); }
  else if (kind === 'reveal') { if ($('[data-look]')) { $('[data-look]').click(); $('[data-start]').click(); } $(`[data-said="${+right}"]`).click(); }
  else if (kind === 'search') {
    const n = Math.sqrt($$('[data-at]').length), at = (y, x) => $(`[data-at="${y},${x}"]`), words = $$('[data-words] li').map(x => x.textContent);
    for (const word of words) for (let k = 0, done = false; k < 2 * n * n && !done; k++) { const down = k >= n * n, y = Math.floor((k % (n * n)) / n), x = k % n, cells = [...word].map((_, i) => down ? at(y + i, x) : at(y, x + i)); if (cells.every(Boolean) && cells.map(b => b.textContent).join('') === word) { cells[0].click(); cells.at(-1).click(); done = true; } }
  }
  else if (kind === 'cross') { const m = pool.find(m => m.items); globalThis.__cross = m; if (!right) $('[data-check]').click(); return 'cross'; }
  else if (kind === 'bingo') { const m = pool.findLast(m => m.terms); for (let i = 0; i < 60 && $('[data-next-clue]'); i++) { const say = $('[data-call]').textContent, x = m.terms.find(x => x.meaning === say), b = $$('[data-bingo]').find(b => (b.querySelector('img')?.alt || b.textContent) === x.word); b.click(); } }
  else if (kind === 'board') { while ($('[data-cell]:not(:disabled)')) { $('[data-cell]:not(:disabled)').click(); const m = pickChoice(pool.flatMap(x => x.columns || []).flat(), 'data-pick'); $$('[data-pick]')[right ? m.correct : (m.correct + 1) % m.choices.length].click(); $('[data-to-board]').click(); document.querySelector('.gs-banner')?.remove(); } }
  void count; return kind;
}, right);
