// Review tool for the proposed wine study. It is NOT part of the app.
// Checks that every quoted phrase is in a verse cited beside it, then writes REVIEW.html:
// lesson 8 as published, followed by the proposed addition, with the KJV passages filled in.
// Usage (from the repository root):  node content-review/cana-wine-study/check.mjs
import fs from 'node:fs';
import path from 'node:path';
import { chromium, root, fileURL, launchOptions } from '../../tests/browser-support.mjs';

const here = path.join(root, 'content-review', 'cana-wine-study');
const source = fs.readFileSync(path.join(here, 'PROPOSED_ADDITION.md'), 'utf8');
const lesson = fs.readFileSync(path.join(root, 'content-review/jesus-ministry-teaching-audit/lessons/08-the-first-sign-at-cana.md'), 'utf8');
const browser = await chromium.launch(launchOptions), page = await browser.newPage();
await page.goto(fileURL(root));
await page.locator('#view *').first().waitFor();

const r = await page.evaluate(async ([source, lesson]) => {
  const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/æ/g, 'ae').replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const inline = s => linkify(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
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
  let checked = 0;
  const render = async (md, check) => {
    const out = [], lines = md.split('\n');
    let last = [];
    const quotes = async (s, refs) => {
      for (const m of s.matchAll(/"([^"]+)"/g)) {
        if (!check) return;
        checked++;
        const hay = await text(refs);
        for (const piece of m[1].split('...').map(norm).filter(Boolean))
          if (!` ${hay} `.includes(` ${piece} `)) errors.push(`Not in the cited verses: "${m[1]}" near ${s.slice(0, 60)}`);
      }
    };
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      let m;
      if (!line.trim() || line.startsWith('::records') || line.startsWith('::map')) continue;
      if ((m = line.match(/^::note (.*)$/))) out.push(`<p class="hint"><strong>${esc(m[1])}</strong></p>`);
      else if ((m = line.match(/^::passage (.*)$/))) { last = refList(m[1]); out.push(LessonView.passages(last, { max: 1000, edition: 'KJV' })); }
      else if ((m = line.match(/^(#{1,3}) (.*)$/))) out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`);
      else if (line.startsWith('|')) {
        const rows = [];
        for (; i < lines.length && lines[i].startsWith('|'); i++) if (!/^\|[-| ]+\|$/.test(lines[i])) rows.push(lines[i].slice(1, -1).split('|').map(c => c.trim()));
        i--;
        for (const row of rows.slice(1)) await quotes(row.join(' '), refsIn(row.join(' ')));
        out.push(`<table><thead><tr>${rows[0].map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(row => `<tr>${row.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
      } else {
        const refs = refsIn(line);
        await quotes(line, refs.length ? refs.concat(last) : last);
        const list = line.match(/^(-|\d+\.) (.*)$/);
        out.push(list ? `<p class="item">${list[1] === '-' ? '•' : list[1]} ${inline(list[2])}</p>` : `<p>${inline(line)}</p>`);
      }
    }
    const box = document.createElement('div');
    document.body.append(box);
    box.innerHTML = out.join('\n');
    await fillVerses(box);
    for (const d of box.querySelectorAll('[data-verse]')) if (!d.querySelector('.vs')) errors.push('Passage not shown: ' + d.dataset.verse);
    box.querySelectorAll('button').forEach(b => b.remove());
    box.querySelectorAll('a').forEach(a => a.replaceWith(...a.childNodes));
    const html = box.innerHTML;
    box.remove();
    return html;
  };
  const before = await render(lesson.replace(/^::note .*$/m, ''), false), after = await render(source, true);
  return { before, after, errors, checked };
}, [source, lesson]);
await browser.close();

fs.writeFileSync(path.join(here, 'REVIEW.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Review: Wine study for the Cana lesson</title>
<style>
body{margin:0;background:#1f2418;color:#f3efdc;font:17px/1.65 system-ui,sans-serif}main{max-width:760px;margin:0 auto;padding:18px}
h1,h2,h3{line-height:1.3;color:#f3efdc}h2{color:#d9b65c;border-bottom:1px solid #4a5236;padding-bottom:4px}
.hint{color:#b9b8a2}.new{border:2px solid #d9b65c;border-radius:10px;padding:4px 14px;margin-top:28px}.tag{display:block;color:#d9b65c;font-weight:700;margin:10px 0}
table{border-collapse:collapse;width:100%;font-size:.85em}th,td{border:1px solid #4a5236;padding:5px 7px;text-align:left;vertical-align:top}
details>summary{cursor:pointer;color:#d9b65c;font-weight:700;padding:10px 0}[data-verse]{border-left:3px solid #d9b65c;padding-left:12px;margin:10px 0}
@media(max-width:520px){main{padding:12px}.new{padding:2px 9px}table{font-size:.72em}th,td{padding:4px}}
</style></head><body><main>
<p class="hint">Review only. Nothing here is in the app.</p>
<details><summary>Lesson 8 as published now (unchanged; tap to open)</summary>${r.before}</details>
<section class="new"><span class="tag">PROPOSED ADDITION</span>${r.after}</section>
</main></body></html>
`);
console.log(`${r.checked} quotations checked against their cited verses`);
console.log(r.errors.length ? r.errors.join('\n') : 'No problems');
process.exit(r.errors.length ? 1 : 0);
