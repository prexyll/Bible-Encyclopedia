// The Timeline's prophets and kings, its icons and the information popup (v257; owner request 2026-12-29).
// Regression (v255): once lessons 103 to 129 had loaded, tapping most Bible books on the Timeline opened nothing.
// Run:  node tests/timeline-people-browser.mjs      (from file://, offline)
import assert from 'node:assert/strict';
import { chromium, launchOptions, root, fileURL, frame } from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions), THEMES = ['classic', 'olive', 'navy', 'burgundy', 'white'];
const open = async (width, height, { lang = 'en', theme = 'classic' } = {}) => {
  const phone = width < 1000, context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce', offline: true });
  await context.addInitScript(([lang, theme]) => { if (location.protocol === 'file:') { localStorage.setItem('be-lang', lang); localStorage.setItem('be-theme', theme); } }, [lang, theme]);
  const page = await context.newPage();
  await page.goto(app + '#/time');
  await page.locator('#chart .who').first().waitFor({ state: 'attached' });
  await frame(page);
  return { context, page };
};
// Opens anything of the Timeline through the app's own click handling.
const show = async (page, act) => {
  await page.evaluate(act => { openPanel(`<button class="btn" data-act="${act}">open</button>`); document.querySelector('#pbody button').click(); }, act);
  await page.locator('#pbody h2').waitFor({ timeout: 3000 });
  await page.evaluate(() => Promise.all(document.querySelector('#panel').getAnimations().map(a => a.finished))); // it slides in first
};
const title = page => page.locator('#pbody h2').first().innerText();

