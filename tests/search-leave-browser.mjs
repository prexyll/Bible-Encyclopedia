// Leaving a search while its books are still loading (issue #15), and searching again before an older search ends.
// Run:  node tests/search-leave-browser.mjs      (from file://; books are held back so the timing is chosen, not luck)
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions), errors = [];
const open = async () => {
  const context = await browser.newContext({viewport: {width: 1280, height: 800}, offline: true}), page = await context.newPage();
  page.on('pageerror', e => errors.push(e.stack || e.message));
  return {context, page};
};
const count = page => page.evaluate(() => { const t = document.querySelector('#prog').textContent.replace(/,/g, ''); return /verse/.test(t) ? parseInt(t.match(/\d+(?= verse)/)[0], 10) : 0; });
const found = page => page.waitForFunction(() => /verse/.test(document.querySelector('#prog')?.textContent || ''));
const search = async (page, word) => { await page.evaluate(w => { location.hash = '#/search/' + w; }, word); await page.waitForFunction(w => document.querySelector('#view h1')?.textContent.endsWith(w), word); };
// From now on each book waits at the newest gate, until arrive(gate) lets its books in. With `only`, the gate holds
// that translation's books alone.
const holdBooks = (page, only) => page.evaluate(only => {
  if (!window.gates) {
    const real = loadBook;
    window.gates = [];
    loadBook = (edition, id) => { const g = gates.findLast(g => !g.only || g.only === edition); if (!g) return real(edition, id); const p = g.wait.then(() => real(edition, id)); g.calls.push(p); return p; };
  }
  const gate = {calls: [], only};
  gate.wait = new Promise(ok => { gate.open = ok; });
  gates.push(gate);
  return gates.length - 1;
}, only);
const arrive = (page, gate) => page.evaluate(async i => {
  gates[i].open();
  for (let n = -1; n !== gates[i].calls.length;) { n = gates[i].calls.length; await Promise.allSettled(gates[i].calls); await new Promise(r => setTimeout(r, 30)); }
  return gates[i].calls.length;
}, gate);
const pick = (page, range) => page.locator(`#rg [data-r="${range}"]`).click();
const noErrors = what => assert.deepEqual(errors, [], what);

