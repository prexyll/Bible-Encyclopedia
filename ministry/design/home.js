// DESIGN PREVIEW (branch claude/ministry-game-design): the ministry's pages at #/teach/children/design. The present pages
// stay as they are until the owner approves. The words that are new are English; titles and lessons follow the language.
var FOTDesign = globalThis.FOTDesign || (() => {
  const { icon } = FOTIcons, STATE = 'fot-design-list', LAST = 'fot-ministry-last';
  const ABOUT = {
    LE: 'Short lessons with pictures, a verse to say, and simple games.', BA: 'Bible stories to explore, verses to learn, and games for one or for teams.', RT: 'Doctrine and real life, with quiz shows and team challenges.', TR: 'Printed sheets, teaching records and help for leaders.',
  };
  // [what it is, who plays: 1 = alone or as one group, 2 = teams, 3 = the teacher leads the class]
  const GAME = {
    trivia: ['Choose the right answer.', '12'], truefalse: ['Is the sentence true or false?', '12'], who: ['Listen to the clues and name the person.', '12'], whosaid: ['Read the words and find who spoke them.', '12'], riddles: ['Solve a riddle from the Bible.', '12'], detective: ['Follow the clues of a case.', '12'], mysteries: ['Find the answer that Scripture gives.', '12'],
    verse: ['Find the missing word.', '12'], scramble: ['Put the verse in order.', '12'], disappear: ['Say the verse while its words disappear.', '13'], flashcards: ['See the reference and say the verse.', '1'], reference: ['Which verse is this?', '12'], correction: ['Find the word that was changed.', '12'], review: ['Repeat the verses you need most.', '1'],
    drill: ['Who finds the verse first in the Bible?', '23'], books: ['Learn the order of the 66 books.', '12'], categories: ['Law, history, Gospels: where does it belong?', '12'], timeline: ['Put the events in Bible order.', '12'], places: ['Where did it happen?', '12'], journeys: ['Follow the stops of a journey.', '12'], family: ['Who belongs to which family?', '12'], kings: ['Kings of Israel and Judah.', '12'], prophets: ['Who brought the message?', '12'], prophecy: ['Match each promise with its fulfilment.', '12'],
    crossword: ['Fill in the words from the clues.', '1'], wordsearch: ['Find the hidden words.', '1'], bingo: ['Mark the words that the leader reads.', '3'], match: ['Find the two that belong together.', '12'], secret: ['Work out the verse, letter by letter.', '12'], taboo: ['Explain a word without the easy words.', '23'], escape: ['Answer to open each lock.', '12'],
    facts: ['Is it in the Bible, or only a saying?', '12'], rightly: ['Rightly dividing the word of truth.', '12'], salvation: ['The way of salvation, step by step.', '12'], doctrine: ['Match each word with its meaning.', '12'], situations: ['What would you do? Talk about it.', '3'], gospel: ['Practise sharing the Gospel.', '3'], apologetics: ['Be ready to give an answer.', '12'],
    quizshow: ['Choose a topic and play for points.', '2'], challenge: ['Mixed questions, team against team.', '2'], progressive: ['Climb the mountain, one answer at a time.', '12'], charades: ['Act the story without words.', '23'], drawing: ['Draw it while the others guess.', '23'], treasure: ['A search with verses as clues.', '3'], peer: ['Teach it to one another.', '3'], discussion: ['Questions to talk about together.', '3'],
  };
  const WHO = { 1: ['one', 'One or a group'], 2: ['team', 'Teams'], 3: ['teacher', 'Teacher leads'] }, GROUP_ICON = ['trivia', 'lessons', 'places', 'match', 'doctrine', 'teacher'];
  const read = () => { try { return JSON.parse(sessionStorage.getItem(STATE)) || {}; } catch { return {}; } };
  const keep = (age, change) => { const all = read(); all[age] = { ...all[age], ...change }; try { sessionStorage.setItem(STATE, JSON.stringify(all)); } catch { /* nothing kept */ } return all[age]; };
  const last = () => store.get(LAST, {});
  const bar = (n, of) => `<span class="mh-bar" role="img" aria-label="${n} of ${of} taught"><i style="--v:${of ? n / of : 0}"></i></span>`;

  async function view(el, [, first, second], kit) {
    const { course, lang, words: w, progress, here, BASE } = kit, HOME = `${BASE}/design`, done = progress.all().done;
    const ready = age => course.lessons.filter(x => course.ready[`${age}-${x.id}`]), taught = (age, list = ready(age)) => list.filter(x => progress.all().done[`${age}-${x.id}`]).length;
    const levels = age => course.levels.filter(l => !l.ages || l.ages.includes(age)).map(l => ({ ...l, lessons: ready(age).filter(x => x.id[0] === l.id) })).filter(l => l.lessons.length);
    const page = (age, title, body) => { el.onclick = el.oninput = el.onchange = null; el.innerHTML = `<div class="page mh" data-age="${age}">${body}</div>`; document.title = `${title} · Foundation of Truth`; };
    const crumbs = group => `<p class="crumbs"><a href="#/teach">${esc(t('teach'))}</a> › ${group ? `<a href="${HOME}">${w.name}</a>` : w.name}<span class="mh-draft">Design preview</span></p>`;

    if (first === 'progress' || !course.ages.some(a => a.id === first)) {
      if (first === 'progress') { const age = course.ages.some(a => a.id === second) ? second : 'BA', g = course.ages.find(a => a.id === age); return progressPage(age, g); }
      const card = (a, href, title, ages, foot) => `<a class="mh-age" data-age="${a}" href="${href}"><span class="mh-badge">${icon(a === 'TR' ? 'teacher' : a)}</span><b>${esc(title)}</b>${ages ? `<span class="ages">${ages}</span>` : ''}<p>${ABOUT[a]}</p>${foot}</a>`;
      page('BA', w.name, `${crumbs()}<h1>${w.name}</h1><p class="mh-lead">Choose an age group.</p><nav class="mh-ages" aria-label="${w.name}">${course.ages.map(a => { const of = ready(a.id).length, n = taught(a.id); return card(a.id, `${HOME}/${a.id}`, a.title[lang], `${w.ages} ${a.range}`, `${bar(n, of)}<small>${n} of ${of} lessons taught</small>`); }).join('')}${card('TR', `${BASE}/resources`, w.resources, '', '')}</nav>`);
      kit.offline($('.page', el)).catch(() => {});
      return;
    }
    const age = first, group = course.ages.find(a => a.id === age), TABS = [['lessons', `${HOME}/${age}`, 'Lessons'], ['games', `${HOME}/${age}/games`, w.games], ['teacher', `${BASE}/resources`, w.resources], ['progress', `${HOME}/progress/${age}`, 'Teaching Progress']];
    const nav = on => `<nav class="mh-nav" aria-label="${esc(group.title[lang])}">${TABS.map(([k, h, n]) => `<a href="${h}"${k === on ? ' aria-current="page"' : ''}>${icon(k)}<span>${esc(n)}</span></a>`).join('')}</nav>`;
    const head = extra => { const of = ready(age).length, n = taught(age); return `${crumbs(group)}<header class="mh-head"><span class="mh-badge">${icon(age)}</span><div><h1>${esc(group.title[lang])}</h1><p>${w.ages} ${group.range} · <span data-count>${n} of ${of} lessons taught</span></p>${bar(n, of)}</div>${extra}</header>`; };
    return second === 'games' ? gamesPage() : lessonsPage();

    function progressPage(age, g) {
      const best = progress.all().best;
      page(age, 'Teaching Progress', `${crumbs(g)}<header class="mh-head"><span class="mh-badge">${icon('progress')}</span><div><h1>Teaching Progress</h1><p>Kept on this device only. No names of children are kept.</p></div><a class="mh-btn" href="${HOME}/${age}">${icon('back')} Back to the lessons</a></header>
        <div class="mh-prog">${course.ages.map(a => { const of = ready(a.id).length, n = taught(a.id), stars = Object.keys(best).filter(k => k.startsWith(a.id + '-')).length; return `<section data-age="${a.id}"><h2>${esc(a.title[lang])}</h2><small>${w.ages} ${a.range}</small><dl><dt><b>All lessons</b><span>${n} of ${of}</span></dt><dd>${bar(n, of)}</dd>${levels(a.id).map(l => { const m = taught(a.id, l.lessons); return `<dt><span>${esc(l.title[lang])}</span><span>${m} of ${l.lessons.length}</span></dt><dd>${bar(m, l.lessons.length)}</dd>`; }).join('')}</dl><p><small>${stars} ${stars === 1 ? 'activity' : 'activities'} with a best score</small></p><a class="mh-btn" href="${HOME}/${a.id}">Open the lessons</a></section>`; }).join('')}</div>`);
    }

    async function lessonsPage() {
      const titles = await kit.load(`titles.${lang}`, 'design').catch(() => ({})), art = await kit.pictures().catch(() => ({}));
      if (!here()) return;
      const all = levels(age).flatMap(l => l.lessons.map((x, i) => ({ ...x, n: i + 1, level: l, key: `${age}-${x.id}`, own: (titles[`${age}-${x.id}`] || x.title[lang]).replace(/[[\]]/g, ''), subject: x.title[lang] })));
      const was = last()[age], next = all.find(x => x.id === was);
      let s = { level: levels(age)[0].id, find: '', show: 'all', page: 1, size: 12, ...read()[age] }, terms = [], asked = {};
      page(age, group.title[lang], `${head(`<a class="mh-btn key" href="${BASE}/${age}/${(next || all[0]).id}">${icon('play')} ${next ? `Continue: ${esc(next.own)}` : 'Start with the first lesson'}</a>`)}${nav('lessons')}
        <label class="mh-find">${icon('search')}<input type="search" value="${esc(s.find)}" placeholder="Search: a title, a topic or a Bible reference" aria-label="Search the lessons by title, topic or Bible reference"></label>
        <div class="mh-levels" role="group" aria-label="${w.level || 'Level'}"></div><div class="mh-tools"><span class="mh-seg" role="group" aria-label="Show">${[['all', 'All'], ['taught', 'Taught'], ['not', 'Not taught']].map(([k, n]) => `<button type="button" data-show="${k}">${n}</button>`).join('')}</span><span class="fill" role="status"></span><label>On a page <select name="size">${[12, 24, 48].map(n => `<option${n === s.size ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
        <ul class="mh-list"></ul><nav class="mh-pages" aria-label="Pages"></nav>`);
      const overlap = (a, b) => a.b === b.b && (!b.c || a.c <= b.c2 && b.c <= a.c2) && (!b.v || !a.v || a.c !== b.c || a.c2 !== a.c || a.v <= b.v2 && b.v <= a.v2);
      const found = q => {
        const flat = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'"), ask = flat(q.trim()), parts = ask.split(/\s+/), book = !/\d/.test(ask) && ask.length > 2 && bookId(ask), refs = book ? [{ b: book }] : refList(q);
        const topic = new Set(terms.filter(x => flat(x.word).includes(ask)).flatMap(x => x.lessons || []));
        if (refs.length) return all.filter(x => refList(`${x.reading[age]}; ${x.memory[age]}`).some(a => refs.some(b => overlap(a, b))) || (book && flat(x.own).includes(ask)));
        // First what is in the title, then the lessons whose topic words or questions speak of it.
        const named = all.filter(x => flat(x.key) === ask || x.id.toLowerCase() === ask || parts.every(p => flat(`${x.own} ${x.subject} ${x.level.title[lang]}`).includes(p)));
        const about = ask.length < 3 ? [] : all.filter(x => !named.includes(x) && (topic.has(x.id) || parts.map(p => p.length > 6 ? p.replace(/(ness|ing|ed|s)$/, '') : p).every(p => (asked[x.id] ||= flat((kit.quiz?.[x.id] || []).map(q => `${q.q} ${q.choices[q.correct]}`).join(' '))).includes(p))));
        return [...named, ...about];
      };
      const draw = () => {
        const now = progress.all().done, base = s.find.trim() ? found(s.find) : s.level === 'all' ? all : all.filter(x => x.level.id === s.level);
        const list = base.filter(x => s.show === 'all' || !!now[x.key] === (s.show === 'taught')), pages = Math.max(1, Math.ceil(list.length / s.size)); s.page = Math.min(Math.max(1, s.page), pages); keep(age, s);
        const on = s.find.trim() ? 'all' : s.level;
        $('.mh-levels', el).innerHTML = [...levels(age), { id: 'all', title: { [lang]: 'All lessons' }, lessons: all }].map(l => `<button type="button" class="mh-level" data-level="${l.id}" aria-pressed="${l.id === on}">${icon(l.id === 'all' ? 'lessons' : l.id)}<span>${esc(l.title[lang])}</span><small>${taught(age, l.lessons)} of ${l.lessons.length} taught</small></button>`).join('');
        $$('[data-show]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.show === s.show));
        $('[role=status]', el).textContent = `${list.length} ${list.length === 1 ? 'lesson' : 'lessons'}${s.find.trim() ? ' found' : ''}`;
        const from = (s.page - 1) * s.size;
        $('.mh-list', el).innerHTML = list.slice(from, from + s.size).map(x => `<li class="mh-lesson"><span class="mh-thumb" data-thumb="${x.id}">${icon(x.level.id)}</span><div><a href="${BASE}/${age}/${x.id}">${x.n}. ${esc(x.own)}</a>${x.own !== x.subject ? `<small>${esc(x.subject)}</small>` : ''}<small>${esc(refList(x.reading[age]).map(r => refName(r, LANG_ED[lang])).join('; '))}${s.find.trim() || s.level === 'all' ? ` · ${esc(x.level.title[lang].split(':')[0])}` : ''}</small><div class="foot"><small>${x.minutes[age]} ${w.minutes}</small><button type="button" data-done="${x.id}" aria-pressed="${!!now[x.key]}">${now[x.key] ? '✓ Taught' : 'Mark taught'}</button></div></div></li>`).join('') || `<li class="mh-none" style="grid-column:1/-1">No lesson fits. <button type="button" class="mh-btn" data-reset>Show all lessons</button></li>`;
        $('.mh-pages', el).innerHTML = pages < 2 ? '' : `<button type="button" data-page="${s.page - 1}" ${s.page === 1 ? 'disabled' : ''}>${icon('back')} Back</button>${Array.from({ length: pages }, (_, i) => `<button type="button" data-page="${i + 1}" aria-label="Page ${i + 1}"${i + 1 === s.page ? ' aria-current="page"' : ''}>${i + 1}</button>`).join('')}<button type="button" data-page="${s.page + 1}" ${s.page === pages ? 'disabled' : ''}>Next ${icon('next')}</button>`;
        thumbs();
      };
      // An approved picture is fetched only when its card comes near the screen.
      const eye = window.IntersectionObserver && new IntersectionObserver(list => list.forEach(e => { if (!e.isIntersecting) return; eye.unobserve(e.target); const a = Object.values(art).find(p => p.lesson === e.target.dataset.thumb && p.ages.includes(age)); if (a) e.target.insertAdjacentHTML('beforeend', kit.picture({ ...a, note: '' }).replace('role="img"', 'aria-hidden="true"').replace('<svg data-picture', '<svg data-picture preserveAspectRatio="xMidYMid slice"')); }), { rootMargin: '120px' });
      const thumbs = () => { if (eye) { eye.disconnect(); $$('[data-thumb]', el).forEach(x => eye.observe(x)); } };
      draw();
      el.oninput = e => { if (!e.target.matches('.mh-find input')) return; s.find = e.target.value; s.page = 1; draw(); if (!terms.length && s.find.trim().length > 2) Promise.all([kit.load(`more.${lang}`), kit.load(`quiz.${age}.${lang}`)]).then(([m, q]) => { terms = m.terms; kit.quiz = q.quiz; asked = {}; if (here()) draw(); }).catch(() => {}); };
      if (s.find) el.oninput({ target: $('.mh-find input', el) });
      el.onchange = e => { if (e.target.name === 'size') { s.size = +e.target.value; s.page = 1; draw(); } };
      el.onclick = e => {
        const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
        if (d.level) { s = { ...s, level: d.level, find: '', page: 1 }; $('.mh-find input', el).value = ''; draw(); $(`[data-level="${d.level}"]`, el).focus(); }
        else if (d.show) { s.show = d.show; s.page = 1; draw(); }
        else if (d.page) { s.page = +d.page; draw(); $('.mh-levels', el).scrollIntoView({ block: 'nearest' }); $(`[data-page="${s.page}"][aria-current]`, el)?.focus({ preventScroll: true }); }
        else if ('reset' in d) { s = { ...s, level: 'all', find: '', show: 'all', page: 1 }; $('.mh-find input', el).value = ''; draw(); }
        else if (d.done) { progress.done(`${age}-${d.done}`, b.getAttribute('aria-pressed') !== 'true'); draw(); const of = ready(age).length, n = taught(age); $('[data-count]', el).textContent = `${n} of ${of} lessons taught`; $('.mh-head .mh-bar', el).outerHTML = bar(n, of); $(`[data-done="${d.done}"]`, el)?.focus({ preventScroll: true }); }
      };
    }

    async function gamesPage() {
      const data = await kit.games(group); if (!here()) return;
      await kit.script('ministry/design/stage.js'); if (!here()) return;
      const names = { ...FOTGames.WORDS[lang], ...FOTMore.WORDS[lang] }, groups = FOTMore.WORDS[lang].groups, offered = FOTMore.GROUPS.map(g => g.filter(k => FOTMore.available(k, { age, more: data.more, play: data.play }))), count = offered.flat().length;
      let s = { cat: 'all', who: 'all', ...read()[`${age}-games`] };
      page(age, w.games, `${head('')}${nav('games')}<div class="mh-tools"><span class="mh-seg" role="group" aria-label="Group">${[['all', `All ${count}`], ...groups.map((g, i) => [i, g])].map(([k, n]) => `<button type="button" data-cat="${k}">${esc(n)}</button>`).join('')}</span></div>
        <div class="mh-tools"><span class="mh-seg" role="group" aria-label="Who plays">${[['all', 'Everyone'], ...Object.entries(WHO).map(([k, x]) => [k, x[1]])].map(([k, n]) => `<button type="button" data-who="${k}">${n}</button>`).join('')}</span><span class="fill" role="status"></span></div><div data-games></div>`);
      const draw = () => {
        keep(`${age}-games`, s); $$('[data-cat]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === String(s.cat))); $$('[data-who]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.who === s.who));
        let n = 0; const best = k => progress.best(`${age}-${k}`);
        const card = k => { n++; return `<button type="button" class="mh-game" data-play="${k}"><span class="mh-badge">${icon(k)}</span><b>${esc(names[k])}</b><span class="about">${GAME[k][0]}</span><span class="mh-tags">${[...GAME[k][1]].map(x => `<i>${icon(WHO[x][0])}${WHO[x][1]}</i>`).join('')}${FOTStage.READY.includes(k) ? '<i class="new">New look</i>' : ''}${best(k) ? `<i>★ ${best(k)}</i>` : ''}</span></button>`; };
        $('[data-games]', el).innerHTML = offered.map((g, i) => { const some = s.cat === 'all' || +s.cat === i ? g.filter(k => s.who === 'all' || GAME[k][1].includes(s.who)) : []; return some.length ? `<h2 class="mh-group">${icon(GROUP_ICON[i])}${esc(groups[i])}</h2><div class="mh-games">${some.map(card).join('')}</div>` : ''; }).join('') || '<p class="mh-none">No activity fits here.</p>';
        $('.fill', el).textContent = `${n} activities`;
      };
      draw();
      el.onclick = e => {
        const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
        if (d.cat !== undefined) { s.cat = d.cat; draw(); } else if (d.who) { s.who = d.who; draw(); }
        else if (d.play) {
          if (FOTStage.READY.includes(d.play)) FOTStage.open({ kind: d.play, title: names[d.play], age, progress, data: { ...data, w: names } });
          else { try { sessionStorage.setItem('fot-open-game', d.play); } catch { /* the list opens */ } location.hash = `${BASE}/${age}/games`; }
        }
      };
      const again = () => { if (el.isConnected && here()) draw(); else removeEventListener('fot-game-closed', again); };
      addEventListener('fot-game-closed', again);
    }
  }
  return { view, GAME };
})();