try {
  // ---------- The chart is seen first; the prophets and kings load after it ----------
  // Loaded together with it, they made a slow computer (6x) wait 2.3 seconds for the chart, not 1.5.
  {
    const page = await browser.newPage();
    await page.addInitScript(() => { const look = () => { if (document.querySelector('#chart .arc')) window.firstSeen = laterReady(['timelinePeople']); else requestAnimationFrame(look); }; requestAnimationFrame(look); });
    await page.goto(app + '#/time');
    await page.waitForFunction(() => window.firstSeen !== undefined);
    assert.equal(await page.evaluate(() => window.firstSeen), false, 'the new rows hold up the first drawing');
    await page.locator('#chart .who').first().waitFor({ state: 'attached' });
    // Left at once, the Timeline loads nothing more.
    await page.evaluate(() => { sessionStorage.clear(); }); await page.goto('about:blank'); await page.goto(app + '#/time');
    await page.locator('#chart .arc').first().waitFor({ state: 'attached' });
    await page.evaluate(() => { location.hash = '#/about'; }); await page.waitForTimeout(1500);
    assert.equal(await page.evaluate(() => laterReady(['timelinePeople'])), false, 'it still loaded after the page was left');
    await page.close();
  }

  // ---------- Out of sight the rows are light; near, by scroll or by keyboard, every name is there ----------
  // All names drawn out of sight made a slow computer about a quarter slower at leaving the Timeline and opening a popup.
  {
    const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' }), page = await context.newPage();
    page.on('pageerror', e => { throw e; });
    await page.goto(app + '#/time'); await page.locator('#chart .who').first().waitFor({ state: 'attached' });
    const names = () => page.locator('#chart .who').count(), top = v => page.evaluate(v => { document.querySelector('#rows').scrollTop = v; }, v);
    const filled = () => page.waitForFunction(() => document.querySelectorAll('#chart .who.people').length > 40);
    assert.ok(await names() <= 4, 'names drawn out of sight: ' + await names());
    await top(1000); await filled(); assert.ok(await page.locator('#chart .who.kings').count() > 25);
    await top(0); await page.waitForFunction(() => document.querySelectorAll('#chart .who').length <= 4);
    // Tab from the last thing before the row: the row fills and the name keeps the focus.
    await page.evaluate(() => { const all = [...document.querySelectorAll('#chart [tabindex="0"]')]; all[all.findIndex(x => x.matches('.who')) - 1].focus({ preventScroll: true }); });
    await page.keyboard.press('Tab'); await filled(); await frame(page);
    const at = () => page.evaluate(() => document.activeElement.dataset.act);
    const first = await at(); assert.match(first, /^who:/);
    await page.keyboard.press('Tab'); await frame(page);
    assert.match(await at(), /^who:/); assert.notEqual(await at(), first);
    await page.keyboard.press('Enter'); await page.locator('#pbody h2').waitFor();
    await context.close();
  }

  // ---------- The rows can be switched off, and stay off ----------
  // A plain page: with a start-up script (addInitScript) that uses localStorage, Chromium loses the saved settings of a
  // file:// page in one of three reloads, also on a page without the app.
  {
    const context = await browser.newContext({ viewport: { width: 1366, height: 800 }, reducedMotion: 'reduce' }), page = await context.newPage();
    page.on('pageerror', e => { throw e; });
    await page.goto(app + '#/time'); await page.locator('#chart .who').first().waitFor({ state: 'attached' });
    await page.locator('#layb').click();
    for (const row of ['people', 'kings']) await page.locator(`#layers input[value="${row}"]`).uncheck();
    await frame(page);
    assert.equal(await page.locator('#chart .who').count(), 0);
    await page.reload(); await page.locator('#chart .chap').first().waitFor({ state: 'attached' });
    assert.equal(await page.locator('#layers input[value="people"]').isChecked(), false);
    await page.waitForTimeout(1500);
    assert.equal(await page.locator('#chart .who').count(), 0);
    await context.close();
  }

  // ---------- Four switches of their own: Events, Bible Books, Prophets and Kings (owner, 2026-12-30) ----------
  {
    const context = await browser.newContext({ viewport: { width: 1366, height: 800 }, reducedMotion: 'reduce' }), page = await context.newPage();
    page.on('pageerror', e => { throw e; });
    await page.goto(app + '#/time'); await page.locator('#chart .who').first().waitFor({ state: 'attached' });
    const boxes = () => page.locator('#layers input').evaluateAll(all => Object.fromEntries(all.map(x => [x.value, x.checked])));
    const four = ['ev', 'bk', 'people', 'kings'], seen = () => page.evaluate(() => { const n = kind => document.querySelectorAll(`#chart .ti[d="${TL_ICON[kind]}"]`).length > 0; return { ev: n('ev'), bk: n('book'), people: n('people'), kings: n('kings') }; });
    const set = async (value, on) => { await page.locator(`#layers input[value="${value}"]`).setChecked(on); await frame(page); await frame(page); };
    const rowsDown = v => page.evaluate(v => { document.querySelector('#rows').scrollTop = v; }, v);
    await page.locator('#layb').click();
    const first = await boxes(); for (const k of four) assert.equal(first[k], true, k + ' is on for a new reader');
    assert.deepEqual(await page.locator('#layers [role=group]').first().locator('label').allInnerTexts(), ['Events', 'Bible Books', 'Prophets', 'Kings']);
    // Every one of the 16 combinations shows exactly the kinds that are on.
    for (let mix = 0; mix < 16; mix++) {
      const want = Object.fromEntries(four.map((k, i) => [k, !!(mix >> i & 1)]));
      for (const k of four) await set(k, want[k]);
      await rowsDown(1200); await page.waitForTimeout(60); const low = await seen(); await rowsDown(0); await page.waitForTimeout(60); const top = await seen();
      assert.deepEqual(Object.fromEntries(four.map(k => [k, low[k] || top[k]])), want);
      assert.ok(await page.locator('#chart .chap').count() > 0, 'the story parts stay');
    }
    // The choice is remembered, and one kind alone comes back alone.
    for (const k of four) await set(k, k === 'kings');
    await page.reload(); await page.locator('#chart .who').first().waitFor({ state: 'attached' });
    assert.deepEqual(Object.entries(await boxes()).filter(([k, on]) => four.includes(k) && on).map(x => x[0]), ['kings']);
    // A row that needs a kind switches it on, so what is ticked is always seen.
    await page.locator('#layb').click(); await set('bible', false); await set('bk', true); assert.equal((await boxes()).bible, true);
    await set('world', true); assert.equal((await boxes()).ev, true);
    await page.locator('#zr').click(); await frame(page); for (const k of four) assert.equal((await boxes())[k], true, 'Reset switches on ' + k);
    // A returning reader who saved a choice before these rows existed sees all four.
    await page.evaluate(() => localStorage.setItem('be-off2', '["world","spirit"]')); await page.reload(); await page.locator('#chart .who').first().waitFor({ state: 'attached' });
    const back = await boxes(); for (const k of four) assert.equal(back[k], true, k + ' for a returning reader'); assert.equal(back.world, false);
    await context.close();
  }

  // ---------- Every Bible book opens, before and after the later lessons have loaded ----------
  {
    const { context, page } = await open(1366, 800);
    await page.evaluate(() => new Promise(done => { if (laterReady(['curriculum'])) return done(); loadLater(['curriculum']).then(done); }));
    const closed = await page.evaluate(() => {
      const bad = [];
      for (let i = 0; i < 66; i++) {
        openPanel(`<button data-act="book:${i}">open</button>`);
        document.querySelector('#pbody button').click();
        if (!document.querySelector('#pbody h2')) bad.push(BOOK_DATES[i][0]);
      }
      return bad;
    });
    assert.deepEqual(closed, [], 'these books open nothing on the Timeline');

    // ---------- One icon for each kind of thing, and the legend that explains them ----------
    const icons = await page.evaluate(() => Object.keys(TL_ICON).map(kind => [kind, document.querySelectorAll(`#chart .ti[d="${TL_ICON[kind]}"]`).length]));
    assert.deepEqual(icons.map(x => x[0]), ['ev', 'people', 'book', 'kings']);
    for (const [kind, n] of icons) assert.ok(n > 0, 'no icon on the chart for ' + kind);
    await page.locator('#pclose').click();
    await page.locator('#keyb').click();
    await page.locator('.tlkey').waitFor();
    const legend = await page.evaluate(() => { const box = document.querySelector('.tlkey'); return { text: box.innerText, shapes: Object.values(TL_ICON).map(d => box.querySelectorAll(`path[d="${d}"]`).length) }; });
    assert.ok(legend.shapes.every(n => n === 1), 'the legend shows each icon once: ' + legend.shapes);
    for (const words of ['A prophet or servant of God', 'A king or ruler']) assert.ok(legend.text.includes(words), words);
    await context.close();
  }

  // ---------- A prophet: years, how they are known, kings, others of that time, books, events, Scripture ----------
  {
    const { context, page } = await open(1366, 800);
    await show(page, 'who:isaiah');
    assert.match(await title(page), /Isaiah/);
    const text = await page.locator('#pbody').innerText();
    for (const part of ['740', 'How the years are known', 'Kings and rulers of that time', 'Hezekiah', 'Others at the same time', 'Micah', 'Bible books', 'Scripture']) assert.ok(text.includes(part), 'Isaiah: ' + part);
    await page.locator('#pbody [data-act="who:hezekiah"]').click();
    assert.match(await title(page), /Hezekiah/);
    await page.locator('#pback').click(); // panels opened from a panel keep their own way back
    assert.match(await title(page), /Isaiah/);
    // Job has no date in Scripture: the app says so and shows no year.
    await show(page, 'who:job');
    assert.match(await page.locator('#pbody').innerText(), /No date given|gives no date/);
    await context.close();
  }

  // ---------- The popup on phones: about 80% of the screen, the page still seen, one X, its own scrolling ----------
  for (const [name, width, height] of [['portrait', 390, 844], ['small portrait', 360, 640], ['landscape', 844, 390], ['tablet', 768, 1024]]) {
    const { context, page } = await open(width, height);
    await show(page, 'book:0');
    const at = await page.evaluate(() => {
      const panel = document.querySelector('#panel'), r = panel.getBoundingClientRect(), x = document.querySelector('#pclose').getBoundingClientRect(), top = document.querySelector('#top').getBoundingClientRect().bottom;
      const body = document.querySelector('#pbody');
      return { share: (Math.min(r.bottom, innerHeight) - Math.max(0, r.top)) / innerHeight, above: r.top - top, beside: r.left, closers: [...panel.querySelectorAll('button')].filter(b => b.getClientRects().length && /^(×|✕|✖)$/.test(b.textContent.trim()) || b.id === 'pclose').length,
        x: [x.width, x.height, innerWidth - x.right], scrolls: /auto|scroll/.test(getComputedStyle(body).overflowY), hit: document.elementFromPoint(x.left + x.width / 2, x.top + x.height / 2)?.closest('#pclose') !== null };
    });
    const where = name + ': ' + JSON.stringify(at);
    // About 80%. The header stays free and a strip of the page is always seen, so a very small phone gives a little less.
    assert.ok(at.share >= (height < 700 && name !== 'landscape' ? .68 : .74) && at.share <= .85, where);
    assert.ok(name === 'landscape' ? at.beside > 200 : at.above >= 40, 'part of the page stays visible, ' + where);
    assert.ok(at.closers === 1 && at.hit && at.x[0] >= 40 && at.x[1] >= 40 && at.x[2] < 40, 'one clear X on the right, ' + where);
    assert.ok(at.scrolls, 'it scrolls inside, ' + where);
    // The last line can be reached.
    await page.evaluate(() => { const panel = document.querySelector('#panel'); for (const e of [panel, ...panel.querySelectorAll('*')]) e.scrollTop = 1e6; });
    assert.ok(await page.evaluate(() => { const last = [...document.querySelectorAll('#pbody > *')].filter(e => e.getClientRects().length).at(-1); return last.getBoundingClientRect().bottom <= innerHeight + 1; }), name + ': the end is cut off');
    await page.locator('#pclose').tap();
    assert.equal(await page.locator('#panel').isVisible(), false, name);
    await context.close();
    console.log(`${name}: popup ${Math.round(at.share * 100)}% of the screen`);
  }

  // ---------- Five themes and three languages ----------
  for (const [i, theme] of THEMES.entries()) {
    const lang = ['en', 'tl', 'ceb'][i % 3], { context, page } = await open(i % 2 ? 390 : 1366, 844, { lang, theme });
    await show(page, 'who:elijah');
    const look = await page.evaluate(() => { const c = e => getComputedStyle(document.querySelector(e)); return { wide: document.documentElement.scrollWidth - innerWidth, ink: c('#pbody h2').color, paper: c('#panel').backgroundColor, text: document.querySelector('#pbody').innerText }; });
    assert.ok(look.wide <= 1 && look.ink !== look.paper, theme + ": " + JSON.stringify({...look, text: ""}));
    if (lang !== 'en') for (const english of ['How the years are known', 'Kings and rulers of that time', 'Others at the same time']) assert.ok(!look.text.includes(english), `${lang}: ${english}`);
    await context.close();
  }
  console.log('PASS: 66 books open, four icons and their legend, prophets and kings, popups on phones and tablets, five themes, three languages.');
} finally { await browser.close(); }
