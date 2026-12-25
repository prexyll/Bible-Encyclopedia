// New Believers — Growing in Christ: the 14-step course from data/discipleship.js (SQLite master schema v30).
// Lessons and theology studies are shown from their own records, word for word. Loaded after the first page.
const Discipleship = (() => {
  const URL = '#/study/lesson/discipleship';
  const LABEL = 'Biblical Truth — Rightly Divided';
  const KINDS = { command: 'Bible command', promise: 'Bible promise', pattern: 'Bible example', teaching: 'Bible teaching', practice: 'Church practice', view: 'Interpretation' };
  const href = n => URL + '/' + n;
  const find = ([type, key]) => type === 'lesson' ? LESSONS.find(l => l[0] === key) : theoById(key);
  const chip = link => {
    if (link[0] === 'page') return `<a class="chip" href="${esc(link[1])}">${esc(link[2])}</a>`;
    const x = find(link);
    return !x ? '' : link[0] === 'lesson' ? lChip(x) : theoChip(x);
  };
  const h2 = text => `<h2>${esc(text)}</h2>`;
  const scripture = refs => LessonView.passages(refList(refs), { max: null });
  const point = (title, text, refs) => LessonView.point({ title, text, refs, variant: 'theology' });

  // v36: teaching written for a step: paragraphs, then a drawing or a table, then the King James passages.
  const paragraphs = text => text.split('\n').map(line => `<p>${linkify(line)}</p>`).join('');
  const table = rows => `<div class="tblw"><table class="ltbl"><thead><tr>${rows[0].map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(row => `<tr>${row.map((c, i) => i ? `<td>${linkify(c)}</td>` : `<th>${linkify(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const picture = id => typeof FOTVisuals === 'undefined' || !FOTVisuals.get(id) ? '' : `<section class="fot-visuals">${FOTVisuals.figure(id)}</section>`;
  const teaching = x => `<div class="lpt"><h3>${esc(x.title)}</h3>${paragraphs(x.text)}${x.drawing ? picture(x.drawing) : ''}${x.rows ? table(x.rows) : ''}${LessonView.passages(x.refs.map(parseRef).filter(Boolean))}</div>`;
  // A drawing the step shows in its own teaching is not repeated under the reused lesson.
  const lessonDrawings = (number, placed) => {
    if (typeof FOTVisuals === 'undefined' || !placed.length) return drawings('lesson', number);
    const list = FOTVisuals.linked('lesson', number).filter(v => !placed.includes(v.id));
    return list.length ? `<section class="fot-visuals"><h2>${list.length > 1 ? 'Drawings' : 'Drawing'}</h2>${list.map(v => FOTVisuals.figure(v.id)).join('')}</section>` : '';
  };

  // The teaching that already exists: a lesson's points, or the foundational and intermediate points of a theology study.
  function reused([type, key], placed = []) {
    const x = find([type, key]);
    if (!x) return '';
    if (type === 'lesson') return `<h2>From lesson ${x[0]}: ${esc(x[1])}</h2><p>${linkify(x[7] || '')}</p>
      ${x[8].map(p => point(p[0], p[1], p[2])).join('')}${lessonDrawings(x[0], placed)}<p><a class="btn" href="#/study/lesson/${x[0]}">Open lesson ${x[0]}</a></p>`;
    return `<h2>From theology study ${x.n}: ${esc(x.t)}</h2><p>${linkify(x.def)}</p>
      ${x.p.filter(p => p[0] !== 'A').map(p => point(p[1], p[2], p[3])).join('')}<p><a class="btn" href="#/study/theo/${x.n}">Open the full study ${x.n}</a></p>`;
  }

  const rows = steps => `<ul class="plain">${steps.map(s => `<li data-t="${esc(('new believers growing in christ ' + s.title).toLowerCase())}"><a class="rowb" href="${href(s.step)}"><b>Step ${s.step}. ${esc(s.title)}</b><span>${s.step} of ${DISCIPLESHIP.steps.length}</span></a></li>`).join('')}</ul>`;

  // The parent group near the top of Study → Lessons.
  const lessonSection = () => `<section id="lesson-discipleship" class="course-group"><h2><a href="${URL}">${esc(DISCIPLESHIP.title)}</a></h2>
    <p class="hint">A ${DISCIPLESHIP.steps.length}-step course for new Christians. Start at step 1.</p>${rows(DISCIPLESHIP.steps)}</section>`;

  function overview() {
    const n = DISCIPLESHIP.steps.length;
    return `${LessonView.crumb('#/study/lesson', 'Lessons')}<h1>${esc(DISCIPLESHIP.title)}</h1><p class="meta">${n}-step discipleship course · ${LABEL}</p>
      <p class="lead">${linkify(DISCIPLESHIP.intro)}</p>
      <p><a class="btn main" href="${href(1)}">Start with step 1</a> <a class="btn" href="#/study/lesson/five-things-to-know-to-be-saved">Not sure you are saved? Start here</a></p>
      <div class="lessons">${rows(DISCIPLESHIP.steps)}</div>`;
  }

  function page(s) {
    const n = DISCIPLESHIP.steps.length, prev = DISCIPLESHIP.steps[s.step - 2], next = DISCIPLESHIP.steps[s.step];
    return `${LessonView.crumb(URL, 'New Believers')}${LessonView.heading(s.step, s.title, `Step ${s.step} of ${n} · New Believers — Growing in Christ · ${LABEL}`)}
      <progress class="course-progress" max="${n}" value="${s.step}" aria-label="Step ${s.step} of ${n}"></progress>
      ${h2('Teaching objective')}<p class="lead">${linkify(s.objective)}</p>
      ${TopicLessons.stepSection(s.step)}
      ${s.intro ? paragraphs(s.intro) : ''}
      ${s.rights ? h2('The Four Rights of Biblical Baptism') + s.rights.map(teaching).join('') : ''}
      ${s.teaching ? h2('More about baptism') + s.teaching.map(teaching).join('') : ''}
      ${h2('Main Scripture')}${scripture(s.main)}
      ${h2('In context')}<p>${linkify(s.context)}</p>
      ${s.reuse.map(link => reused(link, (s.rights || []).map(x => x.drawing).filter(Boolean))).join('')}
      ${s.points.length ? h2('More for this step') + s.points.map(p => point(p[0], p[1], p[2])).join('') : ''}
      ${h2('Your responsibilities')}<p class="hint">Each item says what it is: a command, promise, example or teaching of the Bible, a church practice, or an interpretation.</p>
      ${s.duties.map(d => `<div class="lpt"><h3>${esc(d.title)}</h3><p class="course-kind" data-kind="${d.kind}">${KINDS[d.kind]}</p><p>${linkify(d.text)}</p>${d.refs ? `<p class="course-refs">${refList(d.refs).map(r => refLink(r)).join(' · ')}</p>` : ''}</div>`).join('')}
      ${h2('Practical application')}<p>${linkify(s.apply)}</p>
      ${s.review ? h2('Review questions') + s.review.map((x, i) => `<p>${i + 1}. ${linkify(x)}</p>`).join('') : ''}
      ${h2('Related Scripture')}<p>${refList(s.related).map(r => refLink(r)).join(' · ')}</p>
      ${s.more.length ? h2('Go further') + `<div class="row">${s.more.map(chip).join(' ')}</div>` : ''}
      ${h2(next ? 'Next step: ' + next.title : 'Course complete')}<p>${linkify(s.next)}</p>
      ${LessonView.navigation(prev && { href: href(prev.step), label: '← Previous lesson' }, next ? { href: href(next.step), label: 'Next lesson →' } : { href: URL, label: 'All 14 steps' })}`;
  }

  function open(el, at) {
    const s = DISCIPLESHIP.steps.find(x => x.step === +at);
    LessonView.mount(el, s ? page(s) : overview());
  }
  return Object.freeze({ open, lessonSection });
})();