try {
  // ---------- Results and range filters work as before ----------
  {
    const {context, page} = await open();
    await page.goto(app + '#/search/love');
    const n = {};
    for (const range of ['all', 'ot', 'nt', 'all']) {
      await pick(page, range);
      await found(page);
      assert.equal(await page.locator(`#rg [data-r="${range}"]`).getAttribute('aria-pressed'), 'true');
      n[range] = await count(page);
      assert.equal(await page.locator('#hits li').count(), Math.min(150, n[range]), range + ': results listed');
    }
    assert.ok(n.ot > 0 && n.nt > 0);
    assert.equal(n.all, n.ot + n.nt, 'Old and New Testament add up to the whole Bible');
    noErrors('normal searching');
    await context.close();
  }

  // ---------- The next page still waits for its own files: the search must not go on downloading (found in v260) ----------
  {
    const {context, page} = await open();
    await page.goto(app + '#/study');
    await search(page, 'love');
    await found(page);
    await page.evaluate(() => { laterDone.delete('curriculum'); const real = loadLaterFile; const wait = new Promise(ok => { window.letIn = ok; }); loadLaterFile = f => { if (!f.includes('curriculum')) return real(f); window.waits = true; return wait.then(() => real(f)); }; });
    const gate = await holdBooks(page);
    await pick(page, 'nt');
    await page.evaluate(() => { location.hash = '#/bible/43/3'; });
    await page.waitForFunction(() => window.waits);
    const asked = await page.evaluate(i => gates[i].calls.length, gate);
    assert.ok(asked < 20, 'the whole New Testament was already asked for: the test shows nothing');
    assert.equal(await arrive(page, gate), asked, 'the search asked for more books after it was left');
    await page.evaluate(() => letIn());
    await page.locator('#text .vrow').first().waitFor();
    noErrors('leaving a search for a page that waits');
    await context.close();
  }

  // ---------- Leaving while the books are still on the way ----------
  for (const [name, range, leave] of [
    ['New Testament, then the Timeline', 'nt', page => page.evaluate(() => { location.hash = '#/time'; })],
    ['Old Testament, then a lesson list', 'ot', page => page.evaluate(() => { location.hash = '#/study/lesson'; })],
    ['New Testament, then the Back button', 'nt', page => page.locator('#back').click()],
    ['New Testament, then an empty search', 'nt', page => page.evaluate(() => { location.hash = '#/search/'; })],
    ['New Testament, another language, then away', 'nt', async page => { await page.locator('#langs [data-lang="tl"]').click(); await page.evaluate(() => { location.hash = '#/about'; }); }],
  ]) {
    const {context, page} = await open();
    await page.goto(app + '#/study');
    await search(page, 'love');
    await found(page);
    const gate = await holdBooks(page);
    await pick(page, range);
    await leave(page);
    await page.waitForFunction(() => !document.querySelector('#prog'));
    const before = await page.locator('#view').innerHTML();
    assert.ok(await arrive(page, gate) > 0, name + ': the books were really held back');
    noErrors(name);
    assert.equal(await page.locator('#prog').count(), 0, name);
    assert.ok((await page.locator('#view').innerHTML()).length >= before.length / 2, name + ': the new page was not written over');
    await context.close();
  }

  // ---------- Tagalog with an English word: leaving while the King James books load ----------
  {
    const {context, page} = await open();
    await page.goto(app + '#/study');
    await page.locator('#langs [data-lang="tl"]').click();
    await search(page, 'shepherd');
    await found(page);
    assert.match(await page.locator('#prog').innerText(), /King James Bible/);
    const english = await holdBooks(page, 'KJV'); // the Tagalog books come at once; the King James ones are held
    await pick(page, 'nt');
    await page.waitForFunction(i => gates[i].calls.length > 0, english);
    await page.evaluate(() => { location.hash = '#/about'; });
    await page.waitForFunction(() => !document.querySelector('#prog'));
    await arrive(page, english);
    noErrors('leaving during the King James fallback');
    await context.close();
  }

  // ---------- An older search that ends late never replaces a newer one ----------
  {
    const {context, page} = await open();
    await page.goto(app + '#/search/faith');
    await pick(page, 'all');
    await found(page);
    const clean = {count: await count(page), hits: await page.locator('#hits').innerHTML()};
    await search(page, 'love');
    await found(page);
    const old = await holdBooks(page);
    await pick(page, 'nt'); // this search of "love" will end last
    const newer = await holdBooks(page);
    await search(page, 'faith');
    await pick(page, 'all');
    await arrive(page, newer);
    await found(page);
    await arrive(page, old);
    noErrors('a late older search');
    assert.equal(await count(page), clean.count, 'the older search wrote its count over the newer one');
    assert.equal(await page.locator('#hits').innerHTML(), clean.hits, 'the older search wrote its verses over the newer one');
    await context.close();
  }

  // ---------- Quick moves on a slow computer, with nothing held back ----------
  {
    const {context, page} = await open();
    const cdp = await context.newCDPSession(page);
    await page.goto(app + '#/study');
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: 6});
    const words = ['love', 'faith', 'grace', 'hope', 'mercy'], ranges = ['nt', 'ot', 'all'], away = ['#/time', '#/about', '#/study', '#/calendar'];
    for (let i = 0; i < 15; i++) {
      await search(page, words[i % 5]);
      await pick(page, ranges[i % 3]);
      if (i % 4 === 0) await pick(page, ranges[(i + 1) % 3]);
      await page.evaluate(h => { location.hash = h; }, away[i % 4]);
    }
    await search(page, 'peace');
    await pick(page, 'all');
    await found(page);
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1});
    await page.waitForTimeout(1500);
    assert.match(await page.locator('#view h1').innerText(), /peace/);
    assert.equal(await page.locator('#hits li').count(), Math.min(150, await count(page)));
    noErrors('quick moves');
    await context.close();
  }
} finally {
  await browser.close();
}
console.log('PASS search: range filters add up; leaving while books load raises no error; an older search never replaces a newer one');
