// Bible Study Notes inside Lessons. The Bible reader and these pages show the same PASSAGE_NOTES records; nothing is copied.
const BibleNotes = (() => {
  const HOME = '#/study/lesson/bible-notes', SIZE = 20;
  // Book groups in Bible order: id, name, first and last book. Every book is in exactly one group.
  const PARTS = [['law', 'The Law', 1, 5], ['history', 'Historical Books', 6, 17], ['wisdom', 'Poetry and Wisdom', 18, 22], ['major', 'Major Prophets', 23, 27], ['minor', 'Minor Prophets', 28, 39], ['gospels', 'The Four Gospels', 40, 43], ['acts', 'Acts — The Early Church', 44, 44], ['paul', 'Paul’s Epistles', 45, 57], ['general', 'General Epistles', 58, 65], ['revelation', 'Revelation — Prophecy and the End Times', 66, 66]];
  // Subjects only link to notes by ID. A note can have several; its one record and text stay in PASSAGE_NOTES.
  const SUBJECTS = Object.entries({
    'Salvation': 'faith-hearing grace-works blood-atonement propitiation eternal-redemption precious-blood security-shepherd security-intercession kept-by-god imputation cornelius-faith blood-cleansing assurance-record christ-receives prodigal-return reconciliation-ministry',
    'Christ’s Ministry': 'propitiation eternal-redemption security-intercession friends-bring-man scripture-temptation manna-bread resurrection-order light-gentiles christ-receives three-days-three-nights',
    'Church Doctrine': 'priesthood cornelius-faith baptism-picture supper-memorial sound-doctrine faithful-steward antioch-mission pastor-flock',
    'Prophecy': 'millennial-reign hope-purity resurrection-order patient-promise light-gentiles kingdom-heaven-kingdom-god',
    'Family': 'divorce-remarriage',
    'Prayer': 'prayer-elements daniel-prayer peace-prayer prayer-effectual presumptuous-sins',
    'Christian Living': 'grace-works civil-authority widow-giving scripture-meditation confession watchman-duty work-heartily backsliding-heart rich-fool friends-bring-man race-discipline guard-heart walk-wisely blood-cleansing gideon-dependence scripture-temptation false-witness walk-pleasing hope-purity joseph-providence balaam-warning wilderness-unbelief prosperity-envy angel-light faithful-steward wait-lord daniel-prayer peace-prayer yield-members presumptuous-sins body-temple wisdom-above obedience-sacrifice wilderness-route good-thoughts contentment-strength reconciliation-ministry sowing-reaping divorce-remarriage capital-punishment',
    'Bible Interpretation': 'scripture-meditation scripture-authority prophetic-inspiration sound-doctrine scripture-temptation manna-bread three-days-three-nights kingdom-heaven-kingdom-god'
  }).map(([name, ids]) => [name, new Set(ids.split(' '))]);
  const subjectsOf = n => SUBJECTS.filter(([, ids]) => ids.has(n.id)).map(([name]) => name);
  const partOf = x => PARTS.find(p => x.at.b >= p[2] && x.at.b <= p[3]);
  const count = n => n + (n === 1 ? ' note' : ' notes');
  let list = null;
  // The approved notes carry their study sources. Bible order: book, chapter, verse.
  const all = () => list ||= PASSAGE_NOTES.filter(n => n.sources?.length).map(n => ({ n, at: parseRef(n.primary) })).sort((x, y) => x.at.b - y.at.b || x.at.c - y.at.c || x.at.v - y.at.v);
  const inPart = p => all().filter(x => x.at.b >= p[2] && x.at.b <= p[3]);
  const row = ({ n }) => ({ href: noteUrl(n), label: n.title, description: `${n.primary} · ${n.topic}` });
  const parts = () => PARTS.filter(p => inPart(p).length);
  const text = x => [x.n.title, x.n.topic, x.n.primary, ...x.n.related, x.n.explanation, partOf(x)[1], ...subjectsOf(x.n)].join(' ').toLocaleLowerCase().replaceAll('’', "'");
  // A search such as "Romans 4:4" or "John 3" also finds notes whose passages include it.
  const span = r => [r.c * 1000 + r.v, r.c2 * 1000 + (r.v ? r.v2 : 999)];
  const overlaps = (a, b) => a.b === b.b && span(a)[0] <= span(b)[1] && span(b)[0] <= span(a)[1];
  function matcher(query) {
    const q = query.trim().toLocaleLowerCase().replaceAll('’', "'"), ref = q && parseRef(q);
    if (!ref) { const words = q.split(/\s+/).filter(Boolean); return x => words.every(w => text(x).includes(w)); }
    // Also the typed reference itself where a note's text quotes it; "John 3" must not match "1 John 3".
    const quoted = new RegExp(`(?<![\\w]|[1-3] )${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\d)`);
    return x => [x.n.primary, ...x.n.related].some(s => { const r = parseRef(s); return r && overlaps(ref, r); }) || quoted.test(text(x));
  }
  const byBook = rows => [...new Set(rows.map(x => x.at.b))].map(b => LessonView.linkPanel(bookName(b), rows.filter(x => x.at.b === b).map(row))).join('');
  const byPart = rows => PARTS.map(p => { const own = rows.filter(x => partOf(x) === p); return own.length ? `<h2>${esc(p[1])}</h2>${byBook(own)}` : ''; }).join('');
  // The Lessons page lists the book groups. Titles, references and subjects are included so that its filter finds them.
  function lessonRows() {
    return parts().map(p => `<li data-t="${esc(['bible study notes', p[1], ...inPart(p).map(({ n }) => `${n.title} ${n.topic} ${n.primary} ${subjectsOf(n).join(' ')}`)].join(' ').toLowerCase())}"><a class="rowb" href="${HOME}/${p[0]}"><b>${esc(p[1])}</b><span>${count(inPart(p).length)}</span></a></li>`).join('');
  }
  function view(el, [id = '']) {
    const part = PARTS.find(p => p[0] === id);
    if (part) { el.innerHTML = `<div class="page wide">${LessonView.crumb(HOME, 'Bible Study Notes')}<h1>${esc(part[1])}</h1><p class="hint">Bible Study Notes</p><p class="lead">${count(inPart(part).length)}, in Bible order.</p>${byBook(inPart(part))}</div>`; return; }
    const books = [...new Set(all().map(x => x.at.b))], topics = [...new Set(all().map(x => x.n.topic))].sort((a, b) => a.localeCompare(b));
    el.innerHTML = `<div class="page wide">${LessonView.crumb('#/study/lesson', 'Lessons')}<h1>Bible Study Notes</h1>
      <p class="lead">${all().length} short notes explain Bible passages. The same notes open in the Bible when you tap a verse.</p>
      <nav aria-label="Book groups">${LessonView.linkPanel('Book groups', parts().map(p => ({ href: `${HOME}/${p[0]}`, label: p[1], description: count(inPart(p).length) })))}</nav>
      <section class="section-panel name-directory" aria-label="Find a note"><div class="name-controls">
        <label>Search<input id="bn-search" type="search" placeholder="Title, topic or verse" autocomplete="off"></label>
        <label>Book group<select id="bn-part"><option value="">All groups</option>${parts().map(p => `<option value="${p[0]}">${esc(p[1])}</option>`).join('')}</select></label>
        <label>Bible book<select id="bn-book"><option value="">All books</option>${books.map(b => `<option value="${b}">${esc(bookName(b))}</option>`).join('')}</select></label>
        <label>Subject<select id="bn-subject"><option value="">All subjects</option>${SUBJECTS.map(([name]) => `<option>${esc(name)}</option>`).join('')}</select></label>
        <label>Topic<select id="bn-topic"><option value="">All topics</option>${topics.map(x => `<option>${esc(x)}</option>`).join('')}</select></label>
        <label>Sort<select id="bn-sort"><option value="bible">Bible order</option><option value="topic">By topic</option><option value="asc">Title A–Z</option><option value="desc">Title Z–A</option></select></label>
      </div><p id="bn-count" class="hint" role="status" aria-live="polite"></p></section>
      <div id="bn-results"></div><nav id="bn-pages" class="name-pages" aria-label="Note pages"></nav></div>`;
    const search = $('#bn-search', el), book = $('#bn-book', el), topic = $('#bn-topic', el), sort = $('#bn-sort', el), results = $('#bn-results', el), group = $('#bn-part', el), subject = $('#bn-subject', el), pages = $('#bn-pages', el), status = $('#bn-count', el);
    let page = 0;
    // Back returns to the same search, filters, order and page.
    const saved = history.state?.bibleNotes;
    if (saved) { search.value = saved.q; book.value = saved.b; topic.value = saved.t; sort.value = saved.s; group.value = saved.g || ''; subject.value = saved.j || ''; page = saved.page; }
    const draw = () => {
      const matches = matcher(search.value), title = (a, b) => a.n.title.localeCompare(b.n.title);
      const found = all().filter(x => (!book.value || x.at.b === +book.value) && (!topic.value || x.n.topic === topic.value) && (!group.value || partOf(x)[0] === group.value) && (!subject.value || subjectsOf(x.n).includes(subject.value)) && matches(x));
      if (sort.value === 'topic') found.sort((a, b) => a.n.topic.localeCompare(b.n.topic)); else if (sort.value !== 'bible') { found.sort(title); if (sort.value === 'desc') found.reverse(); }
      const total = Math.max(1, Math.ceil(found.length / SIZE)); page = Math.max(0, Math.min(page, total - 1));
      const first = page * SIZE, shown = found.slice(first, first + SIZE);
      status.textContent = found.length ? `Showing ${first + 1}–${first + shown.length} of ${count(found.length)}` : 'No matching notes';
      results.innerHTML = !found.length ? '<p class="hint">Try another word, or choose All in the lists.</p>' : sort.value === 'bible' ? byPart(shown)
        : sort.value === 'topic' ? [...new Set(shown.map(x => x.n.topic))].map(k => LessonView.linkPanel(k, shown.filter(x => x.n.topic === k).map(row))).join('') : LessonView.linkPanel('Notes', shown.map(row));
      pages.innerHTML = total > 1 ? `<button type="button" class="btn" data-page="-1" ${page ? '' : 'disabled'}>Previous</button><span>Page ${page + 1} of ${total}</span><button type="button" class="btn" data-page="1" ${page < total - 1 ? '' : 'disabled'}>Next</button>` : '';
      history.replaceState({ ...history.state, bibleNotes: { q: search.value, b: book.value, t: topic.value, s: sort.value, g: group.value, j: subject.value, page } }, '');
    };
    for (const [control, event] of [[search, 'input'], [book, 'change'], [group, 'change'], [subject, 'change'], [topic, 'change'], [sort, 'change']]) control.addEventListener(event, () => { page = 0; draw(); });
    pages.addEventListener('click', e => { const b = e.target.closest('button[data-page]'); if (!b || b.disabled) return; page += +b.dataset.page; draw(); status.scrollIntoView({ block: 'nearest' }); });
    draw();
  }
  // #/study/lesson/bible-notes[/book group or note]
  const open = (el, id = '') => !id || PARTS.some(p => p[0] === id) ? view(el, [id]) : note(el, id);
  // One note, drawn with the shared lesson parts, so Teaching Mode and Presentation Mode read it like every lesson.
  function note(el, id) {
    const n = PASSAGE_NOTES.find(x => x.id === id); if (!n) { location.replace(HOME); return; }
    const i = all().findIndex(x => x.n === n), step = (x, text) => x && { href: noteUrl(x.n), label: text }, at = parseRef(n.primary), kjv = refs => LessonView.passages(refs, { max: null, edition: 'KJV' });
    LessonView.mount(el, `<h1>${esc(n.title)}</h1><p class="meta">${esc(n.topic)} · ${esc(n.primary)}</p>${langNote()}<p class="lead">${linkify(n.explanation)}</p>
      ${LessonView.point({ title: 'Main passage', refs: [n.primary] }, kjv)}${n.related.length ? LessonView.point({ title: 'Related passages', refs: n.related }, kjv) : ''}
      ${noteSources(n)}<nav class="row" aria-label="Open in the Bible"><a class="btn" href="${refUrl(at)}">Open ${esc(refName(at))} in the Bible</a></nav>
      ${i < 0 ? '' : LessonView.navigation(step(all()[i - 1], '← ' + t('prev')), step(all()[i + 1], t('next') + ' →'))}`, LessonView.crumb(HOME, 'Bible Study Notes'));
  }
  return Object.freeze({ open, lessonRows });
})();
