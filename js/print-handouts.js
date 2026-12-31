// Print Studio, Bible Lesson Handouts: #/print/handouts and #/print/handouts/<lesson id>. The lesson comes from the app's
// own records (js/print-docs.js); a change made here is kept apart and never touches the lesson.
const PrintHandouts = (() => {
  const P = PrintPages, B = PrintBase, D = PrintDocs, KEY = 'fot-print-handouts';
  const LENGTHS = { one: 'One page: the main points', two: 'Two pages: the whole explanation', full: 'Extended: every verse written out' };
  const DEFAULTS = { lang: '', appLang: '', design: 'olive', paper: 'a4', margin: 13, length: 'one', copy: 'student', outline: false, words: true, verses: true, apply: true, questions: true, lines: false, fields: true, church: true, columns: 1, size: 11, duplex: 'long', sides: 'both', nudgeX: 0, nudgeY: 0 };
  let last = { group: 'lessons', query: '' };

  function chooser(el) {
    let s = { ...DEFAULTS, ...store.get(KEY, {}) }, alive = true;
    const lang = s.appLang === LANG && s.lang ? s.lang : LANG;
    el.innerHTML = `<div class="page wide ps">${LessonView.crumb('#/print', 'Print Studio')}<h1>Bible Lesson Handouts</h1>
      <p class="lead">Choose a lesson. Print it on one page, two pages or in full, for students or for the teacher.</p>
      <div class="ps-chips" role="group" aria-label="Lessons">${Object.entries(D.GROUPS).map(([k, g]) => `<button type="button" class="btn" data-g="${k}" aria-pressed="${k === last.group}">${g.name}</button>`).join('')}</div>
      <div class="ps-filter"><label>Search <input type="search" id="ph-q" value="${esc(last.query)}" placeholder="Title or number"></label></div>
      <p class="hint" role="status"></p><ul class="plain" id="ph-list"></ul></div>`;
    const list = $('#ph-list', el), say = $('[role=status]', el);
    async function draw() {
      const group = last.group;
      if (!laterReady(D.GROUPS[group].files)) { say.textContent = t('loading'); list.innerHTML = ''; }
      try { await loadLater(D.GROUPS[group].files); } catch { if (alive) say.textContent = 'These lessons could not be loaded. Open this page once with internet, then try again.'; return; }
      if (!alive || group !== last.group) return;
      const all = D.list(group, lang), words = last.query.trim().toLowerCase().split(/\s+/).filter(Boolean), found = all.filter(x => words.every(w => x[1].toLowerCase().includes(w)));
      say.textContent = `${found.length} of ${all.length} lessons`;
      list.innerHTML = found.map(([id, title]) => `<li><a class="rowb" href="#/print/handouts/${encodeURIComponent(id)}"><b>${esc(title)}</b></a></li>`).join('') || '<li>No lesson matches that search.</li>';
    }
    $('.ps-chips', el).onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; last.group = b.dataset.g; $$('[data-g]', el).forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(); };
    $('#ph-q', el).oninput = e => { last.query = e.target.value; draw(); };
    draw();
    return () => { alive = false; };
  }

  // The finished pages for a lesson and the settings.
  async function compose(id, s, current = () => true) {
    const doc = await D.get(id, s.lang), ed = LANG_ED[s.lang], T = D.named(s.lang), key = `${id}|${s.lang}`, edits = P.editsOf(key), teacher = s.copy === 'teacher';
    await D.loadRefs(D.refsIn(doc), ed);
    if (!current()) return null;
    const [W, H] = PrintLayout.paperSize({ paper: s.paper, orient: 'portrait' }), side = s.margin, pad = [s.margin, side, s.margin + 4, side], width = W - 2 * side, tall = H - pad[0] - pad[2];
    const title = edits.title ?? doc.title, wantsFields = s.fields && !teacher;
    const head = [...(teacher ? [{ tag: 'p', cls: 'sub', text: T.teacher }] : []), { id: 'title', tag: 'h1', text: title, edit: true, lang: doc.lang === 'tl' ? 'fil' : doc.lang }];
    if (wantsFields) head.push({ html: `<div class="fields"><span>${esc(T.name)}:</span><span>${esc(T.date)}:</span></div>` });
    const church = s.church ? P.churchHTML(s.lang) : '';
    const words = trim => { const body = D.print(doc, { ...s, teacher, edits, trim, lines: s.lines && !teacher }); if (church) body.push({ html: church }); return body; };
    const gap = s.columns > 1 ? 7 : 0, col = (width - gap * (s.columns - 1)) / s.columns, want = { one: 1, two: 2, full: 0 }[s.length] * s.columns;
    const top = P.pour(head, s.design, s.size, width, () => 999)[0].join('');
    // The title stands over all the columns of the first page.
    const bench = B.benchEl(); bench.innerHTML = `<div class="pf pg t-${s.design}" style="width:${width}mm;font-size:${s.size * 1.1}pt">${top}</div>`;
    const headTall = bench.firstElementChild.getBoundingClientRect().height * 25.4 / 96;
    const room = i => i < s.columns ? tall - headTall : tall;
    // One page means one page: a long lesson gets shorter in steps, and the screen says what was left out.
    let trim = 0, fit = P.fitPour(words(0), s.design, col, room, want, s.size);
    while (s.length === 'one' && !teacher && fit.boxes.length > want && trim < 3) { const next = P.fitPour(words(++trim), s.design, col, room, want, s.size); if (next.boxes.length <= fit.boxes.length) fit = next; }
    const { size, boxes } = fit;
    const n = Math.ceil(boxes.length / s.columns), pages = [];
    for (let i = 0; i < n; i++) {
      const cols = boxes.slice(i * s.columns, (i + 1) * s.columns).map(b => b.join(''));
      const inner = (i ? '' : `<div style="font-size:${(s.size / size).toFixed(4)}em">${top}</div>`) + (s.columns > 1 ? `<div class="pg-cols" style="gap:${gap}mm">${cols.map(c => `<div class="pg-col" style="width:${col}mm">${c}</div>`).join('')}</div>` : cols[0]);
      pages.push(P.pageHTML({ w: W, h: H, design: s.design, size, pad, inner, foot: `<span>Biblical Truth — Rightly Divided · ${esc(ED_SHORT[ed])}</span><span>${n > 1 ? `${esc(T.page)} ${i + 1} / ${n}` : ''}</span>` }));
    }
    const warn = [];
    if (want && boxes.length > want) warn.push(`This lesson is too long for ${s.length === 'one' ? 'one page' : 'two pages'} in letters that are easy to read, so it takes ${n} pages. You can turn some parts off, use two columns or smaller margins.`);
    else if (trim) warn.push(`This is a long lesson. To stay on one page it prints ${['', 'one question only', 'one verse for each point and one question', 'the points with one verse each, without the explanation'][trim]}. Choose “Two pages” or “Extended” for more.`);
    if (boxes.over) warn.push('One table or picture is taller than the page. Use larger paper or smaller margins.');
    if (doc.lang !== s.lang) warn.push(`This lesson is written in English only. Its verses and headings are in ${s.lang === 'tl' ? 'Tagalog' : 'Cebuano'}. Press “Change words” to type your own translation on the page. The lessons under “Gospel studies in three languages” are complete in all three.`);
    if (doc.draft) warn.push('Draft translation: a native reader has not checked it yet.');
    const shift = [s.nudgeX, s.nudgeY], place = (html, i) => P.sheetHTML(W, H, [{ x: 0, y: 0, w: W, h: H, html }], [], i % 2 ? shift : [0, 0]);
    // Front sides or back sides only, for a printer that cannot turn the paper itself.
    const sheets = pages.map(place).filter((_, i) => s.sides === 'both' || (s.sides === 'front') === (i % 2 === 0));
    return { sheets, looks: pages.length > 1 ? pages.map((html, i) => ({ html, w: W, h: H, label: `${T.page} ${i + 1}` })) : null, W, H, wide: n === 1, pages: n, size, changed: Object.keys(edits).length > 0, over: boxes.over, warn,
      note: `<b>${n} page${n === 1 ? '' : 's'}</b> · letters ${size.toFixed(1)} pt · ${teacher ? 'teacher’s copy' : 'student copy'}` };
  }

  function editor(el, id) {
    const when = s => ({ size: s.length === 'full' });
    return P.studio(el, {
      title: 'Bible Lesson Handout', back: ['#/print/handouts', 'Handouts'], key: KEY, defaults: DEFAULTS, when, redraw: ['copy'],
      hint: 'For more than one page, turn two-sided printing on.',
      fix(s) { if (s.appLang !== LANG || !s.lang) { s.lang = LANG; s.appLang = LANG; } if (!LENGTHS[s.length]) s.length = 'one'; },
      controls: (s, f) => B.group('Handout', `${f.select(s, 'length', 'Length', Object.entries(LENGTHS))}${f.select(s, 'copy', 'Copy for', [['student', 'Students'], ['teacher', 'Teacher (all verses, with answers)']])}${f.language(s)}`)
        + B.group('What to print', [['outline', 'Outline'], ['words', 'Explanation'], ['verses', 'Verses written out'], ['apply', 'Practical application'], ['questions', 'Questions'], ['lines', 'Lines for notes under each point'], ['fields', 'Name and date'], ['church', 'Church details']].map(([k, n]) => f.check(s, k, n)).join(''))
        + B.group('Design', f.design(s))
        + B.group('Paper', `${f.paper(s)}${f.select(s, 'columns', 'Columns', [[1, 'One'], [2, 'Two']])}<div class="ps-pair">${f.number(s, 'margin', 'Margin (mm)', 8, 30)}<div data-when="size">${f.number(s, 'size', 'Letters (points)', 8.5, 16, .5)}</div></div>`, false)
        + B.group('Front and back', f.duplex(s), false),
      build: (s, current) => compose(id, s, current),
      edited(block, text, api) { P.edit(`${id}|${api.s.lang}`, block, text); },
      act(act, b, api) { if (act === 'forget') { P.forget(`${id}|${api.s.lang}`); api.later(0); toast('The words of the lesson are back'); } },
    });
  }
  const view = (el, id) => id ? editor(el, id) : chooser(el);
  return Object.freeze({ view, compose, DEFAULTS });
})();
