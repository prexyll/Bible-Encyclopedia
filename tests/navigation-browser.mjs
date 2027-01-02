// The six menus (owner, 2026-12-27): Home, Bible, Timeline, Study, Teach, About. Nothing in the header lies over
// anything else, every menu page answers a tap, and Back stays on the right, in all three languages.
// The old header drew the menu over the search box and language buttons on a sideways phone.
// Run:  node tests/navigation-browser.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium, launchOptions, root, output, fileURL, copyOf, APPROVED_HEADER, headerShot, changedPixels, fontReady} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions);
const SIZES = [[320, 568], [390, 844], [568, 320], [667, 375], [844, 390], [768, 1024], [1024, 768], [1920, 1080]];
const MENUS = ['home', 'bible', 'time', 'study', 'teach', 'about'];
const faults = () => {
  const shown = [...document.querySelectorAll('#top a, #top button, #top input')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && !e.closest('[hidden]'); });
  const name = e => e.id || e.textContent.trim().slice(0, 20), out = [];
  shown.forEach((a, i) => {
    const r = a.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push('off screen: ' + name(a));
    if (hit && !a.contains(hit)) out.push('covered: ' + name(a));
    for (const b of shown.slice(i + 1)) {
      const s = b.getBoundingClientRect();
      if (Math.min(r.right, s.right) - Math.max(r.left, s.left) > 1 && Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 1) out.push(`overlap: ${name(a)} / ${name(b)}`);
    }
  });
  const back = document.querySelector('#back');
  if (!back.hidden) {
    const r = back.getBoundingClientRect();
    if (shown.some(x => x !== back && !x.closest('#nav') && x.getBoundingClientRect().left >= r.right - 1 && Math.abs(x.getBoundingClientRect().top - r.top) < 20)) out.push('Back is not on the right');
  }
  return out;
};
// Every page of the app is reached from the menus: a menu, then a link on that page (on the Timeline, a button of its
// toolbar). The old More page is kept for saved addresses only, and Search is the box in the header.
const NOT_IN_MENUS = ['more', 'search'];
// Where each menu page keeps its links to other pages. About holds verses, not pages.
const LINKS = {home: '.home a[href^="#/"]', time: '.tools a[href^="#/"]', study: '#view a[href^="#/"]', teach: '#view a[href^="#/"]'};
async function everyPage(width, height) {
  const touch = width <= 1024, label = `pages ${width}x${height}`;
  const context = await browser.newContext({viewport: {width, height}, hasTouch: touch, isMobile: touch && Math.min(width, height) < 700, reducedMotion: 'reduce'});
  const page = await context.newPage(), press = l => touch ? l.tap() : l.click();
  await page.goto(app + '#/about'); await page.locator('#view h1').waitFor();
  const links = new Map(); // address -> how it is reached
  for (const menu of MENUS) {
    await press(page.locator(`#nav a[data-to="${menu}"]`));
    await page.locator(`#nav a[data-to="${menu}"][aria-current="page"]`).waitFor();
    links.set('#/' + menu, {menu});
    if (!LINKS[menu]) continue;
    await page.locator(LINKS[menu]).first().waitFor();
    const found = await page.evaluate(s => [...document.querySelectorAll(s)].filter(a => a.getClientRects().length).map(a => a.getAttribute('href')), LINKS[menu]);
    for (const href of found) if (!links.has(href)) links.set(href, {menu, href});
  }
  // The pages the owner asked for in Study, and Prophecy beside Bible story on the Timeline.
  for (const [menu, href] of [...['prophecy', 'map', 'survey', 'gospel', 'links', 'reading', 'dispensations', 'end'].map(n => ['study', '#/' + n]), ['time', '#/prophecy']]) {
    await press(page.locator(`#nav a[data-to="${menu}"]`));
    await press(page.locator(`${LINKS[menu]}[href="${href}"]`).first());
    await page.waitForFunction(h => location.hash === h || location.hash.startsWith(h + '/'), href); // #/map goes on to #/map/bible/1 by itself, sometimes before this looks
  }
  const names = new Set([...links.keys()].map(h => h.split('/')[1]));
  for (const h of links.keys()) { const [, name, part] = h.split('/'); if (name === 'study' && part) names.add(part === 'word' ? 'words' : part); } // #/study/word draws the Words page
  const missing = (await page.evaluate(() => Object.keys(ROUTES))).filter(r => !names.has(r) && !NOT_IN_MENUS.includes(r));
  assert.deepEqual(missing, [], label + ': pages that no menu leads to');
  for (const [address, {menu, href}] of links) {
    await press(page.locator(`#nav a[data-to="${menu}"]`));
    await page.waitForFunction(h => location.hash === h || location.hash.startsWith(h + '/'), '#/' + menu);
    if (href) await press(page.locator(`${LINKS[menu]}[href="${href}"]`).first()); // a tap scrolls to the link and waits out a redraw
    await page.waitForFunction(h => location.hash === h || location.hash.startsWith(h + '/'), address);
    await page.waitForFunction(() => document.querySelector('#view').innerText.trim().length > 40 || document.querySelector('#view svg'));
    assert.deepEqual(await page.evaluate(faults), [], `${label} ${address}`);
  }
  await context.close();
  console.log(`PASS ${label}: ${links.size} addresses opened from the menus`);
}

