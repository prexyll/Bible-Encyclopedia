// The Bible reader redraws itself from its Compare, Plus and translation buttons. A redraw that is still loading must
// not write into a later page, and leaving must stop it.
// Run:  node tests/reader-leave-browser.mjs      (from file://; books are held back so the timing is chosen)
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions), errors = [];
const open = async () => {
  const context = await browser.newContext({viewport: {width: 1280, height: 800}, offline: true}), page = await context.newPage();
  page.on('pageerror', e => errors.push(e.stack || e.message));
  await page.goto(app + '#/bible/43/3');
  await verses(page);
  return {context, page};
};
const verses = page => page.locator('#text [data-ref]').first().waitFor();
const go = (page, hash) => page.evaluate(h => { location.hash = h; }, hash);
// From now on each book waits at the newest gate, until arrive(gate) lets its books in.
const holdBooks = page => page.evaluate(() => {
  if (!window.gates) {
    const real = loadBook;
    window.gates = [];
    loadBook = (edition, id) => { const g = gates.at(-1), p = g.wait.then(() => real(edition, id)); g.calls.push(p); return p; };
  }
  const gate = {calls: []};
  gate.wait = new Promise(ok => { gate.open = ok; });
  gates.push(gate);
  return gates.length - 1;
});
const arrive = (page, gate) => page.evaluate(async i => {
  gates[i].open();
  await Promise.allSettled(gates[i].calls);
  await new Promise(r => setTimeout(r, 200));
  return gates[i].calls.length;
}, gate);
const BUTTONS = [['Compare', '#cmp'], ['Study Notes view (Plus)', '#plus'], ['another translation', '[data-ed]:not([aria-pressed="true"])']];

try {
  // ---------- A button, then away before the books arrive ----------
  for (const [name, button] of BUTTONS) {
    const {context, page} = await open();
    const gate = await holdBooks(page);
    await page.locator(button).first().click();
    await go(page, '#/about');
    await page.locator('#view #fot-version').waitFor();
    assert.ok(await arrive(page, gate) > 0, name + ': the books were really held back');
    assert.deepEqual(errors, [], name + ', then another page');
    assert.equal(await page.locator('#text').count(), 0);
    await context.close();
  }

  // ---------- A button, then another chapter: the old chapter's words must never appear under the new heading ----------
  for (const [name, button] of BUTTONS) {
    const {context, page} = await open();
    const old = await holdBooks(page);
    await page.locator(button).first().click();
    const newer = await holdBooks(page);
    await go(page, '#/bible/1/1');
    await page.waitForFunction(() => /Genesis|Genesis 1/.test(document.querySelector('#view h1')?.textContent || ''));
    await arrive(page, newer);
    await verses(page);
    const shown = await page.locator('#text').innerHTML();
    await arrive(page, old);
    assert.deepEqual(errors, [], name + ', then another chapter');
    assert.equal(await page.locator('#text').innerHTML(), shown, name + ': the earlier chapter was written over Genesis 1');
    await context.close();
  }
  // ---------- "How the whole Bible connects": a redraw asked for just before leaving must not run afterwards ----------
  {
    const {context, page} = await open();
    await go(page, '#/about');
    await page.locator('#view #fot-version').waitFor();
    // Hold back the next frames, so that the page's first redraw is still waiting when the reader leaves.
    await page.evaluate(() => { const real = window.requestAnimationFrame; window.frames_ = []; window.requestAnimationFrame = f => frames_.push(f); window.runFrames = () => { window.requestAnimationFrame = real; frames_.splice(0).forEach(f => f(performance.now())); }; });
    await go(page, '#/links');
    await page.waitForFunction(() => document.querySelector('#web') && frames_.length > 0, null, {polling: 100});
    await go(page, '#/about');
    await page.locator('#view #fot-version').waitFor();
    await page.evaluate(() => runFrames());
    await page.waitForTimeout(300);
    assert.deepEqual(errors, [], 'the whole-Bible connections, then another page');
    await context.close();
  }
  // ---------- The map writes its address a moment after it opens: a page asked for in that moment must still open ----------
  for (const map of ['#/map/wilderness', '#/map', '#/map/history']) {
    const {context, page} = await open();
    await go(page, map);
    await page.waitForFunction(() => document.querySelector('#minfo')?.childNodes.length); // its files are loaded now
    assert.match(await page.evaluate(() => location.hash), /^#\/map\/\w+\/./, map + ': the chosen event is in the address');
    await page.locator('#minfo [data-go]:not([disabled])').last().click();
    assert.ok((await page.evaluate(() => location.hash)).endsWith('/' + await page.evaluate(() => VISITED.at(-1).split('/').at(-1))), map + ': the next event too');
    await go(page, '#/about');
    await page.locator('#view #fot-version').waitFor();
    await page.evaluate(() => new MutationObserver((_, me) => { if (document.querySelector('#msvg')) { me.disconnect(); location.hash = '#/about'; } }).observe(document.querySelector('#view'), {childList: true, subtree: true}));
    await go(page, map);
    await page.waitForTimeout(700);
    assert.equal(await page.evaluate(() => location.hash), '#/about', map + ': the map took the reader back');
    assert.equal(await page.locator('#view #fot-version').count(), 1, map + ': the asked page is open');
    assert.deepEqual(errors, [], map + ', then another page');
    await context.close();
  }
} finally {
  await browser.close();
}
console.log('PASS Bible reader: a redraw still loading never reaches a later page or chapter');
