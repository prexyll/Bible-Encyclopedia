// Comparative Religion and Doctrinal Studies. Loaded only when opened; content comes from data/comparative-studies.js.
const COMPARATIVE_PAGE = 8;
const COMPARATIVE_HOME = '#/study/comparative'; // the older #/study/lesson/comparative links open the same pages
const comparativeRoute = s => COMPARATIVE_HOME + '/' + s.slug;
const comparativeCount = n => n + (n === 1 ? ' study' : ' studies');
const comparativeRow = c => { const list = FOT_COMPARATIVE.studies.filter(s => s.category === c.id); return { href: `${COMPARATIVE_HOME}/${c.id}`, label: c.title, description: comparativeCount(list.length) + ': ' + list.map(s => s.title.split(':')[0]).join(', ') }; };
const comparativeCategory = id => FOT_COMPARATIVE.categories.find(c => c.id === id);
const comparativeText = s => [s.title, s.classification, s.names, s.founder, s.origin, s.summary, ...s.points.flatMap(p => [p.heading, p.body]), ...s.comparison.flatMap(c => [c.teaching, c.position]),
  ...(s.doctrines || []).flatMap(d => [d.title, ...d.parts.flatMap(p => [p.heading, p.body])])].join(' ').toLocaleLowerCase();
// A doctrinal comparison keeps the group's verses and the clarifying verses under their own headings, in this order.
const COMPARATIVE_PARTS = [['teaching', 'Doctrine Being Taught'], ['used', 'Scripture Used to Support the Doctrine'], ['clarifies', 'Scripture That Clarifies the Doctrine'], ['divide', 'Rightly Dividing Scripture'], ['conclusion', 'Biblical Conclusion']];
const comparativeMatches = q => { const words = q.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean); return FOT_COMPARATIVE.studies.filter(s => { const text = comparativeText(s); return words.every(w => text.includes(w)); }); };
// Traditions hold doctrinal comparisons and have no study of their own; each comparison has its own page.
const comparativeTraditions = () => FOT_COMPARATIVE.traditions || [];
const comparisonRoute = (t, d) => `${COMPARATIVE_HOME}/${t.slug}/${d.slug}`;
const comparisonMatches = q => { const words = q.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean); return !words.length ? [] : comparativeTraditions().flatMap(t => t.doctrines.filter(d => {
  const text = [t.name, d.title, ...d.parts.flatMap(p => [p.heading, p.body])].join(' ').toLocaleLowerCase(); return words.every(w => text.includes(w)); }).map(d => ({ href: comparisonRoute(t, d), title: `${t.name}: ${d.title}` }))); };
