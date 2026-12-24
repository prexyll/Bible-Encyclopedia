// Review tool for the wine study text. It is NOT part of the app.
// Checks that every quoted phrase in STUDY.md is in a KJV verse cited beside it.
// Usage (from the repository root):  node content-review/cana-wine-study/check.mjs
import fs from 'node:fs';
import path from 'node:path';
import { chromium, root, fileURL, launchOptions } from '../../tests/browser-support.mjs';

const source = fs.readFileSync(path.join(root, 'content-review', 'cana-wine-study', 'STUDY.md'), 'utf8');
const browser = await chromium.launch(launchOptions), page = await browser.newPage();
await page.goto(fileURL(root));
await page.locator('#view *').first().waitFor();
const r = await page.evaluate(async source => {
  const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/æ/g, 'ae').replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const names = BIBLE_BOOKS.map(b => b.KJV).concat('Psalm').sort((a, b) => b.length - a.length).join('|');
  const refsIn = s => [...s.matchAll(new RegExp(`(?:${names}) \\d+(?::\\d+(?:[-–]\\d+)?(?:, \\d+(?:[-–]\\d+)?(?![\\d:]))*)?`, 'g'))].flatMap(m => refList(m[0]));
  const text = async refs => {
    let all = '';
    for (const ref of refs) {
      const ch = await loadBook('KJV', ref.b);
      for (let c = ref.c; c <= (ref.c2 || ref.c); c++) {
        const from = c === ref.c ? ref.v || 1 : 1, to = c === (ref.c2 || ref.c) ? ref.v2 || ref.v || ch[c - 1].length : ch[c - 1].length;
        all += ' ' + ch[c - 1].slice(from - 1, to).join(' ');
      }
    }
    return norm(all.replace(/<[^>]*>|[\[\]{}]/g, ''));
  };
  const errors = [];
  let checked = 0, last = [];
  for (const line of source.split('\n')) {
    const passage = line.match(/^::passage (.*)$/);
    if (passage) { last = refList(passage[1]); if (!await text(last)) errors.push('Passage not found: ' + passage[1]); continue; }
    if (line.startsWith('::')) continue;
    const refs = refsIn(line).concat(last);
    for (const m of line.matchAll(/"([^"]+)"/g)) {
      checked++;
      const hay = await text(refs);
      for (const piece of m[1].split('...').map(norm).filter(Boolean))
        if (!` ${hay} `.includes(` ${piece} `)) errors.push(`Not in the cited verses: "${m[1]}" near ${line.slice(0, 60)}`);
    }
  }
  return { errors, checked };
}, source);
await browser.close();
console.log(`${r.checked} quotations checked against their cited verses`);
console.log(r.errors.length ? r.errors.join('\n') : 'No problems');
process.exit(r.errors.length ? 1 : 0);
