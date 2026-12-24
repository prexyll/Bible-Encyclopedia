// Review tool for the Jesus ministry lesson drafts. It is NOT part of the app and adds nothing to it.
// For every draft in lessons/ it: renders the Scripture with the app's own Bible renderer (KJV), checks that no
// passage is cut short, checks every quoted phrase against the KJV text, checks every map link against the Bible
// Map data, checks that each chronology record's verses are shown, and writes a reading page in review/.
// Usage (from the repository root):  node content-review/jesus-ministry-teaching-audit/lessons-check.mjs
import fs from 'node:fs';
import path from 'node:path';
import { chromium, root, fileURL, launchOptions } from '../../tests/browser-support.mjs';

const here = path.join(root, 'content-review', 'jesus-ministry-teaching-audit');
const srcDir = path.join(here, 'lessons'), outDir = path.join(here, 'review');
fs.mkdirSync(outDir, { recursive: true });
const files = fs.readdirSync(srcDir).filter(f => /^\d\d-.*\.md$/.test(f)).sort();
const browser = await chromium.launch(launchOptions);
const page = await browser.newPage();
await page.goto(fileURL(root));
await page.locator('#view *').first().waitFor();
await page.evaluate(() => loadLater(['gospelChron', 'atlas']));

// One lookup for quoted words: the whole KJV as plain lower-case text.
await page.evaluate(async () => {
  window.__norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/æ/g, 'ae').replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const all = [];
  for (let b = 1; b <= 66; b++) all.push((await loadBook('KJV', b)).map(c => c.join(' ')).join(' '));
  window.__kjv = __norm(all.join(' | ').replace(/<[^>]*>/g, ' ').replace(/[\[\]{}]/g, ''));
});

