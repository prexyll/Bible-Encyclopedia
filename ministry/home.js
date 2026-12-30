// The ministry's own pages: the age groups, the lesson lists, the Activities Center and the teaching progress. The lesson
// page and the teacher resources are in ministry/view.js. New words: ministry/ui.<lang>.js. Loaded only in the ministry.
var FOTHome = globalThis.FOTHome || (() => {
  const { icon } = FOTIcons, STATE = 'fot-ministry-list', LAST = 'fot-ministry-last', BASE = '#/teach/children';
  // Who plays: 1 = alone or as one group, 2 = teams, 3 = the teacher leads the class. The words are in ui.<lang>.js.
  const PLAYERS = {
    trivia: '12', truefalse: '12', who: '12', whosaid: '12', riddles: '12', detective: '12', mysteries: '12',
    verse: '12', scramble: '12', disappear: '13', flashcards: '1', reference: '12', correction: '12', review: '1',
    drill: '23', books: '12', categories: '12', timeline: '12', places: '12', journeys: '12', family: '12', kings: '12', prophets: '12', prophecy: '12',
    crossword: '1', wordsearch: '1', bingo: '3', match: '12', secret: '12', taboo: '23', escape: '12',
    facts: '12', rightly: '12', salvation: '12', doctrine: '12', situations: '3', gospel: '3', apologetics: '12',
    quizshow: '2', challenge: '2', progressive: '12', charades: '23', drawing: '23', treasure: '3', peer: '3', discussion: '3',
  };
  const WHO = { 1: 'one', 2: 'team', 3: 'teacher' }, GROUP_ICON = ['trivia', 'lessons', 'places', 'match', 'doctrine', 'teacher'];
  const fill = (text, x) => text.replace(/\{(\w+)\}/g, (all, k) => x[k] ?? all);
  // The level, search, filter and page of each list stay while the app is open: coming back finds them as they were.
  const read = () => { try { return JSON.parse(sessionStorage.getItem(STATE)) || {}; } catch { return {}; } };
  const keep = (key, value) => { try { sessionStorage.setItem(STATE, JSON.stringify({ ...read(), [key]: value })); } catch { /* nothing kept */ } };
  const last = { all: () => store.get(LAST, {}) || {}, set: change => store.set(LAST, { ...last.all(), ...change }) };

  // What every page of the ministry has in common. kit: { course, lang, words, ui, progress }.
  function parts({ course, lang, words: w, ui, progress }) {
    const ready = age => course.levels.filter(l => !l.ages || l.ages.includes(age)).flatMap(l => course.lessons.filter(x => x.id[0] === l.id && course.ready[`${age}-${x.id}`]));
    const levels = age => course.levels.map(l => ({ ...l, lessons: ready(age).filter(x => x.id[0] === l.id) })).filter(l => l.lessons.length);
    const taught = (age, list = ready(age)) => { const done = progress.all().done; return list.filter(x => done[`${age}-${x.id}`]).length; };
    const bar = (n, of) => `<span class="mh-bar" role="img" aria-label="${fill(ui.taughtShort, { n, of })}"><i style="--v:${of ? n / of : 0}"></i></span>`;
    const crumbs = (...more) => `<p class="crumbs">${[['#/teach', t('teach')], more.length && [BASE, w.name], ...more].filter(Boolean).map(([href, name]) => `<a href="${href}">${esc(name)}</a>`).join('<span aria-hidden="true">›</span>')}</p>`;
    // Lessons, activities, teacher resources and progress: always there, near the top.
    const nav = (age, on) => { const g = course.ages.find(a => a.id === age); return `<nav class="mh-nav" aria-label="${esc(g.title[lang])}">${[['lessons', `${BASE}/${age}`, ui.lessons], ['games', `${BASE}/${age}/games`, w.games], ['teacher', `${BASE}/resources/${age}`, w.resources], ['progress', `${BASE}/progress/${age}`, ui.progress]].map(([k, href, name]) => `<a href="${href}"${k === on ? ' aria-current="page"' : ''}>${icon(k)}<span>${esc(name)}</span></a>`).join('')}</nav>`; };
    const draft = text => `<p class="mh-note" role="note"><strong>${text}</strong></p>`;
    return { ready, levels, taught, bar, crumbs, nav, draft };
  }

  async function view(el, [first, second, third], kit) {
    const { course, lang, words: w, ui, progress, here } = kit, { ready, levels, taught, bar, crumbs, nav, draft } = parts(kit);
    // What a page answers to belongs to its own element (root) and goes away with it. there(): whatever comes later, such as
    // words for the search or the end of a game, draws only while that element is still on the screen.
    let root = null;
    const there = () => here() && !!root?.isConnected;
    const page = (age, title, body) => { el.innerHTML = `<div class="page mh" data-age="${age}">${body}</div>`; root = el.firstElementChild; document.title = `${title} · Foundation of Truth`; };
    const group = course.ages.find(a => a.id === first), age = group?.id;
    if (first === 'progress') return progressPage(course.ages.find(a => a.id === second) || course.ages[0]);
    if (!group) return home();
    last.set({ age });
    const head = extra => { const of = ready(age).length, n = taught(age); return `<header class="mh-head"><span class="mh-badge">${icon(age)}</span><div><h1>${esc(group.title[lang])}</h1><p>${w.ages} ${group.range} · <span data-count>${fill(ui.taughtOf, { n, of })}</span></p>${bar(n, of)}</div>${extra}</header>`; };
    return second === 'games' ? gamesPage() : lessonsPage();

    function home() {
      const card = (a, href, title, ages, foot) => `<a class="mh-age" data-age="${a}" href="${href}"><span class="mh-badge">${icon(a === 'TR' ? 'teacher' : a)}</span><b>${esc(title)}</b>${ages ? `<span class="ages">${ages}</span>` : ''}<p>${ui.about[a]}</p>${foot}</a>`;
      page('BA', w.name, `${crumbs()}<h1>${w.name}</h1><p class="mh-lead">${ui.choose}</p><nav class="mh-ages" aria-label="${w.name}">${course.ages.map(a => { const of = ready(a.id).length, n = taught(a.id); return card(a.id, `${BASE}/${a.id}`, a.title[lang], `${w.ages} ${a.range}`, `${bar(n, of)}<small>${fill(ui.taughtOf, { n, of })}</small>`); }).join('')}${card('TR', `${BASE}/resources`, w.resources, '', '')}</nav><div data-offline></div>`);
      kit.offline($('[data-offline]', el)).catch(() => {});
    }

    function progressPage(g) {
      const best = progress.all().best;
      page(g.id, ui.progress, `${crumbs([`${BASE}/${g.id}`, g.title[lang]])}<header class="mh-head"><span class="mh-badge">${icon('progress')}</span><div><h1>${ui.progress}</h1><p>${ui.keptHere}</p></div></header>${nav(g.id, 'progress')}
        <div class="mh-prog">${course.ages.map(a => { const of = ready(a.id).length, n = taught(a.id), stars = Object.keys(best).filter(k => k.startsWith(a.id + '-')).length; return `<section data-age="${a.id}"><h2>${icon(a.id)} ${esc(a.title[lang])}</h2><small>${w.ages} ${a.range}</small><dl><dt><b>${ui.allLessons}</b><span>${n} / ${of}</span></dt><dd>${bar(n, of)}</dd>${levels(a.id).map(l => { const m = taught(a.id, l.lessons); return `<dt><span>${esc(l.title[lang])}</span><span>${m} / ${l.lessons.length}</span></dt><dd>${bar(m, l.lessons.length)}</dd>`; }).join('')}</dl><p><small>${fill(ui.bestScores, { n: stars })}</small></p><a class="mh-btn" href="${BASE}/${a.id}">${icon('lessons')} ${ui.openLessons}</a></section>`; }).join('')}</div>`);
    }

    async function lessonsPage() {
      const titles = await kit.load(`titles.${lang}`).catch(() => ({})), art = await kit.pictures().catch(() => ({}));
      if (!here()) return;
      const all = levels(age).flatMap(l => l.lessons.map((x, i) => ({ ...x, n: i + 1, level: l, key: `${age}-${x.id}`, own: (titles[`${age}-${x.id}`] || x.title[lang]).replace(/[[\]]/g, ''), subject: x.title[lang] })));
      if (!all.length) { page(age, group.title[lang], `${crumbs()}${head('')}${nav(age, 'lessons')}<p class="mh-none">${ui.noLesson}</p>`); return; }
      const next = all.find(x => x.id === last.all()[age]);
      let s = { level: levels(age)[0].id, find: '', show: 'all', page: 1, size: 12, ...read()[age] }, terms = [], quiz = {}, asked = {};
      if (s.level !== 'all' && !levels(age).some(l => l.id === s.level)) s.level = levels(age)[0].id;
      const sizes = [12, 24, 48];
      page(age, group.title[lang], `${crumbs()}${head(`<a class="mh-btn key" data-continue href="${BASE}/${age}/${(next || all[0]).id}">${icon('play')} <span>${next ? fill(ui.continue, { x: esc(next.own) }) : ui.first}</span></a>`)}${nav(age, 'lessons')}
        <label class="mh-find">${icon('search')}<input type="search" value="${esc(s.find)}" placeholder="${ui.search}" aria-label="${ui.search}"></label>
        <div class="mh-levels" role="group" aria-label="${w.level || ui.lessons}"></div><div class="mh-tools"><span class="mh-seg" role="group" aria-label="${ui.show}">${[['all', ui.all], ['taught', ui.taught], ['not', ui.notTaught]].map(([k, n]) => `<button type="button" data-show="${k}">${n}</button>`).join('')}</span><span class="fill" role="status"></span><label>${ui.perPage} <select name="size">${sizes.map(n => `<option${n === s.size ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
        <ul class="mh-list"></ul><nav class="mh-pages" aria-label="${ui.pages}"></nav>`);
      const overlap = (a, b) => a.b === b.b && (!b.c || a.c <= b.c2 && b.c <= a.c2) && (!b.v || !a.v || a.c !== b.c || a.c2 !== a.c || a.v <= b.v2 && b.v <= a.v2);
      const found = q => {
        const flat = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'"), ask = flat(q.trim()), words = ask.split(/\s+/), book = !/\d/.test(ask) && ask.length > 2 && bookId(ask), refs = book ? [{ b: book }] : refList(q);
        const topic = new Set(terms.filter(x => flat(x.word).includes(ask)).flatMap(x => x.lessons || []));
        if (refs.length) return all.filter(x => refList(`${x.reading[age]}; ${x.memory[age]}`).some(a => refs.some(b => overlap(a, b))) || (book && flat(x.own).includes(ask)));
        // First what is in the title, then the lessons whose topic words or questions speak of it.
        const named = all.filter(x => flat(x.key) === ask || x.id.toLowerCase() === ask || words.every(p => flat(`${x.own} ${x.subject} ${x.level.title[lang]}`).includes(p)));
        const about = ask.length < 3 ? [] : all.filter(x => !named.includes(x) && (topic.has(x.id) || words.map(p => p.length > 6 ? p.replace(/(ness|ing|ed|s)$/, '') : p).every(p => (asked[x.id] ||= flat((quiz[x.id] || []).map(q => `${q.q} ${q.choices[q.correct]}`).join(' '))).includes(p))));
        return [...named, ...about];
      };
      const draw = () => {
        const now = progress.all().done, finding = !!s.find.trim(), base = finding ? found(s.find) : s.level === 'all' ? all : all.filter(x => x.level.id === s.level);
        const list = base.filter(x => s.show === 'all' || !!now[x.key] === (s.show === 'taught')), pages = Math.max(1, Math.ceil(list.length / s.size)); s.page = Math.min(Math.max(1, s.page), pages); keep(age, s);
        const on = finding ? 'all' : s.level, from = (s.page - 1) * s.size;
        $('.mh-levels', el).innerHTML = [...levels(age), { id: 'all', title: { [lang]: ui.allLessons }, lessons: all }].map(l => `<button type="button" class="mh-level" data-level="${l.id}" aria-pressed="${l.id === on}">${icon(l.id === 'all' ? 'lessons' : l.id)}<span>${esc(l.title[lang])}</span><small>${fill(ui.taughtShort, { n: taught(age, l.lessons), of: l.lessons.length })}</small></button>`).join('');
        $$('[data-show]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.show === s.show));
        $('[role=status]', el).textContent = fill(finding ? ui.found : ui.count, { n: list.length });
        $('.mh-list', el).innerHTML = list.slice(from, from + s.size).map(x => `<li class="mh-lesson"><span class="mh-thumb" data-thumb="${x.id}">${icon(x.level.id)}</span><div><a href="${BASE}/${age}/${x.id}">${x.n}. ${esc(x.own)}</a>${x.own !== x.subject ? `<small>${esc(x.subject)}</small>` : ''}<small>${esc(refList(x.reading[age]).map(r => refName(r, LANG_ED[lang])).join('; '))}${on === 'all' ? ` · ${esc(x.level.title[lang].split(':')[0])}` : ''}</small><div class="foot"><small>${x.minutes[age]} ${w.minutes}</small><button type="button" data-done="${x.id}" aria-pressed="${!!now[x.key]}" aria-label="${esc(`${now[x.key] ? ui.taught : ui.markTaught}: ${x.own}`)}">${now[x.key] ? `✓ ${ui.taught}` : ui.markTaught}</button></div></div></li>`).join('') || `<li class="mh-none">${ui.noLesson} <button type="button" class="mh-btn" data-reset>${ui.reset}</button></li>`;
        $('.mh-pages', el).innerHTML = pages < 2 ? '' : `<button type="button" data-page="${s.page - 1}" ${s.page === 1 ? 'disabled' : ''}>${icon('back')} ${ui.before}</button>${Array.from({ length: pages }, (_, i) => `<button type="button" data-page="${i + 1}" aria-label="${fill(ui.page, { n: i + 1 })}"${i + 1 === s.page ? ' aria-current="page"' : ''}>${i + 1}</button>`).join('')}<button type="button" data-page="${s.page + 1}" ${s.page === pages ? 'disabled' : ''}>${ui.next} ${icon('next')}</button>`;
        thumbs();
      };
      // An approved picture is fetched only when its card comes near the screen.
      const drawn = id => Object.values(art).find(p => p.lesson === id && p.ages.includes(age));
      const eye = window.IntersectionObserver && new IntersectionObserver(list => list.forEach(e => { if (!e.isIntersecting) return; eye.unobserve(e.target); const a = drawn(e.target.dataset.thumb); if (a) e.target.insertAdjacentHTML('beforeend', kit.picture({ ...a, note: '' }).replace('role="img"', 'aria-hidden="true"').replace('<svg data-picture', '<svg data-picture preserveAspectRatio="xMidYMid slice"')); }), { rootMargin: '120px' });
      const thumbs = () => { if (eye) { eye.disconnect(); $$('[data-thumb]', el).forEach(x => eye.observe(x)); } };
      // The words of the lessons are fetched only for a search.
      const deep = () => { if (terms.length || s.find.trim().length < 3) return; Promise.all([kit.load(`more.${lang}`), kit.load(`quiz.${age}.${lang}`)]).then(([m, q]) => { terms = m.terms; quiz = q.quiz; asked = {}; if (there()) draw(); }).catch(() => {}); };
      draw(); deep();
      root.oninput = e => { if (!e.target.matches('.mh-find input')) return; s.find = e.target.value; s.page = 1; draw(); deep(); };
      root.onchange = e => { if (e.target.name === 'size') { s.size = +e.target.value; s.page = 1; draw(); } };
      root.onclick = e => {
        const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
        if (d.level) { s = { ...s, level: d.level, find: '', page: 1 }; $('.mh-find input', el).value = ''; draw(); $(`[data-level="${d.level}"]`, el).focus(); }
        else if (d.show) { s.show = d.show; s.page = 1; draw(); }
        else if (d.page) { s.page = +d.page; draw(); $('.mh-levels', el).scrollIntoView({ block: 'nearest' }); $(`[data-page="${s.page}"][aria-current]`, el)?.focus({ preventScroll: true }); }
        else if ('reset' in d) { s = { ...s, level: 'all', find: '', show: 'all', page: 1 }; $('.mh-find input', el).value = ''; draw(); }
        else if (d.done) { progress.done(`${age}-${d.done}`, b.getAttribute('aria-pressed') !== 'true'); draw(); const of = ready(age).length, n = taught(age); $('[data-count]', el).textContent = fill(ui.taughtOf, { n, of }); $('.mh-head .mh-bar', el).outerHTML = bar(n, of); ($(`[data-done="${d.done}"]`, el) || $(`[data-show="${s.show}"]`, el)).focus({ preventScroll: true }); }
      };
    }

    // third: the activities of one lesson only, with its questions, verse and reading.
    async function gamesPage() {
      const one = third && ready(age).find(x => x.id === third), data = await kit.games(group, one);
      if (!here()) return;
      const names = { ...FOTGames.WORDS[lang], ...FOTMore.WORDS[lang] }, groups = FOTMore.WORDS[lang].groups, only = one?.id;
      const w2 = { ...names, groups: FOTGames.WORDS[lang].groups }; // the ten groups of the Bible books have the same name as the six groups of activities
      const offered = FOTMore.GROUPS.map(g => g.filter(k => FOTMore.available(k, { age, only, more: data.more, play: data.play }))), count = offered.flat().length, key = `${age}-games`;
      let s = { cat: 'all', who: 'all', ...(one ? {} : read()[key]) };
      page(age, w.games, `${one ? crumbs([`${BASE}/${age}`, group.title[lang]], [`${BASE}/${age}/${only}`, data.title]) : crumbs([`${BASE}/${age}`, group.title[lang]])}${one ? `<header class="mh-head"><span class="mh-badge">${icon('games')}</span><div><h1>${w.lessonGames}</h1><p><b>${esc(data.title)}</b></p></div><a class="mh-btn key" href="${BASE}/${age}/${only}">${icon('back')} ${esc(fill(ui.lessonOf, { code: `${age}-${only}` }))}</a><a class="mh-btn" href="${BASE}/${age}/games">${ui.allGames}</a></header>` : head('')}${nav(age, 'games')}${data.approved ? '' : draft(w.draft)}${age === 'LE' ? `<p class="mh-note">${icon('teacher')} ${names.reading}</p>` : ''}
        <div class="mh-tools"><span class="mh-seg" role="group" aria-label="${ui.group}">${[['all', `${ui.all} · ${count}`], ...groups.map((g, i) => [i, g]).filter(([i]) => offered[i].length)].map(([k, n]) => `<button type="button" data-cat="${k}">${esc(n)}</button>`).join('')}</span></div>
        <div class="mh-tools"><span class="mh-seg" role="group" aria-label="${ui.whoPlays}">${[['all', ui.everyone], ...Object.entries(ui.who)].map(([k, n]) => `<button type="button" data-who="${k}">${n}</button>`).join('')}</span><span class="fill" role="status"></span></div><div data-games></div>`);
      const draw = () => {
        if (!one) keep(key, s); $$('[data-cat]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === String(s.cat))); $$('[data-who]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.who === s.who));
        let n = 0;
        const card = k => { n++; const best = progress.best(`${age}-${k}`); return `<button type="button" class="mh-game" data-game="${k}"><span class="mh-badge">${icon(k)}</span><b>${esc(names[k])}</b><span class="about">${ui.game[k]}</span><span class="mh-tags">${[...PLAYERS[k]].map(x => `<i>${icon(WHO[x])}${ui.who[x]}</i>`).join('')}${best ? `<i>★ ${best}</i>` : ''}</span></button>`; };
        $('[data-games]', el).innerHTML = offered.map((g, i) => { const some = s.cat === 'all' || +s.cat === i ? g.filter(k => s.who === 'all' || PLAYERS[k].includes(s.who)) : []; return some.length ? `<h2 class="mh-group">${icon(GROUP_ICON[i])}${esc(groups[i])}</h2><div class="mh-games">${some.map(card).join('')}</div>` : ''; }).join('') || `<p class="mh-none">${ui.noGame}</p>`;
        $('.fill', el).textContent = fill(ui.activities, { n });
      };
      draw();
      root.onclick = e => {
        const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
        if (d.cat !== undefined) { s.cat = d.cat; draw(); } else if (d.who) { s.who = d.who; draw(); }
        else if (d.game) {
          const kind = d.game;
          FOTStage.open({ kind, title: names[kind], guide: data.guide, age, progress, ui, data: { ...data, only, w: w2, close: ui.back } });
          // A new best score is shown on its card when the game closes.
          addEventListener('fot-game-closed', () => { if (there()) { draw(); $(`[data-game="${kind}"]`, el)?.focus({ preventScroll: true }); } }, { once: true });
        }
      };
    }
  }
  return { view, parts, PLAYERS, last, fill };
})();
