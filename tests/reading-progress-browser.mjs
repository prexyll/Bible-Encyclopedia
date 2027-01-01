// Daily Bible Reading (v261) as a reader uses it: the front page, the Bible reader, catching up, the calendars, settings,
// backup and restart, in three languages and five themes, on a computer and a phone; and the language list.
//   node tests/reading-progress-browser.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, devices, root, output, fileURL, launchOptions, chooseLanguage } from './browser-support.mjs';
fs.mkdirSync(output, { recursive: true });
const browser = await chromium.launch(launchOptions), app = fileURL(root), ok = text => console.log('PASS', text), errors = [];
const computer = { width: 1366, height: 768 }, phone = { width: 360, height: 740 };
async function open(hash, { viewport = computer, lang = 'en', theme = 'classic', day = '2027-03-10', saved, device } = {}) {
  const small = viewport.width < 700, context = await browser.newContext({ viewport, isMobile: small, hasTouch: small, reducedMotion: 'reduce', acceptDownloads: true, ...device });
  const page = await context.newPage();
  // Saved from a small file of the app, not from an init script: Chromium can lose what is written while a page is being made.
  await page.goto(app.replace('index.html', 'README.md')); await page.evaluate(([l, th, s]) => { localStorage.setItem('be-lang', l); localStorage.setItem('be-theme', th); if (s) localStorage.setItem('fot-reading', s); }, [lang, theme, saved]); page.on('pageerror', e => errors.push(e.stack)); await page.clock.setFixedTime(new Date(day + 'T09:00:00')); await page.goto(app + hash); return { context, page };
}
const go = async (page, hash, wait) => { await page.evaluate(h => { location.hash = h; }, hash); await page.locator(wait).first().waitFor(); };
const own = JSON.stringify({ v: 1, mode: 'own', year: 2027, start: '2027-03-01', from: '2027-03-01', done: { 1: [1, 2, 3], 2: [1] }, past: {} });

