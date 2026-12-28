// Children and Youth Ministry (Teach → fourth entry). Loaded only when opened: nothing here or in ministry/data is
// part of the first page or of the standard offline download. The lesson files are generated (tools/fot_children.py).
const FOTChildren = (() => {
  const data = {};
  const WORDS = {
    en: { lessonGames: 'Activities for this lesson', slides: 'Show to the class', printStudent: 'Print student sheet', printTeacher: 'Print teacher sheet', resources: 'Teacher resources', resourcesNote: 'Object lessons, recitation, storytelling, family activities', prepare: 'Get ready', steps: 'Steps', care: 'Care and safety', pictures: 'Pictures for offline use', picturesNote: 'Optional. The same pictures serve all three languages. Lessons are complete without them.', savePictures: 'Save pictures', games: 'Activities', gamesNote: 'Quizzes, Who Am I?, memory verses, books, timeline and Sword Drill', name: 'Children and Youth Ministry', ages: 'Ages', soon: 'Being written', draft: 'Draft — awaiting the owner’s approval. Not for class use yet.', draftLang: 'Draft translation — awaiting review. Not for class use yet.',
      only: 'This lesson is not yet in your language. It is shown in English.', minutes: 'minutes', objectives: 'Learning objectives', doctrine: 'Teaching', reading: 'Bible reading', memory: 'Memory verse',
      explanation: 'Lesson', view: 'Biblical Truth — Rightly Divided (interpretation)', application: 'Practice it', discussion: 'Discussion questions', quiz: 'Quiz', right: 'Correct.', wrong: 'Not yet. The right answer is marked.',
      teacher: 'Teacher guide', answers: 'Expected discussion answers', failed: 'This lesson could not be loaded. Check the connection, then try again. To use lessons offline, save them first on the Children and Youth Ministry page.', retry: 'Retry',
      offline: 'Use offline', offlineNote: 'Saves the lessons in this language and the Bible books they quote on this device. It is separate from the app’s offline download.', save: 'Save lessons for offline use', saving: 'Saving', saved: 'Saved on this device. It updates by itself.', remove: 'Remove saved lessons', notSaved: 'The download did not finish. Check the connection and free space, then try again.', other: 'More lessons are being written.' },
    tl: { lessonGames: 'Mga gawain sa araling ito', slides: 'Ipakita sa klase', printStudent: 'I-print ang pang-estudyante', printTeacher: 'I-print ang pang-guro', resources: 'Mga tulong sa guro', resourcesNote: 'Aral gamit ang bagay, pagsasaulo, pagkukuwento, gawain sa pamilya', prepare: 'Ihanda', steps: 'Mga hakbang', care: 'Pag-iingat at kaligtasan', pictures: 'Mga larawan para sa offline', picturesNote: 'Opsyonal. Iisang mga larawan para sa tatlong wika. Buo ang mga aralin kahit wala ang mga ito.', savePictures: 'I-save ang mga larawan', games: 'Mga gawain', gamesNote: 'Pagsusulit, Sino Ako?, talata, mga aklat, pangyayari at Sword Drill', name: 'Ministeryo sa mga Bata at Kabataan', ages: 'Edad', soon: 'Isinusulat pa', draft: 'Burador — naghihintay ng pagsang-ayon ng may-ari. Hindi pa pangklase.', draftLang: 'Burador na salin — sinusuri pa. Hindi pa pangklase.',
      only: 'Wala pa sa iyong wika ang araling ito. Ipinakikita sa Ingles.', minutes: 'minuto', objectives: 'Mga layunin', doctrine: 'Itinuturo', reading: 'Pagbasa sa Biblia', memory: 'Talatang sasauluhin',
      explanation: 'Aralin', view: 'Biblical Truth — Rightly Divided (pagpapaliwanag)', application: 'Isagawa', discussion: 'Mga tanong sa talakayan', quiz: 'Pagsusulit', right: 'Tama.', wrong: 'Hindi pa. Minarkahan ang tamang sagot.',
      teacher: 'Gabay ng guro', answers: 'Inaasahang sagot sa talakayan', failed: 'Hindi ma-load ang aralin. Tingnan ang koneksyon at subukan muli. Hindi pa kasama ang mga aralin sa offline download.', retry: 'Subukan muli', offline: 'Gamitin nang offline', offlineNote: 'Itinatabi sa device na ito ang mga aralin sa wikang ito at ang mga aklat ng Biblia na sinisipi nila. Hiwalay ito sa offline download ng app.', save: 'I-save ang mga aralin para sa offline', saving: 'Sine-save', saved: 'Naka-save sa device na ito. Kusa itong nag-a-update.', remove: 'Alisin ang naka-save na aralin', notSaved: 'Hindi natapos ang download. Suriin ang koneksyon at libreng espasyo, saka subukan muli.', other: 'Isinusulat pa ang iba pang mga aralin.' },
    ceb: { lessonGames: 'Mga kalingawan niining leksiyon', slides: 'Ipakita sa klase', printStudent: 'I-print ang sa estudyante', printTeacher: 'I-print ang sa magtutudlo', resources: 'Tabang sa magtutudlo', resourcesNote: 'Leksiyon gamit ang butang, pagsag-ulo, pag-asoy, kalingawan sa pamilya', prepare: 'Andama', steps: 'Mga lakang', care: 'Pag-atiman ug kaluwasan', pictures: 'Mga hulagway alang sa offline', picturesNote: 'Opsyonal. Parehas nga hulagway alang sa tulo ka pinulongan. Kompleto ang mga leksiyon bisan wala kini.', savePictures: 'I-save ang mga hulagway', games: 'Mga kalingawan', gamesNote: 'Pangutana, Kinsa Ako?, bersikulo, mga libro, hitabo ug Sword Drill', name: 'Ministeryo sa mga Bata ug Kabatan-onan', ages: 'Edad', soon: 'Gisulat pa', draft: 'Draft — naghulat sa pagtugot sa tag-iya. Dili pa gamiton sa klase.', draftLang: 'Draft nga hubad — susihon pa. Dili pa gamiton sa klase.',
      only: 'Wala pa kini nga leksiyon sa imong pinulongan. Gipakita sa Iningles.', minutes: 'ka minuto', objectives: 'Mga tumong', doctrine: 'Gitudlo', reading: 'Pagbasa sa Biblia', memory: 'Sag-uloon nga bersikulo',
      explanation: 'Leksiyon', view: 'Biblical Truth — Rightly Divided (paghubad)', application: 'Buhata', discussion: 'Mga pangutana sa panaghisgot', quiz: 'Pagsulay', right: 'Husto.', wrong: 'Dili pa. Gimarkahan ang hustong tubag.',
      teacher: 'Giya sa magtutudlo', answers: 'Gilauman nga tubag sa panaghisgot', failed: 'Dili ma-load ang leksiyon. Susiha ang koneksyon ug sulayi pag-usab. Wala pa maapil ang mga leksiyon sa offline download.', retry: 'Sulayi pag-usab', offline: 'Gamita nga offline', offlineNote: 'Itipig niini nga device ang mga leksiyon niining pinulongan ug ang mga libro sa Biblia nga gikutlo niini. Lain kini sa offline download sa app.', save: 'I-save ang mga leksiyon alang sa offline', saving: 'Gi-save', saved: 'Na-save niining device. Kusa kining mo-update.', remove: 'Tangtanga ang na-save nga leksiyon', notSaved: 'Wala mahuman ang download. Susiha ang koneksyon ug bakanteng espasyo, unya sulayi pag-usab.', other: 'Gisulat pa ang ubang mga leksiyon.' },
  };
  const version = () => new URL(document.querySelector('link[href^="css/app.css"]').href).search;
  const load = async key => { if (!data[key]) await fetchScript(`ministry/data/${key}.js${version()}`); if (!data[key]) throw new Error(key); return data[key]; };
  const BASE = '#/teach/children';
  // [John 3:16] in a lesson is a verse: shown with the book's name in the reader's language, and it opens.
  const rich = s => esc(s).replace(/\[([^\]]+)\]/g, (all, ref) => { const r = parseRef(ref); return r ? refLink(r) : all; });
  const list = items => `<ul>${items.map(x => `<li>${rich(x)}</li>`).join('')}</ul>`;
  const row = (href, title, note) => LessonView.linkRow({ href, label: title, description: note });

  // Pictures come only when some are approved, and the words never wait for them: without them nothing is missing.
  const pictures = async course => course.pictures ? load('art').catch(() => ({})) : {};
  // The scene is composed when the app is built (tools/fot_art.py): here its layers are only drawn, bottom first.
  const picture = (art, lang) => art ? `<svg data-picture viewBox="0 0 ${art.size[0]} ${art.size[1]}" role="img" aria-label="${esc(art.alt[lang])}" style="width:100%;height:auto;max-height:70vh;background:#FFF8E9">${art.layers.map(([file, x, y, width, height, flip]) =>
    `<image href="ministry/art/${esc(file)}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"${flip ? ` transform="translate(${2 * x + width} 0) scale(-1 1)"` : ''}/>`).join('')}</svg>` : '';
  // A picture with a layer that did not come (offline, not saved) is left out whole.
  addEventListener('error', e => e.target.closest?.('svg[data-picture]')?.remove(), true);
  async function draw(el, [age, id, only], here) {
    const course = await load('course'), lang = Object.hasOwn(WORDS, LANG) ? LANG : 'en', w = WORDS[lang];
    const group = course.ages.find(a => a.id === age), entry = group && course.lessons.find(x => x.id === id);
    if (group && id === 'games') return games(el, course, group, lang, only, here);
    if (age === 'resources') return resources(el, lang, here);
    const written = entry && course.ready[`${age}-${id}`], shown = written?.includes(lang) ? lang : 'en';
    const lesson = written && await load(`${age}-${id}.${shown}`);
    const art = lesson ? await pictures(course) : {};
    if (!here()) return;
    const crumbs = [['#/teach', t('teach')], [BASE, w.name], group && [`${BASE}/${age}`, group.title[lang]]].filter(Boolean).slice(0, lesson ? 3 : group ? 2 : 1);
    const nav = `<p class="hint">${crumbs.map(([h, n]) => `<a href="${h}">${esc(n)}</a>`).join(' › ')}</p>`;
    let body;
    if (!group) body = `<h1>${w.name}</h1><nav class="section-grid"><section class="section-panel"><div class="section-links">${course.ages.map(a => row(`${BASE}/${a.id}`, a.title[lang], `${w.ages} ${a.range}`)).join('')}${row(`${BASE}/resources`, w.resources, w.resourcesNote)}</div></section></nav>`;
    else if (!lesson) body = `<h1>${esc(group.title[lang])}</h1><nav class="section-grid">${course.levels.filter(l => !l.ages || l.ages.includes(age)).map(level => `<section class="section-panel"><h2>${esc(level.title[lang])}</h2><div class="section-links">${course.lessons.filter(x => x.id[0] === level.id).map((x, i) => course.ready[`${age}-${x.id}`]
      ? row(`${BASE}/${age}/${x.id}`, `${i + 1}. ${x.title[lang]}`, `${x.minutes[age]} ${w.minutes}`) : `<p class="hint">${i + 1}. ${esc(x.title[lang])} — ${w.soon}</p>`).join('')}</div></section>`).join('')}<section class="section-panel"><div class="section-links">${row(`${BASE}/${age}/games`, w.games, w.gamesNote)}</div></section></nav><p class="hint">${w.other}</p>`;
    else {
      const verses = ref => refList(ref).map(r => `<h3>${refLink(r)}</h3><div data-verse="${refData(r)}" data-ed="${LANG_ED[shown]}" data-max="30"></div>`).join('');
      // The lesson's own language heads its parts, also when the reader's language has no translation yet.
      const h = WORDS[shown], part = (name, html) => `<h2>${esc(h[name])}</h2>${html}`;
      body = `<h1>${rich(lesson.title)}</h1><p class="hint">${esc(group.title[shown])} · ${h.ages} ${group.range} · ${entry.minutes[age]} ${h.minutes}</p>
        ${shown !== lang ? `<p class="hint" role="note">${w.only}</p>` : ''}${lesson.status === 'approved' ? '' : `<p class="hint" role="note"><strong>${shown === 'en' ? h.draft : h.draftLang}</strong></p>`}
        <p data-tools><a class="btn main" href="${BASE}/${age}/games/${id}">${h.lessonGames}</a> <button type="button" class="btn" data-tool="slides">${h.slides}</button> <button type="button" class="btn" data-tool="student">${h.printStudent}</button> <button type="button" class="btn" data-tool="teacher">${h.printTeacher}</button></p>
        <article lang="${ED_LANG[LANG_ED[shown]]}">
        ${Object.values(art).filter(a => a.lesson === id && a.age === age).map(a => picture(a, shown)).join('')}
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
    if (!group) offlineCards($('.page', el), lang, course, here).catch(() => {});
    document.title = `${$('h1', el).textContent} · Foundation of Truth`;
    fillVerses(el);
    // A choice shows whether it is right, the right answer and the reason with its verse. Trying again is allowed.
    el.onclick = async e => {
      const tool = e.target.closest('[data-tool]');
      if (tool) {
        tool.disabled = true;
        const at = location.hash;
        try {
          if (typeof FOTClassroom === 'undefined') await fetchScript(`ministry/classroom.js${version()}`);
          const what = { lesson, lang: shown, words: WORDS[shown], rich, title: entry.title[shown], group: group.title[shown], reading: entry.reading[age], memory: entry.memory[age] };
          if (location.hash === at) await FOTClassroom[tool.dataset.tool](what);
        } catch { alert(WORDS[shown].failed); }
        tool.disabled = false;
        return;
      }
      const button = e.target.closest('[data-choice]');
      if (!button) return;
      const box = button.closest('[data-quiz]'), q = lesson.quiz[box.dataset.quiz], right = +button.dataset.choice === q.correct, h = WORDS[shown];
      // ✓ and ✗ say which is right without relying on colour: the picked button is highlighted too.
      $$('[data-choice]', box).forEach(b => { b.classList.toggle('main', +b.dataset.choice === q.correct); b.setAttribute('aria-pressed', b === button); b.textContent = (+b.dataset.choice === q.correct ? '✓ ' : b === button ? '✗ ' : '') + b.textContent.replace(/^[✓✗] /, ''); });
      $('[role=status]', box).innerHTML = `<strong>${right ? h.right : h.wrong}</strong> ${rich(q.why)}`;
    };
  }

  // The activities use one age group's question index, or one lesson. Never every lesson file.
  async function games(el, course, group, lang, only, here) {
    const age = group.id, one = only && course.lessons.find(x => x.id === only && course.ready[`${age}-${x.id}`]);
    const ready = one ? [one] : course.lessons.filter(x => course.ready[`${age}-${x.id}`]);
    const source = one ? await load(`${age}-${one.id}.${course.ready[`${age}-${one.id}`].includes(lang) ? lang : 'en'}`) : await load(`quiz.${age}.${lang}`);
    const play = await load(`play.${lang}`), art = await pictures(course);
    if (typeof FOTGames === 'undefined') await fetchScript(`ministry/games.js${version()}`);
    if (!here()) return;
    const w = WORDS[lang];
    el.innerHTML = `<div class="page"><p class="hint"><a href="#/teach">${esc(t('teach'))}</a> › <a href="${BASE}">${w.name}</a> › <a href="${BASE}/${age}">${esc(group.title[lang])}</a>${one ? ` › <a href="${BASE}/${age}/${one.id}">${esc(one.title[lang])}</a>` : ''}</p>
      <h1>${w.games}</h1>${play.status === 'approved' && source.status === 'approved' ? '' : `<p class="hint" role="note"><strong>${w.draft}</strong></p>`}<div id="ministry-games"></div></div>`;
    el.onclick = null;
    document.title = `${w.games} · Foundation of Truth`;
    const refs = key => [...new Set(ready.flatMap(x => x[key][age].split(';').map(r => r.trim())))];
    FOTGames.start($('#ministry-games', el), { lang, age, play, rich, only: one?.id, quiz: one ? source.quiz : Object.values(source.quiz).flat(), memory: refs('memory'), drill: [...new Set([...refs('memory'), ...refs('reading')])], picture: id => picture(art[id], lang) });
  }

  // Written instructions for the teacher: activities that need no screen.
  async function resources(el, lang, here) {
    const data = await load(`resources.${lang}`);
    if (!here()) return;
    const w = WORDS[lang];
    el.innerHTML = `<div class="page"><p class="hint"><a href="#/teach">${esc(t('teach'))}</a> › <a href="${BASE}">${w.name}</a></p><h1>${w.resources}</h1>
      ${data.status === 'approved' ? '' : `<p class="hint" role="note"><strong>${w.draft}</strong></p>`}<article lang="${ED_LANG[LANG_ED[lang]]}">${data.items.map(x => `<h2>${rich(x.title)}</h2><p>${rich(x.aim)}</p><h3>${w.prepare}</h3>${list(x.prepare)}<h3>${w.steps}</h3><ol>${x.steps.map(s => `<li>${rich(s)}</li>`).join('')}</ol><h3>${w.care}</h3>${list(x.care)}`).join('')}</article></div>`;
    el.onclick = null;
    document.title = `${w.resources} · Foundation of Truth`;
  }

  // The optional offline pack: offered only where the app can keep files (not for a folder opened from disk).
  // The words and the pictures are saved separately: a lesson is whole without the pictures.
  async function offlineCards(page, lang, course, here) {
    if (location.protocol !== 'https:' || !window.caches) return;
    await fetchScript(`ministry/pack.js${version()}`);
    if (!FOTMinistryPack.supported() || !here()) return;
    const w = WORDS[lang];
    await card(page, w, lang, 'ministry-offline', w.offline, w.offlineNote, w.save);
    if (course.pictures) await card(page, w, 'art', 'ministry-pictures', w.pictures, w.picturesNote, w.savePictures);
  }
  async function card(page, w, pack, id, title, note, label) {
    const box = document.createElement('section');
    box.className = 'card'; box.id = id;
    box.innerHTML = `<h2>${title}</h2><p>${note}</p><p role="status"></p><p><button type="button" class="btn main">${label}</button> <button type="button" class="btn" hidden>${w.remove}</button></p>`;
    const [save, remove] = $$('button', box), say = text => { $('[role=status]', box).textContent = text; };
    const mb = bytes => `${Math.max(0.1, bytes / 1e6).toFixed(1)} MB`;
    const show = async () => {
      const s = await FOTMinistryPack.status(pack);
      save.hidden = s.saved; remove.hidden = !s.saved; save.disabled = false;
      save.textContent = s.known && !s.saved ? `${label} (${mb(s.left)})` : label;
      say(s.saved ? w.saved : '');
    };
    save.onclick = async () => {
      save.disabled = true;
      try { await FOTMinistryPack.download(pack, (done, total) => say(`${w.saving} ${Math.floor(100 * done / total)}%`)); await show(); }
      catch { save.disabled = false; say(w.notSaved); }
    };
    remove.onclick = async () => { await FOTMinistryPack.remove(pack); await show(); };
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
