// Children and Youth Ministry on paper and in every theme: each printed sheet on A4 in the three languages (nothing cut
// off at the side, no puzzle divided over two pages, black on white whatever the theme), and every kind of ministry page
// readable in the five themes, on a phone and a computer.
// Run:  node tests/ministry-print-browser.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {chromium, launchOptions, root, output, fileURL} from './browser-support.mjs';
import {play, leave, finish} from './ministry-play.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions);
fs.mkdirSync(output, {recursive: true});
// A4 with the browser's own margins (1 cm), in CSS pixels.
const WIDE = 718, HIGH = 1047;
// The longest and shortest lessons, and lessons of each age.
const LESSONS = ['LE/J01', 'BA/J28', 'RT/L07', 'RT/R02'];
const errors = [];
const open = async (lang, theme) => {
  const page = await browser.newPage({viewport: {width: WIDE, height: HIGH}});
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(([l, t]) => { localStorage.setItem('be-lang', l); if (t) localStorage.setItem('be-theme', t); window.printed = 0; window.print = () => { window.printed++; }; }, [lang, theme]);
  await page.goto(app + '#/teach/children');
  return page;
};
const go = async (page, hash, ready) => { await page.evaluate(h => { location.hash = h; }, hash); await page.locator(ready).first().waitFor(); };
const lesson = (page, id) => go(page, `#/teach/children/${id}`, `#view [data-tools] a[href="#/teach/children/${id.replace('/', '/games/')}"]`);
// Presses the print button and looks at the paper.
async function paper(page, button, name) {
  const before = await page.evaluate(() => window.printed);
  await button.click();
  await page.waitForFunction(n => window.printed === n + 1, before);
  await page.emulateMedia({media: 'print'});
  const bad = await page.evaluate(([wide, high]) => {
    const box = document.querySelector('#ministry-print'), out = [], text = box.innerText;
    if (/undefined|NaN|\[object/.test(text)) out.push('a word of the program is printed');
    if (box.scrollWidth > wide) out.push(`${box.scrollWidth} pixels wide`);
    for (const x of box.querySelectorAll('*')) { const r = x.getBoundingClientRect(); if (x.tagName !== 'STYLE' && r.width && (r.right > wide + 1 || r.left < -1)) { out.push(`${x.tagName} "${x.textContent.slice(0, 30)}" goes off the paper`); break; } }
    for (const t of box.querySelectorAll('table')) {
      if (t.offsetHeight > high) out.push(`a table of ${t.offsetHeight} pixels does not fit on a page`);
      let kept = false; for (let x = t; x !== box; x = x.parentElement) kept ||= getComputedStyle(x).breakInside === 'avoid';
      if (!kept) out.push('a table may be divided over two pages');
    }
    const dark = [...box.querySelectorAll('*')].filter(x => x.tagName !== 'STYLE' && x.textContent.trim() && getComputedStyle(x).color !== 'rgb(0, 0, 0)');
    if (dark.length) out.push(`${dark[0].tagName} is not printed in black`);
    if (getComputedStyle(document.body).backgroundColor !== 'rgb(255, 255, 255)') out.push('the paper is not white');
    return [...new Set(out)];
  }, [WIDE, HIGH]);
  const pdf = await page.pdf({format: 'A4', margin: {top: '1cm', bottom: '1cm', left: '1cm', right: '1cm'}}), text = pdf.toString('latin1');
  const [, w, h] = text.match(/\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/);
  if (text.match(/\/Type\s*\/Page\b(?!s)/g).length > 9) bad.push('too many pages');
  if (Math.abs(w - 595) > 2 || Math.abs(h - 842) > 2) bad.push(`the page is ${w}×${h}`);
  fs.writeFileSync(path.join(output, `ministry-a4-${name}.pdf`), pdf);
  await page.emulateMedia({media: 'screen'});
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  if (await page.locator('#ministry-print').count()) bad.push('the sheet stayed in the page');
  return bad.map(x => `${name}: ${x}`);
}

try {
  const faults = []; let sheets = 0;
  await Promise.all(['en', 'tl', 'ceb'].map(async (lang, i) => {
    const page = await open(lang, ['navy', 'white', 'classic'][i]);
    for (const id of LESSONS) {
      await lesson(page, id);
      for (const tool of ['student', 'teacher', 'plan', 'activity']) { faults.push(...await paper(page, page.locator(`#view [data-tool="${tool}"]`), `${tool}-${id.replace('/', '-')}-${lang}`)); sheets++; }
    }
    await go(page, '#/teach/children/resources', '#view [data-sheet="record"]');
    await page.locator('#view [data-of-age]').selectOption('BA'); await page.locator('#view [data-of-lesson]').selectOption('J28');
    // The bingo cards and the crossword are mixed anew each time, so several are looked at.
    for (const kind of ['bingo', 'crossword', 'crossword', 'crossword', 'crossword', 'teaching', 'record']) {
      const button = page.locator(`#view [data-sheet="${kind}"]`); if (!await button.count()) { faults.push(`${kind} ${lang}: no button`); continue; }
      await page.waitForFunction(k => !document.querySelector(`#view [data-sheet="${k}"]`).disabled, kind);
      faults.push(...await paper(page, button, `${kind}-${lang}`)); sheets++;
    }
    await page.close();
  }));
  assert.deepEqual([...new Set(faults)], []);
  console.log(`PASS A4: ${sheets} sheets in three languages`);

  // Letters against what is behind them, on each kind of page.
  const first = await open('en'), themes = await first.evaluate(() => Object.keys(THEMES)); await first.close();
  assert.equal(themes.length, 5);
  const low = []; let seen = 0;
  await Promise.all(themes.map(async theme => {
    const page = await open('en', theme), look = async where => {
      for (const [width, height] of [[390, 844], [1366, 768]]) {
        await page.setViewportSize({width, height}); seen++;
        low.push(...await page.evaluate(([where, wide]) => {
          const rgb = c => { const m = c.match(/[\d.]+/g).map(Number); return /^color\(srgb/.test(c) ? [...m.slice(0, 3).map(x => x * 255), m[3] ?? 1] : m; }, lum = c => { const [r, g, b] = c.map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
          const over = (a, b) => { const k = a[3] ?? 1; return [0, 1, 2].map(i => a[i] * k + b[i] * (1 - k)); };
          const ground = e => { const layers = []; for (; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage.includes('gradient')) return null; const c = rgb(s.backgroundColor); if (c[3] !== 0) layers.push(c); if ((c[3] ?? 1) === 1) break; } return layers.reverse().reduce((b, a) => over(a, b), [255, 255, 255]); };
          const out = [];
          if (document.documentElement.scrollWidth > wide + 1) out.push(`${where}: the page scrolls sideways`);
          for (const e of document.querySelectorAll(document.querySelector('#game-stage') ? '#game-stage *' : '#view *')) {
            if (e.closest('svg') || e.disabled || e.closest('.gs-tile.other, .gs-cell:disabled') || !e.getClientRects().length || ![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue;
            const s = getComputedStyle(e), b = ground(e); if (!b || s.visibility === 'hidden') continue;
            const f = over(rgb(s.color), b), x = lum(f), y = lum(b), ratio = (Math.max(x, y) + .05) / (Math.min(x, y) + .05), large = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700);
            if (ratio < (large ? 3 : 4.5)) out.push(`${where}: "${e.textContent.trim().slice(0, 25)}" ${ratio.toFixed(1)}`);
          }
          return [...new Set(out)].slice(0, 4);
        }, [`${theme} ${where} ${width}`, width]));
      }
    };
    await page.locator('#view a[href="#/teach/children/LE"]').first().waitFor(); await look('front');
    await go(page, '#/teach/children/BA', '#view [data-level=J]'); await page.locator('#view [data-level=J]').click(); await page.locator('#view .mh-lesson a[href="#/teach/children/BA/J01"]').waitFor(); await look('list');
    await lesson(page, 'BA/J01');
    await page.locator('#view [data-quiz="0"] [data-choice="0"]').click(); await look('lesson with an answer');
    await page.screenshot({path: path.join(output, `ministry-theme-${theme}.png`), fullPage: true});
    for (const age of ['LE', 'BA', 'RT']) { await go(page, `#/teach/children/${age}/games`, `#view .mh[data-age=${age}] [data-game]`); await look('activities ' + age); }
    // Every activity on its stage: before the answer and after it.
    for (const kind of await page.locator('#view [data-game]').evaluateAll(x => x.map(b => b.dataset.game))) {
      await play(page, kind, {teams: 2}); await look('activity ' + kind); await finish(page); await page.waitForTimeout(40); await look('answered ' + kind); await leave(page);
    }
    await go(page, '#/teach/children/resources', '#view [data-sheet="record"]'); await look('teacher resources');
    await page.close();
  }));
  assert.deepEqual([...new Set(low)].sort(), []);
  assert.deepEqual(errors, []);
  console.log(`PASS themes: ${themes.join(', ')}; ${seen} views`);
} finally { await browser.close(); }
