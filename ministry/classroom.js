// The ministry's classroom view and printed sheets, made from the lesson that is open. Loaded only when a button for
// them is pressed. Nothing is stored or sent; a printed sheet asks for no name.
var FOTClassroom = globalThis.FOTClassroom || (() => {
  const WORDS = {
    en: { back: 'Back', next: 'Next', close: 'Close', answer: 'Show the answer', fill: 'Fill in the missing words', search: 'Find these words from the memory verse', mine: 'My answer', key: 'Teacher sheet (answers)' },
    tl: { back: 'Bumalik', next: 'Susunod', close: 'Isara', answer: 'Ipakita ang sagot', fill: 'Punan ang nawawalang salita', search: 'Hanapin ang mga salitang ito mula sa talata', mine: 'Sagot ko', key: 'Pang-guro (mga sagot)' },
    ceb: { back: 'Balik', next: 'Sunod', close: 'Sirad-i', answer: 'Ipakita ang tubag', fill: 'Sudli ang nawala nga mga pulong', search: 'Pangitaa kining mga pulong gikan sa bersikulo', mine: 'Akong tubag', key: 'Alang sa magtutudlo (mga tubag)' },
  };
  const list = (items, rich) => `<ul>${items.map(x => `<li>${rich(x)}</li>`).join('')}</ul>`;
  const passages = async (refs, lang) => Promise.all(refs.split(';').map(async part => {
    const r = refList(part.trim())[0];
    return { name: refName(r, LANG_ED[lang]), text: (await verses(r, LANG_ED[lang], 30)).map(x => x.t).join(' ') };
  }));

  // ---------- Classroom view: one idea on the screen at a time ----------
  let shut = () => {};
  async function slides({ lesson, lang, words, rich, title, group, reading, memory }) {
    const w = WORDS[lang], verse = await passages(memory, lang);
    const all = [
      `<h1>${rich(title)}</h1><p>${esc(group)}</p>`,
      `<h2>${words.objectives}</h2>${list(lesson.objectives, rich)}`,
      `<h2>${words.reading}</h2>${list(reading.split(';').map(r => `[${r.trim()}]`), rich)}`,
      `<h2>${words.memory}</h2>${verse.map(v => `<p>${esc(v.text)}</p><p><strong>${esc(v.name)}</strong></p>`).join('')}`,
    ];
    let part = null;
    for (const [kind, text] of lesson.explanation) {
      if (kind === 'h') all.push(part = `<h2>${rich(text)}</h2>`);
      else all[all.length - 1] += kind === 'view' ? `<blockquote><strong>${words.view}</strong><br>${rich(text)}</blockquote>` : `<p>${rich(text)}</p>`;
    }
    all.push(`<h2>${words.application}</h2>${list(lesson.application, rich)}`);
    for (const [question] of lesson.discussion) all.push(`<h2>${words.discussion}</h2><p>${rich(question)}</p>`);
    for (const q of lesson.quiz) all.push(`<h2>${words.quiz}</h2><p>${rich(q.q)}</p>${list(q.choices.map(c => c.replace(/[[\]]/g, '')), esc)}<p><button type="button" class="btn" data-answer>${w.answer}</button></p><p hidden><strong>✓ ${esc(q.choices[q.correct].replace(/[[\]]/g, ''))}</strong> ${rich(q.why)}</p>`);
    shut();
    const box = document.createElement('div');
    box.id = 'ministry-slides';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', title.replace(/[[\]]/g, ''));
    // data-round: an app update waits while the class is looking (js/main.js, presenting).
    box.setAttribute('data-round', '');
    box.tabIndex = -1;
    box.style.cssText = 'position:fixed;inset:0;z-index:1000;display:flex;flex-direction:column;background:#FFF8E9;color:#1b1b1b;font-size:clamp(20px,3vw,40px);line-height:1.4';
    box.innerHTML = `<style>#ministry-slides a{color:inherit}</style><div data-slide style="flex:1;overflow:auto;padding:1em 6vw"></div>
      <p style="display:flex;gap:.5em;align-items:center;justify-content:center;margin:.4em;font-size:18px"><button type="button" class="btn" data-go="-1">${w.back}</button><span data-at></span><button type="button" class="btn main" data-go="1">${w.next}</button><button type="button" class="btn" data-shut>${w.close}</button></p>`;
    let at = 0;
    const show = () => {
      $('[data-slide]', box).innerHTML = all[at];
      $('[data-slide]', box).scrollTop = 0;
      $('[data-at]', box).textContent = `${at + 1} / ${all.length}`;
      $('[data-go="-1"]', box).disabled = !at;
      $('[data-go="1"]', box).disabled = at === all.length - 1;
    };
    const go = step => { at = Math.min(all.length - 1, Math.max(0, at + step)); show(); };
    const key = e => {
      const step = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
      if (!step && e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      step ? go(step) : shut();
    };
    shut = () => { box.remove(); removeEventListener('keydown', key, true); removeEventListener('hashchange', shut); shut = () => {}; };
    addEventListener('keydown', key, true);
    addEventListener('hashchange', shut);
    box.onclick = e => {
      // A verse link opens the reader: the classroom view closes with the page.
      const button = e.target.closest('button');
      if (!button) return;
      if (button.dataset.go) go(+button.dataset.go);
      else if ('shut' in button.dataset) shut();
      else if ('answer' in button.dataset) { button.parentElement.nextElementSibling.hidden = false; button.parentElement.remove(); }
    };
    document.body.append(box);
    show();
    box.focus();
  }

  // ---------- Printed sheets ----------
  function sheet(html) {
    $('#ministry-print')?.remove();
    const box = document.createElement('div');
    box.id = 'ministry-print';
    box.innerHTML = `<style>#ministry-print{display:none}@media print{body>*:not(#ministry-print){display:none!important}html,body{height:auto!important;overflow:visible!important;background:#fff!important}
      #ministry-print{display:block;color:#000;font:12pt/1.45 Georgia,serif}#ministry-print a{color:#000;text-decoration:none}#ministry-print h1{font-size:18pt;margin:0}#ministry-print h2{font-size:13pt;margin:12pt 0 4pt;break-after:avoid}
      #ministry-print .write{border-bottom:1px solid #777;height:22pt}#ministry-print table{border-collapse:collapse}#ministry-print td{width:18pt;height:18pt;text-align:center;font:12pt monospace}#ministry-print li{break-inside:avoid}}</style>${html}`;
    document.body.append(box);
    addEventListener('afterprint', () => box.remove(), { once: true });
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
  const head = ({ rich, title, group, reading }) => `<h1>${rich(title)}</h1><p>${esc(group)} · ${reading.split(';').map(r => rich(`[${r.trim()}]`)).join('; ')}</p>`;
  async function student(what) {
    const { lesson, lang, words, rich, memory } = what, w = WORDS[lang], verse = await passages(memory, lang);
    const gaps = text => text.split(' ').map((x, i) => i % 4 === 2 ? x.replace(/[\p{L}’'-]+/u, '________') : x).join(' ');
    const find = puzzle(verse.map(v => v.text).join(' '));
    sheet(`${head(what)}<h2>${words.memory}: ${w.fill}</h2>${verse.map(v => `<p>${esc(gaps(v.text))} (${esc(v.name)})</p>`).join('')}
      <h2>${words.discussion}</h2><ol>${lesson.discussion.map(([q]) => `<li>${rich(q)}<div class="write"></div><div class="write"></div></li>`).join('')}</ol>
      <h2>${words.quiz}</h2><ol>${lesson.quiz.map(q => `<li>${rich(q.q)}<br>${q.choices.map(c => `☐ ${esc(c.replace(/[[\]]/g, ''))}`).join(' &nbsp; ')}</li>`).join('')}</ol>
      <h2>${w.search}</h2>${find.html}<p>${find.words.map(esc).join(' · ')}</p>
      <h2>${words.application}</h2>${list(lesson.application, rich)}<p>${w.mine}:</p><div class="write"></div><div class="write"></div>`);
  }
  async function teacher(what) {
    const { lesson, lang, words, rich, memory } = what, w = WORDS[lang], verse = await passages(memory, lang);
    sheet(`${head(what)}<p><strong>${w.key}</strong>${lesson.status === 'approved' ? '' : ` — ${lang === 'en' ? words.draft : words.draftLang}`}</p>
      <h2>${words.objectives}</h2>${list(lesson.objectives, rich)}<h2>${words.memory}</h2>${verse.map(v => `<p>${esc(v.text)} (${esc(v.name)})</p>`).join('')}
      <h2>${words.answers}</h2><ol>${lesson.discussion.map(([q, a]) => `<li>${rich(q)}<br><em>${rich(a)}</em></li>`).join('')}</ol>
      <h2>${words.quiz}</h2><ol>${lesson.quiz.map(q => `<li>${rich(q.q)}<br><strong>✓ ${esc(q.choices[q.correct].replace(/[[\]]/g, ''))}</strong> ${rich(q.why)}</li>`).join('')}</ol>
      ${lesson.teacher.map(([title, items]) => `<h2>${rich(title)}</h2>${list(items, rich)}`).join('')}`);
  }
  return { slides, student, teacher };
})();
