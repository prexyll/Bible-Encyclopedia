// Every search result can be reached (v263): each kind of result says how many there are and how many are shown, and
// Show more / Show fewer draw the next page or go back to the first. Back keeps the list as far as it was opened.
// Run:  node tests/search-results-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL, chooseLanguage} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions), errors = [];
// One entry per list on the page: what the heading says, what is drawn, the words under it and its two buttons.
const lists = page => page.evaluate(() => [...document.querySelectorAll('#view [data-items]')].map(box => {
  const id = box.dataset.items, foot = document.querySelector(`[data-foot="${id}"]`);
  let head = box.previousElementSibling;
  while (head && head.tagName !== 'H2') head = head.previousElementSibling;
  if (id === 'bible') head = null;
  const seen = s => !!foot.querySelector(s).offsetParent;
  return {id, total: head ? +head.textContent.match(/\(([\d,]+)\)\s*$/)[1].replace(/,/g, '') : null, drawn: box.childElementCount,
    words: foot.querySelector('span').textContent, more: seen('[data-more]'), fewer: seen('[data-fewer]'),
    keys: [...box.children].map(x => x.textContent + '|' + (x.getAttribute('href') || x.querySelector('a')?.getAttribute('href')) + '|' + (x.dataset.ev || ''))};
}));
const found = page => page.waitForFunction(() => document.querySelector('[data-items="bible"]') && document.querySelector('#cmp-found'), null, {timeout: 60000});
const words = x => x.words.match(/^Showing ([\d,]+) of ([\d,]+) results?$/)?.slice(1).map(n => +n.replace(/,/g, ''));
const press = (page, id, what) => page.locator(`[data-foot="${id}"] [data-${what}]`).click();

try {
  const context = await browser.newContext({viewport: {width: 390, height: 844}, offline: true}), page = await context.newPage();
  page.on('pageerror', e => errors.push(e.stack || e.message));
  await page.goto(app + '#/search/God');
  await found(page);
  const verses = +(await page.locator('#prog').innerText()).replace(/,/g, '').match(/(\d+) verse/)[1];
  const first = await lists(page);
  assert.ok(first.length > 4, 'several kinds of result: ' + first.length);
  assert.ok(first.some(x => x.id === 'cmp'), 'comparative studies are paged too');
  for (const x of first) {
    const size = x.id === 'bible' ? 150 : 30, total = x.total ?? verses, [shown, of] = words(x);
    assert.equal(of, total, x.id + ': the total under the list is the total found');
    assert.equal(x.drawn, Math.min(size, total), x.id + ': first page only');
    assert.equal(shown, x.drawn, x.id);
    assert.equal(x.more, total > size, x.id + ': Show more only when there is more');
    assert.equal(x.fewer, false, x.id);
  }
  assert.ok(first.some(x => x.total > 30), 'a list longer than one page');

  // Every result of every kind: keep pressing until Show more is gone; nothing twice, nothing missing.
  for (const x of first) {
    for (let i = 0; x.more && i < 400 && await page.locator(`[data-foot="${x.id}"] [data-more]`).isVisible(); i++) await press(page, x.id, 'more');
    const all = (await lists(page)).find(y => y.id === x.id), total = x.total ?? verses;
    assert.equal(all.drawn, total, x.id + ': all reached');
    assert.equal(new Set(all.keys).size, total, x.id + ': no result twice');
    assert.deepEqual(all.keys.slice(0, x.drawn), x.keys, x.id + ': the first page stays as it was');
    assert.deepEqual(words(all), [total, total], x.id);
    assert.equal(all.fewer, total > (x.id === 'bible' ? 150 : 30), x.id);
    if (all.fewer) {
      await press(page, x.id, 'fewer');
      const again = (await lists(page)).find(y => y.id === x.id);
      assert.deepEqual(again.keys, x.keys, x.id + ': Show fewer goes back to the first page');
      assert.equal(again.more, true, x.id);
    }
  }

  // Keyboard: the focus moves to the other button when the pressed one is gone.
  const short = first.find(x => x.more && x.total && x.total <= 60);
  if (short) {
    await page.locator(`[data-foot="${short.id}"] [data-more]`).focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.dataset.fewer), short.id);
  }

  // Back keeps a list as far as it was opened.
  const long = first.find(x => x.total > 30);
  await press(page, long.id, 'more');
  const opened = (await lists(page)).find(y => y.id === long.id).drawn;
  await press(page, 'bible', 'more');
  await page.evaluate(() => { location.hash = '#/about'; });
  await page.waitForFunction(() => !document.querySelector('#prog'));
  await page.evaluate(() => history.back());
  await found(page);
  const back = await lists(page);
  assert.equal(back.find(y => y.id === long.id).drawn, opened, 'Back: the list is as far open as before');
  assert.equal(back.find(y => y.id === 'bible').drawn, Math.min(300, verses), 'Back: the verses too');
  // Another part of the Bible starts again at the first page of verses.
  await page.locator('#rg [data-r="nt"]').click();
  await page.waitForFunction(() => document.querySelector('[data-items="bible"]'));
  assert.ok((await lists(page)).find(y => y.id === 'bible').drawn <= 150);

  // The words change with the language.
  for (const [lang, more, under] of [['tl', 'Magpakita pa', /^Ipinapakita ang 30 sa [\d,]+ resulta$/], ['ceb', 'Ipakita pa', /^Gipakita ang 30 sa [\d,]+ ka resulta$/]]) {
    await chooseLanguage(page, lang);
    await page.evaluate(() => { location.hash = '#/search/David'; });
    await page.waitForFunction(() => document.querySelector('#view h1')?.textContent.endsWith('David') && document.querySelector('[data-items="bible"]'), null, {timeout: 60000});
    const x = (await lists(page)).find(y => y.id !== 'bible' && y.total > 30);
    assert.match(x.words, under, lang);
    assert.equal((await page.locator(`[data-foot="${x.id}"] [data-more]`).innerText()).trim(), more);
  }
  assert.deepEqual(errors, []);
  await context.close();
} finally {
  await browser.close();
}
console.log('PASS search results: totals, Show more reaches every result, Show fewer, keyboard, Back, three languages');
