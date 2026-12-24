// Jesus' life and earthly ministry: 52 lessons. The text comes from data/jesus-lessons.js, which the
// SQLite master generates (schema v32). Scripture is shown by the shared lesson renderer.
function viewJesusLessons(el, [id = '']) {
  // The eight periods come only from the Gospel Chronology. Its 52 groups are the 52 lessons, in the same order.
  const periodName = period => period.t.replace(/^(\d+)\.\s*/, 'Period $1 · ');
  loadStyle('jesus');
  const base = '#/study/lesson/jesus', number = +id.slice(6) || 0, item = JESUS_LESSONS.find(x => x.n === number);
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
  const inline = s => linkify(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  // Flat markup in reading order, so Teaching and Presentation show it without any change to them.
  const block = ([kind, level, body]) => {
    if (kind === 'heading') return `<h2${level < 3 ? '' : ' class="jl-sub"'}>${inline(body)}</h2>`;
    if (kind === 'text') return `<p>${inline(body)}</p>`;
    if (kind === 'list') return JSON.parse(body).map((x, i) => `<p class="jl-item">${level ? i + 1 + '.' : '•'} ${inline(x)}</p>`).join('');
    if (kind === 'table') {
      const [head, ...rows] = JSON.parse(body);
      // The connections read better as short paragraphs; true comparisons stay as tables.
      if (head[0] === 'Type') return rows.map(([type, passage, note]) => `<p class="jl-item"><strong>${inline(type)}:</strong> ${inline(passage)}. ${inline(note)}</p>`).join('');
      return `<div class="tblw"><table class="ltbl jl-table"><thead><tr>${head.map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
        // Presentation reads paragraphs, not tables: each row is also kept as a hidden line for its slide.
        + rows.map(r => `<p class="jl-row" hidden>${r.map((c, i) => c && (head[i] ? head[i] + ': ' : '') + inline(c)).filter(Boolean).join('. ')}</p>`).join('');
    }
    if (kind === 'passage') return LessonView.passages(body.split('|').flatMap(r => refList(r)), { max: 1000 });
    const [map, title, note = ''] = body.split('|');
    return `<p class="hint"><a class="btn" href="#/map/bible/${esc(map)}">Map: ${esc(title)}</a> ${inline(note)}</p>`;
  };
  const period = GOSPEL_CHRONOLOGY.periods.flatMap(x => x.groups.map(() => x))[number - 1];
  // "272–285, 318" is easier to read than every number.
  const records = [...item.records].sort((a, b) => a - b).reduce((runs, n) => {
    const last = runs[runs.length - 1];
    if (last && n === last[1] + 1) last[1] = n; else runs.push([n, n]);
    return runs;
  }, []).map(([a, b]) => a === b ? a : a + '–' + b);
  const nav = LessonView.navigation(number > 1 ? { href: `${base}-${number - 1}`, label: '← Previous lesson' } : null,
    number < JESUS_LESSONS.length ? { href: `${base}-${number + 1}`, label: 'Next lesson →' } : null);
  LessonView.mount(el, `<h1>${number}. ${esc(item.t)}</h1><p class="meta">${esc(periodName(period))} · Lesson ${number} of ${JESUS_LESSONS.length} · Gospel Chronology entries ${records.join(', ')}</p>`
    + `<div class="jesus-lesson">${item.blocks.map(block).join('')}</div>` + nav, LessonView.crumb(base, 'Jesus’ Life and Ministry'));
}
