// Children and Youth Ministry (Teach → fourth entry). Loaded only when opened: nothing here or in ministry/data is
// part of the first page or of the standard offline download. The lesson files are generated (tools/fot_children.py).
const FOTChildren = (() => {
  const data = {};
  const WORDS = {
    en: { name: 'Children and Youth Ministry', ages: 'Ages', soon: 'Being written', draft: 'Draft — awaiting the owner’s approval. Not for class use yet.', draftLang: 'Draft translation — awaiting review. Not for class use yet.',
      only: 'This lesson is not yet in your language. It is shown in English.', minutes: 'minutes', objectives: 'Learning objectives', doctrine: 'Teaching', reading: 'Bible reading', memory: 'Memory verse',
      explanation: 'Lesson', view: 'Biblical Truth — Rightly Divided (interpretation)', application: 'Practice it', discussion: 'Discussion questions', quiz: 'Quiz', right: 'Correct.', wrong: 'Not yet. The right answer is marked.',
      teacher: 'Teacher guide', answers: 'Expected discussion answers', failed: 'This lesson could not be loaded. Check the connection, then try again. Lessons are not yet part of the offline download.', retry: 'Retry', other: 'The other levels are written after these sample lessons are approved.' },
    tl: { name: 'Ministeryo sa mga Bata at Kabataan', ages: 'Edad', soon: 'Isinusulat pa', draft: 'Burador — naghihintay ng pagsang-ayon ng may-ari. Hindi pa pangklase.', draftLang: 'Burador na salin — sinusuri pa. Hindi pa pangklase.',
      only: 'Wala pa sa iyong wika ang araling ito. Ipinakikita sa Ingles.', minutes: 'minuto', objectives: 'Mga layunin', doctrine: 'Itinuturo', reading: 'Pagbasa sa Biblia', memory: 'Talatang sasauluhin',
      explanation: 'Aralin', view: 'Biblical Truth — Rightly Divided (pagpapaliwanag)', application: 'Isagawa', discussion: 'Mga tanong sa talakayan', quiz: 'Pagsusulit', right: 'Tama.', wrong: 'Hindi pa. Minarkahan ang tamang sagot.',
      teacher: 'Gabay ng guro', answers: 'Inaasahang sagot sa talakayan', failed: 'Hindi ma-load ang aralin. Tingnan ang koneksyon at subukan muli. Hindi pa kasama ang mga aralin sa offline download.', retry: 'Subukan muli', other: 'Isusulat ang ibang antas kapag naaprubahan na ang mga halimbawang araling ito.' },
    ceb: { name: 'Ministeryo sa mga Bata ug Kabatan-onan', ages: 'Edad', soon: 'Gisulat pa', draft: 'Draft — naghulat sa pagtugot sa tag-iya. Dili pa gamiton sa klase.', draftLang: 'Draft nga hubad — susihon pa. Dili pa gamiton sa klase.',
      only: 'Wala pa kini nga leksiyon sa imong pinulongan. Gipakita sa Iningles.', minutes: 'ka minuto', objectives: 'Mga tumong', doctrine: 'Gitudlo', reading: 'Pagbasa sa Biblia', memory: 'Sag-uloon nga bersikulo',
      explanation: 'Leksiyon', view: 'Biblical Truth — Rightly Divided (paghubad)', application: 'Buhata', discussion: 'Mga pangutana sa panaghisgot', quiz: 'Pagsulay', right: 'Husto.', wrong: 'Dili pa. Gimarkahan ang hustong tubag.',
      teacher: 'Giya sa magtutudlo', answers: 'Gilauman nga tubag sa panaghisgot', failed: 'Dili ma-load ang leksiyon. Susiha ang koneksyon ug sulayi pag-usab. Wala pa maapil ang mga leksiyon sa offline download.', retry: 'Sulayi pag-usab', other: 'Isulat ang ubang ang-ang human maaprobahan kining mga sample nga leksiyon.' },
  };
  const version = () => new URL(document.querySelector('link[href^="css/app.css"]').href).search;
  const load = async key => { if (!data[key]) await fetchScript(`ministry/data/${key}.js${version()}`); if (!data[key]) throw new Error(key); return data[key]; };
  const BASE = '#/teach/children';
  // [John 3:16] in a lesson is a verse: shown with the book's name in the reader's language, and it opens.
  const rich = s => esc(s).replace(/\[([^\]]+)\]/g, (all, ref) => { const r = parseRef(ref); return r ? refLink(r) : all; });
  const list = items => `<ul>${items.map(x => `<li>${rich(x)}</li>`).join('')}</ul>`;
  const row = (href, title, note) => LessonView.linkRow({ href, label: title, description: note });

  async function draw(el, [age, id], here) {
    const course = await load('course'), lang = Object.hasOwn(WORDS, LANG) ? LANG : 'en', w = WORDS[lang];
    const group = course.ages.find(a => a.id === age), entry = group && course.lessons.find(x => x.id === id);
    const written = entry && course.ready[`${age}-${id}`], shown = written?.includes(lang) ? lang : 'en';
    const lesson = written && await load(`${age}-${id}.${shown}`);
    if (!here()) return;
    const crumbs = [['#/teach', t('teach')], [BASE, w.name], group && [`${BASE}/${age}`, group.title[lang]]].filter(Boolean).slice(0, lesson ? 3 : group ? 2 : 1);
    const nav = `<p class="hint">${crumbs.map(([h, n]) => `<a href="${h}">${esc(n)}</a>`).join(' › ')}</p>`;
    let body;
    if (!group) body = `<h1>${w.name}</h1><nav class="section-grid"><section class="section-panel"><div class="section-links">${course.ages.map(a => row(`${BASE}/${a.id}`, a.title[lang], `${w.ages} ${a.range}`)).join('')}</div></section></nav>`;
    else if (!lesson) body = `<h1>${esc(group.title[lang])}</h1><nav class="section-grid"><section class="section-panel"><h2>${esc(course.level[lang])}</h2><div class="section-links">${course.lessons.map((x, i) => course.ready[`${age}-${x.id}`]
      ? row(`${BASE}/${age}/${x.id}`, `${i + 1}. ${x.title[lang]}`, `${x.minutes[age]} ${w.minutes}`) : `<p class="hint">${i + 1}. ${esc(x.title[lang])} — ${w.soon}</p>`).join('')}</div></section></nav><p class="hint">${w.other}</p>`;
    else {
      const verses = ref => refList(ref).map(r => `<h3>${refLink(r)}</h3><div data-verse="${refData(r)}" data-ed="${LANG_ED[shown]}" data-max="30"></div>`).join('');
      // The lesson's own language heads its parts, also when the reader's language has no translation yet.
      const h = WORDS[shown], part = (name, html) => `<h2>${esc(h[name])}</h2>${html}`;
      body = `<h1>${rich(lesson.title)}</h1><p class="hint">${esc(group.title[shown])} · ${h.ages} ${group.range} · ${entry.minutes[age]} ${h.minutes}</p>
        ${shown !== lang ? `<p class="hint" role="note">${w.only}</p>` : ''}${lesson.status === 'approved' ? '' : `<p class="hint" role="note"><strong>${shown === 'en' ? h.draft : h.draftLang}</strong></p>`}
        <article lang="${ED_LANG[LANG_ED[shown]]}">
        ${part('objectives', list(lesson.objectives))}${part('doctrine', lesson.doctrine.map(p => `<p>${rich(p)}</p>`).join(''))}
        ${part('reading', verses(entry.reading[age]))}
        ${part('explanation', lesson.explanation.map(([k, x]) => k === 'h' ? `<h3>${rich(x)}</h3>` : k === 'view' ? `<blockquote><p><strong>${h.view}</strong></p><p>${rich(x)}</p></blockquote>` : `<p>${rich(x)}</p>`).join(''))}
        ${part('memory', verses(entry.memory[age]))}${part('application', list(lesson.application))}
        ${part('discussion', list(lesson.discussion.map(d => d[0])))}
        ${part('quiz', lesson.quiz.map((q, i) => `<fieldset class="card" data-quiz="${i}"><legend>${i + 1}. ${rich(q.q)}</legend>${q.choices.map((c, j) => `<p><button type="button" class="btn" data-choice="${j}">${esc(c.replace(/[[\]]/g, ''))}</button></p>`).join('')}<p role="status"></p></fieldset>`).join(''))}
        <details><summary><strong>${h.teacher}</strong></summary>${lesson.teacher.map(([title, items]) => `<h3>${rich(title)}</h3>${list(items)}`).join('')}<h3>${h.answers}</h3><ol>${lesson.discussion.map(([q, a]) => `<li>${rich(q)}<br><em>${rich(a)}</em></li>`).join('')}</ol></details>
        </article>`;
    }
    el.innerHTML = `<div class="page">${nav}${body}</div>`;
    document.title = `${$('h1', el).textContent} · Foundation of Truth`;
    fillVerses(el);
    // A choice shows whether it is right, the right answer and the reason with its verse. Trying again is allowed.
    el.onclick = e => {
      const button = e.target.closest('[data-choice]');
      if (!button) return;
      const box = button.closest('[data-quiz]'), q = lesson.quiz[box.dataset.quiz], right = +button.dataset.choice === q.correct, h = WORDS[shown];
      $$('[data-choice]', box).forEach(b => { b.classList.toggle('main', +b.dataset.choice === q.correct); b.setAttribute('aria-pressed', b === button); });
      $('[role=status]', box).innerHTML = `<strong>${right ? h.right : h.wrong}</strong> ${rich(q.why)}`;
    };
  }

  function view(el, path) {
    const at = location.hash, here = () => location.hash === at;
    const w = WORDS[LANG] || WORDS.en;
    el.innerHTML = `<div class="page"><p class="hint" role="status">${t('loading')}</p></div>`;
    draw(el, path, here).catch(() => {
      if (!here()) return;
      el.innerHTML = `<div class="page"><h1>${w.name}</h1><p role="alert">${w.failed}</p><button type="button" class="btn">${w.retry}</button></div>`;
      $('button', el).onclick = () => view(el, path);
    });
  }
  return { add: (key, value) => { data[key] = value; }, view };
})();