const index = [], problems = [], coveredRecords = new Set();
let totalWords = 0, totalVerses = 0;
for (const file of files) {
  const source = fs.readFileSync(path.join(srcDir, file), 'utf8');
  const r = await page.evaluate(async source => {
    const inline = s => linkify(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    const errors = [];
    const passages = refs => refs.map(ref => {
      const parsed = refList(ref);
      if (parsed.length !== 1) { errors.push('Unreadable passage: ' + ref); return ''; }
      return LessonView.passages(parsed, { layout: 'parallel', max: 1000, edition: 'KJV' });
    }).join('');
    const out = [], lines = source.split('\n');
    const records = [];
    let words = 0, i = 0, part = '';
    const count = s => { words += s.replace(/[|*#-]/g, ' ').split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length; };
    const quotes = s => {
      for (const m of s.matchAll(/"([^"]+)"/g)) for (const piece of m[1].split('...').map(__norm).filter(Boolean))
        if (!__kjv.includes(piece) && !/^about ad \d*$/.test(piece) && !/^about ad$/.test(piece)) errors.push('Not KJV wording: "' + m[1] + '"');
    };
    while (i < lines.length) {
      const line = lines[i];
      let m;
      if (!line.trim()) { i++; continue; }
      if ((m = line.match(/^::note (.*)$/))) out.push(`<p class="hint"><strong>${esc(m[1])}</strong></p>`);
      else if ((m = line.match(/^::records (.*)$/))) records.push(...m[1].trim().split(/\s+/).map(Number));
      else if ((m = line.match(/^::passage (.*)$/))) out.push(passages([m[1]]));
      else if ((m = line.match(/^::parallel (.*)$/))) out.push(passages(m[1].split('|').map(s => s.trim())));
      else if ((m = line.match(/^::map (.*)$/))) {
        const [id, title, note] = m[1].split('|').map(s => s.trim());
        const found = /^\d+$/.test(id) ? MAP_EVENTS[+id - 1] : MAP_STUDY.events.find(e => e.id === id);
        if (!found) errors.push('Unknown map link: ' + id);
        out.push(`<p><a class="btn" href="#/map/bible/${esc(id)}">Map: ${esc(title)}</a> <span class="hint">${inline(note)}</span></p>`);
      } else if ((m = line.match(/^(#{1,3}) (.*)$/))) {
        part = m[2]; count(m[2]); out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`);
      } else if (line.startsWith('|')) {
        const rows = [];
        for (; i < lines.length && lines[i].startsWith('|'); i++) if (!/^\|[-| ]+\|$/.test(lines[i])) rows.push(lines[i].slice(1, -1).split('|').map(c => c.trim()));
        rows.forEach(row => row.forEach(c => { count(c); quotes(c); }));
        out.push(`<div class="tblw"><table class="ltbl"><thead><tr>${rows[0].map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(row => `<tr>${row.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
        continue;
      } else if (/^(-|\d+\.) /.test(line)) {
        const tag = line.startsWith('-') ? 'ul' : 'ol', items = [];
        for (; i < lines.length && /^(-|\d+\.) /.test(lines[i]); i++) { const t = lines[i].replace(/^(-|\d+\.) /, ''); count(t); quotes(t); items.push(`<li>${inline(t)}</li>`); }
        out.push(`<${tag}>${items.join('')}</${tag}>`);
        continue;
      } else { count(line); quotes(line); out.push(`<p>${inline(line)}</p>`); }
      i++;
    }
    const box = document.createElement('div');
    document.body.append(box);
    box.innerHTML = out.join('\n');
    await fillVerses(box);
    const shownIds = new Set();
    let verses = 0;
    for (const d of box.querySelectorAll('[data-verse]')) {
      const ref = refFromData(d.dataset.verse), shown = d.querySelectorAll('.vs').length;
      const chapters = await loadBook('KJV', ref.b);
      let expected = 0;
      for (let c = ref.c; c <= ref.c2; c++) {
        const from = c === ref.c ? ref.v || 1 : 1, to = c === ref.c2 ? ref.v2 || chapters[c - 1].length : chapters[c - 1].length;
        for (let v = from; v <= to; v++) { expected++; shownIds.add(`${ref.b}.${c}.${v}`); }
      }
      if (shown !== expected) errors.push(`Passage cut short: ${d.dataset.verse} shows ${shown} of ${expected}`);
      verses += shown;
    }
    // every verse of every chronology record in this lesson must be on the page
    for (const id of records) {
      const event = GOSPEL_HARMONY[id - 1];
      if (!event) { errors.push('Unknown record ' + id); continue; }
      for (const ref of refList(event[1])) {
        const chapters = await loadBook('KJV', ref.b);
        for (let c = ref.c; c <= (ref.c2 || ref.c); c++) {
          const from = c === ref.c ? ref.v || 1 : 1, to = c === (ref.c2 || ref.c) ? ref.v2 || ref.v || chapters[c - 1].length : chapters[c - 1].length;
          for (let v = from; v <= to; v++) if (!shownIds.has(`${ref.b}.${c}.${v}`)) errors.push(`Record ${id}: verse ${ref.b}.${c}.${v} not shown`);
        }
      }
    }
    const html = box.innerHTML;
    box.remove();
    return { html, words, verses, records, errors, title: source.split('\n')[0].slice(2) };
  }, source);
  if (r.errors.length) problems.push(...[...new Set(r.errors)].map(e => file + ': ' + e));
  for (const id of r.records) {
    if (coveredRecords.has(id)) problems.push(file + ': record ' + id + ' is also in an earlier lesson');
    coveredRecords.add(id);
  }
  totalWords += r.words;
  totalVerses += r.verses;
  index.push({ file, title: r.title, words: r.words, verses: r.verses, records: r.records.length });
  r.page = r.html.replaceAll('href="#/', 'href="../../../index.html#/');
  fs.writeFileSync(path.join(outDir, file.replace(/\.md$/, '.html')), shell(r.title, file, r.page));
}
function shell(title, from, body) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Draft: ${title}</title>
<link rel="stylesheet" href="review.css"></head>
<body><main class="page"><!-- Generated by lessons-check.mjs from ${from}. Review draft only; not part of the app. -->
<p><a href="index.html">All lessons</a></p>
${body}
<p><a href="index.html">All lessons</a></p>
</main></body></html>
`;
}
const css = ['app.css', 'themes.css', 'gospel-harmony.css'].map(f => fs.readFileSync(path.join(root, 'css', f), 'utf8')).join('\n');
fs.writeFileSync(path.join(outDir, 'review.css'), css + `
body{margin:0;display:block;height:auto;overflow:auto}.page{box-sizing:border-box;width:100%;max-width:820px;min-width:0;margin:0 auto;padding:18px}
.page p,.page li{line-height:1.65}.page h1{margin-top:1.4em}.tblw{max-width:100%;overflow-x:auto}.page .gospel-passage h3{margin-bottom:.2em}
@media(max-width:520px){.page .ltbl{font-size:.72em}.page .ltbl th,.page .ltbl td{padding:.3em .22em;overflow-wrap:normal;word-break:normal}}
`);
fs.writeFileSync(path.join(outDir, 'index.html'), shell('All lessons', 'lessons/', `<h1>Jesus' life and earthly ministry</h1>
<p class="hint"><strong>Review drafts. Not part of the app.</strong></p>
<ol>${index.map(l => `<li value="${+l.file.slice(0, 2)}"><a href="${l.file.replace(/\.md$/, '.html')}">${l.title}</a></li>`).join('\n')}</ol>`));
await browser.close();
console.log(JSON.stringify({ lessons: files.length, records: coveredRecords.size, teachingWords: totalWords, versesShown: totalVerses, problems: problems.length }));
for (const p of problems.slice(0, 60)) console.log('  ' + p);
if (problems.length) process.exitCode = 1;
