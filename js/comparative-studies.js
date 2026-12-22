// Comparative Religion and Doctrinal Studies. Loaded only when opened; content comes from data/comparative-studies.js.
const COMPARATIVE_PAGE = 8;
const COMPARATIVE_HOME = '#/study/lesson/comparative';
const comparativeRoute = s => COMPARATIVE_HOME + '/' + s.slug;
const comparativeCount = n => n + (n === 1 ? ' study' : ' studies');
const comparativeRow = c => { const list = FOT_COMPARATIVE.studies.filter(s => s.category === c.id); return { href: `${COMPARATIVE_HOME}/${c.id}`, label: c.title, description: comparativeCount(list.length) + ': ' + list.map(s => s.title.split(':')[0]).join(', ') }; };
const comparativeCategory = id => FOT_COMPARATIVE.categories.find(c => c.id === id);
const comparativeText = s => [s.title, s.classification, s.names, s.founder, s.origin, s.summary, ...s.points.flatMap(p => [p.heading, p.body]), ...s.comparison.flatMap(c => [c.teaching, c.position])].join(' ').toLocaleLowerCase();
const comparativeMatches = q => { const words = q.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean); return FOT_COMPARATIVE.studies.filter(s => { const text = comparativeText(s); return words.every(w => text.includes(w)); }); };
// The Lessons page lists the five categories. The titles are included so that its filter finds them.
function comparativeLessonRows() {
  return FOT_COMPARATIVE.categories.map(c => { const r = comparativeRow(c); return `<li data-t="${esc((c.title + ' ' + FOT_COMPARATIVE.studies.filter(s => s.category === c.id).map(s => s.title + ' ' + s.names + ' ' + s.founder).join(' ')).toLowerCase())}"><a class="rowb" href="${r.href}"><b>${esc(c.title)}</b><span>${comparativeCount(FOT_COMPARATIVE.studies.filter(s => s.category === c.id).length)}</span></a></li>`; }).join('');
}
function comparativeSearch(el, q) {
  if ($('#cmp-found', el)) return;
  const found = q.trim() ? comparativeMatches(q) : [], at = $('#rg', el);
  if (found.length && at) at.previousElementSibling.insertAdjacentHTML('beforebegin', `<h2 id="cmp-found">Comparative studies (${found.length})</h2><div>${found.map(s => `<a class="chip" href="${comparativeRoute(s)}">${esc(s.title)}</a>`).join('')}</div>`);
}
function viewComparative(el, [slugId = '']) {
  const D = FOT_COMPARATIVE, group = D.categories.find(c => c.id === slugId);
  if (group) {
    el.innerHTML = `<div class="page wide">${LessonView.crumb(COMPARATIVE_HOME, 'Comparative Studies')}<h1>${esc(group.title)}</h1><p class="lead">${esc(group.description)}</p>${LessonView.linkPanel('Studies', D.studies.filter(s => s.category === group.id).map(s => ({ href: comparativeRoute(s), label: s.title, description: s.classification })))}</div>`;
    return;
  }
  if (slugId) { const s = D.studies.find(x => x.slug === slugId); if (s) return comparativeStudy(el, s); location.replace(COMPARATIVE_HOME); return; }
  el.innerHTML = `<div class="page wide">${LessonView.crumb('#/study/lesson', 'Lessons')}<h1>Comparative Religion and Doctrinal Studies</h1>
    <p class="lead">${D.studies.length} studies compare what others teach with the King James Bible, from a Fundamental Baptist view. They are not all cults. Each study says whether the subject is a religion, denomination, movement, ideology, fraternal organization or worldview.</p>
    <nav aria-label="Study groups">${LessonView.linkPanel('Study groups', D.categories.map(comparativeRow))}</nav>
    <section class="section-panel name-directory" aria-label="Find a comparative study"><div class="name-controls">
      <label>Search<input id="cmp-search" type="search" placeholder="Name, person or teaching" autocomplete="off"></label>
      <label>Category<select id="cmp-category"><option value="">All categories</option>${D.categories.map(c => `<option value="${c.id}">${esc(c.title)}</option>`).join('')}</select></label>
      <label>Sort<select id="cmp-sort"><option value="group">By category</option><option value="asc">Title A–Z</option><option value="desc">Title Z–A</option></select></label>
    </div><p id="cmp-count" class="hint" role="status" aria-live="polite"></p></section>
    <div id="cmp-results"></div><nav id="cmp-pages" class="name-pages" aria-label="Study pages"></nav></div>`;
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
function comparativeStudy(el, s) {
  const D = FOT_COMPARATIVE, all = D.studies, i = all.indexOf(s), kjv = refs => LessonView.passages(refs, { max: null, edition: 'KJV' });
  const label = (x, shared) => { const b = D.basis[x.basis]; return `<div class="cmp-basis ${b.evaluation ? 'view' : ''}"><b>${esc(b.label)}</b>${x.sources.length ? ` <span>Source${x.sources.length > 1 ? 's' : ''} ${x.sources.join(', ')}</span>` : b.evaluation || shared ? '' : ' <span>General description; no single source is cited</span>'}</div>`; };
  const point = (p, shared) => LessonView.point({ title: p.heading, text: p.body, refs: p.refs, variant: 'theology' }, kjv).replace('</h3>', '</h3>' + label(p, shared));
  const table = `<div class="lpt"><h3>Comparison table</h3><div class="tblw"><table class="ltbl cmp-table"><thead><tr><th>Their teaching</th><th>Fundamental Baptist position</th><th>KJV reference</th></tr></thead><tbody>${s.comparison.map(c => `<tr><td data-label="Their teaching">${label(c)}<p>${esc(c.teaching)}</p></td><td data-label="Fundamental Baptist position"><p>${esc(c.position)}</p></td><td data-label="KJV reference">${c.refs.map(r => refLink(parseRef(r))).join('<br>')}</td></tr>`).join('')}</tbody></table></div></div>`;
  const body = D.sections.map((title, n) => { n++; return `<h2 id="cmp-s${n}" tabindex="-1">${n}. ${esc(title)}</h2>` + s.points.filter(p => p.section === n).map(p => point(p)).join('') + (n === D.comparisonSection ? table : '') + D.shared.filter(p => p.section === n).map(p => point(p, true)).join('') + (n === 9 ? `<nav aria-label="Gospel sharing studies">${LessonView.linkPanel('Gospel sharing studies', [{ href: '#/study/gospel-roads/romans', label: 'Romans Road to Salvation', description: 'Every step with its KJV passage' }, { href: '#/study/lesson/five-things-to-know-to-be-saved', label: 'Five Things People Need to Know to Be Saved', description: 'Sin, Death, Judgment, Hell, Heaven' }, { href: '#/study/gospel-roads', label: 'How to Share the Gospel', description: 'All gospel paths' }])}</nav>` : ''); }).join('');
  el.innerHTML = `<div class="page">${LessonView.crumb(`${COMPARATIVE_HOME}/${s.category}`, comparativeCategory(s.category).title)}<h1>${esc(s.title)}</h1><p class="meta">${esc(comparativeCategory(s.category).title)} · Study ${i + 1} of ${all.length}</p><p class="lead">${esc(s.summary)}</p>
    ${LessonView.table([['At a glance', ''], ['Classification', s.classification], ['Names', s.names], ['Founder or leaders', s.founder], ['Origin', s.origin]])}
    <nav class="row cmp-jump" aria-label="Sections of this study">${D.sections.map((t, n) => `<button type="button" class="chip" data-section="${n + 1}">${n + 1}. ${esc(t)}</button>`).join('')}</nav>
    <p class="hint">The label under each heading shows what kind of statement it is. Facts and official teachings are kept apart from Baptist evaluation. The source list shows whether a teaching was checked in the group's own material or in a report by others. Scripture is KJV.</p>
    ${body}
    <nav aria-label="Related studies">${LessonView.linkPanel('Related studies in this app', s.links.map(l => ({ href: `#/${comparativeLinkRoute[l.kind]}/${l.target}`, label: l.label, description: { lesson: 'Lesson', theology: 'Theology', story: 'History story', term: 'Term' }[l.kind] || 'History' })))}</nav>
    <h3>Sources</h3><ol class="cmp-sources">${s.sources.map(x => `<li>${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a>` : `<b>${esc(x.title)}</b>`}. ${esc(x.publisher)}. ${esc(x.published)}. <span class="hint">(${esc(x.kind)}; ${comparativeCheck[x.check]})</span></li>`).join('')}</ol>
    <p class="hint">Links open an outside website and need internet. An outside source is listed to show where a fact or teaching was checked. Listing it does not mean that we agree with it.</p>
    ${LessonView.navigation(all[i - 1] && { href: comparativeRoute(all[i - 1]), label: '← ' + all[i - 1].title.split(':')[0] }, all[i + 1] && { href: comparativeRoute(all[i + 1]), label: all[i + 1].title.split(':')[0] + ' →' })}</div>`;
  $('.cmp-jump', el).onclick = e => { const n = e.target.dataset.section; if (!n) return; const h = $('#cmp-s' + n, el); h.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); h.focus({ preventScroll: true }); };
  fillVerses(el);
}
