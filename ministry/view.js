// Children and Youth Ministry (Teach → fourth entry). Loaded only when opened: nothing here or in ministry/data is
// part of the first page or of the standard offline download. The lesson files are generated (tools/fot_children.py).
const FOTChildren = (() => {
  const data = {};
  const WORDS = {
    en: { games: 'Activities', gamesNote: 'Quizzes, Who Am I?, memory verses, books, timeline and Sword Drill', name: 'Children and Youth Ministry', ages: 'Ages', soon: 'Being written', draft: 'Draft — awaiting the owner’s approval. Not for class use yet.', draftLang: 'Draft translation — awaiting review. Not for class use yet.',
      only: 'This lesson is not yet in your language. It is shown in English.', minutes: 'minutes', objectives: 'Learning objectives', doctrine: 'Teaching', reading: 'Bible reading', memory: 'Memory verse',
      explanation: 'Lesson', view: 'Biblical Truth — Rightly Divided (interpretation)', application: 'Practice it', discussion: 'Discussion questions', quiz: 'Quiz', right: 'Correct.', wrong: 'Not yet. The right answer is marked.',
      teacher: 'Teacher guide', answers: 'Expected discussion answers', failed: 'This lesson could not be loaded. Check the connection, then try again. To use lessons offline, save them first on the Children and Youth Ministry page.', retry: 'Retry',
      offline: 'Use offline', offlineNote: 'Saves the lessons in this language and the Bible books they quote on this device. It is separate from the app’s offline download.', save: 'Save lessons for offline use', saving: 'Saving', saved: 'Saved on this device. It updates by itself.', remove: 'Remove saved lessons', notSaved: 'The download did not finish. Check the connection and free space, then try again.', other: 'The other levels are written after these sample lessons are approved.' },
    tl: { games: 'Mga gawain', gamesNote: 'Pagsusulit, Sino Ako?, talata, mga aklat, pangyayari at Sword Drill', name: 'Ministeryo sa mga Bata at Kabataan', ages: 'Edad', soon: 'Isinusulat pa', draft: 'Burador — naghihintay ng pagsang-ayon ng may-ari. Hindi pa pangklase.', draftLang: 'Burador na salin — sinusuri pa. Hindi pa pangklase.',
      only: 'Wala pa sa iyong wika ang araling ito. Ipinakikita sa Ingles.', minutes: 'minuto', objectives: 'Mga layunin', doctrine: 'Itinuturo', reading: 'Pagbasa sa Biblia', memory: 'Talatang sasauluhin',
      explanation: 'Aralin', view: 'Biblical Truth — Rightly Divided (pagpapaliwanag)', application: 'Isagawa', discussion: 'Mga tanong sa talakayan', quiz: 'Pagsusulit', right: 'Tama.', wrong: 'Hindi pa. Minarkahan ang tamang sagot.',
      teacher: 'Gabay ng guro', answers: 'Inaasahang sagot sa talakayan', failed: 'Hindi ma-load ang aralin. Tingnan ang koneksyon at subukan muli. Hindi pa kasama ang mga aralin sa offline download.', retry: 'Subukan muli', offline: 'Gamitin nang offline', offlineNote: 'Itinatabi sa device na ito ang mga aralin sa wikang ito at ang mga aklat ng Biblia na sinisipi nila. Hiwalay ito sa offline download ng app.', save: 'I-save ang mga aralin para sa offline', saving: 'Sine-save', saved: 'Naka-save sa device na ito. Kusa itong nag-a-update.', remove: 'Alisin ang naka-save na aralin', notSaved: 'Hindi natapos ang download. Suriin ang koneksyon at libreng espasyo, saka subukan muli.', other: 'Isusulat ang ibang antas kapag naaprubahan na ang mga halimbawang araling ito.' },
    ceb: { games: 'Mga kalingawan', gamesNote: 'Pangutana, Kinsa Ako?, bersikulo, mga libro, hitabo ug Sword Drill', name: 'Ministeryo sa mga Bata ug Kabatan-onan', ages: 'Edad', soon: 'Gisulat pa', draft: 'Draft — naghulat sa pagtugot sa tag-iya. Dili pa gamiton sa klase.', draftLang: 'Draft nga hubad — susihon pa. Dili pa gamiton sa klase.',
      only: 'Wala pa kini nga leksiyon sa imong pinulongan. Gipakita sa Iningles.', minutes: 'ka minuto', objectives: 'Mga tumong', doctrine: 'Gitudlo', reading: 'Pagbasa sa Biblia', memory: 'Sag-uloon nga bersikulo',
      explanation: 'Leksiyon', view: 'Biblical Truth — Rightly Divided (paghubad)', application: 'Buhata', discussion: 'Mga pangutana sa panaghisgot', quiz: 'Pagsulay', right: 'Husto.', wrong: 'Dili pa. Gimarkahan ang hustong tubag.',
      teacher: 'Giya sa magtutudlo', answers: 'Gilauman nga tubag sa panaghisgot', failed: 'Dili ma-load ang leksiyon. Susiha ang koneksyon ug sulayi pag-usab. Wala pa maapil ang mga leksiyon sa offline download.', retry: 'Sulayi pag-usab', offline: 'Gamita nga offline', offlineNote: 'Itipig niini nga device ang mga leksiyon niining pinulongan ug ang mga libro sa Biblia nga gikutlo niini. Lain kini sa offline download sa app.', save: 'I-save ang mga leksiyon alang sa offline', saving: 'Gi-save', saved: 'Na-save niining device. Kusa kining mo-update.', remove: 'Tangtanga ang na-save nga leksiyon', notSaved: 'Wala mahuman ang download. Susiha ang koneksyon ug bakanteng espasyo, unya sulayi pag-usab.', other: 'Isulat ang ubang ang-ang human maaprobahan kining mga sample nga leksiyon.' },
  };
  const version = () => new URL(document.querySelector('link[href^="css/app.css"]').href).search;
  const load = async key => { if (!data[key]) await fetchScript(`ministry/data/${key}.js${version()}`); if (!data[key]) throw new Error(key); return data[key]; };
  const BASE = '#/teach/children';
  // [John 3:16] in a lesson is a verse: shown with the book's name in the reader's language, and it opens.
  const rich = s => esc(s).replace(/\[([^\]]+)\]/g, (all, ref) => { const r = parseRef(ref); return r ? refLink(r) : all; });
  const list = items => `<ul>${items.map(x => `<li>${rich(x)}</li>`).join('')}</ul>`;
  const row = (href, title, note) => LessonView.linkRow({ href, label: title, description: note });

  // A picture only when the course names one (content-review/children-youth/art.json). Without it nothing is missing.
  const picture = (course, id, lang) => {
    const art = course.art?.[id];
    return art ? `<p><img src="ministry/art/${esc(art.file)}" alt="${esc(art.alt[lang])}" loading="lazy" style="max-width:100%;height:auto;background:#FFF8E9"></p>` : '';
  };
  async function draw(el, [age, id], here) {
    const course = await load('course'), lang = Object.hasOwn(WORDS, LANG) ? LANG : 'en', w = WORDS[lang];
    const group = course.ages.find(a => a.id === age), entry = group && course.lessons.find(x => x.id === id);
    if (group && id === 'games') return games(el, course, group, lang, here);
    const written = entry && course.ready[`${age}-${id}`], shown = written?.includes(lang) ? lang : 'en';
    const lesson = written && await load(`${age}-${id}.${shown}`);
    if (!here()) return;
    const crumbs = [['#/teach', t('teach')], [BASE, w.name], group && [`${BASE}/${age}`, group.title[lang]]].filter(Boolean).slice(0, lesson ? 3 : group ? 2 : 1);
    const nav = `<p class="hint">${crumbs.map(([h, n]) => `<a href="${h}">${esc(n)}</a>`).join(' › ')}</p>`;
    let body;
    if (!group) body = `<h1>${w.name}</h1><nav class="section-grid"><section class="section-panel"><div class="section-links">${course.ages.map(a => row(`${BASE}/${a.id}`, a.title[lang], `${w.ages} ${a.range}`)).join('')}</div></section></nav>`;
    else if (!lesson) body = `<h1>${esc(group.title[lang])}</h1><nav class="section-grid"><section class="section-panel"><h2>${esc(course.level[lang])}</h2><div class="section-links">${course.lessons.map((x, i) => course.ready[`${age}-${x.id}`]
      ? row(`${BASE}/${age}/${x.id}`, `${i + 1}. ${x.title[lang]}`, `${x.minutes[age]} ${w.minutes}`) : `<p class="hint">${i + 1}. ${esc(x.title[lang])} — ${w.soon}</p>`).join('')}</div></section><section class="section-panel"><div class="section-links">${row(`${BASE}/${age}/games`, w.games, w.gamesNote)}</div></section></nav><p class="hint">${w.other}</p>`;
    else {
      const verses = ref => refList(ref).map(r => `<h3>${refLink(r)}</h3><div data-verse="${refData(r)}" data-ed="${LANG_ED[shown]}" data-max="30"></div>`).join('');
      // The lesson's own language heads its parts, also when the reader's language has no translation yet.
      const h = WORDS[shown], part = (name, html) => `<h2>${esc(h[name])}</h2>${html}`;
      body = `<h1>${rich(lesson.title)}</h1><p class="hint">${esc(group.title[shown])} · ${h.ages} ${group.range} · ${entry.minutes[age]} ${h.minutes}</p>
        ${shown !== lang ? `<p class="hint" role="note">${w.only}</p>` : ''}${lesson.status === 'approved' ? '' : `<p class="hint" role="note"><strong>${shown === 'en' ? h.draft : h.draftLang}</strong></p>`}
        <article lang="${ED_LANG[LANG_ED[shown]]}">
        ${Object.entries(course.art || {}).filter(([, a]) => a.lesson === id && a.age === age).map(([key]) => picture(course, key, shown)).join('')}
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
    if (!group) offlineCard($('.page', el), lang, here).catch(() => {});
    document.title = `${$('h1', el).textContent} · Foundation of Truth`;
    fillVerses(el);
    // A choice shows whether it is right, the right answer and the reason with its verse. Trying again is allowed.
    el.onclick = e => {
      const button = e.target.closest('[data-choice]');
      if (!button) return;
      const box = button.closest('[data-quiz]'), q = lesson.quiz[box.dataset.quiz], right = +button.dataset.choice === q.correct, h = WORDS[shown];
      // ✓ and ✗ say which is right without relying on colour: the picked button is highlighted too.
      $$('[data-choice]', box).forEach(b => { b.classList.toggle('main', +b.dataset.choice === q.correct); b.setAttribute('aria-pressed', b === button); b.textContent = (+b.dataset.choice === q.correct ? '✓ ' : b === button ? '✗ ' : '') + b.textContent.replace(/^[✓✗] /, ''); });
      $('[role=status]', box).innerHTML = `<strong>${right ? h.right : h.wrong}</strong> ${rich(q.why)}`;
    };
  }

  // The activities use the lessons of one age group: their quiz questions and memory verses.
  async function games(el, course, group, lang, here) {
    const age = group.id, ready = course.lessons.filter(x => course.ready[`${age}-${x.id}`]);
    const lessons = await Promise.all(ready.map(x => load(`${age}-${x.id}.${course.ready[`${age}-${x.id}`].includes(lang) ? lang : 'en'}`)));
    const play = await load(`play.${lang}`);
    if (typeof FOTGames === 'undefined') await fetchScript(`ministry/games.js${version()}`);
    if (!here()) return;
    const w = WORDS[lang];
    el.innerHTML = `<div class="page"><p class="hint"><a href="#/teach">${esc(t('teach'))}</a> › <a href="${BASE}">${w.name}</a> › <a href="${BASE}/${age}">${esc(group.title[lang])}</a></p>
      <h1>${w.games}</h1>${play.status === 'approved' && lessons.every(x => x.status === 'approved') ? '' : `<p class="hint" role="note"><strong>${w.draft}</strong></p>`}<div id="ministry-games"></div></div>`;
    el.onclick = null;
    document.title = `${w.games} · Foundation of Truth`;
    const refs = key => [...new Set(ready.flatMap(x => x[key][age].split(';').map(r => r.trim())))];
    FOTGames.start($('#ministry-games', el), { lang, age, play, rich, quiz: lessons.flatMap(x => x.quiz), memory: refs('memory'), drill: [...new Set([...refs('memory'), ...refs('reading')])], picture: id => picture(course, id, lang) });
  }

  // The optional offline pack: offered only where the app can keep files (not for a folder opened from disk).
  async function offlineCard(page, lang, here) {
    if (location.protocol !== 'https:' || !window.caches) return;
    await fetchScript(`ministry/pack.js${version()}`);
    if (!FOTMinistryPack.supported() || !here()) return;
    const w = WORDS[lang], box = document.createElement('section');
    box.className = 'card'; box.id = 'ministry-offline';
    box.innerHTML = `<h2>${w.offline}</h2><p>${w.offlineNote}</p><p role="status"></p><p><button type="button" class="btn main">${w.save}</button> <button type="button" class="btn" hidden>${w.remove}</button></p>`;
    const [save, remove] = $$('button', box), say = text => { $('[role=status]', box).textContent = text; };
    const mb = bytes => `${Math.max(0.1, bytes / 1e6).toFixed(1)} MB`;
    const show = async () => {
      const s = await FOTMinistryPack.status(lang);
      save.hidden = s.saved; remove.hidden = !s.saved; save.disabled = false;
      save.textContent = s.known && !s.saved ? `${w.save} (${mb(s.left)})` : w.save;
      say(s.saved ? w.saved : '');
    };
    save.onclick = async () => {
      save.disabled = true;
      try { await FOTMinistryPack.download(lang, (done, total) => say(`${w.saving} ${Math.floor(100 * done / total)}%`)); await show(); }
      catch { save.disabled = false; say(w.notSaved); }
    };
    remove.onclick = async () => { await FOTMinistryPack.remove(lang); await show(); };
    page.append(box);
    await show();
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
