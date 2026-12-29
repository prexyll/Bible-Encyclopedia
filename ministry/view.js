// Children and Youth Ministry (Teach → fourth entry). Loaded only when opened: nothing here or in ministry/data is
// part of the first page or of the standard offline download. The lesson files are generated (tools/fot_children.py).
const FOTChildren = (() => {
  const data = {};
  const WORDS = {
    // coloring…: English only until a native reader has checked the Tagalog and Cebuano words; without them there is no button.
    en: { coloring: 'Print coloring sheet', coloringPack: 'Coloring sheets', coloringNote: 'Saves the coloring sheets, so they can be printed offline.', saveColoring: 'Save coloring sheets', plan: 'Print lesson plan', sheet: 'Print activity sheet', schedule: 'Add to the service schedule', added: 'slides added to the service schedule.', openControl: 'Open the Presentation Control Center', taught: 'Mark as taught', isTaught: '✓ Taught', ofDone: 'taught', clear: 'Erase my progress on this device', cleared: 'Progress erased.', sure: 'Erase the taught marks, best scores and memory review on this device?', sheets: 'Printed sheets', bingo: 'Bingo cards', crossword: 'Crossword', teaching: 'Teaching cards', record: 'Class record', kept: 'Progress stays on this device only. No names are asked.', lessonGames: 'Activities for this lesson', slides: 'Show to the class', printStudent: 'Print student sheet', printTeacher: 'Print teacher sheet', resources: 'Teacher resources', resourcesNote: 'Object lessons, recitation, storytelling, family activities', prepare: 'Get ready', steps: 'Steps', care: 'Care and safety', pictures: 'Pictures for offline use', picturesNote: 'Optional. The same pictures serve all three languages. Lessons are complete without them.', savePictures: 'Save pictures', games: 'Activities', gamesNote: 'Quizzes, Who Am I?, memory verses, books, timeline and Sword Drill', name: 'Children and Youth Ministry', ages: 'Ages', soon: 'Being written', draft: 'Draft — awaiting the owner’s approval. Not for class use yet.', draftLang: 'Draft translation — awaiting review. Not for class use yet.',
      only: 'This lesson is not yet in your language. It is shown in English.', minutes: 'minutes', objectives: 'Learning objectives', doctrine: 'Teaching', reading: 'Bible reading', memory: 'Memory verse',
      explanation: 'Lesson', view: 'Biblical Truth — Rightly Divided (interpretation)', application: 'Practice it', discussion: 'Discussion questions', quiz: 'Quiz', right: 'Correct.', wrong: 'Not yet. The right answer is marked.',
      teacher: 'Teacher guide', answers: 'Expected discussion answers', failed: 'This lesson could not be loaded. Check the connection, then try again. To use lessons offline, save them first on the Children and Youth Ministry page.', retry: 'Retry',
      offline: 'Use offline', offlineNote: 'Saves the lessons in this language and the Bible books they quote on this device. It is separate from the app’s offline download.', save: 'Save lessons for offline use', saving: 'Saving', saved: 'Saved on this device. It updates by itself.', remove: 'Remove saved lessons', notSaved: 'The download did not finish. Check the connection and free space, then try again.', other: 'More lessons are being written.' },
    tl: { plan: 'I-print ang plano ng aralin', sheet: 'I-print ang pahina ng gawain', schedule: 'Idagdag sa iskedyul ng serbisyo', added: 'slide ang naidagdag sa iskedyul ng serbisyo.', openControl: 'Buksan ang Presentation Control Center', taught: 'Markahang naituro', isTaught: '✓ Naituro na', ofDone: 'naituro', clear: 'Burahin ang aking progreso sa device na ito', cleared: 'Nabura ang progreso.', sure: 'Burahin ang mga marka, pinakamataas na puntos at balik-saulo sa device na ito?', sheets: 'Mga ipiprint', bingo: 'Mga kard ng bingo', crossword: 'Crossword', teaching: 'Mga kard sa pagtuturo', record: 'Talaan ng klase', kept: 'Sa device na ito lamang ang progreso. Walang hinihinging pangalan.', lessonGames: 'Mga gawain sa araling ito', slides: 'Ipakita sa klase', printStudent: 'I-print ang pang-estudyante', printTeacher: 'I-print ang pang-guro', resources: 'Mga tulong sa guro', resourcesNote: 'Aral gamit ang bagay, pagsasaulo, pagkukuwento, gawain sa pamilya', prepare: 'Ihanda', steps: 'Mga hakbang', care: 'Pag-iingat at kaligtasan', pictures: 'Mga larawan para sa offline', picturesNote: 'Opsyonal. Iisang mga larawan para sa tatlong wika. Buo ang mga aralin kahit wala ang mga ito.', savePictures: 'I-save ang mga larawan', games: 'Mga gawain', gamesNote: 'Pagsusulit, Sino Ako?, talata, mga aklat, pangyayari at Sword Drill', name: 'Ministeryo sa mga Bata at Kabataan', ages: 'Edad', soon: 'Isinusulat pa', draft: 'Burador — naghihintay ng pagsang-ayon ng may-ari. Hindi pa pangklase.', draftLang: 'Burador na salin — sinusuri pa. Hindi pa pangklase.',
      only: 'Wala pa sa iyong wika ang araling ito. Ipinakikita sa Ingles.', minutes: 'minuto', objectives: 'Mga layunin', doctrine: 'Itinuturo', reading: 'Pagbasa sa Biblia', memory: 'Talatang sasauluhin',
      explanation: 'Aralin', view: 'Biblical Truth — Rightly Divided (pagpapaliwanag)', application: 'Isagawa', discussion: 'Mga tanong sa talakayan', quiz: 'Pagsusulit', right: 'Tama.', wrong: 'Hindi pa. Minarkahan ang tamang sagot.',
      teacher: 'Gabay ng guro', answers: 'Inaasahang sagot sa talakayan', failed: 'Hindi ma-load ang aralin. Tingnan ang koneksyon at subukan muli. Hindi pa kasama ang mga aralin sa offline download.', retry: 'Subukan muli', offline: 'Gamitin nang offline', offlineNote: 'Itinatabi sa device na ito ang mga aralin sa wikang ito at ang mga aklat ng Biblia na sinisipi nila. Hiwalay ito sa offline download ng app.', save: 'I-save ang mga aralin para sa offline', saving: 'Sine-save', saved: 'Naka-save sa device na ito. Kusa itong nag-a-update.', remove: 'Alisin ang naka-save na aralin', notSaved: 'Hindi natapos ang download. Suriin ang koneksyon at libreng espasyo, saka subukan muli.', other: 'Isinusulat pa ang iba pang mga aralin.' },
    ceb: { plan: 'I-print ang plano sa leksiyon', sheet: 'I-print ang panid sa buluhaton', schedule: 'Idugang sa iskedyul sa serbisyo', added: 'ka slide ang nadugang sa iskedyul sa serbisyo.', openControl: 'Ablihi ang Presentation Control Center', taught: 'Markahi nga natudlo', isTaught: '✓ Natudlo na', ofDone: 'natudlo', clear: 'Papasa ang akong pag-uswag niining device', cleared: 'Napapas na.', sure: 'Papason ba ang mga marka, labing taas nga puntos ug balik-sag-ulo niining device?', sheets: 'Mga i-print', bingo: 'Mga kard sa bingo', crossword: 'Crossword', teaching: 'Mga kard sa pagtudlo', record: 'Talaan sa klase', kept: 'Niining device ra ang pag-uswag. Walay pangutana og ngalan.', lessonGames: 'Mga kalingawan niining leksiyon', slides: 'Ipakita sa klase', printStudent: 'I-print ang sa estudyante', printTeacher: 'I-print ang sa magtutudlo', resources: 'Tabang sa magtutudlo', resourcesNote: 'Leksiyon gamit ang butang, pagsag-ulo, pag-asoy, kalingawan sa pamilya', prepare: 'Andama', steps: 'Mga lakang', care: 'Pag-atiman ug kaluwasan', pictures: 'Mga hulagway alang sa offline', picturesNote: 'Opsyonal. Parehas nga hulagway alang sa tulo ka pinulongan. Kompleto ang mga leksiyon bisan wala kini.', savePictures: 'I-save ang mga hulagway', games: 'Mga kalingawan', gamesNote: 'Pangutana, Kinsa Ako?, bersikulo, mga libro, hitabo ug Sword Drill', name: 'Ministeryo sa mga Bata ug Kabatan-onan', ages: 'Edad', soon: 'Gisulat pa', draft: 'Draft — naghulat sa pagtugot sa tag-iya. Dili pa gamiton sa klase.', draftLang: 'Draft nga hubad — susihon pa. Dili pa gamiton sa klase.',
      only: 'Wala pa kini nga leksiyon sa imong pinulongan. Gipakita sa Iningles.', minutes: 'ka minuto', objectives: 'Mga tumong', doctrine: 'Gitudlo', reading: 'Pagbasa sa Biblia', memory: 'Sag-uloon nga bersikulo',
      explanation: 'Leksiyon', view: 'Biblical Truth — Rightly Divided (paghubad)', application: 'Buhata', discussion: 'Mga pangutana sa panaghisgot', quiz: 'Pagsulay', right: 'Husto.', wrong: 'Dili pa. Gimarkahan ang hustong tubag.',
      teacher: 'Giya sa magtutudlo', answers: 'Gilauman nga tubag sa panaghisgot', failed: 'Dili ma-load ang leksiyon. Susiha ang koneksyon ug sulayi pag-usab. Wala pa maapil ang mga leksiyon sa offline download.', retry: 'Sulayi pag-usab', offline: 'Gamita nga offline', offlineNote: 'Itipig niini nga device ang mga leksiyon niining pinulongan ug ang mga libro sa Biblia nga gikutlo niini. Lain kini sa offline download sa app.', save: 'I-save ang mga leksiyon alang sa offline', saving: 'Gi-save', saved: 'Na-save niining device. Kusa kining mo-update.', remove: 'Tangtanga ang na-save nga leksiyon', notSaved: 'Wala mahuman ang download. Susiha ang koneksyon ug bakanteng espasyo, unya sulayi pag-usab.', other: 'Gisulat pa ang ubang mga leksiyon.' },
  };
  // Progress stays on this device: lessons marked done, best scores and how well each verse is known. No names.
  const KEY = 'fot-ministry-progress';
  const progress = {
    all() { try { return Object.assign({ done: {}, best: {}, box: {} }, JSON.parse(localStorage.getItem(KEY))); } catch { return { done: {}, best: {}, box: {} }; } },
    save(change) { const data = this.all(); change(data); try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* full or private: nothing is kept */ } },
    done(key, on) { this.save(d => { if (on) d.done[key] = 1; else delete d.done[key]; }); },
    best(key) { return this.all().best[key] || 0; },
    score(key, n) { if (n > this.best(key)) this.save(d => { d.best[key] = n; }); },
    boxes() { return this.all().box; },
    box(ref, knew) { this.save(d => { d.box[ref] = knew ? Math.min(5, (d.box[ref] || 0) + 1) : 0; }); },
    clear() { try { localStorage.removeItem(KEY); } catch { /* nothing kept */ } },
  };
  const version = () => new URL(document.querySelector('link[href^="css/app.css"]').href).search;
  const load = async key => { if (!data[key]) await fetchScript(`ministry/data/${key}.js${version()}`); if (!data[key]) throw new Error(key); return data[key]; };
  const BASE = '#/teach/children';
  // [John 3:16] in a lesson is a verse: shown with the book's name in the reader's language, and it opens.
  const rich = s => esc(s).replace(/\[([^\]]+)\]/g, (all, ref) => { const r = parseRef(ref); return r ? refLink(r) : all; });
  const list = items => `<ul>${items.map(x => `<li>${rich(x)}</li>`).join('')}</ul>`;
  const row = (href, title, note) => LessonView.linkRow({ href, label: title, description: note });

  // Pictures come only when some are approved, and the words never wait for them: without them nothing is missing.
  // course.pictures names the languages whose descriptions a native reader has checked. The others show the English ones.
  const drawnIn = (course, lang) => course.pictures?.includes(lang) ? lang : 'en';
  const pictures = async (course, lang) => course.pictures ? load(`art.${drawnIn(course, lang)}`).catch(() => ({})) : {};
  // Picture cards for the ages that do not read yet. A language not checked yet keeps the word games, and so does a phone without the list.
  const cards = async (course, lang) => course.cards?.includes(lang) ? load(`cards.${lang}`).catch(() => []) : [];
  // The scene is composed when the app is built (tools/fot_art.py): here its layers are only drawn, bottom first.
  const picture = (art, lang) => art ? `<svg data-picture viewBox="0 0 ${art.size[0]} ${art.size[1]}" role="img" aria-label="${esc(art.alt)}" lang="${lang}" style="width:100%;height:auto;max-width:calc(70vh*${(art.size[0] / art.size[1]).toFixed(3)});background:#FFF8E9">${art.layers.map(([file, x, y, width, height, flip]) =>
    `<image href="ministry/art/${esc(file)}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"${flip ? ` transform="translate(${2 * x + width} 0) scale(-1 1)"` : ''}/>`).join('')}</svg>${art.note ? `<p class="hint" data-picture-note lang="${lang}">${rich(art.note)}</p>` : ''}` : '';
  // A picture with a layer that did not come (offline, not saved) is left out whole.
  addEventListener('error', e => {
    const svg = e.target.closest?.('svg[data-picture]'), note = svg?.nextElementSibling;
    if (note?.matches('[data-picture-note]')) note.remove();
    svg?.remove();
    if (e.target.matches?.('img[data-picture-card]')) e.target.replaceWith(e.target.alt); // a picture card becomes its words
  }, true);
  async function draw(el, [age, id, only], here) {
    const course = await load('course'), lang = Object.hasOwn(WORDS, LANG) && (!course.langs || course.langs.includes(LANG)) ? LANG : 'en', w = WORDS[lang]; // langs: a public package may hold only some (tools/public_release.py)
    if (age === 'design') return design(el, course, lang, [age, id, only], here);
    const group = course.ages.find(a => a.id === age), entry = group && course.lessons.find(x => x.id === id);
    if (group && id === 'games') return games(el, course, group, lang, only, here);
    if (age === 'resources') return resources(el, lang, here);
    const written = entry && course.ready[`${age}-${id}`], shown = written?.includes(lang) ? lang : 'en';
    const lesson = written && await load(`${age}-${id}.${shown}`);
    const art = lesson ? await pictures(course, shown) : {}, shownHere = Object.values(art).filter(a => a.lesson === id && a.ages.includes(age));
    if (!here()) return;
    const top = inDesign() && lesson ? DESIGN : BASE;
    if (lesson) { try { localStorage.setItem('fot-ministry-last', JSON.stringify({ ...JSON.parse(localStorage.getItem('fot-ministry-last')), [age]: id })); } catch { /* not kept */ } }
    const crumbs = [['#/teach', t('teach')], [top, w.name], group && [`${top}/${age}`, group.title[lang]]].filter(Boolean).slice(0, lesson ? 3 : group ? 2 : 1);
    const nav = `<p class="hint">${crumbs.map(([h, n]) => `<a href="${h}">${esc(n)}</a>`).join(' › ')}</p>`;
    let body;
    if (!group) body = `<h1>${w.name}</h1><nav class="section-grid"><section class="section-panel"><div class="section-links">${course.ages.map(a => row(`${BASE}/${a.id}`, a.title[lang], `${w.ages} ${a.range}`)).join('')}${row(`${BASE}/resources`, w.resources, w.resourcesNote)}</div></section></nav>`;
    else if (!lesson) body = `<h1>${esc(group.title[lang])}</h1><p class="hint" data-done-count>${Object.keys(progress.all().done).filter(k => k.startsWith(`${age}-`)).length} / ${course.lessons.filter(x => course.ready[`${age}-${x.id}`]).length} ${w.ofDone}</p><nav class="section-grid">${course.levels.filter(l => !l.ages || l.ages.includes(age)).map(level => `<section class="section-panel"><h2>${esc(level.title[lang])}</h2><div class="section-links">${course.lessons.filter(x => x.id[0] === level.id).map((x, i) => course.ready[`${age}-${x.id}`]
      ? row(`${BASE}/${age}/${x.id}`, `${progress.all().done[`${age}-${x.id}`] ? '✓ ' : ''}${i + 1}. ${x.title[lang]}`, `${x.minutes[age]} ${w.minutes}`) : `<p class="hint">${i + 1}. ${esc(x.title[lang])} — ${w.soon}</p>`).join('')}</div></section>`).join('')}<section class="section-panel"><div class="section-links">${row(`${BASE}/${age}/games`, w.games, w.gamesNote)}</div></section></nav><p class="hint">${w.other}</p>`;
    else {
      const verses = ref => refList(ref).map(r => `<h3>${refLink(r)}</h3><div data-verse="${refData(r)}" data-ed="${LANG_ED[shown]}" data-max="30"></div>`).join('');
      // The lesson's own language heads its parts, also when the reader's language has no translation yet.
      const h = WORDS[shown], part = (name, html) => `<h2>${esc(h[name])}</h2>${html}`;
      body = `<h1>${rich(lesson.title)}</h1><p class="hint">${esc(group.title[shown])} · ${h.ages} ${group.range} · ${entry.minutes[age]} ${h.minutes}</p>
        ${shown !== lang ? `<p class="hint" role="note">${w.only}</p>` : ''}${lesson.status === 'approved' ? '' : `<p class="hint" role="note"><strong>${shown === 'en' ? h.draft : h.draftLang}</strong></p>`}
        <p data-tools><a class="btn main" href="${BASE}/${age}/games/${id}">${h.lessonGames}</a> <button type="button" class="btn" data-tool="slides">${h.slides}</button> <button type="button" class="btn" data-tool="student">${h.printStudent}</button> <button type="button" class="btn" data-tool="teacher">${h.printTeacher}</button> <button type="button" class="btn" data-tool="plan">${h.plan}</button> <button type="button" class="btn" data-tool="activity">${h.sheet}</button>${h.coloring && course.coloring?.includes(id) ? ` <button type="button" class="btn" data-tool="coloring">${h.coloring}</button>` : ''} <button type="button" class="btn" data-tool="schedule">${h.schedule}</button> <button type="button" class="btn" data-taught aria-pressed="${!!progress.all().done[`${age}-${id}`]}">${progress.all().done[`${age}-${id}`] ? h.isTaught : h.taught}</button></p><p role="status" data-tool-note></p>
        <article lang="${ED_LANG[LANG_ED[shown]]}">
        ${shownHere.map(a => picture(a, drawnIn(course, shown))).join('')}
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
    if (!group) $('h1', el).insertAdjacentHTML('afterend', `<p class="hint"><a href="${DESIGN}">Design preview: the new ministry pages and games</a></p>`);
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
          // The lesson's own title, as on the page: entry.title is the subject, the same for three ages. here(): is the reader still on this lesson?
          const what = { lesson, id, code: `${age}-${id}`, here: () => location.hash === at && here() && tool.isConnected, lang: shown, words: WORDS[shown], rich, title: lesson.title, subject: entry.title[shown], group: group.title[shown], reading: entry.reading[age], memory: entry.memory[age] };
          const name = tool.dataset.tool;
          if (name === 'slides') Object.assign(what, { pictures: shownHere, picture: p => picture({ ...p, note: '' }, drawnIn(course, shown)), noteLang: drawnIn(course, shown) });
          if (name === 'coloring') Object.assign(what, (await load(`coloring.${shown}`))[id]);
          if (name === 'plan' || name === 'activity') {
            what.minutes = entry.minutes[age];
            what.more = await load(`more.${shown}`);
            if (typeof FOTMore === 'undefined') await fetchScript(`ministry/games-more.js${version()}`);
            // Named on the plan: what can be done with paper, voices and Bibles.
            what.activities = ['charades', 'drawing', 'treasure', 'gospel', 'peer'].filter(k => what.more[k].some(x => x.lessons.includes(id))).map(k => FOTMore.WORDS[shown][k])
              .concat(FOTMore.WORDS[shown].discussion, FOTMore.WORDS[shown].situations);
          }
          const made = location.hash === at && await FOTClassroom[name](what);
          if (name === 'schedule' && made) $('[data-tool-note]', el).innerHTML = `${made} ${esc(WORDS[shown].added)} <a href="#/control">${esc(WORDS[shown].openControl)}</a>`;
        } catch { alert(WORDS[shown].failed); }
        tool.disabled = false;
        return;
      }
      const taught = e.target.closest('[data-taught]');
      if (taught) {
        const on = taught.getAttribute('aria-pressed') !== 'true';
        progress.done(`${age}-${id}`, on);
        taught.setAttribute('aria-pressed', on);
        taught.textContent = on ? WORDS[shown].isTaught : WORDS[shown].taught;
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

  // DESIGN PREVIEW (branch claude/ministry-game-design): new pages beside the present ones, until the owner approves them.
  const DESIGN = `${BASE}/design`;
  async function design(el, course, lang, path, here) {
    if (!$('link[data-design]')) document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" data-design href="ministry/design/design.css${version()}">`);
    const script = src => fetchScript(`${src}${version()}`);
    if (typeof FOTIcons === 'undefined') await script('ministry/design/icons.js');
    if (typeof FOTDesign === 'undefined') await script('ministry/design/home.js');
    if (!here()) return;
    try { sessionStorage.setItem('fot-design', '1'); } catch { /* the present pages lead back to themselves */ }
    return FOTDesign.view(el, path, {
      course, lang, words: WORDS[lang], progress, here, BASE, picture: a => picture(a, drawnIn(course, lang)), pictures: () => pictures(course, lang), offline: page => offlineCards(page, lang, course, here),
      script: async src => { if (typeof FOTStage === 'undefined') await script(src); },
      load: async (key, from) => { if (from && !data[key]) await script(`ministry/${from}/${key}.js`); return load(key); },
      games: async group => {
        const age = group.id, ready = course.lessons.filter(x => course.ready[`${age}-${x.id}`]), source = await load(`quiz.${age}.${lang}`), play = await load(`play.${lang}`), more = await load(`more.${lang}`), art = await pictures(course, lang);
        if (typeof FOTGames === 'undefined') await script('ministry/games.js');
        if (typeof FOTMore === 'undefined') await script('ministry/games-more.js');
        const refs = key => [...new Set(ready.flatMap(x => x[key][age].split(';').map(r => r.trim())))];
        return { pictureCards: age === 'LE' ? () => cards(course, lang) : () => [], lang, age, play, more, talk: () => load(`talk.${age}.${lang}`), progress, rich, quiz: Object.values(source.quiz).flat(), quizBy: source.quiz, memory: refs('memory'), drill: [...new Set([...refs('memory'), ...refs('reading')])], picture: id => picture(art[id], drawnIn(course, lang)) };
      },
    });
  }
  const inDesign = () => { try { return !!sessionStorage.getItem('fot-design'); } catch { return false; } };

  // The activities use one age group's question index, or one lesson. Never every lesson file.
  async function games(el, course, group, lang, only, here) {
    const age = group.id, one = only && course.lessons.find(x => x.id === only && course.ready[`${age}-${x.id}`]);
    const ready = one ? [one] : course.lessons.filter(x => course.ready[`${age}-${x.id}`]);
    const shown = one && (course.ready[`${age}-${one.id}`].includes(lang) ? lang : 'en');
    const source = one ? await load(`${age}-${one.id}.${shown}`) : await load(`quiz.${age}.${lang}`);
    const play = await load(`play.${lang}`), more = await load(`more.${lang}`), art = await pictures(course, lang);
    if (typeof FOTGames === 'undefined') await fetchScript(`ministry/games.js${version()}`);
    if (typeof FOTMore === 'undefined') await fetchScript(`ministry/games-more.js${version()}`);
    if (!here()) return;
    const w = WORDS[lang];
    el.innerHTML = `<div class="page"><p class="hint"><a href="#/teach">${esc(t('teach'))}</a> › <a href="${BASE}">${w.name}</a> › <a href="${BASE}/${age}">${esc(group.title[lang])}</a>${one ? ` › <a href="${BASE}/${age}/${one.id}">${esc(one.title[lang])}</a>` : ''}</p>
      <h1>${w.games}</h1>${play.status === 'approved' && source.status === 'approved' ? '' : `<p class="hint" role="note"><strong>${w.draft}</strong></p>`}<div id="ministry-games"></div></div>`;
    el.onclick = null;
    document.title = `${w.games} · Foundation of Truth`;
    const refs = key => [...new Set(ready.flatMap(x => x[key][age].split(';').map(r => r.trim())))];
    // Discussion questions and practice steps come only when an activity asks for them.
    const talk = async () => one ? { lessons: { [one.id]: [source.discussion.map(([q, a]) => [q, a]), source.application] } } : load(`talk.${age}.${lang}`);
    FOTGames.start($('#ministry-games', el), { cards: () => cards(course, lang), lang, age, play, more, talk, progress, rich, only: one?.id, quiz: one ? source.quiz : Object.values(source.quiz).flat(), quizBy: one ? { [one.id]: source.quiz } : source.quiz, memory: refs('memory'), drill: [...new Set([...refs('memory'), ...refs('reading')])], picture: id => picture(art[id], drawnIn(course, lang)) });
    if (inDesign() && !one) {
      const wanted = sessionStorage.getItem('fot-open-game'); sessionStorage.removeItem('fot-open-game');
      $('.hint', el).insertAdjacentHTML('beforebegin', `<p><a class="btn" href="${DESIGN}/${age}/games">← Design preview: Activities Center</a></p>`);
      if (wanted) $(`[data-game="${wanted}"]`, el)?.click();
    }
  }

  // Written instructions for the teacher: activities that need no screen.
  async function resources(el, lang, here) {
    const data = await load(`resources.${lang}`);
    if (!here()) return;
    const w = WORDS[lang];
    el.innerHTML = `<div class="page"><p class="hint"><a href="#/teach">${esc(t('teach'))}</a> › <a href="${BASE}">${w.name}</a></p><h1>${w.resources}</h1>
      ${data.status === 'approved' ? '' : `<p class="hint" role="note"><strong>${w.draft}</strong></p>`}<section class="card"><p><strong>${w.sheets}</strong></p><p>${(data.words < 16 ? [] : ['bingo', 'crossword']).concat(['teaching', 'record']).map(k => `<button type="button" class="btn" data-sheet="${k}">${w[k]}</button>`).join(' ')}</p><p class="hint">${w.kept}</p><p><button type="button" class="btn" data-clear>${w.clear}</button></p><p role="status" data-note></p></section><article lang="${ED_LANG[LANG_ED[lang]]}">${data.items.map(x => `<h2>${rich(x.title)}</h2><p>${rich(x.aim)}</p><h3>${w.prepare}</h3>${list(x.prepare)}<h3>${w.steps}</h3><ol>${x.steps.map(s => `<li>${rich(s)}</li>`).join('')}</ol><h3>${w.care}</h3>${list(x.care)}`).join('')}</article></div>`;
    el.onclick = async e => {
      if (e.target.closest('[data-clear]')) {
        if (!confirm(w.sure)) return;
        progress.clear();
        $('[data-note]', el).textContent = w.cleared;
        return;
      }
      const button = e.target.closest('[data-sheet]');
      if (!button) return;
      button.disabled = true;
      try {
        const more = await load(`more.${lang}`);
        if (typeof FOTClassroom === 'undefined') await fetchScript(`ministry/classroom.js${version()}`);
        if (typeof FOTMore === 'undefined') await fetchScript(`ministry/games-more.js${version()}`);
        if (here()) FOTClassroom[button.dataset.sheet]({ lang, more, rich });
      } catch { $('[data-note]', el).textContent = w.failed; }
      button.disabled = false;
    };
    document.title = `${w.resources} · Foundation of Truth`;
  }

  // The optional offline pack: offered only where the app can keep files (not for a folder opened from disk).
  // The words and the pictures are saved separately: a lesson is whole without the pictures.
  async function offlineCards(page, lang, course, here) {
    if (location.protocol !== 'https:' || !window.caches) return;
    await fetchScript(`ministry/pack.js${version()}`);
    if (!FOTMinistryPack.supported() || !here()) return;
    const w = WORDS[lang];
    await lessonsCard(page, w, lang, course);
    if (course.pictures) await card(page, w, 'art', 'ministry-pictures', w.pictures, w.picturesNote, w.savePictures);
    if (course.coloring && w.coloring) await card(page, w, 'coloring', 'ministry-coloring', w.coloringPack, w.coloringNote, w.saveColoring);
  }
  const mb = bytes => `${Math.max(0.1, bytes / 1e6).toFixed(1)} MB`;
  // One tick box for each age group, with what it still has to download. All are ticked; the buttons do what is ticked.
  async function lessonsCard(page, w, lang, course) {
    const box = document.createElement('section'), ids = course.ages.map(a => `${lang}.${a.id}`);
    box.className = 'card'; box.id = 'ministry-offline';
    box.innerHTML = `<h2>${w.offline}</h2><p>${w.offlineNote}</p><div role="group" aria-label="${w.offline}">${course.ages.map((a, i) => `<p><label><input type="checkbox" value="${ids[i]}" checked> ${esc(a.title[lang])} (${w.ages} ${a.range}) <span data-size></span></label></p>`).join('')}</div><p role="status"></p><p><button type="button" class="btn main">${w.save}</button> <button type="button" class="btn" hidden>${w.remove}</button></p>`;
    const [save, remove] = $$('button', box), boxes = $$('input', box), say = text => { $('[role=status]', box).textContent = text; };
    const ticked = () => boxes.filter(b => b.checked).map(b => b.value);
    let now, busy = false;
    const draw = () => {
      if (!now) return; // what is saved is not known yet; the buttons work already
      const some = ticked(), of = now.of(some);
      boxes.forEach(b => { const one = now.of([b.value]); b.closest('label').querySelector('[data-size]').textContent = one.saved ? '✓' : now.known ? `·\u00a0${mb(one.left).replace(' ', '\u00a0')}` : ''; });
      save.hidden = some.length > 0 && of.saved; save.disabled = busy || !some.length;
      remove.hidden = !some.some(id => now.of([id]).saved) && !of.begun; remove.disabled = busy;
      save.textContent = now.known && of.left ? `${w.save} (${mb(of.left)})` : w.save;
    };
    const show = async () => { now = await FOTMinistryPack.status(ids); draw(); say(ticked().length && now.of(ticked()).saved ? w.saved : ''); };
    const work = async job => { busy = true; draw(); try { await job(); busy = false; await show(); } catch { busy = false; await show(); say(w.notSaved); } };
    save.onclick = () => { say(`${w.saving}…`); work(() => FOTMinistryPack.download(ticked(), (done, total) => say(`${w.saving} ${Math.floor(100 * done / total)}%`))); };
    remove.onclick = () => work(() => FOTMinistryPack.remove(ticked()));
    box.onchange = () => { draw(); if (now && !busy) say(ticked().length && now.of(ticked()).saved ? w.saved : ''); };
    page.append(box);
    await show();
  }
  async function card(page, w, pack, id, title, note, label) {
    const box = document.createElement('section');
    box.className = 'card'; box.id = id;
    box.innerHTML = `<h2>${title}</h2><p>${note}</p><p role="status"></p><p><button type="button" class="btn main">${label}</button> <button type="button" class="btn" hidden>${w.remove}</button></p>`;
    const [save, remove] = $$('button', box), say = text => { $('[role=status]', box).textContent = text; };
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
