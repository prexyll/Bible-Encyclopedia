// The front page (owner approved, 2026-12-27): words first, every link, honest numbers and verses, "Continue where
// you stopped", all sizes, themes and languages, offline, and staying on the reader's page through an update.
// Run:  node tests/home-browser.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {chromium, launchOptions, root, output, fileURL, serve} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions);
const open = async ({saved, viewport = {width: 1366, height: 800}, touch = false} = {}) => {
  const context = await browser.newContext({viewport, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce'});
  if (saved) await context.addInitScript(s => { if (location.protocol === 'file:' && !sessionStorage.seeded) { sessionStorage.seeded = 1; for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); } }, saved);
  return {context, page: await context.newPage()};
};
const front = page => page.locator('.home h1').waitFor();
// Pictures are made as they come near the screen: walk down the page, then every one must be there.
const pictures = async page => {
  for (let y = 0; y < 9000; y += 400) { await page.evaluate(y => { document.querySelector('#view').scrollTop = y; }, y); await page.waitForTimeout(20); }
  await page.waitForFunction(() => [...document.querySelectorAll('.home [data-art]')].every(x => x.querySelector('img')?.complete && x.querySelector('img').naturalWidth > 0), null, {timeout: 20000});
  await page.evaluate(() => { document.querySelector('#view').scrollTop = 0; });
};
// The app's letters come after the first page and move the text a few pixels. A place is measured only when they are there:
// on a busy computer they came late, and 600 pixels became 603.
const letters = page => page.waitForFunction(() => !document.documentElement.classList.contains('fot-font-pending') && ['400', '700'].every(w => document.fonts.check(`${w} 17px "FOT Sans"`)));
const top = page => page.locator('#view').evaluate(v => Math.round(v.scrollTop));

try {
  await fs.mkdir(output, {recursive: true});
  // ---------- Words and buttons first, pictures after, nothing to download for them ----------
  {
    const server = await serve(root), context = await browser.newContext({serviceWorkers: 'block'}), page = await context.newPage(), files = [];
    page.on('request', r => files.push(r.url()));
    await page.addInitScript(() => new MutationObserver((_, o) => {
      const img = document.querySelector('.home img');
      if (img) { window.atFirstPicture = {heading: !!document.querySelector('.home h1'), cards: document.querySelectorAll('.hcard').length, menu: document.querySelectorAll('#nav a').length}; o.disconnect(); }
    }).observe(document, {childList: true, subtree: true}));
    await page.goto(server.url);
    await front(page);
    await pictures(page);
    assert.deepEqual(await page.evaluate(() => [atFirstPicture.heading, atFirstPicture.cards, atFirstPicture.menu > 5]), [true, 27, true], 'text and menu are there before the first picture');
    assert.equal(files.filter(u => u.includes('js/home.js')).length, 1);
    assert.deepEqual(files.filter(u => /\.(png|jpe?g|webp|gif)(\?|$)/.test(u)), [], 'no picture files are downloaded');
    assert.equal(await page.title(), 'Foundation of Truth');
    // Coming back to the front page reuses what is already there: no file is asked for again and nothing is redrawn.
    await page.evaluate(() => { location.hash = '#/about'; });
    await page.locator('#fot-version').waitFor();
    await page.evaluate(() => { window.redrawn = 0; const draw = homeDrawing; homeDrawing = n => { redrawn++; return draw(n); }; });
    const asked = files.filter(u => /js\/(home|art|scenes|biblestory|dispensations)\.js/.test(u)).length;
    await page.locator('#nav a[href="#/home"]').click();
    await front(page);
    await pictures(page);
    assert.equal(await page.evaluate(() => redrawn), 0);
    assert.equal(files.filter(u => /js\/(home|art|scenes|biblestory|dispensations)\.js/.test(u)).length, asked);
    await context.close(); await server.close();
  }

  // ---------- What is on the page ----------
  {
    const {context, page} = await open();
    await page.goto(app);
    await front(page);
    assert.equal(await page.locator('.home h1').textContent(), 'Foundation of Truth');
    assert.match(await page.locator('.hhero').textContent(), /Biblical Truth — Rightly Divided.*Thy word is a lamp unto my feet.*Psalm 119:105 · King James Version/s);
    assert.deepEqual(await page.locator('.hbegin .hq').allTextContents(), ['New to the Bible?', 'Who is Jesus?', 'How can a person be saved?']);
    assert.deepEqual(await page.locator('.hgroup h2').allTextContents(), ['Explore the Bible', 'Discover Biblical Truth', 'Biblical History', 'Grow and Serve']);
    assert.doesNotMatch(await page.locator('.home').textContent(), /Children|Youth/i, 'hidden until it is ready');
    assert.equal(await page.locator('[data-continue]').count(), 0, 'nothing to continue for a new reader');
    // Home is the first menu button and it is lit.
    assert.equal(await page.locator('#nav a').first().getAttribute('href'), '#/home');
    assert.equal(await page.locator('#nav a[aria-current]').textContent(), 'Home');
    // The jump buttons go to their group.
    await page.locator('[data-go="h-grow"]').click();
    assert.ok(await page.locator('#h-grow').evaluate(x => Math.abs(x.getBoundingClientRect().top - document.querySelector('#view').getBoundingClientRect().top) < 40));
    await page.locator('[data-search]').click();
    assert.equal(await page.evaluate(() => document.activeElement.id), 'q');

    // Every card and every small link opens its page.
    const links = await page.locator('.home a[href]').evaluateAll(a => [...new Set(a.map(x => x.getAttribute('href')))]);
    assert.ok(links.length >= 34, links.length);
    for (const href of links) {
      await page.evaluate(() => { location.hash = '#/home'; });
      await front(page);
      await page.locator(`.home a[href="${href}"]`).first().click();
      await page.waitForFunction(h => location.hash === h && currentPage === h && !document.querySelector('.home') && !document.querySelector('#view .spinner') && document.querySelector('#view').textContent.trim().length > 30, href, {timeout: 30000})
        .catch(async e => { throw new Error(`${href} did not open: ${(await page.locator('#view').textContent()).slice(0, 200)}`, {cause: e}); });
      assert.doesNotMatch(await page.locator('#view').textContent(), /Could not open|could not be loaded/, href);
    }

    // The numbers on the cards are the numbers in the app.
    const counts = await page.evaluate(async () => {
      await loadLater(Object.keys(LATER));
      const module = n => FOT_HISTORICAL_STUDIES.filter(x => x.module === n).length;
      return {books: BIBLE_BOOKS.length, story: CH_ART.length, jesus: JESUS_LESSONS.length, roads: FOT_GOSPEL_ROADS.length, compare: FOT_COMPARATIVE.studies.length, bible: FOT_BIBLE_HISTORY_LESSONS.length,
        mission: module(12), philippines: module(13), bcad: FOT_BC_AD_LESSONS.length, tracts: PRINT_TRACTS.library.length, drawings: FOT_VISUALS.length};
    });
    assert.deepEqual(counts, {books: 66, story: 16, jesus: 52, roads: 7, compare: 14, bible: 14, mission: 12, philippines: 12, bcad: 9, tracts: 20, drawings: 78});

    // The Scripture words are exactly those of each Bible.
    const wrong = await page.evaluate(async () => {
      const bad = [];
      for (const [ref, texts] of Object.entries(HOME_VERSES)) {
        const [b, c, v] = ref.split('.').map(Number);
        for (const [i, ed] of ['KJV', 'ADB', 'BUGNA'].entries()) {
          const verse = (await loadBook(ed, b))[c - 1][v - 1].replace(/[\[\]¶]/g, '').trim();
          if (!verse.includes(texts[i].replace(/\.$/, ''))) bad.push(`${ed} ${ref}: ${verse}`);
        }
      }
      return bad;
    });
    assert.deepEqual(wrong, []);
    await context.close();
  }

  // ---------- Continue where you stopped ----------
  {
    const {context, page} = await open({viewport: {width: 390, height: 780}, touch: true});
    await page.goto(app + '#/bible/43/3'); // a link into the app is not stopped by the front page
    await page.locator('#v16').waitFor();
    assert.equal(await page.locator('.home').count(), 0);
    await letters(page);
    await page.locator('#view').evaluate(v => { v.scrollTop = 600; });
    const read = await top(page);
    assert.ok(read > 300);
    await page.locator('#nav a[href="#/home"]').click();
    await front(page);
    assert.equal(await page.locator('[data-continue] small').textContent(), 'John 3');
    // Menus are not places: Home, More and the study menu leave the saved place alone.
    for (const h of ['#/more', '#/study', '#/about', '#/home']) await page.evaluate(h => { location.hash = h; }, h);
    await front(page);
    await page.locator('[data-continue]').click();
    await page.locator('#v16').waitFor();
    await page.waitForFunction(y => Math.abs(document.querySelector('#view').scrollTop - y) < 3, read);
    // Closing the app and opening it again: the front page, then back to the same place.
    await page.goto('about:blank');
    await page.goto(app);
    await front(page);
    await letters(page);
    await page.locator('[data-continue]').click();
    await page.locator('#v16').waitFor();
    await page.waitForFunction(y => Math.abs(document.querySelector('#view').scrollTop - y) < 3, read);
    // Another kind of page, in another language.
    await page.evaluate(() => { location.hash = '#/study/lesson/jesus'; });
    await page.locator('#view h1').waitFor();
    await page.locator('#nav a[href="#/home"]').click();
    await front(page);
    assert.match(await page.locator('[data-continue] small').textContent(), /\S{3}/);
    await page.locator('#langs [data-lang="tl"], #langs button:text-is("TL")').first().click();
    await page.locator('.home', {hasText: 'Magpatuloy kung saan ka huminto'}).waitFor();
    await page.locator('[data-continue]').click();
    await page.waitForFunction(() => location.hash === '#/study/lesson/jesus');
    await context.close();
  }
  // An earlier version saved only the last chapter: that reader gets the button too.
  {
    const {context, page} = await open({saved: {'be-last': '{"b":1,"c":2}'}});
    await page.goto(app);
    await front(page);
    assert.equal(await page.locator('[data-continue] small').textContent(), 'Genesis 2');
    await context.close();
  }
  // A browser that will not save anything still opens every page.
  {
    const {context, page} = await open();
    await context.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
    await page.goto(app);
    await front(page);
    await page.locator('.hbegin a').first().click();
    await page.locator('#view h1').waitFor();
    await context.close();
  }

  // ---------- After an update the reader is on the same page ----------
  for (const [before, after] of [['#/time', '#/time'], ['#/home', ''], ['#/bible/43/3', '#/bible/43/3']]) {
    const {context, page} = await open();
    // What reloadHere() leaves behind; versions up to 241 saved "#/time" for an address with nothing after it.
    await context.addInitScript(h => { if (location.protocol === 'file:' && !sessionStorage.seeded) { sessionStorage.seeded = 1; sessionStorage.setItem('fot-place', JSON.stringify({hash: h, top: 0, visited: []})); } }, before);
    await page.goto(app);
    await page.waitForFunction(h => currentPage === (h || '#/home'), after);
    assert.equal(await page.evaluate(() => location.hash), after);
    await context.close();
  }

  // ---------- Computer, tablet and phone, upright and sideways, in every theme and language ----------
  const sizes = {computer: {width: 1366, height: 768}, tablet: {width: 820, height: 1180}, phone: {width: 360, height: 740}, sideways: {width: 844, height: 390}};
  for (const [size, viewport] of Object.entries(sizes)) {
    const {context, page} = await open({viewport, touch: size !== 'computer'});
    await page.goto(app);
    await front(page);
    for (const lang of ['en', 'tl', 'ceb']) {
      await page.locator(`#langs [data-lang="${lang}"], #langs button:text-is("${lang.toUpperCase()}")`).first().click();
      await page.waitForFunction(l => LANG === l && document.querySelector('.hbtns'), lang);
      for (const theme of ['classic', 'olive', 'navy', 'burgundy', 'white']) {
        await page.evaluate(t => { localStorage.setItem('be-theme', t); }, theme);
        await page.reload();
        await front(page);
        assert.equal(await page.evaluate(() => [localStorage.getItem('be-theme'), LANG].join()), `${theme},${lang}`);
        await page.locator('.hhero img').waitFor({state: 'attached'});
        const bad = await page.evaluate(() => {
          const out = [], v = document.querySelector('#view');
          if (v.scrollWidth > v.clientWidth + 1) out.push('page scrolls sideways');
          for (const x of document.querySelectorAll('.home *, #nav a')) {
            const r = x.getBoundingClientRect();
            if (r.width && (r.right > innerWidth + 1 || r.left < -1)) out.push('off screen: ' + x.textContent.slice(0, 30));
          }
          // The open Bible (its place in the 1200 x 480 picture) is on screen and no title, verse or button covers it.
          const img = document.querySelector('.hhero img'), b = img.getBoundingClientRect(), k = Math.max(b.width / 1200, b.height / 480);
          const [px, py] = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
          const at = (x, y) => [b.left + (b.width - 1200 * k) * px + x * k, b.top + (b.height - 480 * k) * py + y * k];
          const [l, t0] = at(560, 275), [r, t1] = at(1000, 440);
          if (l < b.left - 1 || r > b.right + 1 || t0 < b.top - 1 || t1 > b.bottom + 1) out.push('the Bible is cut off');
          for (const x of document.querySelectorAll('.hmotto, .hwords h1, .hverse, .href, .hbtn')) {
            const q = document.createRange(); q.selectNodeContents(x);
            for (const c of x.matches('.hbtn') ? [x.getBoundingClientRect()] : q.getClientRects())
              if (c.right > l + 4 && c.left < r - 4 && c.bottom > t0 + 4 && c.top < t1 - 4) out.push('over the Bible: ' + x.textContent.slice(0, 30));
          }
          for (const x of document.querySelectorAll('.hbtn, .hcard, .hjump button, .hchip')) if (x.getBoundingClientRect().height < 44) out.push('too small: ' + x.textContent);
          return out.slice(0, 5);
        });
        assert.deepEqual(bad, [], `${size} ${theme} ${lang}`);
        if (theme === 'classic' || (lang === 'en' && size !== 'sideways')) {
          await pictures(page);
          await page.screenshot({path: `${output}/home-${size}-${theme}-${lang}.png`});
        }
      }
    }
    await context.close();
  }

  // ---------- Opened from the device's own files, with no network ----------
  // (The saved copy of the hosted app, over https, is checked in offline-browser.)
  {
    const context = await browser.newContext({offline: true}), page = await context.newPage();
    await page.goto(app);
    await front(page);
    await pictures(page);
    assert.match(await page.locator('.hverse').textContent(), /lamp unto my feet/);
    await context.close();
  }

  // ---------- The front page cannot load: the Timeline still works, and Home can be tried again ----------
  {
    const server = await serve(root), context = await browser.newContext({serviceWorkers: 'block'}), page = await context.newPage();
    await context.route('**/js/home.js*', r => r.abort());
    await page.goto(server.url);
    await page.locator('#chart .chap').first().waitFor({state: 'attached'});
    await context.unroute('**/js/home.js*');
    await page.locator('#nav a[href="#/home"]').click();
    await front(page);
    await context.close(); await server.close();
  }
  console.log('PASS: front page words first, every link opens, counts and verses are true, Continue returns to the place, 4 sizes x 5 themes x 3 languages, offline, update keeps the page.');
} finally {
  await browser.close();
}