function comparativeSearch(el, q) {
  if ($('#cmp-found', el)) return;
  const found = q.trim() ? [...comparativeMatches(q).map(s => ({ href: comparativeRoute(s), title: s.title })), ...comparisonMatches(q)] : [], at = $('#rg', el);
  if (!found.length || !at) return;
  at.previousElementSibling.insertAdjacentHTML('beforebegin', `<h2 id="cmp-found">Comparative studies (${found.length})</h2>${foundList('cmp', 30, found.length, i => `<a class="chip" href="${found[i].href}">${esc(found[i].title)}</a>`)}`);
  showFound($('.page', el), 'cmp', openedFound('cmp'));
}
function viewComparative(el, [slugId = '', part = '']) {
  const D = FOT_COMPARATIVE, group = D.categories.find(c => c.id === slugId), tradition = comparativeTraditions().find(t => t.slug === slugId);
  if (tradition) {
    const d = tradition.doctrines.find(x => x.slug === part);
    if (d) return comparisonPage(el, tradition, d);
    if (part) { location.replace(`${COMPARATIVE_HOME}/${tradition.slug}`); return; }
    return traditionPage(el, tradition);
  }
  if (group) {
    el.innerHTML = `<div class="page wide">${LessonView.crumb(COMPARATIVE_HOME, 'Comparative Studies')}<h1>${esc(group.title)}</h1><p class="lead">${esc(group.description)}</p>${LessonView.linkPanel('Studies', D.studies.filter(s => s.category === group.id).map(s => ({ href: comparativeRoute(s), label: s.title, description: s.classification })))}</div>`;
    return;
  }
  if (slugId) { const s = D.studies.find(x => x.slug === slugId); if (s) return comparativeStudy(el, s); location.replace(COMPARATIVE_HOME); return; }
  el.innerHTML = `<div class="page wide">${LessonView.crumb('#/study', 'Study')}<h1>Comparative Religion and Doctrinal Studies</h1>
    <p class="lead">${D.studies.length} studies compare what others teach with the King James Bible, from the standpoint of Biblical Truth — Rightly Divided. They are not all cults. Each study says whether the subject is a religion, denomination, movement, ideology, fraternal organization or worldview.</p>
    <section class="section-panel name-directory" aria-label="Find a comparative study"><div class="name-controls">
      <label>Search<input id="cmp-search" type="search" placeholder="Name, person or teaching" autocomplete="off"></label>
      <label>Category<select id="cmp-category"><option value="">All categories</option>${D.categories.map(c => `<option value="${c.id}">${esc(c.title)}</option>`).join('')}</select></label>
      <label>Sort<select id="cmp-sort"><option value="group">By category</option><option value="asc">Title A–Z</option><option value="desc">Title Z–A</option></select></label>
    </div><p id="cmp-count" class="hint" role="status" aria-live="polite"></p></section>
    <nav aria-label="Study groups">${LessonView.linkPanel('Study groups', D.categories.map(comparativeRow))}</nav>
    ${comparativeTraditions().length ? `<nav aria-label="Doctrinal comparisons">${LessonView.linkPanel('Doctrinal comparisons', comparativeTraditions().map(t => ({ href: `${COMPARATIVE_HOME}/${t.slug}`, label: t.name, description: t.doctrines.length + ' subjects, each compared with Scripture' })))}</nav>` : ''}
    ${typeof CURRICULUM === 'undefined' ? '' : LessonView.linkPanel('Doctrinal studies: Calvinism and Reformed Theology', CURRICULUM.filter(l => l[2] === 'calvinism').map(l => ({ href: '#/study/lesson/' + l[0], label: l[1] })))}
    <div id="cmp-matches"></div><div id="cmp-results"></div><nav id="cmp-pages" class="name-pages" aria-label="Study pages"></nav></div>`;
  const search = $('#cmp-search', el), category = $('#cmp-category', el), sort = $('#cmp-sort', el), results = $('#cmp-results', el), pages = $('#cmp-pages', el), count = $('#cmp-count', el);
  let page = 0;
  // Back returns to the same search, filter, order and page.
  const saved = history.state?.comparative;
  if (saved) { search.value = saved.q; category.value = saved.c; sort.value = saved.s; page = saved.page; }
  const row = s => ({ href: comparativeRoute(s), label: s.title, description: s.classification });
  const draw = () => {
    const list = comparativeMatches(search.value).filter(s => !category.value || s.category === category.value);
    if (sort.value !== 'group') { list.sort((a, b) => a.title.localeCompare(b.title)); if (sort.value === 'desc') list.reverse(); }
    const total = Math.max(1, Math.ceil(list.length / COMPARATIVE_PAGE)); page = Math.max(0, Math.min(page, total - 1));
    const first = page * COMPARATIVE_PAGE, shown = list.slice(first, first + COMPARATIVE_PAGE);
    const comparisons = category.value ? [] : comparisonMatches(search.value);
    $('#cmp-matches', el).innerHTML = comparisons.length ? LessonView.linkPanel(`Doctrinal comparisons found (${comparisons.length})`, comparisons.map(x => ({ href: x.href, label: x.title }))) : '';
    count.textContent = list.length ? `Showing ${first + 1}–${first + shown.length} of ${list.length} studies` : 'No matching studies';
    results.innerHTML = !list.length ? '<p class="hint">Try another word or choose All categories.</p>' : sort.value === 'group'
      ? D.categories.filter(c => shown.some(s => s.category === c.id)).map(c => LessonView.linkPanel(c.title, shown.filter(s => s.category === c.id).map(row)).replace('</h2>', `</h2><p class="hint">${esc(c.description)}</p>`)).join('')
      : LessonView.linkPanel('Studies', shown.map(row));
    pages.innerHTML = total > 1 ? `<button type="button" class="btn" data-page="-1" ${page ? '' : 'disabled'}>Previous</button><span>Page ${page + 1} of ${total}</span><button type="button" class="btn" data-page="1" ${page < total - 1 ? '' : 'disabled'}>Next</button>` : '';
    history.replaceState({ ...history.state, comparative: { q: search.value, c: category.value, s: sort.value, page } }, '');
  };
  for (const [control, event] of [[search, 'input'], [category, 'change'], [sort, 'change']]) control.addEventListener(event, () => { page = 0; draw(); });
  pages.addEventListener('click', e => { const b = e.target.closest('button[data-page]'); if (!b || b.disabled) return; page += +b.dataset.page; draw(); count.scrollIntoView({ block: 'nearest' }); });
  draw();
}
const comparativeLinkRoute = { lesson: 'study/lesson', theology: 'study/theo', story: 'study/story', term: 'study/term', 'church-history': 'church-history', 'missionary-history': 'missionary-history', 'philippine-history': 'philippine-history' };
const comparativeCheck = { opened: 'page opened and checked', excerpt: 'checked from a published extract only', 'not-opened': 'not opened for this edition' };
function comparativeLabel(x, shared) {
  const b = FOT_COMPARATIVE.basis[x.basis];
  return `<div class="cmp-basis ${b.evaluation ? 'view' : ''}"><b>${esc(b.label)}</b>${x.sources.length ? ` <span>Source${x.sources.length > 1 ? 's' : ''} ${x.sources.join(', ')}</span>` : b.evaluation || shared ? '' : ' <span>General description; no single source is cited</span>'}</div>`;
}
const comparativePoint = (p, shared) => LessonView.point({ title: p.heading, text: p.body, refs: p.refs, variant: 'theology' }, refs => LessonView.passages(refs, { max: null })).replace('</h3>', '</h3>' + comparativeLabel(p, shared));
// data-part names the part on every projected slide of that block.
// A group whose authority is not the Bible has no supporting verses to list, so that part is headed by what it really is.
const comparativeParts = d => COMPARATIVE_PARTS.map(([kind, title]) => {
  const parts = d.parts.filter(p => p.part === kind), name = kind === 'used' && !parts.some(p => p.refs.length) ? 'The Group’s Own Source of Authority' : title;
  return `<h2 class="cmp-part cmp-${kind}">${name}</h2>` + parts.map(p => comparativePoint(p).replace('class="lpt"', `class="lpt cmp-${kind}" data-part="${name}"`)).join('');
}).join('');
const comparativeSource = (x, n) => `<li value="${n}"><b>${esc(x.title)}</b>. ${esc(x.publisher)}. ${esc(x.published)}. <span class="hint">(${esc(x.kind)}; ${comparativeCheck[x.check]})</span></li>`;
function traditionPage(el, t) {
  el.innerHTML = `<div class="page">${LessonView.crumb(COMPARATIVE_HOME, 'Comparative Studies')}<h1>${esc(t.name)}</h1><p class="meta">Doctrinal comparisons · Biblical Truth — Rightly Divided</p><p class="lead">${esc(t.summary)}</p><p class="hint">${esc(t.note)}</p>
    <p class="hint">Every subject has the same five parts: ${COMPARATIVE_PARTS.map(x => x[1]).join(', ')}.</p>
    <nav aria-label="Subjects">${LessonView.linkPanel('Subjects', t.doctrines.map(d => ({ href: comparisonRoute(t, d), label: d.title })))}</nav></div>`;
}
function comparisonPage(el, t, d) {
  const i = t.doctrines.indexOf(d), cited = [...new Set(d.parts.flatMap(p => p.sources))].sort((a, b) => a - b);
  const to = (x, label) => x && { href: comparisonRoute(t, x), label };
  el.innerHTML = `<div class="page">${LessonView.crumb(`${COMPARATIVE_HOME}/${t.slug}`, t.name)}<h1>${esc(d.title)}</h1><p class="meta">${esc(t.name)} · Comparison ${i + 1} of ${t.doctrines.length}</p>
    <p class="hint">The label under each heading shows what kind of statement it is. Official teaching is kept apart from Biblical Truth — Rightly Divided, which gives this study’s reading of Scripture, including interpretive conclusions. ${scriptureTitle('Scripture is KJV.', 'Scripture is shown in the Bible of your language. The explanations were written from the King James Bible.')}</p>
    <div class="cmp-doctrine">${comparativeParts(d)}</div>
    <h3>Sources</h3><ol class="cmp-sources">${cited.map(n => comparativeSource(t.sources[n - 1], n)).join('')}</ol>
    ${LessonView.navigation(to(t.doctrines[i - 1], '← ' + t.doctrines[i - 1]?.title), to(t.doctrines[i + 1], t.doctrines[i + 1]?.title + ' →'))}</div>`;
  fillVerses(el);
}
function comparativeStudy(el, s) {
  const D = FOT_COMPARATIVE, all = D.studies, i = all.indexOf(s);
  const label = comparativeLabel, point = comparativePoint;
  const table = `<div class="lpt"><h3>Comparison table</h3><div class="tblw"><table class="ltbl cmp-table"><thead><tr><th>Their teaching</th><th>Biblical Truth — Rightly Divided</th><th>${scriptureTitle('KJV reference','Scripture reference')}</th></tr></thead><tbody>${s.comparison.map(c => `<tr><td data-label="Their teaching">${label(c)}<p>${esc(c.teaching)}</p></td><td data-label="Biblical Truth — Rightly Divided"><p>${esc(c.position)}</p></td><td data-label="${scriptureTitle('KJV reference','Scripture reference')}">${c.refs.map(r => refLink(parseRef(r))).join('<br>')}</td></tr>`).join('')}</tbody></table></div></div>`;
  const doctrine = d => `<div class="cmp-doctrine"><h2 id="cmp-d-${d.slug}" class="cmp-doctrine-title" tabindex="-1">${esc(d.title)}</h2>${comparativeParts(d)}</div>`;
  const doctrines = s.doctrines || [];
  const body = D.sections.map((title, n) => { n++; return `<h2 id="cmp-s${n}" tabindex="-1">${n}. ${esc(title)}</h2>` + s.points.filter(p => p.section === n).map(p => point(p)).join('') + (n === D.comparisonSection ? table : '') + doctrines.filter(d => d.section === n).map(doctrine).join('') + D.shared.filter(p => p.section === n).map(p => point(p, true)).join('') + (n === 9 ? `<nav aria-label="Gospel sharing studies">${LessonView.linkPanel('Gospel sharing studies', [{ href: '#/study/gospel-roads/romans', label: 'Romans Road to Salvation', description: scriptureTitle('Every step with its KJV passage', 'Every step with its passage') }, { href: '#/study/lesson/five-things-to-know-to-be-saved', label: 'Five Things People Need to Know to Be Saved', description: 'Sin, Death, Judgment, Hell, Heaven' }, { href: '#/study/gospel-roads', label: 'How to Share the Gospel', description: 'All gospel paths' }])}</nav>` : ''); }).join('');
  el.innerHTML = `<div class="page">${LessonView.crumb(`${COMPARATIVE_HOME}/${s.category}`, comparativeCategory(s.category).title)}<h1>${esc(s.title)}</h1><p class="meta">${esc(comparativeCategory(s.category).title)} · Study ${i + 1} of ${all.length}</p><p class="lead">${esc(s.summary)}</p>
    ${LessonView.table([['At a glance', ''], ['Classification', s.classification], ['Names', s.names], ['Founder or leaders', s.founder], ['Origin', s.origin]])}
    <nav class="row cmp-jump" aria-label="Sections of this study">${D.sections.map((t, n) => `<button type="button" class="chip" data-section="${n + 1}">${n + 1}. ${esc(t)}</button>`).join('')}</nav>
    ${doctrines.length ? `<nav class="row cmp-jump" aria-label="Doctrinal comparisons">${doctrines.map(d => `<button type="button" class="chip" data-doctrine="${d.slug}">Doctrinal comparison: ${esc(d.title)}</button>`).join('')}</nav>` : ''}
    <p class="hint">The label under each heading shows what kind of statement it is. Facts and official teachings are kept apart from Biblical Truth — Rightly Divided, which gives this study’s reading of Scripture, including interpretive conclusions. The source list shows whether a teaching was checked in the group's own material or in a report by others. ${scriptureTitle('Scripture is KJV.','Scripture is shown in the Bible of your language. The explanations were written from the King James Bible.')}</p>
    ${body}
    ${s.slug === 'knights-of-columbus' ? comparativeTraditions().filter(t => t.slug === 'roman-catholicism').map(t => `<nav aria-label="Doctrinal comparisons">${LessonView.linkPanel('Catholic doctrine compared with Scripture', [{ href: `${COMPARATIVE_HOME}/${t.slug}`, label: t.name, description: t.doctrines.length + ' subjects' }])}</nav>`).join('') : ''}
    <nav aria-label="Related studies">${LessonView.linkPanel('Related studies in this app', s.links.map(l => ({ href: `#/${comparativeLinkRoute[l.kind]}/${l.target}`, label: l.label, description: { lesson: 'Lesson', theology: 'Theology', story: 'History story', term: 'Term' }[l.kind] || 'History' })))}</nav>
    <h3>Sources</h3><ol class="cmp-sources">${s.sources.map(x => `<li><b>${esc(x.title)}</b>. ${esc(x.publisher)}. ${esc(x.published)}. <span class="hint">(${esc(x.kind)}; ${comparativeCheck[x.check]})</span></li>`).join('')}</ol>
    <p class="hint">The sources are named so that you can see where a fact or teaching was checked. Listing a source does not mean that we agree with it.</p>
    ${LessonView.navigation(all[i - 1] && { href: comparativeRoute(all[i - 1]), label: '← ' + all[i - 1].title.split(':')[0] }, all[i + 1] && { href: comparativeRoute(all[i + 1]), label: all[i + 1].title.split(':')[0] + ' →' })}</div>`;
  for (const nav of el.querySelectorAll('.cmp-jump')) nav.onclick = e => { const { section, doctrine: d } = e.target.dataset; if (!section && !d) return; const h = $(section ? '#cmp-s' + section : '#cmp-d-' + d, el); h.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); h.focus({ preventScroll: true }); };
  fillVerses(el);
}