async function daily() {
  const { page, context } = await open('');
  const card = page.locator('#home-reading'); await card.locator('.rp-list li').first().waitFor();
  assert.deepEqual(await card.locator('.rp-list a').allTextContents(), ['Matthew 26', 'Matthew 27', 'Matthew 28']);
  assert.ok(await page.evaluate(() => { const [hero, next] = document.querySelector('.home').children; return hero.classList.contains('hhero') && next.id === 'home-reading' && next.getBoundingClientRect().top < innerHeight; }), 'the first feature, in sight at once');
  assert.equal(await page.evaluate(() => typeof ReadingSchedule), 'undefined', 'the calendar is not loaded for the front page');
  // Start today: 10 March 2027 is Day 1, a Wednesday, and still begins with Genesis 1-3 (owner, 2027-01-01).
  await card.getByRole('link', { name: 'Choose your starting date' }).click(); await page.locator('[data-do=today]').click(); await page.locator('#rc-say', { hasText: 'Saved' }).waitFor();
  await page.locator('#nav a[href="#/home"]').click(); await card.locator('.rp-list a', { hasText: 'Genesis 1' }).first().waitFor(); assert.match(await card.innerText(), /Wednesday, March 10, 2027 · Law · Day 1 of 364/);
  await card.locator('.rp-list a').first().click(); await page.locator('#v6').waitFor();
  assert.equal(await page.evaluate(() => location.hash), '#/bible/1/1', 'the real Bible reader');
  assert.equal(await page.evaluate(() => localStorage.getItem('fot-reading').includes('"done":{}')), true, 'opening a chapter marks nothing');
  const end = page.locator('.rp-end'); assert.match(await end.innerText(), /Mark as Read[\s\S]*Next Scheduled Reading: Genesis 2[\s\S]*Return to Reading Plan/);
  await end.getByRole('button', { name: 'Mark as Read' }).click(); assert.match(await end.innerText(), /Genesis 1 · ✓ Read[\s\S]*Mark as Unread/); assert.match(await page.locator('.rp-top').innerText(), /1 of 3 read/);
  await end.getByRole('button', { name: 'Mark as Unread' }).click(); assert.match(await page.locator('.rp-top').innerText(), /0 of 3 read/); await end.getByRole('button', { name: 'Mark as Read' }).click();
  await end.getByRole('link', { name: /Next Scheduled Reading/ }).click(); await page.locator('#v12').waitFor(); assert.equal(await page.evaluate(() => location.hash), '#/bible/1/2');
  await page.locator('.rp-end [data-rp]').click(); await page.locator('.rp-end').getByRole('link', { name: /Genesis 3/ }).click(); await page.locator('.rp-end', { hasText: 'Genesis 3' }).waitFor();
  await page.locator('.rp-end [data-rp]').click(); assert.match(await page.locator('.rp-end').innerText(), /Next Scheduled Reading: Joshua 1 \(March 11\)/, 'then the reading of the next day');
  // Another Bible in the reader keeps the plan; another chapter has no plan buttons; opening it again after a reload has them.
  await page.locator('[data-ed=ADB]').click(); await page.locator('.rp-end', { hasText: 'Mark as Unread' }).waitFor(); assert.equal(await page.locator('.rp-top').count(), 1);
  await page.reload(); await page.locator('.rp-end').waitFor(); assert.equal(await page.locator('[data-ed=ADB]').getAttribute('aria-pressed'), 'true', 'the chosen Bible is kept');
  await go(page, '#/bible/43/3', '#v16'); assert.equal(await page.locator('.rp-top, .rp-end').count(), 0);
  await page.goBack(); await page.locator('.rp-end').getByRole('link', { name: 'Return to Reading Plan' }).click(); await page.locator('#reading-day').waitFor(); assert.match(await page.locator('#reading-day').innerText(), /Completed/);
  await context.close(); ok('front page, reader, marks, next reading and the chosen Bible');
}
async function schedule() {
  const { page, context } = await open('#/reading/missed', { saved: own });
  await page.locator('.rc-late').first().waitFor(); assert.equal(await page.locator('.rc-late').count(), 8); assert.match(await page.locator('.rc-late').first().innerText(), /Tuesday, March 2, 2027[\s\S]*Partly completed · 4 chapters left/);
  await page.locator('.rc-late').first().getByRole('button', { name: 'Mark all as Read', exact: true }).click(); assert.equal(await page.locator('.rc-late').count(), 7, 'one caught up');
  await go(page, '#/reading/month', '.rc-month'); const state = d => page.locator(`.rc-month a[href="#/reading/2027-03-${d}"]`).getAttribute('class');
  assert.deepEqual(await Promise.all(['01', '02', '03', '10', '11'].map(state)), ['rc is-done', 'rc is-done', 'rc is-missed', 'rc is-today', 'rc is-next']);
  await page.locator('.rc-month a[href="#/reading/2027-03-03"]').click(); await page.locator('#reading-day', { hasText: 'Missed' }).waitFor(); await page.locator('#reading-day [data-rp$=":1:1"]').click(); assert.match(await page.locator('#reading-week .reading-day-selected').innerText(), /Partly completed/);
  await go(page, '#/reading/year', '.rc-year'); assert.equal(await page.locator('.rc-year section').count(), 12); assert.equal(await page.locator('.rc-year a[href="#/reading/2028-02-27"]').count(), 1, 'over the new year');
  // Progress in two windows of the app stays the same.
  const second = await context.newPage(); await second.clock.setFixedTime(new Date('2027-03-10T09:00:00')); await second.goto(app + '#/reading/2027-03-04'); await second.locator('#reading-day [data-rp]').first().click();
  await page.waitForFunction(() => document.querySelector('.rc-year a[href="#/reading/2027-03-04"]').classList.contains('is-part')); await second.close();
  // A changed date keeps the marks; a restart asks first.
  await go(page, '#/reading/settings', '#rc-start'); const read = () => page.evaluate(() => ReadingPlan.totals().read), before = await read();
  await page.locator('#rc-start').fill('2027-02-01'); await page.locator('[data-do=save]').click(); await page.locator('#rc-say', { hasText: 'kept' }).waitFor(); assert.equal(await read(), before); assert.match(await page.locator('#reading-part').innerText(), /Began: Monday, February 1, 2027\s+Expected completion: Sunday, January 30, 2028/);
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-do=backup]').click()]), file = await download.path(); assert.match(download.suggestedFilename(), /^FOT-reading-progress-2027-03-10\.json$/);
  await page.locator('[data-do=restart]').click(); await page.locator('.rc-ask').waitFor(); assert.equal(await read(), before, 'nothing goes before the answer'); await page.locator('.rc-ask [data-do=cancel]').click(); assert.equal(await read(), before);
  await page.locator('[data-do=restart]').click(); await page.locator('[data-do=clear]').click(); assert.equal(await read(), 0);
  await page.locator('.rc-file input').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') }); await page.locator('#rc-say', { hasText: 'Nothing was changed' }).waitFor();
  await page.locator('.rc-file input').setInputFiles(file); await page.locator('.rc-ask').waitFor(); assert.equal(await read(), 0); await page.locator('[data-do=restore]').click(); assert.equal(await read(), before, 'the backup is back');
  // January 1 calendar: everything read stays.
  await page.locator('[name=rc-mode][value=year]').check(); await page.locator('[data-do=save]').click(); assert.equal(await read(), before); assert.match(await page.locator('#reading-part').innerText(), /Began: Friday, January 1, 2027/);
  await context.close(); ok('missed readings, month, year, two windows, new date, backup, restore and restart');
}
// The correction of 1 January 2027: what a reader of v263 had saved, the eight approved days, catch-up days, midnight and time zones.
const isaiah = JSON.stringify({ v: 1, mode: 'year', year: 2027, start: '', from: '2027-01-01', done: { 5: [1, 2, 3, 4, 5, 6] }, past: {} });
const WEEK = [['Law', 'Genesis 1–3'], ['History', 'Joshua 1–5'], ['Psalms', 'Psalms 1–2'], ['Poetry', 'Job 1–2'], ['Prophecy', 'Isaiah 1–6'], ['Gospels', 'Matthew 1–2'], ['Epistles', 'Romans 1–2'], ['Law', 'Genesis 4–7']];
async function newYear() {
  const { page, context } = await open('', { day: '2027-01-01', saved: isaiah }), card = page.locator('#home-reading'); await card.locator('.rp-list li').first().waitFor();
  assert.deepEqual(await card.locator('.rp-list a').allTextContents(), ['Genesis 1', 'Genesis 2', 'Genesis 3']); assert.equal(await card.locator('.rp-list li.is').count(), 0, 'Genesis is not marked'); assert.match(await card.innerText(), /Friday, January 1, 2027 · Law[\s\S]*6 of 1189 chapters/);
  assert.equal(await page.evaluate(() => localStorage.getItem('fot-reading')), isaiah, 'opening the new version rewrites nothing');
  const names = ['Friday', 'Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  for (const [i, [kind, label]] of WEEK.entries()) {
    await go(page, `#/reading/2027-01-0${i + 1}`, '#reading-day .reading-assignment'); await page.locator('#reading-day', { hasText: `January ${i + 1}, 2027` }).waitFor(); const text = await page.locator('#reading-day').innerText();
    assert.ok(text.startsWith(`${kind} · Week ${i < 7 ? 1 : 2}`) && text.includes(label) && text.includes(names[i] + ', January'), text); if (label === 'Isaiah 1–6') assert.match(text, /✓ Completed/);
  }
  await go(page, '#/reading/2027-01-05', '#reading-week .reading-day-selected'); await page.locator('#reading-week h2', { hasText: 'Week 1 · January 1 – January 7' }).waitFor();
  assert.deepEqual(await page.locator('.reading-day-card strong').allTextContents(), WEEK.slice(0, 7).map(([kind], i) => `${names[i]} · ${kind}`)); await page.screenshot({ path: path.join(output, 'reading-2027-week.png'), fullPage: true });
  await go(page, '#/reading/month', '.rc-month'); assert.match(await page.locator('.rc-month a[href="#/reading/2027-01-05"]').getAttribute('class'), /is-done/); await page.screenshot({ path: path.join(output, 'reading-2027-month.png') });
  // The last day of the year has no new reading: nothing to mark, and a friendly line instead.
  for (const day of ['2027-12-31', '2028-12-30', '2028-12-31']) {
    const end = await open('', { day, saved: isaiah.replaceAll('2027', day.slice(0, 4)) }); await end.page.locator('#home-reading', { hasText: 'Catch-up and review day' }).waitFor(); assert.equal(await end.page.locator('#home-reading [data-rp]').count(), 0); assert.match(await end.page.locator('#home-reading').innerText(), /Missed readings: 363/);
    await go(end.page, '#/reading', '#reading-day h2'); await end.page.locator('#reading-day', { hasText: 'The 364 readings of the year' }).waitFor(); assert.equal(await end.page.locator('#reading-open, #reading-day [data-rp]').count(), 0); await end.context.close();
  }
  await context.close();
  // Before, on and after midnight by the clock of the place where the reader is.
  for (const timezoneId of ['Asia/Riyadh', 'Asia/Manila', 'America/Los_Angeles', 'Pacific/Kiritimati', 'Europe/London']) {
    const context = await browser.newContext({ timezoneId, viewport: computer }), page = await context.newPage(); page.on('pageerror', e => errors.push(e.stack));
    await page.goto(app.replace('index.html', 'README.md')); await page.evaluate(s => { localStorage.setItem('be-lang', 'en'); localStorage.setItem('fot-reading', s); }, isaiah);
    const local = (d, h, m) => page.evaluate(([d, h, m]) => new Date(2027, 0, d, h, m).getTime(), [d, h, m]);
    await page.clock.setFixedTime(await local(1, 0, 0)); await page.goto(app); const first = page.locator('#home-reading .rp-list a').first(); await first.waitFor(); assert.equal(await first.textContent(), 'Genesis 1', timezoneId + ' 00:00');
    await page.clock.setFixedTime(await local(1, 23, 59)); await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); assert.equal(await first.textContent(), 'Genesis 1', timezoneId + ' 23:59');
    await page.clock.setFixedTime(await local(2, 0, 1)); await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await page.locator('#home-reading .rp-list a', { hasText: 'Joshua 1' }).waitFor(); assert.match(await page.locator('#home-reading').innerText(), /Saturday, January 2, 2027 · History/);
    await context.close();
  }
  ok('1 January 2027: approved readings, Isaiah kept, catch-up days, midnight in five time zones');
}
// The first week, a catch-up day and the 52-week list in every language and every theme, on a computer and a phone.
async function corrected() {
  const THEMES = ['classic', 'white', 'olive', 'burgundy', 'navy'];
  await Promise.all(THEMES.map(async (theme, i) => { for (const viewport of [computer, phone]) for (const lang of ['en', 'tl', 'ceb']) {
    const { page, context } = await open('', { day: '2027-01-01', saved: isaiah, lang, theme, viewport }); await page.locator('#home-reading .rp-list li').first().waitFor();
    const fits = async name => assert.ok(await page.evaluate(() => { const v = document.querySelector('#view'); return v.scrollWidth <= v.clientWidth + 1; }), `${name} ${theme} ${lang} ${viewport.width}`), shot = name => page.screenshot({ path: path.join(output, `fix-${name}-${theme}-${lang}-${viewport.width}.png`) });
    assert.equal(await page.locator('#home-reading .rp-list a').count(), 3); assert.match(await page.locator('#home-reading .rp-list a').first().getAttribute('href'), /bible\/1\/1$/); await fits('home'); await page.locator('#home-reading').scrollIntoViewIfNeeded(); await shot('home');
    await go(page, '#/reading', '#reading-week .reading-day-card'); assert.equal(await page.locator('.reading-day-card').count(), 7); await page.locator('#reading-all-weeks').click(); assert.equal(await page.locator('.reading-week-list p').count(), 364); await fits('day'); await shot('day');
    await go(page, '#/reading/2027-12-31', '#reading-day h2'); await page.locator('#reading-day', { hasText: '364' }).waitFor(); await fits('catch-up'); const words = await page.locator('#reading-day').innerText(); if (lang !== 'en') assert.doesNotMatch(words, /Catch-up|readings|Friday|December/); if (i === 0) await shot('catchup');
    await go(page, '#/reading/settings', '#rc-start'); assert.match(await page.locator('#reading-part').innerText(), /Genesis 1–3[\s\S]*Genesis 1–3/); await context.close();
  } }));
  ok('the corrected plan in 3 languages, 5 themes, computer and phone');
}
// Every part in each language and theme: nothing outside the screen, targets large enough, no English left on the page.
async function looks() {
  const THEMES = ['classic', 'white', 'olive', 'burgundy', 'navy'];
  await Promise.all([['en', phone], ['tl', phone], ['ceb', phone], ['ceb', computer], ['tl', { width: 844, height: 390 }]].map(async ([lang, viewport], i) => {
    const { page, context } = await open('', { viewport, lang, theme: THEMES[i], saved: own });
    for (const [name, hash, wait] of [['home', '#/home', '#home-reading .rp-list li'], ['day', '#/reading', '#reading-week .reading-day-card'], ['month', '#/reading/month', '.rc-month'], ['year', '#/reading/year', '.rc-year'], ['missed', '#/reading/missed', '.rc-late'], ['settings', '#/reading/settings', '#rc-start']]) {
      await go(page, hash, wait); await page.waitForFunction(h => currentPage === h, hash);
      const bad = await page.evaluate(() => {
        const out = [], box = document.querySelector('#home-reading') || document.querySelector('.reading-calendar'), view = document.querySelector('#view');
        if (view.scrollWidth > view.clientWidth + 1) out.push('wider than the screen');
        for (const x of box.querySelectorAll('a,button,select,input:not([type=file],[type=radio],[type=checkbox])')) { const r = x.getBoundingClientRect(); if (!r.width) continue; if (r.right > innerWidth + 1 || r.left < -1) out.push('outside: ' + x.textContent); if (r.height < 40 && !x.closest('p,h3,.reading-day-card')) out.push('small: ' + x.textContent + r.height); if (x.scrollWidth > x.clientWidth + 2 && !x.closest('.rc-month')) out.push('cut: ' + x.textContent); }
        return out;
      });
      assert.deepEqual(bad, [], `${name} ${lang} ${viewport.width}`); assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), THEMES[i]);
      // The words can be read in this theme: 4.5 to 1 or better, measured on what is really drawn behind them.
      const pale = await page.evaluate(() => {
        const rgb = c => (c.match(/[\d.]+/g) || []).map(Number), lum = c => { const [r, g, b] = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
        const behind = e => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length === 3 || c[3] === 1) return c; } return [255, 255, 255]; }, out = new Set();
        for (const e of document.querySelectorAll(':is(#home-reading, .reading-calendar) *, #langs button, #lang-word, #lang-list')) { if (!e.getClientRects().length || ![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && e.id !== 'lang-list') continue; let o = 1; for (let p = e; p; p = p.parentElement) o *= +getComputedStyle(p).opacity; const bg = behind(e), fg = rgb(getComputedStyle(e).color).slice(0, 3).map((v, i) => v * o + bg[i] * (1 - o)), [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x), ratio = (a + .05) / (b + .05); if (ratio < 4.5) out.add(`${e.tagName}.${e.className} "${e.textContent.trim().slice(0, 20)}" ${ratio.toFixed(1)}`); }
        return [...out].slice(0, 6);
      });
      assert.deepEqual(pale, [], `${name} in ${THEMES[i]}`);
      const words = await page.locator(name === 'home' ? '#home-reading' : '.reading-calendar').innerText().then(x => x.replace(/^52 Week Bible Reading Plan ©.*$/m, '')); // the credit line stays as its owner wrote it
      if (lang !== 'en') assert.doesNotMatch(words, /Mark as|Missed|Completed|Reading Plan|Overall|starting date|Sunday|January|Epistles/, `${name} in ${lang}`);
      if (i < 4) await page.screenshot({ path: path.join(output, `reading-${name}-${lang}-${viewport.width}.png`) });
    }
    await context.close();
  }));
  ok('all parts: 3 languages, 5 themes, phone upright and sideways, computer');
}
// Header, then the banner, then the reading, then the rest: on every screen and theme, for the eye and for the keyboard (v261 put the reading above the banner on phones; owner, 2026-12-31).
async function order() {
  const THEMES = ['classic', 'white', 'olive', 'burgundy', 'navy'], SIZES = [[320, 568], [390, 844], [430, 932], [700, 900], [701, 900], [768, 1024], [1024, 768], [844, 390], [1366, 768], [1920, 1080]];
  await Promise.all(THEMES.map(async (theme, i) => {
    const { page, context } = await open('', { theme, lang: ['en', 'tl', 'ceb'][i % 3], saved: own }); await page.locator('#home-reading .rp-list li').first().waitFor();
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      const seen = await page.evaluate(() => { const box = e => e.getBoundingClientRect(), parts = [...document.querySelector('.home').children], shown = [...parts].sort((a, b) => box(a).top - box(b).top), bars = ['#langs', '#q'].map(q => document.querySelector(q)).filter(e => e && e.getClientRects().length);
        return { names: shown.slice(0, 2).map(e => e.id || e.classList[0]), same: shown.every((e, i) => e === parts[i]), over: parts.slice(1).some((e, i) => box(e).top < box(parts[i]).bottom - 1), bars: bars.length, header: bars.every(e => box(e).bottom <= box(parts[0]).top + 1), wide: document.documentElement.scrollWidth > innerWidth + 1 }; });
      assert.deepEqual(seen, { names: ['hhero', 'home-reading'], same: true, over: false, bars: 2, header: true, wide: false }, `${theme} ${width}x${height}`);
    }
    await context.close();
  }));
  ok('front page order: header, banner, daily reading, the rest; 10 sizes in 5 themes');
}
// English, Tagalog, Bisaya (Cebuano): buttons where there is room, a list on small screens, the same codes inside.
async function languages() {
  // The globe and the word "Language" stand beside the choice at every size, in every language and theme, and cover nothing.
  const wide = { width: 1920, height: 1000 }, THEMES = ['classic', 'white', 'olive', 'burgundy', 'navy'];
  await Promise.all([[320, 640], [360, 740], [430, 932], [768, 1024], [844, 390], [1366, 768], [1920, 1000]].map(async ([width, height], i) => {
    const { page, context } = await open('#/about', { viewport: { width, height }, theme: THEMES[i % 5] }); await page.locator('#view h1').waitFor();
    for (const lang of ['en', 'tl', 'ceb']) for (const theme of THEMES) {
      await chooseLanguage(page, lang); await page.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
      const seen = await page.evaluate(() => {
        const word = document.querySelector('#lang-word'), globe = word.querySelector('svg').getBoundingClientRect(), box = e => e.getBoundingClientRect(), all = [...document.querySelectorAll('#top :is(a, button, input, select, label)')].filter(e => e.getClientRects().length && !e.closest('#theme-menu')), over = [];
        for (const a of all) { const r = box(a); if (r.left < 0 || r.right > innerWidth - (a.id ? 4 : -1)) over.push('outside ' + (a.id || a.textContent)); for (const b of all) if (a !== b && !a.contains(b) && !b.contains(a)) { const s = box(b); if (Math.min(r.right, s.right) - Math.max(r.left, s.left) > 1.5 && Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 1.5) over.push(`${a.id || a.textContent} on ${b.id || b.textContent}`); } }
        const point = box(word); return { text: word.textContent, cut: word.scrollWidth > word.clientWidth + 1, globe: globe.width >= 16 && globe.height >= 16, over, free: word.contains(document.elementFromPoint(point.x + point.width / 2, point.y + point.height / 2)) };
      });
      assert.deepEqual(seen, { text: 'Language', cut: false, globe: true, over: [], free: true }, `${width} ${lang} ${theme}`);
    }
    await context.close();
  }));
  for (const viewport of [wide, computer, phone]) {
    const { page, context } = await open('#/reading', { viewport, saved: own }); await page.locator('#reading-day h2').waitFor(); const before = await page.evaluate(() => localStorage.getItem('fot-reading'));
    const small = viewport !== wide; assert.equal(await page.locator('#lang-list').isVisible(), small); assert.equal(await page.locator('#langs button').first().isVisible(), !small);
    assert.deepEqual(await page.locator(small ? '#lang-list option' : '#langs button').allTextContents(), ['English', 'Tagalog', 'Bisaya (Cebuano)']);
    await chooseLanguage(page, 'ceb'); await page.locator('#reading-day h2', { hasText: 'Mga Salmo' }).waitFor();
    assert.equal(await page.evaluate(() => localStorage.getItem('be-lang')), 'ceb', 'the code inside is the same'); assert.equal(await page.evaluate(() => localStorage.getItem('fot-reading')), before, 'progress is not touched');
    assert.equal(small ? await page.locator('#lang-list').inputValue() : await page.locator('#langs [aria-pressed=true]').textContent(), small ? 'ceb' : 'Bisaya (Cebuano)');
    await page.reload(); await page.locator('#reading-day h2', { hasText: 'Mga Salmo' }).waitFor(); await go(page, '#/bible/43/3', '#v16'); assert.equal(await page.locator('#v16 [lang=ceb]').count(), 1);
    await context.close();
  }
  ok('full language names: globe and label at 7 sizes, buttons where there is room, else a list, remembered');
}
// On a phone one tap opens the list and one choice closes it for good (v262). v261 replaced the list while the phone was closing it and gave the new one the focus,
// and the phone opened it again. The phone's own list cannot be seen here, so everything that opens one is counted: focus given by the app, showPicker, a new list.
async function once() {
  const THEMES = ['classic', 'white', 'olive', 'burgundy', 'navy'];
  await Promise.all(['Pixel 7', 'iPhone 14', 'iPhone SE', 'iPad Mini', 'Galaxy S9+'].map(async (name, i) => {
    const { defaultBrowserType, ...device } = devices[name], { page, context } = await open('#/bible/43/3', { device, theme: THEMES[i], saved: own }); await page.locator('#v16').waitFor();
    await page.evaluate(() => {
      window.seen = { opened: 0, change: 0, drawn: 0, list: document.querySelector('#lang-list') };
      for (const type of ['focus', 'showPicker', 'click']) { const was = HTMLSelectElement.prototype[type]; HTMLSelectElement.prototype[type] = function (...a) { if (this.id === 'lang-list') seen.opened++; return type === 'showPicker' ? undefined : was.apply(this, a); }; }
      document.addEventListener('change', () => seen.change++, true); new MutationObserver(l => { seen.drawn += l.length; }).observe(document.querySelector('#langs'), { childList: true, subtree: true });
    });
    const plan = await page.evaluate(() => localStorage.getItem('fot-reading'));
    for (const lang of ['tl', 'ceb', 'en', 'ceb', 'tl', 'en']) {
      await page.evaluate(() => Object.assign(seen, { opened: 0, change: 0, drawn: 0 }));
      await page.locator('#lang-list').selectOption(lang); await page.waitForTimeout(500); await page.locator('#v16').waitFor();
      assert.deepEqual(await page.evaluate(() => ({ opened: seen.opened, change: seen.change, drawn: seen.drawn, same: seen.list === document.querySelector('#lang-list'), value: seen.list.value, lang: localStorage.getItem('be-lang'), shown: document.documentElement.lang, hash: location.hash, theme: document.documentElement.dataset.theme, plan: localStorage.getItem('fot-reading') })),
        { opened: 0, change: 1, drawn: 0, same: true, value: lang, lang, shown: lang === 'tl' ? 'fil' : lang, hash: '#/bible/43/3', theme: THEMES[i], plan }, `${name} ${lang}`);
    }
    await page.evaluate(() => { seen.opened = 0; }); await page.locator('#lang-word').tap(); await page.waitForTimeout(350); assert.equal(await page.evaluate(() => seen.opened), 1, name + ': the globe and the word open the list once');
    await page.locator('#lang-list').selectOption('tl'); await page.reload(); await page.locator('#v16').waitFor(); assert.equal(await page.locator('#lang-list').inputValue(), 'tl', 'remembered');
    await context.close();
  }));
  // With a keyboard on a computer the list, or the button, keeps the focus after a choice.
  for (const [viewport, part, key] of [[computer, '#lang-list', 't'], [{ width: 1920, height: 1000 }, '#langs [data-lang=tl]', 'Enter']]) {
    const { page, context } = await open('#/about', { viewport }); await page.locator('#view h1').waitFor(); await page.locator(part).focus(); await page.keyboard.press(key);
    await page.locator('#nav a', { hasText: 'Simula' }).waitFor(); assert.ok(await page.locator(part).evaluate(e => e === document.activeElement), part); assert.equal(await page.locator('#langs [aria-pressed=true]').getAttribute('data-lang'), 'tl'); await context.close();
  }
  ok('language list: one choice is enough on 5 phones and tablets, nothing opens it again, focus kept with a keyboard');
}
try { await Promise.all([daily(), schedule(), newYear(), corrected(), looks(), order(), languages(), once()]); assert.deepEqual(errors, []); } finally { await browser.close(); }
