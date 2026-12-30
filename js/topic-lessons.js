// Topic lessons from data/topic-lessons.js (SQLite master, schema v38; v54 adds the Seven Feasts). Each lesson has one record; Study → Lessons,
// its New Believers step, Search and the Teaching Library all open that record. Loaded after the first page.
const TopicLessons = (() => {
  // Tagalog and Cebuano (data/topic-lessons.tl.js and .ceb.js) stand in place of the English words; a draft says so.
  const WORDS = {
    tl: { main: 'Pangunahing talata', draft: 'Burador na salin — sinusuri pa. Hindi pa pangklase.', all: 'Lahat ng aralin' },
    ceb: { main: 'Pangunang bersikulo', draft: 'Draft nga hubad — susihon pa. Dili pa gamiton sa klase.', all: 'Tanang leksyon' },
  };
  const own = x => globalThis.FOT_TRANSLATED?.['topic-lessons.' + LANG]?.[x.slug];
  const here = x => ({ ...x, ...own(x) });
  const href = x => '#/study/lesson/' + x.slug;
  const stepUrl = n => '#/study/lesson/discipleship/' + n;
  const has = id => TOPIC_LESSONS.some(x => x.slug === id);
  const words = y => [y, here(y)].flatMap(x => [x.t, x.group, ...x.blocks.filter(b => b[0] === 'heading').map(b => b[2])]).join(' ').toLowerCase();

  // Reading order. A point heading opens a lesson section; the next heading closes it.
  function body(x) {
    let out = '', open = false;
    const say = own(x) ? s => LessonView.local(linkify(s)) : linkify;
    for (const [kind, level, text] of x.blocks) {
      if (kind === 'heading') {
        if (open) out += '</div>';
        open = level > 1;
        out += open ? `<div class="lpt"><h3>${esc(text)}</h3>` : `<h2>${esc(text)}</h2>`;
      } else if (kind === 'text') out += `<p>${say(text)}</p>`;
      else if (kind === 'list') out += JSON.parse(text).map((item, i) => `<p>${i + 1}. ${say(item)}</p>`).join('');
      else out += LessonView.passages(text.split('|').flatMap(r => refList(r)), { max: 1000 });
    }
    return out + (open ? '</div>' : '');
  }

  // Other pages of the app on the same subject.
  const RELATED = { 'seven-feasts': [['#/prophecy/feasts', 'See the feasts drawn as prophecy'], ['#/calendar', 'Feasts of the Jewish year'], ['#/study/lesson/90', 'Lesson 90: The Feasts of the LORD'], ['#/calendar-lessons/13', 'Calendar lesson 13']] };
  const related = id => RELATED[id] ? `<h2>${ceb('Related studies')}</h2><p class="row">${RELATED[id].map(([to, label]) => `<a class="btn" href="${to}">${ceb(label)}</a>`).join('')}</p>` : '';

  function open(el, id) {
    const x = here(TOPIC_LESSONS.find(y => y.slug === id)), W = own(x) && WORDS[LANG], from = x.step ? [stepUrl(x.step), `New Believers — Step ${x.step}`] : ['#/study/lesson', t('lessons')];
    LessonView.mount(el, `<h1>${esc(x.t)}</h1><p class="meta">${esc(x.group)} · ${W ? W.main : 'Main Scripture'}: ${W ? LessonView.local(linkify(x.main)) : esc(x.main)} · Biblical Truth — Rightly Divided</p>
      ${W ? x.status === 'reviewed' ? '' : `<p class="hint draft" role="note">${W.draft}</p>` : langNote()}<p class="lead">${linkify(x.summary)}</p>${body(x)}${related(id)}
      ${LessonView.navigation(null, { href: '#/study/lesson', label: `${W ? W.all : 'All lessons'} →` })}`,
    LessonView.crumb(...from));
  }

  // The clearly visible link on the New Believers step that the lesson belongs to.
  const stepSection = step => TOPIC_LESSONS.filter(x => x.step === step).map(x => `<h2>Complete lesson on prayer</h2>
    <p>${linkify(x.summary)}</p><p><a class="btn main" href="${href(x)}">${esc(x.t)}</a></p>`).join('');

  // The groups on Study → Lessons; their rows answer the list's filter box.
  const lessonSections = () => [...new Set(TOPIC_LESSONS.map(x => x.group))].map(group => `<section><h2>${esc(here(TOPIC_LESSONS.find(x => x.group === group)).group)}</h2><ul class="plain">${
    TOPIC_LESSONS.filter(x => x.group === group).map(x => `<li data-t="${esc(words(x))}"><a class="rowb" href="${href(x)}"><b>${esc(here(x).t)}</b><span>${esc(x.main)}</span></a></li>`).join('')}</ul></section>`).join('');

  // Search looks in the title, the headings and the teaching words.
  const search = hit => TOPIC_LESSONS.filter(y => [y, here(y)].some(x => hit(x.t, x.group, x.summary, ...x.blocks.map(b => b[2]))))
    .map(x => `<a class="chip" href="${href(x)}">${esc(here(x).t)}</a>`);

  return Object.freeze({ open, has, stepSection, lessonSections, search });
})();
