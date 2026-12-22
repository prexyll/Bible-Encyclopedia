// Bible Study Notes inside Lessons. The Bible reader and these pages show the same PASSAGE_NOTES records; nothing is copied.
const BibleNotes = (() => {
  const HOME = '#/study/lesson/bible-notes', SIZE = 20;
  const PARTS = [['law', 'The Law', 1, 5], ['history', 'Old Testament history', 6, 17], ['wisdom', 'Poetry and wisdom', 18, 22], ['prophets', 'The Prophets', 23, 39], ['gospels', 'The Gospels and Acts', 40, 44], ['letters', 'The Letters', 45, 65], ['revelation', 'Revelation', 66, 66]];
  const count = n => n + (n === 1 ? ' note' : ' notes');
  let list = null;
  // The approved notes carry their study sources. Bible order: book, chapter, verse.
  const all = () => list ||= PASSAGE_NOTES.filter(n => n.sources?.length).map(n => ({ n, at: parseRef(n.primary) })).sort((x, y) => x.at.b - y.at.b || x.at.c - y.at.c || x.at.v - y.at.v);
  const inPart = p => all().filter(x => x.at.b >= p[2] && x.at.b <= p[3]);
  const row = ({ n }) => ({ href: noteUrl(n), label: n.title, description: `${n.primary} · ${n.topic}` });
  const parts = () => PARTS.filter(p => inPart(p).length);
  const text = ({ n }) => [n.title, n.topic, n.primary, ...n.related, n.explanation].join(' ').toLocaleLowerCase();
  const byBook = rows => [...new Set(rows.map(x => x.at.b))].map(b => LessonView.linkPanel(bookName(b), rows.filter(x => x.at.b === b).map(row))).join('');
  // The Lessons page lists the parts of the Bible. The note titles are included so that its filter finds them.
  function lessonRows() {
    return parts().map(p => `<li data-t="${esc(['bible study notes', p[1], ...inPart(p).map(({ n }) => `${n.title} ${n.topic} ${n.primary}`)].join(' ').toLowerCase())}"><a class="rowb" href="${HOME}/${p[0]}"><b>${esc(p[1])}</b><span>${count(inPart(p).length)}</span></a></li>`).join('');
  }
  function view(el, [id = '']) {
    const part = PARTS.find(p => p[0] === id);
    if (part) { el.innerHTML = `<div class="page wide">${LessonView.crumb(HOME, 'Bible Study Notes')}<h1>Bible Study Notes: ${esc(part[1])}</h1><p class="lead">${count(inPart(part).length)}, in Bible order.</p>${byBook(inPart(part))}</div>`; return; }
    const books = [...new Set(all().map(x => x.at.b))], topics = [...new Set(all().map(x => x.n.topic))].sort((a, b) => a.localeCompare(b));
    el.innerHTML = `<div class="page wide">${LessonView.crumb('#/study/lesson', 'Lessons')}<h1>Bible Study Notes</h1>
      <p class="lead">${all().length} short notes explain Bible passages. The same notes open in the Bible when you tap a verse.</p>
      <nav aria-label="Parts of the Bible">${LessonView.linkPanel('Parts of the Bible', parts().map(p => ({ href: `${HOME}/${p[0]}`, label: p[1], description: count(inPart(p).length) })))}</nav>
      <section class="section-panel name-directory" aria-label="Find a note"><div class="name-controls">
        <label>Search<input id="bn-search" type="search" placeholder="Word, topic or verse" autocomplete="off"></label>
        <label>Bible book<select id="bn-book"><option value="">All books</option>${books.map(b => `<option value="${b}">${esc(bookName(b))}</option>`).join('')}</select></label>
        <label>Topic<select id="bn-topic"><option value="">All topics</option>${topics.map(x => `<option>${esc(x)}</option>`).join('')}</select></label>
        <label>Sort<select id="bn-sort"><option value="bible">Bible order</option><option value="topic">By topic</option><option value="asc">Title A–Z</option><option value="desc">Title Z–A</option></select></label>
      </div><p id="bn-count" class="hint" role="status" aria-live="polite"></p></section>
      <div id="bn-results"></div><nav id="bn-pages" class="name-pages" aria-label="Note pages"></nav></div>`;
    const search = $('#bn-search', el), book = $('#bn-book', el), topic = $('#bn-topic', el), sort = $('#bn-sort', el), results = $('#bn-results', el), pages = $('#bn-pages', el), status = $('#bn-count', el);
    let page = 0;
    // Back returns to the same search, filters, order and page.
    const saved = history.state?.bibleNotes;
    if (saved) { search.value = saved.q; book.value = saved.b; topic.value = saved.t; sort.value = saved.s; page = saved.page; }
    const draw = () => {
      const words = search.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean), title = (a, b) => a.n.title.localeCompare(b.n.title);
      const found = all().filter(x => (!book.value || x.at.b === +book.value) && (!topic.value || x.n.topic === topic.value) && words.every(w => text(x).includes(w)));
      if (sort.value === 'topic') found.sort((a, b) => a.n.topic.localeCompare(b.n.topic)); else if (sort.value !== 'bible') { found.sort(title); if (sort.value === 'desc') found.reverse(); }
      const total = Math.max(1, Math.ceil(found.length / SIZE)); page = Math.max(0, Math.min(page, total - 1));
      const first = page * SIZE, shown = found.slice(first, first + SIZE);
      status.textContent = found.length ? `Showing ${first + 1}–${first + shown.length} of ${count(found.length)}` : 'No matching notes';
      results.innerHTML = !found.length ? '<p class="hint">Try another word, or choose All books and All topics.</p>' : sort.value === 'bible' ? byBook(shown)
        : sort.value === 'topic' ? [...new Set(shown.map(x => x.n.topic))].map(k => LessonView.linkPanel(k, shown.filter(x => x.n.topic === k).map(row))).join('') : LessonView.linkPanel('Notes', shown.map(row));
      pages.innerHTML = total > 1 ? `<button type="button" class="btn" data-page="-1" ${page ? '' : 'disabled'}>Previous</button><span>Page ${page + 1} of ${total}</span><button type="button" class="btn" data-page="1" ${page < total - 1 ? '' : 'disabled'}>Next</button>` : '';
      history.replaceState({ ...history.state, bibleNotes: { q: search.value, b: book.value, t: topic.value, s: sort.value, page } }, '');
    };
    for (const [control, event] of [[search, 'input'], [book, 'change'], [topic, 'change'], [sort, 'change']]) control.addEventListener(event, () => { page = 0; draw(); });
    pages.addEventListener('click', e => { const b = e.target.closest('button[data-page]'); if (!b || b.disabled) return; page += +b.dataset.page; draw(); status.scrollIntoView({ block: 'nearest' }); });
    draw();
  }
  // #/study/lesson/bible-notes[/part of the Bible or note]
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
