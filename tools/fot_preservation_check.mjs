// Proves the lesson notes are additive only: renders every lesson and Gospel page from the approved
// baseline and from this tree, removes the added notes, and requires everything else to be identical.
// Use: git worktree add ../baseline main && node tools/fot_preservation_check.mjs ../baseline
// Needs Playwright (PLAYWRIGHT_MODULE may point to it).
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), base = path.resolve(process.argv[2] || '../baseline');
const problems = [];

// 1. Data and lesson source files: byte for byte.
const git = (dir, ...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8' });
const files = git(base, 'ls-files', 'data', 'db/*.txt').split('\n').filter(Boolean);
for (const f of files) if (!fs.existsSync(path.join(root, f)) || !fs.readFileSync(path.join(base, f)).equals(fs.readFileSync(path.join(root, f)))) problems.push('file differs: ' + f);
console.log('data and source files identical:', files.length - problems.length, 'of', files.length);

// 2. Rendered pages and the Control Center catalogue.
const browser = await chromium.launch();
async function open(dir) {
  const page = await browser.newPage();
  page.on('pageerror', e => problems.push(dir + ': ' + e.message));
  await page.goto(pathToFileURL(path.join(dir, 'index.html')).href);
  await page.evaluate(() => loadLater(['curriculum']));
  return page;
}
const before = await open(base), after = await open(root);
const routes = await before.evaluate(() => [
  ...LESSONS.map(l => '#/study/lesson/' + l[0]), '#/study/lesson/five-things-to-know-to-be-saved',
  '#/study/gospel-roads/three-standards', ...FOT_GOSPEL_ROADS.map(r => '#/study/gospel-roads/' + r.id)]);
async function render(page, route) {
  await page.evaluate(h => { document.querySelector('#view').innerHTML = ''; if (location.hash === h) dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = h; }, route);
  await page.waitForFunction(() => { const v = [...document.querySelectorAll('#view [data-verse]')]; return v.length && v.every(e => e.childElementCount || e.textContent.trim()); });
  return page.evaluate(() => {
    const copy = document.querySelector('#view').cloneNode(true);
    const notes = copy.querySelectorAll('.ls-note'), count = notes.length;
    notes.forEach(n => n.remove());
    return { html: copy.innerHTML, notes: count, points: copy.querySelectorAll('.lpt').length, quotes: copy.querySelectorAll('.quote,.gospel-passage').length, refs: copy.querySelectorAll('a[data-ref]').length };
  });
}
for (const language of ['en', 'tl', 'ceb']) {
  for (const page of [before, after]) await page.evaluate(l => { localStorage.setItem('be.lang', JSON.stringify(l)); }, language);
  for (const page of [before, after]) { await page.reload(); await page.evaluate(() => loadLater(['curriculum'])); }
  const total = { pages: 0, identical: 0, notes: 0, points: 0, quotes: 0, refs: 0 };
  for (const route of routes) {
    const a = await render(before, route), b = await render(after, route);
    total.pages++; total.notes += b.notes; total.points += a.points; total.quotes += a.quotes; total.refs += a.refs;
    if (a.html === b.html && a.notes === 0) total.identical++; else problems.push(language + ' page differs: ' + route);
  }
  console.log(language, JSON.stringify(total));
}
const catalogue = page => page.evaluate(async () => {
  await loadLater(['curriculum', 'studies'].filter(n => LATER[n]));
  await loadLater(['fotContent'].filter(n => LATER[n]));
  if (typeof FOTContent === 'undefined') await new Promise((ok, fail) => { const s = document.createElement('script'); s.src = 'js/fot-content.js'; s.onload = ok; s.onerror = fail; document.head.append(s); });
  return FOTContent.catalog().filter(x => x.group === 'Bible lessons' || x.group === 'Gospel Sharing').map(x => ({ id: x.id, ...x.make() }));
});
const a = await catalogue(before), b = await catalogue(after);
let sections = 0;
if (a.length !== b.length) problems.push('catalogue count differs');
a.forEach((doc, i) => doc.sections.forEach((s, k) => {
  const t = b[i]?.sections[k]; sections++;
  if (!t || t.heading !== s.heading || JSON.stringify([t.refs, t.rows]) !== JSON.stringify([s.refs, s.rows]) || !(t.text || '').startsWith(s.text || '') || !(t.intro || '').startsWith(s.intro || '') || b[i].sections.length !== doc.sections.length) problems.push('catalogue differs: ' + doc.id + ' section ' + k);
}));
const noted = a.reduce((n, doc, i) => n + doc.sections.filter((s, k) => b[i].sections[k].text !== s.text).length, 0);
if (!noted) problems.push('catalogue has no notes');
console.log('Control Center catalogue: lessons', a.length, 'sections', sections, 'with added notes', noted);
await browser.close();
console.log(problems.length ? 'FAILED\n' + problems.slice(0, 40).join('\n') : 'PASSED: every original item is unchanged; the only additions are notes.');
process.exit(problems.length ? 1 : 0);
