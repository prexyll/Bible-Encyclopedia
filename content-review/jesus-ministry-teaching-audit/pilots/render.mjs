// Review tool for the two pilot drafts. It is NOT part of the app and adds nothing to it.
// It opens the app, gives each draft's references to the app's own Bible renderer (LessonView + fillVerses, KJV),
// and saves a self-contained page for reading. Usage (from the repository root):
//   node content-review/jesus-ministry-teaching-audit/pilots/render.mjs
import fs from 'node:fs';
import path from 'node:path';
import { chromium, root, fileURL, launchOptions } from '../../../tests/browser-support.mjs';

const here = path.join(root, 'content-review', 'jesus-ministry-teaching-audit', 'pilots');
const css = ['app.css', 'themes.css', 'gospel-harmony.css'].map(f => fs.readFileSync(path.join(root, 'css', f), 'utf8')).join('\n');
const browser = await chromium.launch(launchOptions);
const page = await browser.newPage();
await page.goto(fileURL(root));
await page.locator('#view *').first().waitFor();

for (const name of ['lesson-a-the-twelve', 'lesson-b-crucifixion']) {
  const source = fs.readFileSync(path.join(here, name + '.md'), 'utf8');
  const result = await page.evaluate(async source => {
    const inline = s => linkify(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    const passages = refs => refs.map(ref => {
      const parsed = refList(ref);
      if (parsed.length !== 1) throw new Error('Unreadable passage: ' + ref);
      return LessonView.passages(parsed, { layout: 'parallel', max: 1000, edition: 'KJV' });
    }).join('');
    const out = [], lines = source.split('\n');
    let words = 0, i = 0;
    const count = s => { words += s.replace(/[|*#-]/g, ' ').split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length; };
    while (i < lines.length) {
      const line = lines[i];
      let m;
      if (!line.trim()) { i++; continue; }
      if ((m = line.match(/^::note (.*)$/))) out.push(`<p class="hint"><strong>${esc(m[1])}</strong></p>`);
      else if ((m = line.match(/^::passage (.*)$/))) out.push(passages([m[1]]));
      else if ((m = line.match(/^::parallel (.*)$/))) out.push(passages(m[1].split('|').map(s => s.trim())));
      else if ((m = line.match(/^::map (.*)$/))) {
        const [id, title, note] = m[1].split('|').map(s => s.trim());
        out.push(`<p><a class="btn" href="#/map/bible/${esc(id)}">Proposed map: ${esc(title)}</a> <span class="hint">${inline(note)}</span></p>`);
      } else if ((m = line.match(/^(#{1,3}) (.*)$/))) { count(m[2]); out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); }
      else if (line.startsWith('|')) {
        const rows = [];
        for (; i < lines.length && lines[i].startsWith('|'); i++) if (!/^\|[-| ]+\|$/.test(lines[i])) rows.push(lines[i].slice(1, -1).split('|').map(c => c.trim()));
        rows.forEach(r => r.forEach(count));
        out.push(`<div class="tblw"><table class="ltbl"><thead><tr>${rows[0].map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
        continue;
      } else if (/^(-|\d+\.) /.test(line)) {
        const tag = line.startsWith('-') ? 'ul' : 'ol', items = [];
        for (; i < lines.length && /^(-|\d+\.) /.test(lines[i]); i++) { const t = lines[i].replace(/^(-|\d+\.) /, ''); count(t); items.push(`<li>${inline(t)}</li>`); }
        out.push(`<${tag}>${items.join('')}</${tag}>`);
        continue;
      } else { count(line); out.push(`<p>${inline(line)}</p>`); }
      i++;
    }
    const box = document.createElement('div');
    document.body.append(box);
    box.innerHTML = out.join('\n');
    await fillVerses(box);
    const holders = [...box.querySelectorAll('[data-verse]')], ids = new Set();
    let verses = 0;
    for (const d of holders) {
      const r = refFromData(d.dataset.verse), shown = d.querySelectorAll('.vs').length;
      if (!shown) throw new Error('Passage did not load: ' + d.dataset.verse);
      const chapters = await loadBook('KJV', r.b);
      let expected = 0;
      for (let c = r.c; c <= r.c2; c++) {
        const from = c === r.c ? r.v || 1 : 1, to = c === r.c2 ? r.v2 || chapters[c - 1].length : chapters[c - 1].length;
        for (let v = from; v <= to; v++) { expected++; ids.add(`${r.b}.${c}.${v}`); }
      }
      if (shown !== expected) throw new Error(`Passage cut short: ${d.dataset.verse} shows ${shown} of ${expected}`);
      verses += shown;
    }
    const html = box.innerHTML;
    box.remove();
    return { html, words, passages: holders.length, verses, unique: ids.size, title: source.split('\n')[0].slice(2) };
  }, source);

  // Links open the app that sits beside this folder.
  const body = result.html.replaceAll('href="#/', 'href="../../../index.html#/');
  const doc = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Draft: ${result.title}</title>
<style>${css}
body{margin:0;display:block;height:auto;overflow:auto}.page{box-sizing:border-box;width:100%;max-width:820px;min-width:0;margin:0 auto;padding:18px}.tblw{max-width:100%}@media(max-width:520px){.page .ltbl{font-size:.72em}.page .ltbl th,.page .ltbl td{padding:.3em .22em;overflow-wrap:normal;word-break:normal}}.page p,.page li{line-height:1.65}.page h1{margin-top:1.4em}.tblw{overflow-x:auto}.page .gospel-passage h3{margin-bottom:.2em}</style></head>
<body><main class="page"><!-- Generated by render.mjs from ${name}.md. Review draft only; not part of the app. -->
${body}
</main></body></html>
`;
  fs.writeFileSync(path.join(here, name + '.html'), doc);
  console.log(JSON.stringify({ name, teachingWords: result.words, passages: result.passages, versesShown: result.verses, differentVerses: result.unique }));
}
await browser.close();