// The header looks and sits as approved, picture and positions, at every width where its lines change.
async function approvedHeader() {
  const approved = fileURL(process.env.HEADER_ROOT || copyOf(APPROVED_HEADER)), changed = [];
  const judge = await browser.newPage();
  const sizes = [[320, 568], [390, 844], [667, 375], [844, 390], [768, 1024], [1024, 768], [1180, 820], [1366, 768], [1920, 1080]];
  for (const lang of ['en', 'tl', 'ceb']) for (const [width, height] of sizes) {
    const touch = width <= 1024, seen = [];
    for (const base of [approved, app]) {
      const context = await browser.newContext({viewport: {width, height}, hasTouch: touch, isMobile: touch && Math.min(width, height) < 700, reducedMotion: 'reduce'});
      await context.addInitScript(l => { try { localStorage.setItem('be-lang', l); } catch {} }, lang);
      const page = await context.newPage(), shots = {};
      await page.goto(base + '#/about'); await page.locator('#view h1').waitFor();
      for (const hash of ['#/about', '#/bible/43/3', '#/time', '#/study']) {
        await page.evaluate(h => { location.hash = h; }, hash);
        await page.waitForFunction(() => document.fonts.status === 'loaded' && [...document.querySelectorAll('link[rel=stylesheet]')].every(l => l.sheet));
        await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
        await fontReady(page);
        // Words, fonts and styles arrive in turn: take the header when two looks in a row are the same.
        let shot = await headerShot(page);
        for (let i = 0; i < 20; i++) {
          await page.waitForTimeout(250);
          const next = await headerShot(page), same = JSON.stringify(next.boxes) === JSON.stringify(shot.boxes) && next.picture.equals(shot.picture);
          shot = next; if (same) break;
        }
        shots[hash] = shot;
      }
      seen.push(shots); await context.close();
    }
    for (const hash of Object.keys(seen[0])) {
      const [a, b] = [seen[0][hash], seen[1][hash]];
      if (JSON.stringify(a.boxes) === JSON.stringify(b.boxes) && !await changedPixels(judge, a.picture, b.picture)) continue;
      const name = `header-${lang}-${width}x${height}-${hash.split('/')[1]}`;
      await fs.mkdir(output, {recursive: true});
      await fs.writeFile(path.join(output, name + '-approved.png'), a.picture); await fs.writeFile(path.join(output, name + '-now.png'), b.picture);
      changed.push(name);
    }
  }
  await judge.close();
  assert.deepEqual(changed, [], 'the header differs from the approved one; pictures are in ' + output);
  console.log('PASS header: same pictures and positions as ' + APPROVED_HEADER);
}

