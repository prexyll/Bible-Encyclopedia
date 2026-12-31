// The ministry's classroom view, the slides for the Presentation Control Center and the printed sheets, made from the
// lesson that is open. Loaded only when a button for them is pressed. Nothing is sent; no sheet asks for a child's name.
var FOTClassroom = globalThis.FOTClassroom || (() => {
  const WORDS = {
    en: { back: 'Back', next: 'Next', close: 'Close', answer: 'Show the answer', fill: 'Fill in the missing words', search: 'Find these words from the memory verse', mine: 'My answer', key: 'Teacher sheet (answers)',
      plan: 'Lesson plan', steps: ['Welcome and prayer', 'Bible reading', 'Memory verse', 'Lesson', 'Activity', 'Discussion and quiz', 'Application and prayer'], minutes: 'minutes', need: 'Bibles, this plan, paper and pencils. No screen is needed.', suggest: 'Activities that need no screen', taught: 'Taught on:', notes: 'Notes for next time:',
      activity: 'Activity sheet', secret: 'Secret message: each number is a letter (A is 1)', cards: 'Cards to cut out (the leader keeps the answers)',
      bingo: 'Bible bingo', calls: 'For the leader: what to read', crossword: 'Crossword', across: 'Across', down: 'Down', teaching: 'Teaching cards', record: 'Class record', recordHead: ['Date', 'Lesson', 'How many came', 'What to review'] },
    tl: { back: 'Bumalik', next: 'Susunod', close: 'Isara', answer: 'Ipakita ang sagot', fill: 'Punan ang nawawalang salita', search: 'Hanapin ang mga salitang ito mula sa talata', mine: 'Sagot ko', key: 'Pang-guro (mga sagot)',
      plan: 'Plano ng aralin', steps: ['Pagbati at panalangin', 'Pagbasa ng Biblia', 'Talatang sauluhin', 'Aralin', 'Gawain', 'Talakayan at pagsusulit', 'Pagsasabuhay at panalangin'], minutes: 'minuto', need: 'Mga Biblia, ang planong ito, papel at lapis. Hindi kailangan ng screen.', suggest: 'Mga gawaing walang screen', taught: 'Itinuro noong:', notes: 'Tala para sa susunod:',
      activity: 'Pahina ng gawain', secret: 'Lihim na mensahe: bawat numero ay isang titik (A ay 1)', cards: 'Mga kard na gugupitin (hawak ng tagapanguna ang sagot)',
      bingo: 'Bingo sa Biblia', calls: 'Para sa tagapanguna: ang babasahin', crossword: 'Crossword', across: 'Pahalang', down: 'Pababa', teaching: 'Mga kard sa pagtuturo', record: 'Talaan ng klase', recordHead: ['Petsa', 'Aralin', 'Ilan ang dumalo', 'Babalikan'] },
    ceb: { back: 'Balik', next: 'Sunod', close: 'Sirad-i', answer: 'Ipakita ang tubag', fill: 'Sudli ang nawala nga mga pulong', search: 'Pangitaa kining mga pulong gikan sa bersikulo', mine: 'Akong tubag', key: 'Alang sa magtutudlo (mga tubag)',
      plan: 'Plano sa leksiyon', steps: ['Pag-abiabi ug pag-ampo', 'Pagbasa sa Biblia', 'Bersikulo nga sag-uloon', 'Leksiyon', 'Buluhaton', 'Panaghisgot ug pagsulay', 'Pagkinabuhi ug pag-ampo'], minutes: 'ka minuto', need: 'Mga Biblia, kining plano, papel ug lapis. Dili kinahanglan og screen.', suggest: 'Mga buluhaton nga walay screen', taught: 'Gitudlo niadtong:', notes: 'Nota alang sa sunod:',
      activity: 'Panid sa buluhaton', secret: 'Tinagong mensahe: matag numero usa ka letra (A mao ang 1)', cards: 'Mga kard nga guntingon (ang nanguna magkupot sa tubag)',
      bingo: 'Bingo sa Biblia', calls: 'Alang sa nanguna: ang basahon', crossword: 'Crossword', across: 'Pahigda', down: 'Paubos', teaching: 'Mga kard sa pagtudlo', record: 'Talaan sa klase', recordHead: ['Petsa', 'Leksiyon', 'Pila ang mitambong', 'Balikan'] },
  };
  const list = (items, rich) => `<ul>${items.map(x => `<li>${rich(x)}</li>`).join('')}</ul>`;
  const passages = async (refs, lang) => Promise.all(refs.split(';').map(async part => {
    const r = refList(part.trim())[0];
    return { name: refName(r, LANG_ED[lang]), text: (await verses(r, LANG_ED[lang], 30)).map(x => x.t).join(' ') };
  }));

  // ---------- Classroom view: one idea on the screen at a time ----------
  // The teacher chooses words, the lesson's picture, or both. Every slide fits the screen: the letters get a little
  // smaller, and what still does not fit goes on to a slide of its own. Nobody has to scroll before a class.
  let shut = () => {};
  const CHOICE = 'be-ministry-show';
  // English until a native reader has checked the Tagalog and Cebuano words, as the notes under the pictures are.
  const SHOW = { name: 'What to show', text: 'Text only', picture: 'Picture only', both: 'Picture + text', failed: 'The picture could not be loaded. The words are shown.' };
  async function slides({ lesson, lang, words, rich, title, group, reading, memory, pictures = [], picture, noteLang, here = () => true }) {
    const w = WORDS[lang], verse = await passages(memory, lang);
    if (!here()) return; // the reader went on while the verse was read
    // One entry for each idea: a heading, its parts in order, and whether a picture suits it. The verse to learn, the
    // questions and the quiz stay in words, so that a picture never gives an answer away.
    const one = (tag, text, as = rich) => ({ tag, text, as });
    const all = [
      { head: `<h1>${rich(title)}</h1>`, parts: [one('p', group, esc)], first: true },
      { head: `<h2>${words.objectives}</h2>`, parts: lesson.objectives.map(x => one('li', x)) },
      { head: `<h2>${words.reading}</h2>`, parts: reading.split(';').map(r => one('li', `[${r.trim()}]`)), art: true },
      { head: `<h2>${words.memory}</h2>`, parts: verse.flatMap(v => [one('p', v.text, esc), one('strong', v.name, esc)]) },
    ];
    for (const [kind, text] of lesson.explanation) {
      if (kind === 'h') all.push({ head: `<h2>${rich(text)}</h2>`, parts: [], art: true });
      else all[all.length - 1].parts.push(one(kind === 'view' ? 'view' : 'p', text));
    }
    all.push({ head: `<h2>${words.application}</h2>`, parts: lesson.application.map(x => one('li', x)) });
    for (const [question] of lesson.discussion) all.push({ head: `<h2>${words.discussion}</h2>`, parts: [one('p', question)] });
    for (const q of lesson.quiz) {
      const right = q.choices[q.correct].replace(/[[\]]/g, '');
      all.push({ head: `<h2>${words.quiz}</h2>`, parts: [one('p', q.q), ...q.choices.map(c => one('li', c.replace(/[[\]]/g, ''), esc))],
        ask: `<p><button type="button" class="btn" data-answer>${w.answer}</button></p>`, answer: `<p><strong>✓ ${esc(right)}</strong> ${rich(q.why)}</p>` });
    }
    const html = parts => {
      let out = '', list = false;
      for (const { tag, text, as } of parts) {
        if ((tag === 'li') !== list) out += (list = !list) ? '<ul>' : '</ul>';
        out += tag === 'view' ? `<blockquote><strong>${words.view}</strong><br>${as(text)}</blockquote>` : tag === 'strong' ? `<p><strong>${as(text)}</strong></p>` : `<${tag}>${as(text)}</${tag}>`;
      }
      return out + (list ? '</ul>' : '');
    };
    shut();
    const box = document.createElement('div');
    box.id = 'ministry-slides';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', title.replace(/[[\]]/g, ''));
    // data-round: an app update waits while the class is looking (js/main.js, presenting).
    box.setAttribute('data-round', '');
    box.tabIndex = -1;
    box.style.cssText = 'position:fixed;inset:0;z-index:1000;display:flex;flex-direction:column;background:#FFF8E9;color:#1b1b1b;font-size:clamp(21px,min(3.4vw,5.4vh),60px);line-height:1.4';
    const choice = pictures.length ? `<select data-show class="btn" lang="en" aria-label="${SHOW.name}">${['text', 'picture', 'both'].map(k => `<option value="${k}">${SHOW[k]}</option>`).join('')}</select>` : '';
    box.innerHTML = `<style>#ministry-slides a{color:inherit}#ministry-slides :is(h1,h2){margin:0 0 .35em;line-height:1.2;font-size:1.2em}#ministry-slides h1{font-size:1.5em}#ministry-slides :is(p,ul,blockquote){margin:.45em 0}#ministry-slides blockquote{padding:0 0 0 .6em}
      #ministry-slides [data-page]{height:100%;display:flex;gap:.8em}#ministry-slides [data-words]{flex:1;min-width:0;min-height:0;overflow:auto;overflow-wrap:break-word;display:flex;flex-direction:column}#ministry-slides [data-words]>:first-child{margin-top:auto}#ministry-slides [data-words]>:last-child{margin-bottom:auto}#ministry-slides [data-art]{flex:0 0 46%;min-height:0;display:flex}#ministry-slides svg{width:100%!important;height:100%!important;max-width:none!important}
      #ministry-slides [data-note]{font-size:max(15px,.55em)}#ministry-slides [data-bar]{display:flex;flex-wrap:wrap;gap:.4em;align-items:center;justify-content:center;margin:.4em;font-size:18px}#ministry-slides [data-at]{min-width:4.2em;text-align:center;white-space:nowrap}#ministry-slides [data-show]{flex:0 1 auto;min-width:0;max-width:11em}@media (max-width:480px){#ministry-slides [data-bar]{gap:.25em}#ministry-slides [data-bar] .btn{padding-inline:.5em;font-size:15px}#ministry-slides [data-at]{min-width:3em;font-size:14px}#ministry-slides [data-show]{max-width:8.6em;padding-inline:.4em .2em!important}}
      @media (orientation:portrait){#ministry-slides [data-page]{flex-direction:column}#ministry-slides [data-art]{flex-basis:38%}}#ministry-slides [data-only] [data-art]{flex:1}</style>
      <div data-slide style="flex:1;min-height:0;overflow:hidden;padding:.7em 5vw .2em"></div>
      <p data-bar><button type="button" class="btn" data-go="-1">${w.back}</button><span data-at></span><button type="button" class="btn main" data-go="1">${w.next}</button>${choice}<button type="button" class="btn" data-shut>${w.close}</button><span role="status" lang="en"></span></p>`;
    const slide = $('[data-slide]', box), pick = $('[data-show]', box), told = $('[role=status]', box);
    let mode = 'text', pages = [], at = 0;

    // ---- What fits ----
    const page = (inner, art, size) => `<div data-page${inner ? '' : ' data-only'} style="font-size:${size}px">${art ? `<div data-art>${picture(art)}</div>` : ''}${inner ? `<div data-words>${inner}</div>` : ''}</div>`;
    const fits = html => {
      slide.innerHTML = html;
      const text = $('[data-words]', slide);
      return text.scrollHeight <= text.clientHeight + 1 && text.scrollWidth <= text.clientWidth + 1;
    };
    // The most words of a text that fit, ended after a sentence where there is one.
    const cut = (part, test) => {
      const all = part.text.match(/\[[^\]]*\]\S*|\S+/g), take = n => ({ ...part, text: all.slice(0, n).join(' ') });
      let low = 1, high = all.length;
      while (low < high) { const mid = Math.ceil((low + high) / 2); if (test(take(mid))) low = mid; else high = mid - 1; }
      for (let n = low; n > low / 2; n--) if (/[.?!;:,]["”’)]*$/.test(all[n - 1])) { low = n; break; }
      return [take(low), { ...part, text: all.slice(low).join(' ') }];
    };
    function lay(entry, drawing, note = entry.first && drawing?.note ? `<p data-note lang="${noteLang}">${rich(drawing.note)}</p>` : '') {
      const base = parseFloat(getComputedStyle(box).fontSize), least = Math.min(base, Math.max(18, base * 0.7));
      const whole = entry.head + html(entry.parts) + note, full = whole + (entry.answer || ''), sizes = [1, 0.92, 0.84, 0.77, 0.7].map(k => Math.max(least, base * k));
      for (const size of sizes) if (fits(page(whole + (entry.ask || ''), drawing, size)) && (!entry.answer || fits(page(full, drawing, size)))) return [{ html: page(whole + (entry.ask || ''), drawing, size), after: entry.answer && page(full, drawing, size) }];
      if (note) return [...lay(entry, drawing, ''), { html: page(note, null, least) }]; // the note of the picture gets a slide of its own
      if (drawing) return lay(entry); // too many words to stand beside a picture: they get the whole slide
      const out = [];
      let left = [...entry.parts], now = [];
      const good = parts => fits(page(entry.head + html(parts), null, least)), close = () => { out.push({ html: page(entry.head + html(now), null, least) }); now = []; };
      while (left.length) {
        if (good([...now, left[0]])) now.push(left.shift());
        else if (now.length) close();
        else { const [some, rest] = cut(left[0], part => good([part])); now = [some]; left = rest.text ? [rest, ...left.slice(1)] : left.slice(1); close(); }
      }
      if (now.length) close();
      if (entry.answer) { // the question first; its answer takes the place of the last part of it
        const last = out[out.length - 1], q = html(entry.parts.slice(0, 1)), after = [entry.head + q + entry.answer, entry.head + entry.answer].map(x => page(x, null, least));
        const room = out.length === 1 ? entry.head + html(entry.parts) : '';
        if (room && fits(page(room + entry.ask, null, least))) last.html = page(room + entry.ask, null, least);
        else out.push({ html: page(entry.head + entry.ask, null, least) });
        out[out.length - 1].after = after.find(fits) || after[1];
      }
      return out;
    }
    function layout() {
      const was = pages[at], before = was ? at - pages.findIndex(p => p.entry === was.entry) : 0, shown = was?.shown;
      if (mode === 'picture') pages = pictures.map((p, entry) => ({ html: page('', p, 20), entry }));
      else {
        const side = all.filter(e => e.art);
        // Two pictures of one lesson are in Bible order: the first stands beside the first half of the lesson.
        pages = all.flatMap((e, entry) => lay(e, mode === 'both' && (e.first ? pictures[0] : e.art && pictures[Math.floor(side.indexOf(e) * pictures.length / side.length)])).map(p => ({ ...p, entry })));
      }
      return { entry: was?.entry ?? 0, before, shown };
    }
    const show = () => {
      const p = pages[at];
      slide.innerHTML = p.shown && p.after ? p.after : p.html;
      $('[data-at]', box).textContent = `${at + 1} / ${pages.length}`;
      $('[data-go="-1"]', box).disabled = !at;
      $('[data-go="1"]', box).disabled = at === pages.length - 1;
    };
    let place = 0; // where the words were, while only the picture is shown
    const again = () => { // the screen was turned or its size changed: the same idea stays in view
      const { entry, before, shown } = layout();
      const from = pages.findIndex(p => p.entry === entry), to = pages.filter(p => p.entry === entry).length;
      at = Math.max(0, from + Math.min(before, to - 1));
      if (shown && pages[at].after) pages[at].shown = true;
      show();
    };
    async function choose(next) {
      told.textContent = '';
      if (next !== 'text') {
        // The picture files are asked for only now. Until they have come, and if they do not come, the words stay.
        const got = await Promise.all(pictures.flatMap(p => p.layers).map(([file]) => { const i = new Image(); i.src = `ministry/art/${file}`; return i.decode().then(() => true, () => false); }));
        if (!box.isConnected || pick.value !== next) return;
        if (got.includes(false)) { pick.value = mode; told.textContent = SHOW.failed; return again(); }
      }
      if (mode !== 'picture') place = pages[at]?.entry ?? 0;
      if (mode === 'picture' || next === 'picture') pages = []; // the two kinds of slides are not counted alike
      mode = next;
      store.set(CHOICE, mode);
      layout();
      at = Math.max(0, mode === 'picture' ? 0 : pages.findIndex(p => p.entry === place));
      show();
    }
    const go = step => { pages[at].shown = false; at = Math.min(pages.length - 1, Math.max(0, at + step)); show(); };
    const key = e => {
      if (e.target === pick && e.key !== 'Escape') return; // the arrows choose in the list
      const step = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
      if (!step && e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      step ? go(step) : shut();
    };
    let wait = 0;
    const turned = () => { clearTimeout(wait); wait = setTimeout(again, 120); };
    shut = () => { clearTimeout(wait); box.remove(); removeEventListener('keydown', key, true); removeEventListener('hashchange', shut); removeEventListener('resize', turned); shut = () => {}; };
    addEventListener('keydown', key, true);
    addEventListener('hashchange', shut);
    addEventListener('resize', turned);
    box.onclick = e => {
      // A verse link opens the reader: the classroom view closes with the page.
      const button = e.target.closest('button');
      if (!button) return;
      if (button.dataset.go) go(+button.dataset.go);
      else if ('shut' in button.dataset) shut();
      else if ('answer' in button.dataset) { pages[at].shown = true; show(); box.focus(); }
    };
    if (pick) pick.onchange = () => { choose(pick.value); box.focus(); };
    document.body.append(box);
    again();
    box.focus();
    if (document.fonts?.status === 'loading') document.fonts.ready.then(() => { if (box.isConnected) again(); });
    const last = pick && store.get(CHOICE, 'text');
    if (['picture', 'both'].includes(last)) { pick.value = last; choose(last); }
  }

  // ---------- Printed sheets ----------
  // A sheet belongs to one lesson. It is not printed when the reader has already gone to another page, and it never waits in
  // the page for a later print: some browsers do not say when printing ended, and their Print command would print it again.
  function sheet(html, { here = () => true, code, lang } = {}) {
    $('#ministry-print')?.remove();
    if (!here()) return;
    const box = document.createElement('div');
    box.id = 'ministry-print';
    if (code) box.dataset.lesson = `${code}.${lang}`;
    box.innerHTML = `<style>#ministry-print{display:none}@media print{body>*:not(#ministry-print){display:none!important}html,body{height:auto!important;overflow:visible!important;background:#fff!important}
      #ministry-print{display:block;color:#000;font:12pt/1.45 Georgia,serif}#ministry-print a{color:#000;text-decoration:none}#ministry-print h1{font-size:18pt;margin:0}#ministry-print h2{font-size:13pt;margin:12pt 0 4pt;break-after:avoid}
      #ministry-print .write{border-bottom:1px solid #777;height:22pt}#ministry-print table{border-collapse:collapse;break-inside:avoid}#ministry-print td{width:18pt;height:18pt;text-align:center;font:12pt monospace}#ministry-print li{break-inside:avoid}#ministry-print .grid td{border:1px solid #000}#ministry-print .bingo td{width:110pt;height:48pt;font:12pt Georgia,serif}
      #ministry-print .how{border:1px solid #000;border-radius:6pt;padding:5pt 8pt;margin:8pt 0;break-inside:avoid;font-size:11.5pt;line-height:1.35}#ministry-print .how :is(ol,ul){margin:2pt 0 0;padding-left:16pt}#ministry-print .page{break-after:page}#ministry-print .cut{border:1px dashed #000;padding:8pt;margin:0 0 8pt;break-inside:avoid}#ministry-print .wide{width:100%}#ministry-print .wide td,#ministry-print .wide th{border:1px solid #000;height:30pt;font:11pt Georgia,serif;text-align:left;padding:0 4pt}}</style>${html}`;
    document.body.append(box);
    const over = ['afterprint', 'hashchange', 'pointerdown', 'keydown', 'change'], end = () => { box.remove(); over.forEach(k => removeEventListener(k, end, true)); };
    over.forEach(k => addEventListener(k, end, true));
    window.print();
  }
  // Words of the memory verse hidden in a square of letters, across and down.
  function puzzle(text) {
    const size = 12, words = [...new Set((text.match(/\p{L}{3,}/gu) || []).map(x => x.toUpperCase()))].filter(x => x.length <= size).sort((a, b) => b.length - a.length).slice(0, 6);
    const grid = Array.from({ length: size }, () => Array(size).fill(''));
    const placed = words.filter(word => {
      for (let tries = 0; tries < 200; tries++) {
        const down = Math.random() < 0.5, line = Math.floor(Math.random() * size), from = Math.floor(Math.random() * (size - word.length + 1));
        const cells = [...word].map((_, i) => down ? [from + i, line] : [line, from + i]);
        if (cells.every(([y, x], i) => !grid[y][x] || grid[y][x] === word[i])) { cells.forEach(([y, x], i) => { grid[y][x] = word[i]; }); return true; }
      }
      return false;
    });
    const letters = 'ABDEGHIKLMNOPRSTUWY', any = () => letters[Math.floor(Math.random() * letters.length)];
    return { words: placed, html: `<table>${grid.map(row => `<tr>${row.map(c => `<td>${esc(c || any())}</td>`).join('')}</tr>`).join('')}</table>` };
  }
  // What to do with the sheet, in a frame above the work. Words: ministry/guide.<lang>.js, print.
  const frame = (guide, lines, tag = 'ol') => `<div class="how"><strong>${guide.title}</strong><${tag}>${lines.filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</${tag}></div>`;
  // The lesson's title, then its age group, number and subject, so that no two sheets look alike.
  const head = ({ rich, title, subject, code, group, reading }) => `<h1>${rich(title)}</h1><p>${esc(group)} · ${esc(code)}${subject === title ? '' : ` · ${esc(subject)}`} · ${reading.split(';').map(r => rich(`[${r.trim()}]`)).join('; ')}</p>`;
  async function student(what) {
    const { lesson, lang, words, rich, memory, guide } = what, w = WORDS[lang], verse = await passages(memory, lang);
    const gaps = text => text.split(' ').map((x, i) => i % 4 === 2 ? x.replace(/[\p{L}’'-]+/u, '________') : x).join(' ');
    const find = puzzle(verse.map(v => v.text).join(' '));
    sheet(`${head(what)}<h2>${words.memory}: ${w.fill}</h2><p><em>${esc(guide.fill)}</em></p>${verse.map(v => `<p>${esc(gaps(v.text))} (${esc(v.name)})</p>`).join('')}
      <h2>${words.discussion}</h2><ol>${lesson.discussion.map(([q]) => `<li>${rich(q)}<div class="write"></div><div class="write"></div></li>`).join('')}</ol>
      <h2>${words.quiz}</h2><p><em>${esc(guide.quiz)}</em></p><ol>${lesson.quiz.map(q => `<li>${rich(q.q)}<br>${q.choices.map(c => `☐ ${esc(c.replace(/[[\]]/g, ''))}`).join(' &nbsp; ')}</li>`).join('')}</ol>
      <h2>${w.search}</h2><p><em>${esc(guide.find)}</em></p>${find.html}<p>${find.words.map(esc).join(' · ')}</p>
      <h2>${words.application}</h2>${list(lesson.application, rich)}<p>${w.mine}:</p><div class="write"></div><div class="write"></div>`, what);
  }
  async function teacher(what) {
    const { lesson, lang, words, rich, memory } = what, w = WORDS[lang], verse = await passages(memory, lang);
    sheet(`${head(what)}<p><strong>${w.key}</strong>${lesson.status === 'approved' ? '' : ` — ${lang === 'en' ? words.draft : words.draftLang}`}</p>
      <h2>${words.objectives}</h2>${list(lesson.objectives, rich)}<h2>${words.memory}</h2>${verse.map(v => `<p>${esc(v.text)} (${esc(v.name)})</p>`).join('')}
      <h2>${words.answers}</h2><ol>${lesson.discussion.map(([q, a]) => `<li>${rich(q)}<br><em>${rich(a)}</em></li>`).join('')}</ol>
      <h2>${words.quiz}</h2><ol>${lesson.quiz.map(q => `<li>${rich(q.q)}<br><strong>✓ ${esc(q.choices[q.correct].replace(/[[\]]/g, ''))}</strong> ${rich(q.why)}</li>`).join('')}</ol>
      ${lesson.teacher.map(([title, items]) => `<h2>${rich(title)}</h2>${list(items, rich)}`).join('')}`, what);
  }
  // ---------- Presentation Control Center ----------
  // The lesson as ordinary text slides, added to the service schedule. The operator edits and shows it like any other item.
  const bare = s => String(s).replace(/[[\]]/g, '');
  async function deck({ lesson, lang, words, title, group, reading, memory }) {
    const w = WORDS[lang], verse = await passages(memory, lang);
    const all = [[title, group], [words.objectives, lesson.objectives.join('\n')], [words.reading, reading.split(';').map(r => r.trim()).join('\n')],
      ...verse.map(v => [`${words.memory}: ${v.name}`, v.text])];
    for (const [kind, text] of lesson.explanation) {
      if (kind === 'h') all.push([text, '']);
      else {
        const line = kind === 'view' ? `${words.view}: ${text}` : text, last = all[all.length - 1];
        if (!last[1]) last[1] = line; else all.push([last[0], line]);
      }
    }
    all.push([words.application, lesson.application.join('\n')]);
    lesson.discussion.forEach(([question]) => all.push([words.discussion, question]));
    lesson.quiz.forEach(q => all.push([words.quiz, `${q.q}\n${q.choices.join('\n')}`], [w.answer, `✓ ${q.choices[q.correct]}\n${q.why}`]));
    return all.map(([head, body]) => ({ title: bare(head), body: bare(body) }));
  }
  async function schedule(what) {
    const slides = await deck(what);
    await loadLater(['hymnal', 'present', 'control']);
    FOTShow.add({ type: 'text', language: what.lang, title: bare(what.title).slice(0, 200), data: { type: 'text', slides, from: what.lang, background: { id: 'classic' } } });
    return slides.length;
  }

  // ---------- More printed sheets ----------
  // A lesson plan that fits the lesson's minutes. Activities named need no screen.
  async function plan(what) {
    const { lesson, lang, words, rich, memory, minutes, activities } = what, w = WORDS[lang], verse = await passages(memory, lang);
    const share = [0.08, 0.1, 0.12, 0.35, 0.15, 0.12], times = share.map(x => Math.max(2, Math.round(x * minutes)));
    times.push(Math.max(2, minutes - times.reduce((a, b) => a + b, 0)));
    const detail = ['', reading(what), verse.map(v => `${esc(v.text)} (${esc(v.name)})`).join('<br>'),
      lesson.explanation.filter(([k]) => k === 'h').map(([, x]) => rich(x)).join(' · '), activities.map(esc).join(' · '),
      lesson.discussion.map(([q]) => rich(q)).join('<br>'), lesson.application.map(rich).join('<br>')];
    sheet(`${head(what)}<p><strong>${w.plan}</strong> · ${minutes} ${w.minutes}${lesson.status === 'approved' ? '' : ` — ${lang === 'en' ? words.draft : words.draftLang}`}</p><p>${w.need}</p>
      <h2>${words.objectives}</h2>${list(lesson.objectives, rich)}
      <ol>${w.steps.map((step, i) => `<li><strong>${step}</strong> — ${times[i]} ${w.minutes}<br>${detail[i]}</li>`).join('')}</ol>
      ${lesson.teacher.map(([title, items]) => `<h2>${rich(title)}</h2>${list(items, rich)}`).join('')}
      <h2>${w.taught}</h2><div class="write"></div><h2>${w.notes}</h2><div class="write"></div><div class="write"></div>`, what);
  }
  const reading = ({ reading: refs, rich }) => refs.split(';').map(r => rich(`[${r.trim()}]`)).join('; ');
  // The memory verse as a secret message, and this lesson's acting, drawing, treasure, gospel and teaching cards.
  const PROMPT_KINDS = ['charades', 'drawing', 'treasure', 'gospel', 'peer'];
  const cards = (more, lang, rich, only, guide) => PROMPT_KINDS.flatMap(kind => (more[kind] || []).filter(x => !only || x.lessons.includes(only))
    .map((x, i) => `${i ? '' : `<p style="break-after:avoid"><strong>${esc(FOTMore.WORDS[lang][kind])}:</strong> <em>${esc(guide.cards[kind])}</em></p>`}<div class="cut"><strong>${esc(FOTMore.WORDS[lang][kind])}</strong><br>${esc(x.prompt)}<br><small>${esc(x.notes)} (${rich(`[${x.ref}]`)})</small></div>`)).join('');
  async function activity(what) {
    const { lesson, lang, words, rich, memory, more, id, age, guide } = what, w = WORDS[lang], verse = await passages(memory, lang);
    const mine = cards(more, lang, rich, id, guide), key = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((x, i) => `${i + 1} = ${x}`).join(', ');
    sheet(`${head(what)}<p><strong>${w.activity}</strong></p>
      <h2>${w.secret}</h2>${frame(guide, [...guide.secret.map(x => x.replace('{key}', key)), age === 'LE' && guide.secretLE])}${verse.map(v => `<p style="font-family:monospace;white-space:pre-wrap;line-height:2.4">${esc(FOTMore.code(v.text, new Set(['E', 'A'])))}</p><p>(${esc(v.name)}) · 1=A 5=E</p>`).join('')}
      <h2>${words.application}</h2><p><em>${esc(guide.apply)}</em></p>${lesson.application.map(x => `<p>☐ ${rich(x)}</p>`).join('')}${mine ? `<h2>${w.cards}</h2>${mine}` : ''}`, what);
  }
  // ---------- Bingo, crossword, teaching cards and class record of one lesson ----------
  // Words too common to be worth finding: the most frequent ones in the lessons, without the Bible's own great words.
  const COMMON = {
    en: 'thus ones around straight female male kinds tight holds else twice themselves yourself yourselves myself whose wherefore wherein thereof hereby whosoever anyone everyone enough along until during within what with that when does them said from this they your about have good will tell unto then were would before someone word which help come answers question their shall person without first where vary never every should give name says things told some only read came through trust there like many child after others made keep know gave those away make even also thou asked being work time answer still need shows must into than right another again three wrong think speak himself other more write believe something same went difficult because take friend later works each hath show thank great these start called gives given cannot could both thing means week real place fear against thee today christians received find look want down body back together over upon mean kind saying grown save done safe talk honest call just home heard adult whom questions while hand spoke died alone trusted teach kept choose hard faithful comes between days bring anyone true might sent believed further care often leave keeps ever feel answered speaks change promised water receive listen wise small hold learn well therefore took under live brought been hear short long part different hurt stop prayed trusting such power knew follow nothing doing parent lost little once serve near coming among voice stay calls very living here behold test walk needed promises picture most makes matters honestly helps turn seek next left differ young seen share tells neither confess daily believing dead enough strong used understand matter harm night difference already much though able self better testament become loved acts point knowledge teaching whether saith wants wait stand shalt yourself whosoever saves blood reading found according always pride taken return treat rose city years message judgment warning wisdom forgive jerusalem looked rule kindness news born asks whole wrote rightly gifts perish truly everyone remember purpose alive explain last order sheep giving times sinned servant eternal written needs refuse resurrection whose cares passage fruit follows fell light teachers praying open loves toward knows afraid believeth forgiveness rather ready offered repentance safety sorry abraham moses brethren danger everything taught names plan began fall',
    tl: 'sapagkat sapagkat nanatiling pitong kaninong panig kanya kanyang bantayang kaninong sinuman anuman araw-araw saanman gayundin samantala samakatuwid doon ganito ganyan hindi isang nang siya niya upang sinabi kung bakit walang kaniyang huwag lahat kaniya sila paano tungkol salita natin tayo sapagka para kapag sagot tanong sabihin sinasabi nito bagay dapat sino araw bago dahil kasama kayo gaya sarili mula nila ngayon bata iyon maaaring bawat pamamagitan maging tapat gawa iyong aking ginawa nasa niyang saan loob mabuti pagkatapos mabuting atin ayon lamang kundi ating ibig bilang inyong saka ngunit tunay mong kanila matanda gumawa kaya ibinigay kailangan siyang ipinakikita akin inyo basahin ibang manalangin kailanman gusto buong kanilang dalawang tulong taong gawin sumunod tatlong bagong humingi datapuwa linggo wala paraan mahirap gayon ninyo dumating mali mahalaga maraming tayong lang alam ginagawa nguni totoo maaari sariling isulat ngayong magsabi cristiano panahon naman ilang ikaw nakita sinoman kang magsimula unang anong muna nakikita bahagi nating dito hanggang ipanalangin namatay pasalamatan naging gawain kailan sumampalataya tinatawag marami iisang kahit magsalita pumili matuwid nagbibigay pang pagiging laban itanong habang utos nagtitiwala kuwento anomang bang masama pasasalamat muling sumasampalataya gagawin higit batang mabait ibinibigay tinatanggap magiging sumagot muli narito oras madalas itinuturo lugar sumusunod lalaki kayong malakas tama guro bawa silang baga nabuhay nagsalita isipan malapit pagkain makinig mabubuting babae itong rito mahihirap kong tumulong mismo lumapit harap kailangang sinomang tinanggap pumunta malaking salitang hanapin nagliligtas dahilan pagkakaiba nagbigay parang sapat taon tahimik ayaw pinuno kanino kabaitan patuloy halaga magtiwala mahal sasabihin nagsasalita dakilang akong kahulugan kaysa nagkasala maliit ring lalaking tinawag aling sabi kaaway ilalim dalawa magagawa nalalaman hanggan nanalangin usapan galit malinaw lalake pangalanan panginoong kanyang nilang magbigay binabanggit magpakailan binigyan nangyari gumagawa sumulat patay nilalang gabi babala maikling layunin maliliit tupa agad nangangailangan bansa narinig panganib habag gawing bumalik darating magtanong karamihan dako namin dugo nagsasabi roon paggawa bato binabasa pangangailangan jerusalem mensahe pagkabuhay tiyak makita tagapagligtas dalhin doon kalooban tumutulong tanggapin nagiging pagsamba umalis isip taga ganap noong tumanggi malayo kaibigang gamitin lingkod gitna payo alin pangungusap alalahanin lubos lumalapit pananaw gayunman mayroon dagat ganito nagsabi tingnan nangako kapalit abraham kabutihan iligtas naparito hilingin tiwala makatutulong maling paglilingkod mananampalatayang hakbang kausapin inilagay naiiba susunod malinis pastor ipinahahayag panahong',
    ceb: 'makaingon pagkahuman niadto didto bisag samtang busa tingali kinsang unsaon nakakaplag adtong niadtong dili iyang siya unsa wala tawo kini kang uban aron imong kaniya miingon niya nganong walay alang sila kinsa kita pulong bahin apan usab niini bisan gikan adunay pangutana tanan pinaagi ingon ayaw kanimo tungod tubag butang atong karon matag maayong kamo adlaw unya ilang bata tinuod magtutuo akong gibuhat giunsa kaugalingon maayo mahimong buhat lainlain duha nato kinabuhi kanato ngadto tanang sultihi kanila unsaon isulti hamtong lisod sama diha niining gusto kanako nimo gayod anaa kong busa lang gihatag sayop kaninyo unsang gipakita mahimo kondili amahan angay ngalan tabang basaha isip kaugalingong kaayo nila inyong ikaw kining sulod ninyo kinahanglan gihapon kinahanglang yuta giingon sumala gitawag matinud buhata kanunay isulat dapit paagi panahon anon kamot tulo gayud daghang ulahi diin kana human nakita kristohanon luwas lamang katapusan naghatag buhaton makita pasalamati husto daghan batok samtang iampo gisulti unsay unang nahibalo atubangan namatay hunahunaa pangayo niana pagtuman labaw lahi hulagway makasasala pagsulti importante pagsugod gidawat asoy gihigugma gikinahanglan magtutudlo labing gisugo karong nagaingon ubang miabot niadtong pagkaon moabot pasalamat buot maoy pagbuhat sunod makatabang babaye moingon laing hunahuna ania pagkamatarung kalainan didto dinhi mitubag maluwas semanaha andam kanus buluhaton nakakita motuo misulti tibuok kalipay anong nangutana matinumanon lain pagbati naluwas gawas duol miadto katawohan timaan paghatag gitudlo ibabaw mawala batasan dakong gisultihan mobalik buhi tibook mosalig kusog hain taliwala pagtoo mismo nabanhaw tinun nagbuhat maong kataposan dautan hingpit nagsulti mubo dayon kaaway nanginahanglan gibutang hangtod gigamit tuig gihatagan nganli bili kami atiman semana pagtabang jesucristo nagpakita nahadlok moduol pagbasa lalake makaluwas hilom tudling gidala gabii ubos nimong gihimo kinaiya misalig pangutan daotan maluloton nadungog giluwas bayad pagluwas kahulogan pagsimba inusara paghukom kitang giingnan sulti kabubut pakig ipasabot gituman panon antos matarong nagsugod kaniadto mianhi makahimo oras kauban gipasabot nagtudlo kasaligang magbuhat panimalay gibautismohan mosunod higayon pipila moadto mensahe kaalam mituo gahom misaad paghimo pagsulay ipakita mahitungod siyang nagpabilin hisgoti mosulti malumo motabang bato pagtubag dihang garbo nagdala ihatag manluluwas jerusalem nagtuo pangitaa nangayo dugo apil pagkabanhaw awtoridad hangyoa gracia panginahanglan mata abuso tagsatagsa kalooy gihisgotan pagkamatinumanon nahimong pakigdait makaila dako basahon butanga ginoong ambit nagsalig adlawa niyang nako hangtud gamita uyon misulat kahimtang misunod yano nakasala mamatay',
  };
  const shuffled = items => items.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
// Remarks in round brackets are left out. A Bible reference stays whole while a sentence is cut, and is then named in the reader's language.
  const whole = s => String(s).replace(/\s*\([^)]*\)/g, '').replace(/\[[^\]]*\]/g, x => x.replace(/ /g, '\u00a0')).trim();
  const named = (s, lang) => s.replace(/\[([^\]]*)\]/g, (all, ref) => { const at = parseRef(ref.replace(/\u00a0/g, ' ')); return `(${at ? refName(at, LANG_ED[lang]) : ref.replace(/\u00a0/g, ' ')})`; });
  const plain = s => String(s).replace(/\s*\(?\[[^\]]*\]\)?/g, '').replace(/\s*\([^)]*\)/g, '').trim();
  const sentencesOf = s => whole(s).split(/(?<=[.!?]["”’]?)\s+/).reduce((all, x) => { // a reference after a sentence belongs to that sentence
    const lead = all.length && x.match(/^(\[[^\]]*\][.;,]?)(?:\s+(?=["“‘]?\p{Lu})|$)/u); if (lead) { all[all.length - 1] += ` ${lead[1]}`; x = x.slice(lead[0].length); }
    return x ? [...all, x] : all;
  }, []);
  // The words of a lesson, each with its question: what the quiz asks, the words the course explains, then sentences of the
  // memory verse and the lesson with the word left out. Every word and every sentence stands in the lesson itself.
  function wordsOf({ lesson, lang, more, id, age, title }, verse) {
    const common = new Set((COMMON[lang] + ' ' + COMMON.en.split(' ').slice(0, 60).join(' ')).split(' ')), found = new Map(), WORD = /(?<![\p{L}\p{N}’'\-[\u00a0])\p{L}{4,11}(?![\p{L}\p{N}’'\-\u00a0])/gu;
    const add = (word, clue) => { const key = FOTMore.letters(word).join(''); if (key.length > 2 && !found.has(key) && !new RegExp(`(?<!\\p{L})${word}(?!\\p{L})`, 'iu').test(clue)) found.set(key, { word: word[0].toUpperCase() + word.slice(1), clue }); };
    for (const q of lesson.quiz) { const answer = plain(q.choices[q.correct]).replace(/[.!]$/, ''); if (/^\p{L}{4,11}$/u.test(answer) && !common.has(answer.toLowerCase())) { const ask = plain(q.q); add(answer, /[.?!:]$/.test(ask) ? ask : `${ask} _____`); } }
    for (const x of more.terms) if (x.lessons.includes(id) && /^\p{L}{3,11}$/u.test(x.word)) add(x.word, x.meaning);
    const sentences = [...verse.map(v => ({ text: v.text, from: ` (${v.name})` })),
      ...[...lesson.doctrine, ...lesson.explanation.filter(([k]) => k === 'p').map(x => x[1]), ...lesson.discussion.map(d => d[1])].flatMap(sentencesOf).map(text => ({ text, from: '' }))]
      .filter(s => s.text.split(' ').length > 3);
    const main = plain(`${title} ${lesson.doctrine.join(' ')}`).toLowerCase(), many = age === 'LE' ? 12 : 16, times = {}; for (const s of sentences) for (const [x] of s.text.matchAll(WORD)) times[x.toLowerCase()] = (times[x.toLowerCase()] || 0) + 1;
    const used = new Map(), all = [];
    sentences.forEach((s, at) => { for (const m of s.text.matchAll(WORD)) { const x = m[0].toLowerCase(); if (!common.has(x)) all.push({ s, at, word: m[0], here: s.text.slice(0, m.index).split(' ').length - 1, score: times[x] * 2 + Math.min(m[0].length, 8) / 4 + (s.from ? 3 : 0) + (main.includes(x) ? 3 : 0) }); } });
    all.sort((a, b) => b.score - a.score);
    // One word from a sentence first; a second one only when the lesson is short.
    for (const most of [1, 2, 4]) for (const { s, at, word, here } of all) {
      if (found.size >= many) break;
      if ((used.get(at) || 0) >= most || found.has(FOTMore.letters(word).join(''))) continue;
      const parts = s.text.split(' '), from = parts.length > 18 ? Math.max(0, here - 8) : 0, to = parts.length > 18 ? Math.min(parts.length, here + 7) : parts.length;
      const gap = new RegExp(`(?<![\\p{L}[\\u00a0])${word}(?![\\p{L}\\u00a0])`, 'giu');
      let said = named(parts.slice(from, to).join(' ').replace(gap, '_____'), lang);
      if ((said.match(/“/g) || []).length !== (said.match(/”/g) || []).length) said = said.replace(/[“”]/g, ''); // half of a quotation
      add(word, `${from ? '… ' : ''}${said}${to < parts.length ? ' …' : ''}${s.from}`);
      used.set(at, (used.get(at) || 0) + 1);
    }
    return [...found.values()];
  }
  async function bingo(what) {
    const { lang, age, guide } = what, w = WORDS[lang], pool = wordsOf(what, await passages(what.memory, lang));
    const card = () => { const some = shuffled(pool).slice(0, 9); return `<div style="break-inside:avoid;margin-bottom:18pt"><strong>${w.bingo}</strong><table class="grid bingo">${[0, 3, 6].map(i => `<tr>${some.slice(i, i + 3).map(x => `<td>${esc(x.word)}</td>`).join('')}</tr>`).join('')}</table></div>`; };
    sheet(`${head(what)}<h2>${w.bingo}</h2>${frame(guide, guide.bingo)}${Array.from({ length: 6 }, card).join('')}<div style="break-before:page">${head(what)}<h2>${w.calls}</h2>${frame(guide, [...guide.bingoLeader, age === 'LE' && guide.bingoLE])}<ul>${shuffled(pool).map(x => `<li><strong>${esc(x.word)}</strong>: ${esc(x.clue)}</li>`).join('')}</ul></div>`, what);
  }
  async function crossword(what) {
    const { lang, age, guide } = what, w = WORDS[lang], pool = wordsOf(what, await passages(what.memory, lang)), many = { LE: 6, BA: 9 }[age] || 11;
    // Some choices of words do not cross each other: the fullest of several tries is printed.
    let made = null;
    for (let i = 0; i < 40 && !(made?.words.length >= many); i++) { const one = FOTMore.crossword(shuffled(pool).slice(0, many + 2)); if (one.cols <= 24 && one.rows <= 24 && one.words.length > (made?.words.length || 0)) made = one; }
    const cells = new Map(), numbers = new Map();
    for (const p of made.words) { numbers.set(`${p.y},${p.x}`, p.number); p.letters.forEach((c, i) => cells.set(`${p.y + (p.down ? i : 0)},${p.x + (p.down ? 0 : i)}`, c)); }
    const grid = answers => `<table>${Array.from({ length: made.rows }, (_, y) => `<tr>${Array.from({ length: made.cols }, (_, x) => { const at = `${y},${x}`; return cells.has(at) ? `<td style="border:1px solid #000;position:relative"><small style="position:absolute;left:1pt;top:0;font-size:6pt">${numbers.get(at) || ''}</small>${answers ? esc(cells.get(at)) : ''}</td>` : '<td></td>'; }).join('')}</tr>`).join('')}</table>`;
    const clues = down => `<h2>${down ? w.down : w.across}</h2><ul>${made.words.filter(p => p.down === down).map(p => `<li>${p.number}. ${esc(p.clue)} (${p.letters.length})</li>`).join('')}</ul>`;
    sheet(`<div class="page">${head(what)}<h2>${w.crossword}</h2>${frame(guide, [...guide.crossword, age === 'LE' && guide.crosswordLE])}${grid(false)}${clues(false)}${clues(true)}</div>${head(what)}<h2>${w.crossword}: ${w.key}</h2><p><em>${esc(guide.crosswordLeader)}</em></p>${grid(true)}<ul>${made.words.map(p => `<li>${p.number}. ${p.down ? w.down : w.across}: <strong>${esc(p.word)}</strong></li>`).join('')}</ul>`, what);
  }
  // Each line drawing on an A4 page of its own. They print only after every picture has come; without them nothing prints.
  async function coloring(what) {
    const { sheets, rich } = what;
    const images = await Promise.all(sheets.map(async x => { const image = new Image(); image.src = `ministry/art/${x.file}`; await image.decode(); return image; }));
    sheet(`<style>@page{size:A4 landscape;margin:10mm}</style>${sheets.map((x, n) => `<div${n ? ' style="break-before:page"' : ''}>${head(what)}<img src="${esc(images[n].src)}" alt="" style="display:block;margin:auto;max-width:100%;height:150mm"><p lang="en" style="font-size:9pt;margin:4pt 0 0">${rich(x.note)}</p></div>`).join('')}`, what);
  }
  // The lesson's own truths, verse, story, questions and practice, to cut out. Cards about sharing the gospel are for ages 7 and up.
  async function teaching(what) {
    const { lesson, lang, words, rich, more, id, age, guide } = what, w = WORDS[lang], verse = await passages(what.memory, lang);
    const card = (name, text, small = '') => `<div class="cut"><strong>${esc(name)}</strong><br>${text}${small ? `<br><small>${small}</small>` : ''}</div>`, told = [];
    for (const [kind, text] of lesson.explanation) { if (kind === 'h') told.push([text, '']); else if (kind === 'p' && told.length && !told.at(-1)[1]) told.at(-1)[1] = text; }
    const own = age === 'LE' ? { ...more, gospel: [], peer: [] } : more;
    sheet(`${head(what)}<h2>${w.teaching}</h2>${frame(guide, guide.teaching)}<p>${esc(FOTMore.WORDS[lang].quiet)}</p>${lesson.status === 'approved' ? '' : `<p>${lang === 'en' ? words.draft : words.draftLang}</p>`}
      ${verse.map(v => card(words.memory, `${esc(v.text)} (${esc(v.name)})`)).join('')}${lesson.doctrine.map(x => card(words.doctrine, rich(x))).join('')}
      ${told.filter(x => x[1]).map(([name, text]) => card(bare(name), rich(text))).join('')}${lesson.discussion.map(([q, a]) => card(words.discussion, rich(q), rich(a))).join('')}
      ${lesson.application.map(x => card(words.application, rich(x))).join('')}${cards(own, lang, rich, id, guide)}`, what);
  }
  // With a lesson its name stands above and on the first line; without one the record is empty, for any lesson.
  const record = what => sheet(`${what.lesson ? `${head(what)}<h2>${WORDS[what.lang].record}</h2>` : `<h1>${WORDS[what.lang].record}</h1>`}<table class="wide"><tr>${WORDS[what.lang].recordHead.map(x => `<th>${x}</th>`).join('')}</tr>${what.lesson ? `<tr><td></td><td>${esc(what.code)} ${esc(bare(what.title))}</td><td></td><td></td></tr>` : ''}${'<tr><td></td><td></td><td></td><td></td></tr>'.repeat(what.lesson ? 16 : 18)}</table>`, what);
  return { coloring, slides, student, teacher, schedule, plan, activity, bingo, crossword, teaching, record, deck };
})();
