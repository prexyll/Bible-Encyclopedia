// Jesus' life and earthly ministry: 52 lessons. The text comes from data/jesus-lessons.js, which the
// SQLite master generates (schema v37); the related studies from data/related-studies.js (schema v33).
// Scripture is shown by the shared lesson renderer.
const studyInline = linkify;
// Flat markup in reading order, so Teaching and Presentation show it without any change to them.
const studyBlock = ([kind, level, body]) => {
  if (kind === 'heading') return `<h2${level < 3 ? '' : ' class="jl-sub"'}>${studyInline(body)}</h2>`;
  if (kind === 'text') return `<p>${studyInline(body)}</p>`;
  if (kind === 'list') return JSON.parse(body).map((x, i) => `<p class="jl-item">${level ? i + 1 + '.' : '•'} ${studyInline(x)}</p>`).join('');
  if (kind === 'table') {
    const [head, ...rows] = JSON.parse(body);
    // The connections read better as short paragraphs; true comparisons stay as tables.
    if (head[0] === 'Type') return rows.map(([type, passage, note]) => `<p class="jl-item"><strong>${studyInline(type)}:</strong> ${studyInline(passage)}. ${studyInline(note)}</p>`).join('');
    return `<div class="tblw"><table class="ltbl jl-table"><thead><tr>${head.map(c => `<th>${studyInline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${studyInline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
      // Presentation reads paragraphs, not tables: each row is also kept as a hidden line for its slide.
      + rows.map(r => `<p class="jl-row" hidden>${r.map((c, i) => c && (head[i] ? head[i] + ': ' : '') + studyInline(c)).filter(Boolean).join('. ')}</p>`).join('');
  }
  if (kind === 'link') { const [href, label] = body.split('|'); return LessonView.linkRow({ href, label }); }
  if (kind === 'passage') return LessonView.passages(body.split('|').flatMap(r => refList(r)), { max: 1000 });
  const [map, title, saved = ''] = body.split('|');
  // The saved note that a map entry uses the other year of the Cross is out of date: the maps now follow the choice.
  const note = saved.replace(/^This map entry says "about AD [^"]*"(; it uses the other dating, with the Cross in AD 30\.|\. This app places the Cross in AD 33 \(others say AD 30\)\.) ?/, '');
  return `<p class="hint"><a class="btn" href="#/map/bible/${esc(map)}">Map: ${esc(title)}</a> ${studyInline(note)}</p>`;
};
// Under a heading that several Gospels tell (lesson.events, from the SQLite master): one occasion is named
// "Same Event"; similar teaching, or an occasion that may be another one, is only "Related".
const jesusEventLines = rows => (rows || []).map(([kind, subject, gospels]) => {
  const names = gospels.split('|');
  return (kind === 'same' ? 'Same Event' : 'Related Gospel Account' + (names.length > 1 ? 's' : ''))
    + (subject ? ` (${subject})` : '') + ' — ' + names.join(' · ');
});
const jesusLabels = (item, i) => jesusEventLines(item.events?.[i]).map(line => `<p class="jl-event">${esc(line)}</p>`).join('');
function viewJesusLessons(el, [id = '']) {
  // The eight periods come only from the Gospel Chronology. Its 52 groups are the 52 lessons, in the same order.
  const periodName = period => period.t.replace(/^(\d+)\.\s*/, 'Period $1 · ');
  loadStyle('jesus');
  const base = '#/study/lesson/jesus', number = +id.slice(6) || 0, item = ownWords('jesus', number, JESUS_LESSONS.find(x => x.n === number));
  if (!item) {
    // One list in order: the lessons of each period under its name.
    let done = 0;
    el.innerHTML = '<div class="page wide jesus-index">' + LessonView.crumb('#/study', 'Study') + '<h1>Jesus’ Life and Earthly Ministry</h1>'
      + '<p class="lead">52 lessons in the order of the events, with the King James Bible and the Bible maps.</p><div class="jesus-list">'
      + GOSPEL_CHRONOLOGY.periods.map(period => {
        const rows = JESUS_LESSONS.slice(done, done += period.groups.length).map(x => `<li><a class="rowb" href="${base}-${x.n}"><span class="jl-no">${x.n}.</span><b>${esc(x.t)}</b><span class="jl-go" aria-hidden="true">›</span></a></li>`);
        return `<section><h2>${esc(periodName(period))}</h2><ul class="plain">${rows.join('')}</ul></section>`;
      }).join('') + '</div></div>';
    return;
  }
  // A related study is linked where the lesson speaks of its subject. The lesson's own words are not changed.
  const related = RELATED_STUDIES.filter(s => s.lesson === number);
  const relatedLink = s => `<nav class="related-study" aria-label="Related study"><a class="btn main" href="#/study/lesson/${s.id}">${esc(s.label)}</a></nav>`;
  const period = GOSPEL_CHRONOLOGY.periods.flatMap(x => x.groups.map(() => x))[number - 1];
  // "272–285, 318" is easier to read than every number.
  const records = [...item.records].sort((a, b) => a - b).reduce((runs, n) => {
    const last = runs[runs.length - 1];
    if (last && n === last[1] + 1) last[1] = n; else runs.push([n, n]);
    return runs;
  }, []).map(([a, b]) => a === b ? a : a + '–' + b);
  const nav = LessonView.navigation(number > 1 ? { href: `${base}-${number - 1}`, label: '← Previous lesson' } : null,
    number < JESUS_LESSONS.length ? { href: `${base}-${number + 1}`, label: 'Next lesson →' } : null);
  LessonView.mount(el, `<h1>${number}. ${esc(item.t)}</h1><p class="meta">${esc(periodName(period))} · Lesson ${number} of ${JESUS_LESSONS.length} · Gospel Chronology entries ${records.join(', ')}</p>${wordsNote('jesus', number)}`
    + `<div class="jesus-lesson">${item.blocks.map((b, i) => studyBlock(b) + jesusLabels(item, i) + related.filter(s => s.after === i).map(relatedLink).join('')).join('')}</div>` + nav, LessonView.crumb(base, 'Jesus’ Life and Ministry'));
}
// A study that stands beside a lesson (data/related-studies.js). It is not one of the 52 lessons.
function viewRelatedStudy(el, id) {
  loadStyle('jesus');
  const study = ownWords('related', id, RELATED_STUDIES.find(s => s.id === id)), lesson = `#/study/lesson/jesus-${study.lesson}`;
  const back = LessonView.crumb(lesson, study.back);
  // The closing list of related lessons is navigation, so Presentation leaves it out of the slides.
  const first = study.blocks.findIndex(b => b[0] === 'link');
  const cut = first < 0 ? study.blocks.length : study.blocks.slice(0, first).map(b => b[0]).lastIndexOf('heading');
  LessonView.mount(el, `<h1>${esc(study.t)}</h1><p class="meta">Related study for lesson ${study.lesson}</p>${wordsNote('related', id)}`
    + `<div class="jesus-lesson related-body">${study.blocks.slice(0, cut).map(studyBlock).join('')}</div>`
    + (first < 0 ? '' : `<nav class="related-links" aria-label="Related lessons">${study.blocks.slice(cut).map(studyBlock).join('')}</nav>`)
    , back);
}
