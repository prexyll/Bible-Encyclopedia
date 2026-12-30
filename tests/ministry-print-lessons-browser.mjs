// The paper is the lesson on the screen (owner's report, 2026-12-29). Every one of the 335 lessons in the three languages is
// opened one after another without reloading, and each printed sheet is compared with the lesson's own source text: title,
// lesson number, age group, Bible references, memory verse, questions, choices, answers and exercises. Then what could
// leave an earlier lesson on the paper: a browser that does not say when printing ended, a quick change of lesson, a
// change of language, and Print Studio. Last, real PDF files are read back.
// Run:  node tests/ministry-print-lessons-browser.mjs        (PDF text is read with pdftotext, when it is installed)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {chromium, launchOptions, root, fileURL, serve} from './browser-support.mjs';

const read = f => fs.readFileSync(path.join(root, f), 'utf8'), course = JSON.parse(read('content-review/children-youth/course.json'));
const AGES = ['LE', 'BA', 'RT'], LANGS = ['en', 'tl', 'ceb'], list = f => { const t = read(f); return JSON.parse(t.slice(t.indexOf(',', t.indexOf('FOTChildren.add(')) + 1, t.lastIndexOf(')'))); };
const coloring = list('ministry/data/coloring.en.js');
// The lesson as it was written, not as the app has it. The writers' own numbers (#D01, #Q01) are not part of the text.
const unnumbered = s => s.replace(/^#[DQ]\d+\s+/, '');
const source = (age, id, lang) => {
  const out = {title: '', discussion: [], answers: [], quiz: [], application: [], objectives: []}; let part = '';
  for (const line of read(`content-review/children-youth/${age}-${id}.${lang}.txt`).split('\n')) {
    if (line.startsWith('title: ')) out.title = line.slice(7);
    else if (line.startsWith('## ')) part = line.slice(3).trim();
    else if (part === 'discussion' && line.startsWith('- ')) out.discussion.push(unnumbered(line.slice(2)));
    else if (part === 'discussion' && line.startsWith('  = ')) out.answers.push(line.slice(4));
    else if (part === 'quiz' && line.startsWith('? ')) out.quiz.push({q: unnumbered(line.slice(2)), right: ''});
    else if (part === 'quiz' && line.startsWith('* ')) out.quiz.at(-1).right = line.slice(2);
    else if ((part === 'application' || part === 'objectives') && line.startsWith('- ')) out[part].push(line.slice(2));
  }
  return out;
};
const lessons = lang => course.lessons.flatMap(l => AGES.filter(age => fs.existsSync(path.join(root, `content-review/children-youth/${age}-${l.id}.${lang}.txt`)))
  .map(age => ({age, id: l.id, lang, subject: l.title[lang], group: course.ages.find(a => a.id === age).title[lang], reading: l.reading[age], memory: l.memory[age], coloring: coloring[l.id]?.filter(x => !x.ages || x.ages.includes(age)).map(x => x.file) || '', ...source(age, l.id, lang)})));

const browser = await chromium.launch(launchOptions), errors = [];
const open = async (base, lang, context) => {
  const page = await (context || browser).newPage();
  page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => { errors.push(d.message()); d.dismiss(); });
  await page.addInitScript(l => { localStorage.setItem('be-lang', l); window.sheets = []; window.ends = true; window.print = () => { const b = document.querySelector('#ministry-print'); window.sheets.push(b ? b.cloneNode(true) : null); if (window.ends) setTimeout(() => dispatchEvent(new Event('afterprint'))); }; }, lang);
  await page.goto(base + '#/teach/children'); await page.locator('#view a[href="#/teach/children/LE"]').first().waitFor();
  await page.evaluate(() => {
    // Opens a lesson, presses its print buttons one after another, and compares each sheet with the source.
    window.audit = async l => {
      const wait = async (test, what) => { for (let n = 0; !test(); n++) { if (n > 1500) throw Error(`${l.age}-${l.id}.${l.lang}: ${what}`); await new Promise(r => setTimeout(r, 4)); } };
      const flat = s => s.replace(/\s+/g, ' ').trim(), bare = s => flat(s.replace(/\[[^\]]+\]/g, '')), words = s => flat(s.replace(/[[\]]/g, ''));
      const links = refs => refs.split(';').map(r => { const d = document.createElement('p'); d.innerHTML = refLink(refList(r.trim())[0]); return d.querySelector('a').getAttribute('href'); });
      const faults = [], name = `${l.age}-${l.id}.${l.lang}`;
      location.hash = `#/teach/children/${l.age}/${l.id}`;
      await wait(() => document.querySelector(`#view [data-tools] a[href="#/teach/children/${l.age}/games/${l.id}"]`), 'did not open');
      const verse = (await Promise.all(l.memory.split(';').map(r => verses(refList(r.trim())[0], LANG_ED[l.lang], 30)))).map(v => flat(v.map(x => x.t).join(' ')));
      for (const kind of ['student', 'teacher', 'plan', 'activity', ...(l.coloring ? ['coloring'] : [])]) {
        const before = window.sheets.length, button = document.querySelector(`#view [data-tool="${kind}"]`);
        await wait(() => !button.disabled, 'button'); button.click(); await wait(() => window.sheets.length > before, kind + ' was not printed');
        const box = window.sheets.at(-1), bad = what => faults.push(`${name} ${kind}: ${what}`);
        window.sheets.length = 0;
        if (!box) { bad('empty'); continue; }
        const plain = box.cloneNode(true); plain.querySelectorAll('style, a').forEach(x => x.remove());
        const text = flat(plain.textContent), full = (() => { const c = box.cloneNode(true); c.querySelectorAll('style').forEach(x => x.remove()); return flat(c.textContent); })();
        const has = (part, what) => { if (part && !text.includes(part) && !full.includes(part)) bad(`${what} is not on the paper: ${part.slice(0, 60)}`); };
        const title = flat(box.querySelector('h1')?.textContent || '');
        if (title !== flat((() => { const d = document.createElement('p'); d.textContent = l.title.replace(/[[\]]/g, ''); return d.textContent; })()) && bare(title) !== bare(l.title)) bad(`the heading is "${title}", the lesson is "${l.title}"`);
        if (box.dataset.lesson !== name) bad(`made for ${box.dataset.lesson}`);
        if (!full.includes(`${l.age}-${l.id}`)) bad('no lesson number');
        has(l.group, 'the age group');
        const at = [...box.querySelectorAll('a')].map(a => a.getAttribute('href'));
        for (const href of links(l.reading)) if (!at.includes(href)) bad('a Bible reading is missing: ' + href);
        if (kind === 'student' || kind === 'teacher') {
          const items = [...plain.querySelectorAll('ol')].map(o => o.children.length);
          if (items[0] !== l.discussion.length || items[1] !== l.quiz.length) bad(`${items} questions, the lesson has ${l.discussion.length} and ${l.quiz.length}`);
          l.discussion.forEach(x => has(bare(x), 'a discussion question')); l.quiz.forEach(x => has(bare(x.q), 'a quiz question'));
        }
        if (kind === 'student') { l.application.forEach(x => has(bare(x), 'an exercise')); if (box.textContent.includes('✓')) bad('an answer is given away'); }
        if (kind === 'teacher') {
          verse.forEach(x => has(x, 'the memory verse')); l.answers.forEach(x => has(bare(x), 'an answer')); l.objectives.forEach(x => has(bare(x), 'an objective'));
          [...plain.querySelectorAll('ol')][1].querySelectorAll('strong').forEach((s, i) => { if (flat(s.textContent) !== '✓ ' + words(l.quiz[i].right)) bad(`answer ${i + 1} is ${s.textContent}`); });
        }
        if (kind === 'plan') { verse.forEach(x => has(x, 'the memory verse')); l.discussion.forEach(x => has(bare(x), 'a question')); l.application.forEach(x => has(bare(x), 'a step')); }
        if (kind === 'activity') l.application.forEach(x => has(bare(x), 'a step'));
        if (kind === 'coloring' && [...box.querySelectorAll('img')].map(i => i.getAttribute('src').replace(/^.*ministry\/art\//, '')).join() !== l.coloring.join()) bad(box.querySelector('img').src);
      }
      return faults;
    };
  });
  return page;
};
const lesson = async (page, id) => { await page.evaluate(h => { location.hash = h; }, `#/teach/children/${id}`); await page.locator(`#view [data-tools] a[href="#/teach/children/${id.replace('/', '/games/')}"]`).waitFor(); };
const press = async (page, kind) => { const n = await page.evaluate(() => window.sheets.length); await page.locator(`#view [data-tool="${kind}"]`).click(); await page.waitForFunction(n => window.sheets.length > n, n); };

const served = await serve(root);
try {
  // 1. Every lesson, one after another. Tagalog and Cebuano come from a server, English straight from the folder.
  const faults = []; let sheets = 0, count = 0;
  await Promise.all(LANGS.map(async lang => {
    const page = await open(lang === 'en' ? fileURL(root) : served.url, lang), all = lessons(lang);
    for (let i = 0; i < all.length; i += 20) faults.push(...(await page.evaluate(async some => { const out = []; for (const l of some) out.push(...await window.audit(l)); return out; }, all.slice(i, i + 20))));
    count += all.length; sheets += all.reduce((n, l) => n + 4 + !!l.coloring, 0); await page.close();
  }));
  assert.equal(count, 1005);
  if (faults.length) { const kinds = {}; faults.forEach(f => { const k = f.replace(/^\S+ \S+: /, '').split(/[:"]/)[0]; kinds[k] = (kinds[k] || 0) + 1; }); console.log(faults.length, 'faults', kinds, '\nthe first:\n' + faults.slice(0, 12).join('\n')); }
  assert.equal(faults.length, 0);
  console.log(`PASS every lesson: ${sheets} sheets of ${count} lessons, each with its own content`);

  // 2. What could leave an earlier lesson on the paper. The browser's own Print command prints what is in the page.
  const page = await open(fileURL(root), 'en'), left = () => page.evaluate(() => document.querySelector('#ministry-print h1')?.textContent || '');
  await page.evaluate(() => { window.ends = false; });
  await lesson(page, 'LE/T01'); await press(page, 'student'); await lesson(page, 'BA/J05');
  assert.equal(await left(), '', 'a browser that does not say when printing ended: the sheet of the lesson before is still in the page');
  await press(page, 'student'); await page.keyboard.press('Shift');
  assert.equal(await left(), '', 'the sheet stays in the page after the reader goes on');
  await press(page, 'student'); await page.locator('[data-lang="tl"], #lang [value="tl"]').first().click();
  await page.waitForFunction(() => document.querySelector('#view article')?.lang !== 'en' && document.querySelector('#view [data-tools]'));
  assert.equal(await left(), '', 'the sheet of the language before is still in the page');
  await page.close();

  // A sheet that is still being made when the reader goes to another lesson is not printed.
  const quick = await open(served.url, 'en');
  await lesson(quick, 'LE/T01'); await press(quick, 'student'); await lesson(quick, 'RT/T30');
  await quick.route('**/data/bible/**', async r => { await new Promise(go => setTimeout(go, 700)); await r.continue(); });
  await quick.evaluate(() => { window.sheets.length = 0; for (const k of Object.keys(bibleCache)) delete bibleCache[k]; for (const k of Object.keys(bibleWait)) delete bibleWait[k]; });
  await quick.locator('#view [data-tool="teacher"]').click(); await lesson(quick, 'LE/J01'); await quick.waitForTimeout(1500);
  assert.deepEqual(await quick.evaluate(() => window.sheets.map(b => b?.dataset.lesson)), [], 'the lesson before was printed on the page of the next one');
  // After Print Studio, whose sheets hide everything else, a lesson prints itself.
  await quick.evaluate(() => { location.hash = '#/print/tracts/romans-road'; }); await quick.locator('.ps-actions button').first().waitFor(); await quick.waitForFunction(() => { dispatchEvent(new Event('beforeprint')); return document.getElementById('ps-print'); }, null, { polling: 200, timeout: 10000 }).catch(() => {}); assert.equal(await quick.locator('#ps-print').count(), 1);
  await lesson(quick, 'BA/J05'); await press(quick, 'student');
  assert.deepEqual(await quick.evaluate(() => [window.sheets.at(-1).dataset.lesson, !!document.querySelector('#ps-print'), document.body.classList.contains('ps-printing')]), ['BA-J05.en', false, false]);
  await quick.close();
  console.log('PASS nothing of an earlier lesson, language or Print Studio is left');

  // 3. Real PDF files: each age, each level, each language, in one window that is never reloaded.
  let pdftotext = true; try { execFileSync('pdftotext', ['-v'], {stdio: 'ignore'}); } catch { pdftotext = false; }
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'fot-print-')), flat = s => s.replace(/[\s\u00a0]+/g, '');
  try {
    let files = 0; const seen = new Set();
    await Promise.all(LANGS.map(async lang => {
      const page = await open(fileURL(root), lang), all = lessons(lang); await page.evaluate(() => { window.ends = false; });
      const some = course.levels.flatMap(v => AGES.flatMap(age => all.filter(l => l.id[0] === v.id && l.age === age).slice(1, 2)));
      for (const l of some) for (const kind of ['student', 'teacher', ...(l.coloring ? ['coloring'] : [])]) {
        await lesson(page, `${l.age}/${l.id}`); await press(page, kind);
        const pdf = await page.pdf({preferCSSPageSize: true, format: 'A4', margin: {top: '1cm', bottom: '1cm', left: '1cm', right: '1cm'}}), [, w, h] = pdf.toString('latin1').match(/\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/);
        assert.ok(Math.abs(Math.min(w, h) - 595) < 2 && Math.abs(Math.max(w, h) - 842) < 2, `A4: ${w}×${h}`); files++;
        if (!pdftotext) continue;
        const file = path.join(work, `${l.age}-${l.id}-${lang}-${kind}.pdf`); fs.writeFileSync(file, pdf);
        const text = flat(execFileSync('pdftotext', ['-raw', file, '-'], {encoding: 'utf8'})), where = path.basename(file), clean = s => flat(s.replace(/\[[^\]]+\]/g, ''));
        assert.ok(text.startsWith(clean(l.title)), `${where}: ${text.slice(0, 60)}`); assert.ok(text.includes(`${l.age}-${l.id}`), where);
        if (kind !== 'coloring') for (const q of l.quiz) for (const piece of q.q.split(/\[[^\]]+\]/)) assert.ok(text.includes(flat(piece)), `${where}: ${q.q}`); // the reference between the pieces is shown with the book's own name
        assert.ok(!seen.has(text), where + ' is the same as another'); seen.add(text);
      }
      await page.close();
    }));
    console.log(`PASS PDF: ${files} files${pdftotext ? ', read back and all different' : ' made; pdftotext is not installed, so their text was not read'}`);
  } finally { fs.rmSync(work, {recursive: true, force: true}); }
  assert.deepEqual([...new Set(errors)], []);
} finally { await browser.close(); await served.close(); }