try {
  await approvedHeader();
  for (const [width, height] of [[1366, 768], [1920, 1080], [768, 1024], [1024, 768], [390, 844], [320, 568], [667, 375], [844, 390]]) await everyPage(width, height);
  for (const lang of ['en', 'tl', 'ceb']) for (const [width, height] of SIZES) {
    const touch = width <= 1024, label = `${lang} ${width}x${height}`;
    const context = await browser.newContext({viewport: {width, height}, hasTouch: touch, isMobile: touch && Math.min(width, height) < 700, reducedMotion: 'reduce'});
    await context.addInitScript(l => { try { localStorage.setItem('be-lang', l); } catch {} }, lang);
    const page = await context.newPage(), press = s => touch ? page.locator(s).tap() : page.locator(s).click();
    const at = async hash => { await page.waitForFunction(h => location.hash === h || location.hash.startsWith(h + '/'), hash); };
    const clean = async where => assert.deepEqual(await page.evaluate(faults), [], `${label} ${where}`);
    await page.goto(app + '#/about'); await page.locator('#view h1').waitFor();
    // One header for all six menus: every button keeps its place and size.
    let first;
    for (const menu of [...MENUS, 'home']) {
      await press(`#nav a[data-to="${menu}"]`); await at('#/' + menu);
      await page.locator(`#nav a[data-to="${menu}"][aria-current="page"]`).waitFor();
      await fontReady(page);
      await clean(menu);
      const boxes = JSON.stringify((await headerShot(page)).boxes);
      first ||= boxes;
      assert.equal(boxes, first, `${label}: the header on ${menu} differs from the header on home`);
    }
    assert.equal(await page.locator('#sub, #subtoggle').count(), 0);
    // The Timeline toolbar with its new button: every one of its buttons can be seen and pressed. The "All time"
    // breadcrumb beside them is squeezed out on small sideways phones, as before v244; Reset does the same.
    await press('#nav a[data-to="time"]'); await at('#/time'); await page.locator('#chart .arc').first().waitFor({state: 'attached'});
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.tlbar .tools :is(a, button)')].filter(e => e.getClientRects().length && !e.closest('[hidden]')).filter(e => {
      const r = e.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return r.right > innerWidth + 1 || r.left < -1 || !e.contains(hit);
    }).map(e => e.id || e.textContent)), [], label + ': toolbar buttons that are cut off or covered');
    await press('.tools a[href="#/prophecy"]'); await at('#/prophecy');
    await page.locator('#nav a[data-to="time"][aria-current="page"]').waitFor();
    for (const to of ['control', 'print', 'hymnal']) {
      await press('#nav a[data-to="teach"]'); await at('#/teach');
      await press(`#view a[href="#/${to}"]`); await at('#/' + to); await clean(to);
    }
    await press('#back'); await at('#/teach');
    await press('#theme-toggle');
    for (const theme of ['olive', 'navy', 'burgundy', 'white', 'classic']) {
      const choice = page.locator(`[data-theme-choice="${theme}"]`);
      await choice.scrollIntoViewIfNeeded(); await (touch ? choice.tap() : choice.click());
      assert.equal(await page.locator('html').getAttribute('data-theme'), theme, label);
      if (await page.locator('#theme-menu').isHidden()) await press('#theme-toggle');
    }
    // Teach entries and Study group headings each have a picture: one size, the theme's gold.
    const icons = s => page.evaluate(q => [...document.querySelectorAll(q)].map(e => { const c = getComputedStyle(e, '::before'), gold = document.createElement('i'); gold.style.color = 'var(--gold)'; document.body.append(gold); const want = getComputedStyle(gold).color; gold.remove(); return `${c.width} ${c.height} ${c.maskImage.startsWith('url(')} ${c.backgroundColor === want}`; }), s);
    for (const theme of ['olive', 'navy', 'burgundy', 'white', 'classic']) {
      await page.evaluate(n => { document.documentElement.dataset.theme = n; }, theme);
      for (const [menu, selector, count] of [['teach', '#view :is([href="#/control"], [href="#/print"], [href="#/hymnal"]).section-link', 3], ['study', '.study-groups h2', 5]]) {
        await press(`#nav a[data-to="${menu}"]`); await at('#/' + menu); await page.locator(selector).first().waitFor();
        const seen = await icons(selector);
        assert.equal(seen.length, count); assert.deepEqual([...new Set(seen)], [seen[0]], `${label} ${theme} ${menu}`);
        assert.match(seen[0], /^32px 24px true true$/, `${label} ${theme} ${menu}: ${seen[0]}`);
        await clean(menu + ' ' + theme);
      }
    }
    await context.close();
    console.log('PASS ' + label);
  }
} finally { await browser.close(); }
