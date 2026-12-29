// The full-screen game stage of the ministry: the frame of every activity. Setup, teams, turns, points, time, pause,
// results, keyboard, sound and full screen. The cards come from ministry/games.js and games-more.js; how each one looks
// and is played is ministry/scenes.js. Loaded only when an activity opens.
var FOTStage = globalThis.FOTStage || (() => {
  const { icon } = FOTIcons;
  const COLORS = ['#1565c0', '#b3261e', '#2e7d32', '#7b3fa0', '#b4500b', '#00695c'];
  // One card, one turn: only then does each team get the same number of cards.
  const FAIR = new Set(['choice', 'order', 'hide', 'flash', 'spot', 'secret', 'reveal']);
  // Talk and practice: there is nothing to be right or wrong about, so no stars and no accuracy.
  const TALK = new Set(['situations', 'discussion', 'gospel', 'peer', 'treasure']), CALM = new Set(['salvation', 'gospel', 'rightly', 'apologetics']);
  const TWO = new Set(['challenge', 'quizshow', 'drill']), CLOCK = { charades: 60, drawing: 60, gospel: 120, peer: 120 };
  // Which rule of ministry/guide.<lang>.js tells about the turns and the time of an activity. Kept beside the rules themselves.
  const TURNS = { match: 'match', doctrine: 'match', prophecy: 'match', wordsearch: 'search', bingo: 'bingo', crossword: 'cross', escape: 'lock', drill: 'drill', quizshow: 'board' };
  const TIMED = { match: 'whole', doctrine: 'whole', prophecy: 'whole', wordsearch: 'whole', bingo: 'whole', crossword: 'whole', disappear: 'say', flashcards: 'say', review: 'say', secret: 'say', charades: 'act', drawing: 'act', taboo: 'taboo', gospel: 'talk2', peer: 'talk2', situations: 'talk', discussion: 'talk', treasure: 'talk', drill: 'drill', quizshow: 'board', escape: 'lock' };
  const fill = (text, x) => text.replace(/\{(\w+)\}/g, (all, k) => x[k] ?? all);
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Sound: a few soft tones made by the browser, no files. Off until the teacher turns it on. ----------
  const SOUND = 'be-ministry-sound', TEAMS = 'be-ministry-teams';
  let audio = null;
  const tone = (list, type = 'sine') => {
    if (!store.get(SOUND, false)) return;
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      list.forEach(([f, at, long]) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + long); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + long + 0.05); });
    } catch { /* no sound on this device */ }
  };
  const PLAY = { right: () => tone([[523, 0, 0.25], [659, 0.1, 0.25], [784, 0.2, 0.4]]), wrong: () => tone([[247, 0, 0.25], [208, 0.16, 0.35]], 'triangle'), tap: () => tone([[440, 0, 0.08]]), turn: () => tone([[392, 0, 0.15], [523, 0.14, 0.25]]), end: () => tone([[523, 0, 0.2], [659, 0.15, 0.2], [784, 0.3, 0.2], [1047, 0.45, 0.6]]) };

  // Scenery behind the game: plain shapes, coloured by the age group and the theme (ministry.css).
  const SCENERY = {
    LE: '<svg class="gs-scene" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle class="s1" cx="1050" cy="110" r="62"/><g class="s2"><path d="M130 150a40 40 0 0 1 76-18 34 34 0 0 1 54 28 24 24 0 0 1-6 46H128a28 28 0 0 1 2-56z"/><path d="M760 90a30 30 0 0 1 58-12 26 26 0 0 1 40 22 18 18 0 0 1-4 34h-96a21 21 0 0 1 2-44z"/></g><path class="s3" d="M0 560q300-130 640-20t560-40v200H0z"/><path class="s4" d="M0 640q340-90 700-20t500-30v110H0z"/></svg>',
    BA: '<svg class="gs-scene" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path class="s2" d="M0 470l170-150 120 90 190-220 210 230 140-110 190 170 180-90v310H0z"/><path class="s3" d="M0 590q260-90 560-30t640-50v190H0z"/><path class="s5" d="M40 690c140-90 260-20 380-70s120-110 300-100 180-90 300-90"/></svg>',
    RT: '<svg class="gs-scene" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="s2"><path d="M600-60L60 760h260z"/><path d="M600-60L880 760h260z"/><path d="M600-60L470 760h260z"/></g><g class="s3"><circle cx="90" cy="90" r="3"/><circle cx="240" cy="200" r="2"/><circle cx="980" cy="120" r="3"/><circle cx="1120" cy="260" r="2"/><circle cx="700" cy="70" r="2"/><circle cx="420" cy="110" r="3"/></g></svg>',
  };

  let shut = () => {};
  // open({ kind, title, guide, age, data, progress, ui }): data is what the builders need; ui is ministry/ui.<lang>.js, guide is ministry/guide.<lang>.js.
  function open({ kind, title, guide, age, data, progress, ui }) {
    shut();
    const box = document.createElement('div'), w = data.w, u = ui.gs, together = kind === 'drill', g = guide.game[kind], told = text => esc(text).replace(/\{(\w+)\}/g, (all, k) => `<b>${esc(w[k] ?? u[k] ?? all)}</b>`);
    const saved = store.get(TEAMS, null), names = u.teams.map((n, i) => saved?.names?.[i] || n), colors = saved?.colors?.length === 4 ? saved.colors : [0, 1, 2, 3];
    let level = { LE: 1, BA: 2, RT: 3 }[age], teams = TWO.has(kind) ? 2 : 1, seconds = CLOCK[kind] || 0;
    let cards = [], at = 0, turn = 0, score = [], asked = [], good = [], left = 0, clock = 0, paused = false, live = null, phase = 'setup', round = 0;
    box.id = 'game-stage'; box.className = 'gs'; box.dataset.age = age; box.dataset.game = kind; box.tabIndex = -1; box.lang = document.documentElement.lang;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', title);
    box.setAttribute('data-round', ''); // an app update waits while a game is on the screen (js/main.js, presenting)
    const button = (act, name, label, extra = '') => `<button type="button" class="gs-tool" data-act="${act}" aria-label="${label}" title="${label}" ${extra}>${icon(name)}</button>`;
    box.innerHTML = `${SCENERY[age]}<header class="gs-top">${button('exit', 'exit', u.exit)}<h1>${icon(kind)}<span>${esc(title)}</span></h1><div class="gs-dots" data-progress></div><div class="gs-time" data-time hidden></div>
      <div class="gs-tools"><button type="button" class="gs-tool gs-how" data-act="how" aria-label="${guide.labels.title} (H)" title="${guide.labels.title} (H)">${icon('trivia')}<span>${guide.labels.title}</span></button>${button('sound', store.get(SOUND, false) ? 'sound' : 'mute', u.sound, `aria-pressed="${!!store.get(SOUND, false)}"`)}${button('restart', 'again', u.restart)}${button('pause', 'pause', u.pause)}<button type="button" class="gs-tool gs-full" data-act="full" aria-label="${u.full} (Shift+F)">${icon('full')}<span>${u.full}</span></button></div></header>
      <div class="gs-main"><div class="gs-teams" data-teams></div><div class="gs-play" data-play></div></div><div class="gs-say" role="status" aria-live="polite"></div><div class="gs-over" data-over hidden></div>`;
    const play = $('[data-play]', box), over = $('[data-over]', box), say = text => { $('.gs-say', box).textContent = text; };
    const team = i => teams === 1 ? w.score : names[i], color = i => teams === 1 ? 'var(--gs-key)' : COLORS[colors[i] % COLORS.length], now = () => turn % teams;

    // The largest letters with which everything still fits: nothing scrolls, nothing is cut off.
    function fit() {
      play.classList.remove('gs-in', 'gs-dense', 'gs-tight'); play.classList.add('gs-measure'); // a moving card has no fixed size
      play.firstElementChild?.resize?.(); // a grid of letters first takes the size of its cells
      const W = innerWidth, H = innerHeight, low = 9, high = Math.min(76, Math.max(20, H > W ? Math.min(W * 0.072, H * 0.05) : Math.min(W * 0.052, H * 0.075)));
      const ok = n => { play.style.fontSize = n + 'px'; const p = play.getBoundingClientRect(); return play.scrollHeight <= play.clientHeight + 1 && play.scrollWidth <= play.clientWidth + 1 && ![...play.querySelectorAll('[data-fit]')].some(e => e.scrollWidth > e.clientWidth + (e.matches('.gs-line') ? 1 : 0) || e.getBoundingClientRect().right > p.right + 1); };
      const search = () => { let a = low, b = high; for (let i = 0; i < 8; i++) { const mid = (a + b) / 2; if (ok(mid)) a = mid; else b = mid; } return ok(a) ? a : 0; };
      // A long verse on a small screen: first the answers give up their extra height, then the letters get smaller.
      if (!ok(high) && search() < 16) { const roomy = parseFloat(play.style.fontSize); play.classList.add('gs-dense'); if (search() < roomy) { play.classList.remove('gs-dense'); search(); } }
      // Widths are measured in whole pixels: a little less, so that no word breaks. Smaller letters can also break a line at
      // another place and need one line more: then a little less again, until it fits.
      let size = parseFloat(play.style.fontSize) * 0.98;
      while (!ok(size) && size > low) size *= 0.98;
      play.classList.toggle('gs-tight', play.scrollHeight > play.clientHeight + 1); play.classList.remove('gs-measure'); play.firstElementChild?.redraw?.();
    }
    const put = (html, hooks) => { play.innerHTML = html; if (hooks) Object.assign(play.firstElementChild, hooks); fit(); if (!still()) play.classList.add('gs-in'); $$('img', play).forEach(i => { if (!i.complete) i.onload = i.onerror = () => { if (i.isConnected || i.closest) fit(); }; }); };

    // The team whose turn it is stands out by size, colour, an arrow and words: never by colour alone.
    function board() {
      const bar = $('[data-teams]', box); box.dataset.teams = teams; bar.hidden = phase !== 'play';
      if (phase !== 'play') return;
      const on = i => teams > 1 && !together && i === now(), talk = TALK.has(kind);
      bar.innerHTML = score.map((n, i) => `<section class="gs-team${on(i) ? ' on' : ''}" style="--team:${color(i)}" ${on(i) ? 'aria-current="true"' : ''}><h2>${esc(team(i))}</h2><b data-score="${i}">${n}</b>${on(i) ? `<em>${icon('play')}${u.yourTurn}</em>` : !asked[i] || talk ? '' : ` <small>${fill(u.rightOf, { n: good[i], of: asked[i] })}</small>`}</section>`).join('');
      const dots = $('[data-progress]', box);
      dots.innerHTML = cards.length > 1 ? `<span class="gs-count">${Math.min(at + 1, cards.length)} / ${cards.length}</span><i>${cards.map((_, i) => `<u class="${i < at ? 'was' : i === at ? 'is' : ''}"></u>`).join('')}</i>` : '';
    }
    const bump = i => { const b = $(`[data-score="${i}"]`, box); if (b && !still()) b.classList.add('gs-bump'); };

    // ---------- Time ----------
    const stop = () => { clearInterval(clock); clock = 0; };
    const time = () => { const t = $('[data-time]', box); t.hidden = !seconds || phase !== 'play'; t.style.setProperty('--left', seconds ? left / seconds : 0); t.innerHTML = `<span>${left}</span>`; t.classList.toggle('low', left <= 5); t.setAttribute('aria-label', `${w.left}: ${left}`); };
    const start = () => { stop(); left = seconds; time(); if (seconds) tick(); };
    // A card that waits for the class (a covered card, the board) hides the clock until it starts.
    const wait = () => { stop(); left = 0; time(); $('[data-time]', box).hidden = true; };
    const tick = () => { stop(); clock = setInterval(() => { if (!box.isConnected) return stop(); left--; time(); if (left <= 0) { stop(); say(w.timeUp); live?.show(); } }, 1000); };
    const waiting = () => phase === 'play' && seconds && left > 0 && !$('[data-time]', box).hidden && !$('[data-after] .gs-why', play);

    // ---------- What every card can do ----------
    const api = {
      point(i = now()) { score[i]++; },
      mark(right, i = now()) { asked[i]++; if (right) good[i]++; },
      tried(right, i = now()) { api.mark(right, i); right ? PLAY.right() : PLAY.wrong(); say(right ? w.right : w.wrong); },
      pass() { turn++; board(); if (teams > 1) { PLAY.turn(); say(fill(u.turnOf, { x: names[now()] })); } },
    };
    const why = (right, text, head) => `<div class="gs-why ${right === undefined ? '' : right ? 'good' : 'bad'}"><strong>${head ?? (right === undefined ? w.timeUp : right ? `✓ ${u.correct}` : `✗ ${u.wrong}`)}</strong><p>${text}</p></div>`;
    const nextButton = last => `<button type="button" class="gs-go" data-act="next">${last ? u.results : w.next} ${icon('next')}</button>`;
    // The end of a card. right: undefined when the time ran out or there is nothing to be right about.
    const finish = (right, text, { head, who = now(), counted = right !== undefined, buttons } = {}) => {
      stop(); if (counted) api.tried(!!right, who);
      $('[data-after]', play).innerHTML = why(right, text, head) + (buttons ?? nextButton(at === cards.length - 1));
      board(); if (right) bump(who); fit(); $('[data-act="next"], [data-to-board]', play)?.focus({ preventScroll: true });
    };
    const RENDER = FOTScenes({ box, play, put, fit, start, wait, stop, api, board, bump, why, finish, say, w, u, kind, age, still, sound: PLAY, fill, icon, together, banner: () => banner(),
      now, team, color, names, get teams() { return teams; }, get score() { return score; }, get cards() { return cards; }, get at() { return at; }, get left() { return left; } });

    // ---------- Panels over the game ----------
    const panel = html => { over.innerHTML = `<div class="gs-panel">${html}</div>`; over.hidden = false; box.classList.add('gs-held'); $('button, select, input', over)?.focus({ preventScroll: true }); };
    const closePanel = () => { over.hidden = true; over.innerHTML = ''; box.classList.remove('gs-held'); box.focus({ preventScroll: true }); };
    // The full instructions, at any moment. The clock stops while they are read and nothing of the game is lost.
    function how() {
      stop(); const l = guide.labels, part = (name, html) => html ? `<h3>${name}</h3>${html}` : '', p = (...x) => x.some(Boolean) ? `<p>${x.filter(Boolean).map(told).join(' ')}</p>` : '';
      panel(`<div class="gs-guide"><h2>${icon(kind)} ${esc(title)}: ${l.title}</h2>${age === 'LE' && g.young ? part(l.young, `<p class="young">${told(g.young)}</p>`) : ''}${part(l.aim, p(g.aim))}${part(l.steps, `<ol>${g.steps.map(x => `<li>${told(x)}</li>`).join('')}</ol>`)}${part(l.points, p(g.points))}${part(l.turns, p(guide.turns[TURNS[kind] || (TALK.has(kind) ? 'talk' : 'card')]))}${part(l.time, p(guide.time[TIMED[kind] || 'card']))}${part(l.end, p(g.end, guide.win[TALK.has(kind) ? 'talk' : CALM.has(kind) ? 'calm' : 'most']))}${part(l.teacher, p(g.teacher))}${part(l.need, p(g.need))}</div><p class="gs-buttons"><button type="button" class="gs-go" data-act="close">${phase === 'play' ? u.toGame : data.close}</button></p>`);
    }
    let held = 0;
    function banner() {
      if (teams < 2 || phase !== 'play' || together) return;
      PLAY.turn(); say(fill(u.turnOf, { x: names[now()] }));
      const b = document.createElement('div'); b.className = 'gs-banner'; b.style.setProperty('--team', color(now())); b.innerHTML = `<b>${esc(names[now()])}</b><span>${u.yourTurn}</span>`;
      $('.gs-banner', box)?.remove(); box.append(b); clearTimeout(held); held = setTimeout(() => b.remove(), 1300); b.onclick = () => b.remove();
    }
    const select = (name, label, options, value) => `<label>${label}<select name="${name}">${options.map(([v, x]) => `<option value="${v}"${v === value ? ' selected' : ''}>${x}</option>`).join('')}</select></label>`;
    const TIMES = [[0, w.off], ...[15, 30, 45].map(n => [n, `${n} ${w.seconds}`]), [60, u.minute], ...[2, 3, 5].map(n => [n * 60, fill(u.minutes, { n })])];
    function setup() {
      phase = 'setup'; round++; stop(); closePanel(); board(); time(); $('[data-progress]', box).innerHTML = '';
      const row = i => `<li style="--team:${COLORS[colors[i] % COLORS.length]}"><i></i><input name="name${i}" maxlength="24" value="${esc(names[i])}" aria-label="${fill(u.nameOf, { n: i + 1 })}"><select name="color${i}" aria-label="${fill(u.colorOf, { n: i + 1 })}">${u.colors.map((n, c) => `<option value="${c}"${c === colors[i] ? ' selected' : ''}>${n}</option>`).join('')}</select></li>`;
      put(`<form class="gs-setup"><div class="gs-hero">${icon(kind)}<div><h2>${esc(title)}</h2><p data-brief>${told(age === 'LE' && g.young || g.brief)}</p></div></div>
        <fieldset class="gs-who"><legend>${ui.whoPlays}</legend>${[1, 2, 3, 4].map(n => `<label><input type="radio" name="teams" value="${n}"${n === teams ? ' checked' : ''}><span>${icon(n === 1 ? 'one' : 'team')}${n === 1 ? u.one : fill(u.nTeams, { n })}</span></label>`).join('')}</fieldset>
        ${teams > 1 ? `<ul class="gs-names">${Array.from({ length: teams }, (_, i) => row(i)).join('')}</ul>` : ''}
        <div class="gs-options">${select('level', w.level, [[1, w.easy], [2, w.medium], [3, w.hard]], level)}${select('seconds', w.timer, TIMES, seconds)}</div><p role="alert"></p><button type="button" class="gs-go big" data-act="start">${icon('play')} ${u.start}</button></form>`);
    }
    const read = () => {
      const f = $('form', play); if (!f) return;
      teams = +f.elements.teams.value; level = +f.elements.level.value; seconds = +f.elements.seconds.value;
      for (let i = 0; i < 4; i++) if (f.elements['name' + i]) { names[i] = f.elements['name' + i].value.trim() || u.teams[i]; colors[i] = +f.elements['color' + i].value; }
      // Only a name that the teacher wrote is kept: the others follow the language.
      if (teams > 1) store.set(TEAMS, { names: names.map((n, i) => n === u.teams[i] ? '' : n), colors });
    };
    // A sentence that may be true or false, and a verse with another word missing, are still the same question.
    const same = c => JSON.stringify([c.truth || c.ask, c.quote, c.verse, c.look === 'verse' && c.why, c.shelf, c.clues, c.story, c.pieces, c.front, c.words]);
    async function begin() {
      const mine = ++round; closePanel(); paused = false;
      const make = count => FOTGames.builders()[kind]({ ...data, level, count });
      try {
        cards = await make(level === 1 ? 5 : 10);
        // Every team gets the same number of cards: some more are asked for, and what is left over is not played. The
        // climb goes from easy to hard, so nothing is added at its end. Too few for one each: all of them are played.
        if (teams > 1 && cards.length && FAIR.has(cards[0].kind)) {
          const want = Math.ceil(cards.length / teams) * teams, seen = new Set(cards.map(same));
          for (let i = 0; i < 3 && cards.length < want && kind !== 'progressive'; i++) for (const c of await make(want + 2)) if (cards.length < want && !seen.has(same(c))) { seen.add(same(c)); cards.push(c); }
          cards = cards.slice(0, Math.floor(cards.length / teams) * teams || cards.length);
        }
      } catch { if (mine === round && box.isConnected) { setup(); $('[role=alert]', play).textContent = w.failed; fit(); } return; }
      if (mine !== round || !box.isConnected) return;
      if (!cards.length) { setup(); $('[role=alert]', play).textContent = w.none; return fit(); }
      phase = 'play'; at = turn = 0; score = Array(teams).fill(0); asked = Array(teams).fill(0); good = Array(teams).fill(0); show(); banner();
    }
    const show = () => { box.dataset.card = cards[at].kind; box.dataset.scene = cards[at].look || cards[at].kind; board(); live = null; live = RENDER[cards[at].kind](cards[at]); };
    const next = () => { if (cards[at].kind !== 'board') turn++; if (++at < cards.length) { show(); banner(); } else end(); };
    function end() {
      phase = 'end'; stop(); time(); board(); PLAY.end(); $('[data-progress]', box).innerHTML = '';
      const all = asked.reduce((a, b) => a + b, 0), right = good.reduce((a, b) => a + b, 0), share = all ? Math.round(100 * right / all) : 0, top = Math.max(...score), first = score.flatMap((n, i) => n === top ? [i] : []);
      const talk = TALK.has(kind), calm = CALM.has(kind), grade = share >= 85 ? 2 : share >= 55 ? 1 : 0, praise = talk ? u.talked : calm ? u.calm : u.praise[grade];
      if (teams === 1) progress.score(`${age}-${kind}`, score[0]);
      const order = score.map((n, i) => [n, i]).sort((a, b) => b[0] - a[0]), fact = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
      put(`<div class="gs-end">${still() || talk || calm ? '' : `<div class="gs-bits" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="--x:${(i * 37) % 100};--d:${(i % 9) * 0.14}s;--c:${i % 5}"></i>`).join('')}</div>`}
        ${teams > 1 ? `<h2>${top === 0 || talk ? u.thanks : first.length === teams ? u.tieAll : fill(first.length > 1 ? u.tie : u.win, { x: first.map(i => esc(names[i])).join(', ') })}</h2><ol class="gs-podium">${order.map(([n, i]) => `<li class="${top && n === top && !talk ? 'top' : ''}" style="--team:${color(i)};--h:${top ? 0.45 + 0.55 * n / top : 0.45}"><span>${esc(names[i])}</span><b>${n}</b>${talk || !asked[i] ? '' : `<small>${fill(u.rightOf, { n: good[i], of: asked[i] })}</small>`}</li>`).join('')}</ol>`
    : `${talk || calm ? icon(kind, 'gs-big') : `<div class="gs-stars" role="img" aria-label="${fill(u.starsOf, { n: grade + 1 })}">${[0, 1, 2].map(n => icon('star', n <= grade ? 'on' : '')).join('')}</div>`}<h2>${praise}</h2>`}
        <dl>${talk ? fact(u.doneCount, fill(u.nOf, { n: score.reduce((a, b) => a + b, 0), of: cards.length })) : fact(teams > 1 ? u.together : w.score, score.reduce((a, b) => a + b, 0)) + (teams > 1 && together ? '' : fact(u.accuracy, `${share}%`) + fact(u.rightAnswers, fill(u.nOf, { n: right, of: all })))}</dl>
        ${teams > 1 ? `<p>${praise}</p>` : ''}<p class="gs-buttons"><button type="button" class="gs-go" data-act="replay">${icon('again')} ${u.replay}</button><button type="button" class="gs-go alt" data-act="leave">${icon('games')} ${u.another}</button></p></div>`);
      $('[data-act="replay"]', play).focus({ preventScroll: true });
    }
    function pause(on = !paused) {
      if (phase !== 'play') return;
      if (!on) { paused = false; closePanel(); if (waiting()) tick(); return; }
      paused = true; stop();
      const keys = u.keys.replace(/\{(\S+?)\}/g, '<kbd>$1</kbd>');
      panel(`<h2>${icon('pause')} ${u.paused}</h2><p class="gs-keys">${u.hiddenNow}</p>
        <h3>${u.fix}</h3><ul class="gs-fix">${score.map((n, i) => `<li style="--team:${color(i)}"><span>${esc(team(i))}</span><button type="button" data-fix="${i},-1" aria-label="${esc(fill(u.less, { x: team(i) }))}">−</button><b>${n}</b><button type="button" data-fix="${i},1" aria-label="${esc(fill(u.more, { x: team(i) }))}">+</button>${teams > 1 && !together ? `<button type="button" class="gs-turn" data-turn="${i}" ${i === now() ? 'disabled' : ''}>${i === now() ? u.hasTurn : u.giveTurn}</button>` : ''}</li>`).join('')}</ul>
        <div class="gs-options">${select('time2', w.timer, TIMES, seconds)}</div>
        <p class="gs-buttons"><button type="button" class="gs-go" data-act="pause">${icon('play')} ${u.goOn}</button><button type="button" class="gs-go alt" data-act="replay">${icon('again')} ${u.startAgain}</button><button type="button" class="gs-go alt" data-act="setup">${u.settings}</button><button type="button" class="gs-go alt" data-act="leave">${icon('exit')} ${u.leave}</button></p>
        <p class="gs-keys">${keys}</p>`);
    }
    const sure = (what, act, yes) => { stop(); paused = true; panel(`<h2>${what}</h2><p>${u.notKept}</p><p class="gs-buttons"><button type="button" class="gs-go" data-act="pause">${icon('play')} ${u.keepPlaying}</button><button type="button" class="gs-go alt" data-act="${act}">${yes}</button></p>`); };
    async function full() {
      const on = document.fullscreenElement || document.webkitFullscreenElement;
      try { if (on) await (document.exitFullscreen || document.webkitExitFullscreen).call(document); else await (box.requestFullscreen || box.webkitRequestFullscreen).call(box); } catch { /* a phone without it: the game fills the window already */ }
    }
    const shape = () => { const on = !!(document.fullscreenElement || document.webkitFullscreenElement), b = $('[data-act="full"]', box); b.innerHTML = `${icon(on ? 'small' : 'full')}<span>${on ? u.unfull : u.full}</span>`; b.setAttribute('aria-pressed', on); fit(); };
    // A verse is read here, over the game, so that the game is not lost.
    async function verse(a) {
      const r = refFromData(a.dataset.ref); stop();
      let html; try { html = (await verses(r, LANG_ED[data.lang], 12)).map(v => `<sup>${v.v}</sup> ${esc(v.t)}`).join(' '); } catch { html = w.failed; }
      if (box.isConnected) panel(`<h2>${icon('lessons')} ${esc(a.textContent)}</h2><p class="gs-verse">${html}</p><p class="gs-buttons"><button type="button" class="gs-go" data-act="close">${u.toGame}</button></p>`);
    }
    const ACT = { exit: () => phase === 'play' ? sure(u.sureLeave, 'leave', u.leave) : shut(), leave: () => shut(), restart: () => phase === 'play' ? sure(u.sureAgain, 'replay', u.startAgain) : phase === 'end' && begin(), replay: () => begin(), setup: () => { paused = false; setup(); }, pause: () => pause(), full, next,
      start: () => { read(); begin(); }, how: () => how(), close: () => { closePanel(); if (waiting()) tick(); }, sound: () => { store.set(SOUND, !store.get(SOUND, false)); const on = store.get(SOUND, false), b = $('[data-act="sound"]', box); b.innerHTML = icon(on ? 'sound' : 'mute'); b.setAttribute('aria-pressed', on); PLAY.tap(); } };
    box.onclick = e => {
      const link = e.target.closest('a[data-ref]'); if (link) { e.preventDefault(); return verse(link); }
      const act = e.target.closest('[data-act]'); if (act) return ACT[act.dataset.act]();
      const fix = e.target.closest('[data-fix]'); if (fix) { const [i, n] = fix.dataset.fix.split(',').map(Number); score[i] = Math.max(0, score[i] + n); board(); live?.scores?.(); pause(true); return $(`[data-fix="${i},${n}"]`, over).focus(); }
      const give = e.target.closest('[data-turn]'); if (give) { turn += (+give.dataset.turn - now() + teams) % teams; board(); live?.turned?.(); return pause(true); }
      if (phase === 'play' && !paused) live?.click(e.target);
    };
    box.onchange = e => { if (e.target.name === 'time2') { seconds = +e.target.value; if (live?.waits?.()) left = 0; else { left = seconds; time(); } } else if (phase === 'setup' && /teams|color/.test(e.target.name)) { read(); setup(); $('input:checked', play)?.focus({ preventScroll: true }); } };
    box.oninput = e => live?.input?.(e.target);
    box.onsubmit = e => e.preventDefault();
    const keys = e => {
      if (e.key === 'Tab') { // the keyboard stays in the game
        const list = $$('button, a[href], select, input', over.hidden ? box : over).filter(x => !x.disabled && x.getClientRects().length), i = list.indexOf(document.activeElement);
        if (list.length && (i < 0 || (e.shiftKey ? i === 0 : i === list.length - 1))) { e.preventDefault(); (e.shiftKey ? list.at(-1) : list[0]).focus(); }
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.key !== 'Escape' && !(e.target.type === 'radio' && e.key.length === 1)) return;
      const k = e.key.toUpperCase(), press = act => { e.preventDefault(); e.stopPropagation(); ACT[act](); };
      if (e.key === 'Escape') return !over.hidden ? press(phase === 'play' && paused ? 'pause' : 'close') : press('exit');
      const letters = $$('[data-key]:not(:disabled)', play).map(b => b.dataset.key);
      if (k === 'F' && (e.shiftKey || !letters.includes('F'))) return press('full');
      if (e.shiftKey && k !== 'F') return;
      // A letter that is an answer on this card (a scramble of many pieces) is the answer, not the command.
      if (k === 'M' && !letters.includes('M')) return press('sound');
      if (k === 'P' && !letters.includes('P')) return press('pause');
      if (!over.hidden) return;
      if (k === 'H' && !letters.includes('H')) return press('how');
      if (k === 'R' && !letters.includes('R')) return press('restart');
      const go = $('[data-act="next"], [data-to-board]', play);
      if (go && ['ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); return go.click(); }
      if (phase === 'setup' && e.key === 'ArrowRight' && e.target.type !== 'radio') return press('start');
      const all = $$('[data-key]', play), hit = all.find(b => !b.disabled && b.dataset.key === k) || (/^[1-9]$/.test(k) && !all.some(b => /^\d$/.test(b.dataset.key)) && all[k - 1]);
      if (hit && !hit.disabled) { e.preventDefault(); e.stopPropagation(); hit.focus({ preventScroll: true }); hit.click(); }
    };
    // The keyboard of a phone makes the window low while letters are typed: the puzzle then scrolls and keeps its size.
    let later = 0, wide = innerWidth;
    const turned = () => { clearTimeout(later); later = setTimeout(() => { if (document.activeElement?.matches?.('.gs-play input') && innerWidth === wide) { play.classList.add('gs-tight'); document.activeElement.scrollIntoView({ block: 'center' }); return; } wide = innerWidth; fit(); }, 80); };
    const before = document.activeElement, dead = ['fullscreenchange', 'webkitfullscreenchange'];
    shut = () => { round++; stop(); clearTimeout(held); clearTimeout(later); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); box.remove(); removeEventListener('keydown', keys, true); removeEventListener('hashchange', shut); removeEventListener('resize', turned); document.fonts?.removeEventListener('loadingdone', turned); dead.forEach(k => document.removeEventListener(k, shape)); document.body.classList.remove('gs-open'); shut = () => {}; before?.focus?.({ preventScroll: true }); dispatchEvent(new Event('fot-game-closed')); };
    addEventListener('keydown', keys, true); addEventListener('hashchange', shut); addEventListener('resize', turned); document.fonts?.addEventListener('loadingdone', turned); dead.forEach(k => document.addEventListener(k, shape));
    document.body.append(box); document.body.classList.add('gs-open');
    setup();
    box.focus({ preventScroll: true }); document.fonts?.ready.then(() => { if (box.isConnected) fit(); });
  }
  return { open };
})();
