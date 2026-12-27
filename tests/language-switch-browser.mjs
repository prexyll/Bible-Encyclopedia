// EN / TL / CEB: every affected page shows the Bible of the chosen language, from file://.
// Run: node tests/language-switch-browser.mjs   (needs Chrome; screenshots go to screenshots/)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { launch, REPO } from './cdp-support.mjs';

// The running version, so the check holds after every release.
const VERSION = fs.readFileSync(path.join(REPO, 'sw.js'), 'utf8').match(/be-v(\d+)/)[1];
const out = path.join(REPO, 'screenshots');
fs.mkdirSync(out, { recursive: true });
const browser = await launch({ width: 1366, height: 768 });
const page = browser.page;
const LANGS = [['en', 'KJV', 'en', 'John'], ['tl', 'ADB', 'fil', 'Juan'], ['ceb', 'BUGNA', 'ceb', 'Juan']];
const PAGES = [
  '#/study/lesson/1', '#/study/theo/1', '#/study/gospel-roads/romans', '#/study/gospel-roads/three-standards',
  '#/study/lesson/five-things-to-know-to-be-saved', '#/study/lesson/daniel-9-seventy-weeks', '#/study/comparative/mormonism',
  '#/church-history', '#/bc-ad/1', '#/bible-history/1', '#/calendar-lessons/1', '#/links/43/3/16',
];
let checked = 0;
try {
  const run = code => page.eval(`(async()=>{
    const q = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const until = async fn => { for (let i = 0; i < 200; i++) { if (await fn()) return; await wait(50); } throw Error('timed out: ' + fn); };
    ${code}})()`);
  const open = async hash => { await page.goto(hash); };
  const press = lang => run(`q('#langs [data-lang="${lang}"]').click(); await wait(500)`);
  // Every verse block on the page, apart from ones kept in one Bible on purpose.
  const blocks = () => run(`await until(() => all('#view [data-verse]').every(d => d.children.length));
    return all('#view [data-verse]:not([data-ed])').map(d => { const p = d.querySelector('.vs'); return p ? [p.lang, p.getAttribute('translate')] : ['missing', d.textContent]; })`);
  const headings = () => run(`return all('#view h1, #view h2, #view h3, #view th, #view .meta').map(x => x.textContent).filter(x => /KJV/.test(x))`);

  await open('#/bible/43/3');
  for (const [lang, ed, tag, john] of LANGS) {
    await press(lang);
    await open('#/bible/43/3');
    const reader = await run(`await until(() => q('#v16')); const book = await loadBook('${ed}', 43);
      return { h1: q('#view h1').textContent, lang: q('#v16 span').lang, same: q('#v16 span').textContent.includes(book[2][15]),
        translate: q('#text').getAttribute('translate'), pressed: q('.ebar [aria-pressed=true]').dataset.ed, note: !!q('.ed-override'), version: document.documentElement.innerHTML.includes('?v=${VERSION}') }`);
    assert.deepEqual(reader, { h1: john + ' 3', lang: tag, same: true, translate: 'no', pressed: ed, note: false, version: true }, lang + ' reader');

    for (const hash of PAGES) {
      await open(hash);
      const found = await blocks();
      assert.ok(found.length || hash === '#/church-history', lang + ' ' + hash + ' has passages');
      for (const [l, t] of found) assert.deepEqual([l, t], [tag, 'no'], lang + ' ' + hash);
      checked += found.length;
      if (lang !== 'en') assert.deepEqual(await headings(), [], lang + ' ' + hash + ' says KJV in a heading');
    }

    // Church history passages appear after an event is chosen.
    await open('#/church-history');
    const event = await run(`const m = q('#view [data-event], #view .history-marker, #view .history-event'); if (!m) return null; m.dispatchEvent(new MouseEvent('click', { bubbles: true })); await wait(600);
      return all('#view [data-verse] .vs').map(p => p.lang)`);
    if (event) for (const l of event) assert.equal(l, tag, lang + ' church history event');

    // Gospel chronology panel.
    await open('#/gospel');
    const panel = await run(`await until(() => q('[data-gospel-event]')); q('[data-gospel-event]').click(); await until(() => q('#pbody [data-verse] .vs')); return [...new Set(all('#pbody [data-verse] .vs').map(p => p.lang))]`);
    assert.deepEqual(panel, [tag], lang + ' gospel panel');

    // Verse panel and link names.
    await open('#/bible/43/3');
    const verse = await run(`await until(() => q('#v16')); q('#v16').click(); await until(() => q('#pbody [data-verse] .vs')); return [q('#pbody h2').textContent, q('#pbody .vs').lang]`);
    assert.deepEqual(verse, [john + ' 3:16', tag], lang + ' verse panel');
    await run(`q('#pclose').click()`);

    // 52-week reading.
    await open('#/reading/2026-12-23');
    const reading = await run(`await until(() => q('#reading-open')); q('#reading-open').click(); await until(() => q('#reading-scripture .vs')); return q('#reading-scripture .vs').lang`);
    assert.equal(reading, tag, lang + ' reading calendar');

    // The testimony stays King James, and says so.
    await open('#/about');
    const testimony = await run(`await until(() => all('#about-prexyll [data-verse]').every(d => d.querySelector('.vs')));
      return { langs: [...new Set(all('#about-prexyll .vs').map(p => p.lang))], tags: [...new Set(all('#about-prexyll .ed-tag').map(p => p.textContent))], version: q('#fot-version').textContent }`);
    assert.deepEqual(testimony, { langs: ['en'], tags: lang === 'en' ? [] : ['King James (English)'], version: 'v' + VERSION }, lang + ' testimony');

    // Strong's word page starts in the language's Bible (KJV+ for English).
    await open('#/words/G26');
    const words = await run(`await until(() => q('.wv-current p') && q('.wv-current p').textContent); return q('.wv-modes [aria-pressed=true]').dataset.mode`);
    assert.equal(words, { en: 'plus', tl: 'adb', ceb: 'bugna' }[lang], lang + ' word page');
  }

  // A choice in the reader is clear, stays while moving, and has a way back.
  await press('tl');
  await open('#/bible/43/3');
  let state = await run(`await until(() => q('#v16')); q('.ebar [data-ed="KJV"]').click(); await until(() => q('.ed-override') && q('#v16'));
    return { h1: q('#view h1').textContent, lang: q('#v16 span').lang, note: q('.ed-override').textContent }`);
  assert.equal(state.h1, 'John 3'); assert.equal(state.lang, 'en');
  assert.match(state.note, /King James \(English\).*Ang Dating Biblia/);
  await page.shot(path.join(out, 'language-reader-override-desktop.png'));
  for (const [w, h, name] of [[375, 812, 'phone'], [812, 375, 'phone-landscape']]) {
    await page.size(w, h, true); await open('#/bible/43/3'); await run(`await until(() => q('.ed-override'))`);
    assert.ok(await run(`return document.documentElement.scrollWidth <= innerWidth + 1`), name + ' has no sideways scroll');
    await page.shot(path.join(out, `language-reader-override-${name}.png`));
  }
  await page.size(1366, 768);
  await open('#/bible/43/4');
  assert.equal(await run(`await until(() => q('#v16')); return q('#v16 span').lang`), 'en', 'choice stays on the next chapter');
  state = await run(`q('#use-top').click(); await until(() => !q('.ed-override') && q('#v16') && q('#v16 span').lang === 'fil'); return q('#view h1').textContent`);
  assert.equal(state, 'Juan 4');
  await run(`q('#plus').click(); await until(() => q('.ed-override'))`);
  await press('tl');
  assert.ok(await run(`await until(() => q('#v16') && q('#v16 span').lang === 'fil'); return !q('.ed-override')`), 'pressing the language again ends the choice');

  // Search names the Bible its results come from.
  await open('#/search/grace');
  const search = await run(`await until(() => q('#hits li')); return [q('#bible-h').textContent, q('#hits p').lang, q('#hits a').textContent]`);
  assert.match(search[0], /King James/); assert.equal(search[1], 'en'); assert.match(search[2], /^[A-Za-z0-9 ]+ \d+:\d+$/);

  // Tagalog and Cebuano references are understood.
  const names = await run(`return ['Mga Romano 4:3', 'Mga Awit 12:6', 'Mga Gawa 17:11', 'II Kang Timoteo 2:15', 'Mga Taga-Roma 5:1', 'Salmo 23', 'Apocalipsis 1:1', 'Romans 4:3', 'Ps 12:6']
    .map(s => { const d = document.createElement('div'); d.innerHTML = linkify('Basahin: ' + s + '.'); return d.querySelector('a')?.textContent === s; })`);
  assert.deepEqual(names, names.map(() => true));

  // Teaching Mode follows its own language menu the same way.
  await press('en');
  await open('#/study/lesson/1');
  state = await run(`await until(() => q('#teach-enter')); q('#teach-enter').click(); await until(() => q('[data-teach-lang]')); const s = q('[data-teach-lang]'); s.value = 'ceb'; s.dispatchEvent(new Event('change', { bubbles: true }));
    await wait(1200); await until(() => q('#view [data-verse] .vs')); return [LANG, [...new Set(all('#view [data-verse] .vs').map(p => p.lang))]]`);
  assert.deepEqual(state, ['ceb', ['ceb']]);
  await page.shot(path.join(out, 'language-teaching-ceb.png'));
  await run(`const exit = q('[data-teach="exit"]'); if (!exit) throw Error('no Teaching Mode exit button'); exit.click(); await wait(800)`);

  // Presentation follows the language; a translation chosen there can be undone.
  await press('tl');
  await open('#/study/lesson/1');
  state = await run(`await until(() => q('#present-launch')); q('#present-launch').click(); await until(() => q('#presentation-count').textContent);
    const next = q('[data-present-next]'); for (let i = 0; i < 30 && q('#presentation-paper').dataset.kind !== 'verse'; i++) { next.click(); await wait(30); }
    return { edition: q('[data-present-edition]').value, back: q('[data-present-language]').hidden, title: q('.presentation-topic').textContent, translate: q('#presentation-paper').translate }`);
  assert.equal(state.edition, 'ADB'); assert.equal(state.back, true); assert.match(state.title, /ADB$/); assert.doesNotMatch(state.title, /John|Romans/); assert.equal(state.translate, false);
  state = await run(`const s = q('[data-present-edition]'); s.value = 'KJV'; s.dispatchEvent(new Event('change')); await until(() => / KJV$/.test(q('.presentation-topic')?.textContent));
    return [q('[data-present-language]').hidden, q('[data-present-language]').textContent]`);
  assert.deepEqual(state, [false, 'Gamitin ang Ang Dating Biblia']);
  await page.shot(path.join(out, 'language-presentation-override.png'));
  await run(`q('[data-present-language]').click(); await until(() => / ADB$/.test(q('.presentation-topic')?.textContent)); q('[data-present-close]').click()`);

  // Control Center Bible tab.
  await open('#/control');
  state = await run(`await until(() => q('.fot-editions button[aria-pressed=true]')); const first = q('.fot-editions button[aria-pressed=true]').textContent;
    [...q('.fot-editions').children].find(b => b.textContent === 'Cebuano').click(); await wait(600); const note = q('.fot-ed-note').textContent;
    q('.fot-ed-note button').click(); await wait(600); return [first, note.includes('Bugna'), q('.fot-ed-note').hidden, q('.fot-editions button[aria-pressed=true]').textContent]`);
  assert.deepEqual(state, ['Tagalog', true, true, 'Tagalog']);
  await run(`[...q('.fot-editions').children].find(b => b.textContent === 'KJV').click(); await wait(400)`);
  await press('ceb');
  await run(`await until(() => q('.fot-editions button[aria-pressed=true]')?.textContent === 'Cebuano')`);

  // Verses typed out inside a lesson's own words are protected from the browser's translator.
  await open('#/study/lesson/daniel-9-seventy-weeks');
  assert.equal(await run(`await until(() => q('#view .lpt p')); return all('#view p[translate="no"]').filter(p => p.textContent.includes('(KJV):')).length`), 2);

  // The color theme menu stays on the screen on narrow phones, where its button moves to the left.
  for (const width of [320, 360, 414]) {
    await page.size(width, 740, true); await open('#/bible/43/3');
    const box = await run(`await until(() => q('#theme-toggle')); if (q('#theme-menu').hidden) q('#theme-toggle').click(); await wait(100); const r = q('#theme-menu').getBoundingClientRect(); return [r.left, innerWidth - r.right]`);
    assert.ok(box[0] >= 0 && Math.abs(box[0] - box[1]) <= 2, width + ' theme menu is centred: ' + box);
  }
  await page.shot(path.join(out, 'language-theme-menu-phone.png'));
  await page.size(1366, 768);

  assert.deepEqual(browser.errors, []);
  console.log('Language switching: EN, TL and CEB passed;', checked, 'passage blocks checked');
} finally {
  await browser.close();
}
