// DESIGN PREVIEW (branch claude/ministry-game-design): the full-screen game stage. The questions, answers, points and
// turns are those of ministry/games.js and games-more.js: their builders are given cards of this file, which only look
// different. English until the design is approved; then the words go to a native reader like all others.
var FOTStage = globalThis.FOTStage || (() => {
  const { icon } = FOTIcons;
  const READY = ['truefalse', 'trivia', 'match', 'challenge', 'quizshow', 'progressive', 'scramble'];
  const HOW = { truefalse: 'Read the sentence. Is it true or false?', trivia: 'Choose the right answer.', match: 'Choose a card, then the one that belongs to it.', challenge: 'The teams answer in turn. Each team gets the same number of questions.', quizshow: 'Choose a topic and its points. Harder questions give more points.', progressive: 'Each right answer takes you one camp higher. The questions get harder on the way up.', scramble: 'Put the verse in order, one piece after another.' };
  const COLORS = [['Blue', '#1565c0'], ['Red', '#b3261e'], ['Green', '#2e7d32'], ['Purple', '#7b3fa0'], ['Orange', '#b4500b'], ['Teal', '#00695c']];
  const KIND = { choice: 1, match: 1, order: 1, board: 1 };
  // Most quiz items stop where the answer begins ("God made man in His own … image"): together they are one whole
  // sentence, in the words of the lesson. A real question stays a question, with an answer under it: turning it into a
  // sentence by machine gives wrong grammar ("All has sinned"). So there is never "The answer given is".
  const whole = q => !/\?\s*$/.test(q.q);
  const sentence = (q, i, rich) => {
    const a = q.choices[i].trim(), s = q.q.trim();
    if (!whole(q)) return `${rich(s)} <span class="gs-given">${rich(a)}</span>`;
    const all = s.includes('____') ? s.replace(/_{2,}/, a) : /-$/.test(s) ? s.slice(0, -1) + a : `${s.replace(/\s*(\.\.\.|…)$/, '')} ${a}`;
    return rich(/[.!?]$/.test(all) ? all : all + '.');
  };
  const builders = () => {
    const card = kind => model => ({ kind, ...model });
    const kit = { choiceCard: card('choice'), orderCard: card('order'), matchCard: card('match'), boardCard: card('board') };
    const truefalse = ({ quiz, w, rich, count }) => {
      const good = FOTGames.pick(quiz.filter(whole), count), some = [...good, ...FOTGames.pick(quiz.filter(q => !whole(q)), count - good.length)];
      return some.map(q => {
        const other = FOTGames.pick(q.choices.map((_, i) => i).filter(i => i !== q.correct), 1)[0], at = Math.random() < 0.5 ? q.correct : other;
        return { kind: 'choice', tf: true, ask: sentence(q, at, rich), choices: [w.yes, w.no], correct: at === q.correct ? 0 : 1, truth: sentence(q, q.correct, rich), why: rich(q.why) };
      });
    };
    return FOTGames.builders(kit, { truefalse });
  };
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

  // Scenery behind the game: plain shapes, coloured by the age group and the theme (design.css).
  const SCENERY = {
    LE: '<svg class="gs-scene" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle class="s1" cx="1050" cy="110" r="62"/><g class="s2"><path d="M130 150a40 40 0 0 1 76-18 34 34 0 0 1 54 28 24 24 0 0 1-6 46H128a28 28 0 0 1 2-56z"/><path d="M760 90a30 30 0 0 1 58-12 26 26 0 0 1 40 22 18 18 0 0 1-4 34h-96a21 21 0 0 1 2-44z"/></g><path class="s3" d="M0 560q300-130 640-20t560-40v200H0z"/><path class="s4" d="M0 640q340-90 700-20t500-30v110H0z"/></svg>',
    BA: '<svg class="gs-scene" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path class="s2" d="M0 470l170-150 120 90 190-220 210 230 140-110 190 170 180-90v310H0z"/><path class="s3" d="M0 590q260-90 560-30t640-50v190H0z"/><path class="s5" d="M40 690c140-90 260-20 380-70s120-110 300-100 180-90 300-90"/></svg>',
    RT: '<svg class="gs-scene" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="s2"><path d="M600-60L60 760h260z"/><path d="M600-60L880 760h260z"/><path d="M600-60L470 760h260z"/></g><g class="s3"><circle cx="90" cy="90" r="3"/><circle cx="240" cy="200" r="2"/><circle cx="980" cy="120" r="3"/><circle cx="1120" cy="260" r="2"/><circle cx="700" cy="70" r="2"/><circle cx="420" cy="110" r="3"/></g></svg>',
  };

  let shut = () => {};
  // open({ kind, title, age, ageTitle, data, progress, group, icon, back }): data is what the builders need.
  function open({ kind, title, age, data, progress, quick }) {
    shut();
    const made = builders(), box = document.createElement('div'), w = data.w;
    const saved = store.get(TEAMS, null), names = saved?.names || ['Team Blue', 'Team Red', 'Team Green', 'Team Purple'], colors = saved?.colors || [0, 1, 2, 3];
    let level = quick?.level || { LE: 1, BA: 2, RT: 3 }[age], teams = quick?.teams || (['challenge', 'quizshow'].includes(kind) ? 2 : 1), seconds = quick?.seconds || 0;
    let cards = [], at = 0, turn = 0, score = [], asked = [], good = [], left = 0, clock = 0, paused = false, live = null, phase = 'setup', round = 0;
    box.id = 'game-stage'; box.className = 'gs'; box.dataset.age = age; box.dataset.game = kind; box.tabIndex = -1;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', title);
    box.setAttribute('data-round', ''); // an app update waits while a game is on the screen (js/main.js, presenting)
    const button = (act, name, label, extra = '') => `<button type="button" class="gs-tool" data-act="${act}" aria-label="${label}" title="${label}" ${extra}>${icon(name)}</button>`;
    box.innerHTML = `${SCENERY[age]}<header class="gs-top">${button('exit', 'exit', 'Exit')}<h1>${icon(kind)}<span>${esc(title)}</span></h1><div class="gs-dots" data-progress></div><div class="gs-time" data-time hidden></div>
      <div class="gs-tools">${button('sound', store.get(SOUND, false) ? 'sound' : 'mute', 'Sound', `aria-pressed="${!!store.get(SOUND, false)}"`)}${button('restart', 'again', 'Restart (R)')}${button('pause', 'pause', 'Pause (P)')}<button type="button" class="gs-tool gs-full" data-act="full" aria-label="Full screen (F)">${icon('full')}<span>Full screen</span></button></div></header>
      <div class="gs-main"><div class="gs-teams" data-teams></div><div class="gs-play" data-play></div></div><div class="gs-say" role="status" aria-live="polite"></div><div class="gs-over" data-over hidden></div>`;
    const play = $('[data-play]', box), over = $('[data-over]', box), say = text => { $('.gs-say', box).textContent = text; };
    const team = i => teams === 1 ? 'Score' : names[i], color = i => COLORS[colors[i] % COLORS.length][1], now = () => turn % teams;

    // The largest letters with which everything still fits: nothing scrolls, nothing is cut off.
    function fit() {
      play.classList.remove('gs-in', 'gs-dense'); play.classList.add('gs-measure'); // a moving card has no fixed size
      const w = innerWidth, h = innerHeight; const low = 11, high = Math.min(76, Math.max(20, h > w ? Math.min(w * 0.072, h * 0.05) : Math.min(w * 0.052, h * 0.075)));
      const ok = n => { play.style.fontSize = n + 'px'; const p = play.getBoundingClientRect(); return play.scrollHeight <= play.clientHeight + 1 && play.scrollWidth <= play.clientWidth + 1 && ![...play.querySelectorAll('[data-fit]')].some(e => e.scrollWidth > e.clientWidth || e.getBoundingClientRect().right > p.right + 1); };
      const search = () => { let a = low, b = high; for (let i = 0; i < 8; i++) { const mid = (a + b) / 2; if (ok(mid)) a = mid; else b = mid; } return ok(a) ? a : 0; };
      // A long verse on a small screen: first the answers give up their extra height, then the letters get smaller.
      if (!ok(high) && search() < 16) { const roomy = parseFloat(play.style.fontSize); play.classList.add('gs-dense'); if (search() < roomy) { play.classList.remove('gs-dense'); search(); } }
      play.style.fontSize = parseFloat(play.style.fontSize) * 0.98 + 'px'; // widths are measured in whole pixels: a little less, so that no word breaks
      play.classList.toggle('gs-tight', play.scrollHeight > play.clientHeight + 1); play.classList.remove('gs-measure');
    }
    const put = html => { play.innerHTML = html; fit(); if (!still()) play.classList.add('gs-in'); $$('img', play).forEach(i => { if (!i.complete) i.onload = i.onerror = fit; }); };

    function board() {
      const bar = $('[data-teams]', box); box.dataset.teams = teams; bar.hidden = phase !== 'play';
      if (phase !== 'play') return;
      const answered = i => asked[i] ? ` <small>${good[i]} of ${asked[i]} right</small>` : '';
      bar.innerHTML = score.map((n, i) => `<section class="gs-team${teams > 1 && i === now() ? ' on' : ''}" style="--team:${teams === 1 ? 'var(--gs-key)' : color(i)}" ${teams > 1 && i === now() ? 'aria-current="true"' : ''}><h2>${esc(team(i))}</h2><b data-score="${i}">${n}</b>${teams > 1 && i === now() ? '<em>YOUR TURN</em>' : answered(i)}</section>`).join('');
      const dots = $('[data-progress]', box);
      dots.innerHTML = cards.length > 1 ? `<span class="gs-count">${Math.min(at + 1, cards.length)} / ${cards.length}</span><i>${cards.map((_, i) => `<u class="${i < at ? 'was' : i === at ? 'is' : ''}"></u>`).join('')}</i>` : '';
    }
    const bump = i => { const b = $(`[data-score="${i}"]`, box); if (b && !still()) b.classList.add('gs-bump'); };

    // ---------- Time ----------
    const stop = () => { clearInterval(clock); clock = 0; };
    const time = () => { const t = $('[data-time]', box); t.hidden = !seconds || phase !== 'play'; t.style.setProperty('--left', seconds ? left / seconds : 0); t.innerHTML = `<span>${left}</span>`; t.classList.toggle('low', left <= 5); t.setAttribute('aria-label', `${w.left}: ${left}`); };
    const start = () => { stop(); left = seconds; time(); if (seconds) tick(); };
    const tick = () => { stop(); clock = setInterval(() => { if (!box.isConnected) return stop(); left--; time(); if (left <= 0) { stop(); say(w.timeUp); live?.show(); } }, 1000); };

    // ---------- What every card can say ----------
    const api = {
      point(i = now()) { score[i]++; },
      tried(right) { asked[now()]++; if (right) good[now()]++; right ? PLAY.right() : PLAY.wrong(); say(right ? w.right : w.wrong); },
      pass() { turn++; board(); if (teams > 1) { PLAY.turn(); say(`${names[now()]}: your turn`); } },
    };
    const why = (right, text, extra = '') => `<div class="gs-why ${right === undefined ? '' : right ? 'good' : 'bad'}"><strong>${right === undefined ? 'Time is up' : right ? '✓ Correct!' : '✗ Not yet'}</strong><p>${text}</p>${extra}</div>`;
    const nextButton = last => `<button type="button" class="gs-go" data-act="next">${last ? 'See the results' : 'Next'} ${icon('next')}</button>`;
    const LETTERS = 'ABCDEFGHIJ';

    // One question with its answers. Used by most games, and inside the board and the climb.
    function choice(model, done, more = {}) {
      const open = !model.tf && /[\p{L}\d,;’']$/u.test(model.ask) ? ' …' : ''; // the answer completes the sentence
      let over = false;
      const tiles = model.choices.map((c, i) => `<button type="button" class="gs-tile c${i % 4}${model.tf ? ' tf' + i : ''}" data-pick="${i}" data-key="${model.tf ? 'TF'[i] : LETTERS[i]}"><kbd>${model.tf ? '✓✗'[i] : LETTERS[i]}</kbd><span data-fit data-word>${esc(c)}</span></button>`).join('');
      const draw = extra => put(`<div class="gs-q ${model.tf ? 'gs-tf' : ''} n${model.choices.length}">${more.side || ''}<div class="gs-body">${more.label ? `<p class="gs-label">${more.label}</p>` : ''}<div class="gs-ask" data-fit>${model.ask}${open}${model.note ? `<p class="gs-note">${model.note}</p>` : ''}</div><div class="gs-tiles">${tiles}</div><div data-after>${extra || ''}</div></div></div>`);
      draw(); model.extra?.(play); start();
      const end = chosen => {
        over = true; stop();
        const right = chosen < 0 ? undefined : chosen === model.correct;
        if (chosen >= 0) api.tried(right);
        $$('[data-pick]', play).forEach(b => { const i = +b.dataset.pick; b.disabled = true; b.classList.add(i === model.correct ? 'right' : i === chosen ? 'wrong' : 'other'); const k = $('kbd', b); k.textContent = i === model.correct ? '✓' : i === chosen ? '✗' : k.textContent; });
        const answer = model.tf ? `<b>${model.truth}</b> ` : right ? '' : `The answer is <b>${esc(model.choices[model.correct])}</b>. `;
        $('[data-after]', play).innerHTML = why(right, answer + model.why) + done(right, chosen);
        board(); if (right) bump(more.who ?? now()); fit(); $('[data-act="next"]', play)?.focus({ preventScroll: true });
      };
      return { click: t => { const b = t.closest('[data-pick]'); if (b && !over) { if (+b.dataset.pick === model.correct) (more.point || api.point)(); end(+b.dataset.pick); } else if (t.closest('[data-clue]')) setTimeout(fit); }, show: () => end(-1) };
    }

    // The mountain of the Climbing Challenge: one camp for each question a team gets.
    const climb = () => {
      const steps = Math.ceil(cards.length / teams), at = i => { const k = i / steps; return [40 + 150 * k + (i % 2 ? 26 : -8) * (k < 1 ? 1 : 0), 372 - 318 * k]; };
      const path = Array.from({ length: steps + 1 }, (_, i) => at(i)), line = path.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(0)} ${y.toFixed(0)}`).join('');
      return `<svg class="gs-climb" viewBox="0 0 300 400" role="img" aria-label="${score.map((n, i) => `${team(i)}: ${n} of ${steps} camps`).join('. ')}"><path class="m1" d="M-10 400L120 150l50 60 40-170 110 360z"/><path class="m2" d="M-10 400L90 250l60 50 60-120 110 220z"/><path class="m3" d="M190 100l20-60 26 78-20-12-14 14z"/><path class="way" d="${line}"/>${path.map(([x, y], i) => i ? `<circle class="camp${i === steps ? ' top' : ''}" cx="${x}" cy="${y}" r="${i === steps ? 11 : 6}"/>` : '').join('')}<path class="flag" d="M190 54V22l26 8-26 9"/>${score.map((n, i) => { const [x, y] = path[Math.min(steps, n)]; return `<g class="who" style="transform:translate(${x + (teams > 1 ? (i - (teams - 1) / 2) * 20 : 0)}px,${y - 14}px);--team:${teams === 1 ? 'var(--gs-key)' : color(i)}"><path d="M0 14C-14-2-11-16 0-16S14-2 0 14z"/><circle cy="-4" r="4.500"/></g>`; }).join('')}</svg>`;
    };

    const RENDER = {
      choice: model => {
        const side = kind === 'progressive' ? climb() : '', third = kind === 'progressive' ? ['Foot of the mountain', 'Half way', 'Near the top'][Math.min(2, Math.floor(at * 3 / cards.length))] : '';
        const card = choice(model, () => { if (side) setTimeout(() => { const old = $('.gs-climb', play); if (!old) return; const box = document.createElement('div'); box.innerHTML = climb(); $$('.who', old).forEach((g, i) => { g.style.transform = $$('.who', box)[i].style.transform; }); }, 30); return nextButton(at === cards.length - 1); }, { side, label: third });
        return card;
      },
      // Pictures (or names) above, their words below. Each try is one turn.
      match: model => {
        const order = () => FOTGames.pick(model.pairs.map((_, i) => i), model.pairs.length), pictured = !!model.pairs[0][0].file; let first = null, found = 0;
        const face = (x, n, side) => x.file ? `<img src="ministry/art/${esc(x.file)}" alt="${esc(x.word)}" draggable="false">` : `<span data-fit data-word>${esc(x)}</span>`;
        const row = side => order().map((x, n) => `<button type="button" class="gs-card s${side}${model.pairs[x][side].file ? ' pic' : ''}" data-side="${side}" data-pair="${x}" data-key="${side ? LETTERS[n] : n + 1}" aria-pressed="false"><kbd>${side ? LETTERS[n] : n + 1}</kbd>${face(model.pairs[x][side], n, side)}</button>`).join('');
        put(`<div class="gs-match ${pictured ? 'pics' : 'words'}" style="--n:${model.pairs.length}"><div class="gs-row">${row(0)}</div><div class="gs-row">${row(1)}</div><div data-after></div></div>`); start();
        const end = done => { stop(); if (!done) $$('button.gs-card', play).forEach(b => { b.disabled = true; }); $('[data-after]', play).innerHTML = why(done ? true : undefined, `${w.matched} ${model.why}`.trim()).replace('✓ Correct!', '✓ All matched!') + nextButton(at === cards.length - 1); fit(); $('[data-act="next"]', play)?.focus({ preventScroll: true }); };
        return {
          click: t => {
            const b = t.closest('[data-side]'); if (!b || b.disabled) return;
            if (b.dataset.side === '0') { first = b; $$('[data-side="0"]', play).forEach(x => x.setAttribute('aria-pressed', x === b)); PLAY.tap(); say(''); return; }
            if (!first) { $$('[data-side="0"]:not(:disabled)', play).forEach(x => { x.classList.remove('gs-hint'); void x.offsetWidth; x.classList.add('gs-hint'); }); return say(HOW.match); }
            const right = first.dataset.pair === b.dataset.pair, who = now(); api.tried(right);
            if (right) { found++; for (const x of [first, b]) { x.disabled = true; x.classList.add('found'); x.setAttribute('aria-pressed', 'false'); x.dataset.found = found; $('kbd', x).textContent = '✓'; } first = null; api.point(); }
            else { b.classList.remove('gs-no'); void b.offsetWidth; b.classList.add('gs-no'); }
            if (found === model.pairs.length) { board(); bump(who); return end(true); }
            api.pass(); board(); if (right) bump(who);
          },
          show: () => end(false),
        };
      },
      // The verse grows above; the pieces that are left lie below.
      order: model => {
        let next = 0, clean = true, over = false; const pieces = FOTGames.pick(model.pieces, model.pieces.length);
        const slots = () => model.pieces.map((x, i) => `<li class="${i < next ? 'in' : i === next ? 'here' : ''}">${i < next ? esc(x) : `<b>${i + 1}</b>`}</li>`).join('');
        put(`<div class="gs-order"><p class="gs-label">${model.ask}</p><ol data-slots data-fit>${slots()}</ol><div class="gs-pieces">${pieces.map((x, i) => `<button type="button" class="gs-piece c${i % 4}" data-piece data-key="${LETTERS[i]}"><kbd>${LETTERS[i]}</kbd><span>${esc(x)}</span></button>`).join('')}</div><div data-after></div></div>`); start();
        const end = right => { over = true; stop(); if (right !== undefined) api.tried(right); next = model.pieces.length; $('[data-slots]', play).innerHTML = slots(); $('[data-slots]', play).classList.add('done'); $('.gs-pieces', play).remove(); $('[data-after]', play).innerHTML = why(right, right ? model.why : `${w.ordered} ${model.why}`) + nextButton(at === cards.length - 1); board(); if (right) bump(now()); fit(); $('[data-act="next"]', play)?.focus({ preventScroll: true }); };
        return {
          click: t => {
            const b = t.closest('[data-piece]'); if (!b || over) return;
            if ($('span', b).textContent !== model.pieces[next]) { clean = false; b.classList.remove('gs-no'); void b.offsetWidth; b.classList.add('gs-no'); PLAY.wrong(); return say(w.notThat); }
            const from = b.getBoundingClientRect(); b.remove(); next++; $('[data-slots]', play).innerHTML = slots(); PLAY.tap();
            if (next === model.pieces.length) { if (clean) api.point(); return end(clean); }
            fit(); // before the piece moves
            const to = $('[data-slots]', play).children[next - 1], r = to.getBoundingClientRect();
            if (!still() && to.animate) to.animate([{ transform: `translate(${from.left - r.left}px,${from.top - r.top}px)`, opacity: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'ease-out' });
          },
          show: () => end(),
        };
      },
      // Nine questions in three columns, for 1, 2 or 3 points. The team that answers takes the points.
      board: model => {
        const used = new Map(), total = model.columns.reduce((n, c) => n + Math.min(3, c.length), 0); let live = null;
        const draw = () => { live = null; stop(); const all = used.size === total;
          put(`<div class="gs-board"><div class="gs-grid">${w.boards.map((x, i) => `<h3 class="c${i}">${icon(['trivia', 'lessons', 'who'][i])}<span data-fit>${esc(x)}</span></h3>`).join('')}${[0, 1, 2].flatMap(r => model.columns.map((c, i) => { const id = `${i},${r}`, u = used.get(id); return `<button type="button" class="gs-cell c${i}" data-cell="${id}" data-key="${r * 3 + i + 1}" ${u || !c[r] ? 'disabled' : ''}>${u ? `<i style="--team:${u.who < 0 ? 'transparent' : teams === 1 ? 'var(--gs-key)' : color(u.who)}">${u.who < 0 ? '–' : '✓'}</i>` : `<b>${r + 1}</b><small>${r ? w.points : w.point}</small>`}</button>`; })).join('')}</div><div data-after>${all ? nextButton(true) : `<p class="gs-label">${teams > 1 ? `<b style="--team:${color(now())}" class="gs-chip">${esc(names[now()])}</b> choose a question` : 'Choose a question'}</p>`}</div></div>`);
          board(); time(); $('[data-time]', box).hidden = true; };
        draw();
        return {
          click: t => {
            const c = t.closest('[data-cell]');
            if (c) { const [i, r] = c.dataset.cell.split(',').map(Number), who = now(), q = model.columns[i][r]; PLAY.tap();
              live = choice(q, right => { used.set(c.dataset.cell, { who: right ? who : -1 }); return `<button type="button" class="gs-go" data-to-board>Back to the board ${icon('next')}</button>`; }, { who, label: `${esc(w.boards[i])} · ${r + 1} ${r ? w.points : w.point}`, point: () => { for (let n = 0; n <= r; n++) api.point(); } }); return; }
            if (t.closest('[data-to-board]')) { turn++; draw(); if (used.size < total) banner(); return; }
            live?.click(t);
          },
          show: () => live?.show(),
        };
      },
    };

    // ---------- Panels over the game ----------
    const panel = html => { over.innerHTML = `<div class="gs-panel">${html}</div>`; over.hidden = false; box.classList.add('gs-held'); $('button, select, input', over)?.focus({ preventScroll: true }); };
    const closePanel = () => { over.hidden = true; over.innerHTML = ''; box.classList.remove('gs-held'); box.focus({ preventScroll: true }); };
    let held = 0;
    function banner() {
      if (teams < 2 || phase !== 'play') return;
      PLAY.turn(); say(`${names[now()]}: your turn`);
      const b = document.createElement('div'); b.className = 'gs-banner'; b.style.setProperty('--team', color(now())); b.innerHTML = `<b>${esc(names[now()])}</b><span>Your turn!</span>`;
      $('.gs-banner', box)?.remove(); box.append(b); clearTimeout(held); held = setTimeout(() => b.remove(), 1300); b.onclick = () => b.remove();
    }
    const select = (name, label, options, value) => `<label>${label}<select name="${name}">${options.map(([v, x]) => `<option value="${v}"${v === value ? ' selected' : ''}>${x}</option>`).join('')}</select></label>`;
    const TIMES = [[0, 'Off'], [15, '15 seconds'], [30, '30 seconds'], [45, '45 seconds'], [60, '1 minute'], [120, '2 minutes']];
    function setup() {
      phase = 'setup'; round++; stop(); closePanel(); board(); time(); $('[data-progress]', box).innerHTML = '';
      const row = i => `<li style="--team:${color(i)}"><i></i><input name="name${i}" maxlength="24" value="${esc(names[i])}" aria-label="Name of team ${i + 1}"><select name="color${i}" aria-label="Colour of team ${i + 1}">${COLORS.map(([n], c) => `<option value="${c}"${c === colors[i] ? ' selected' : ''}>${n}</option>`).join('')}</select></li>`;
      put(`<form class="gs-setup"><div class="gs-hero">${icon(kind)}<div><h2>${esc(title)}</h2><p>${HOW[kind]}</p></div></div>
        <fieldset class="gs-who"><legend>Who plays?</legend>${[1, 2, 3, 4].map(n => `<label><input type="radio" name="teams" value="${n}"${n === teams ? ' checked' : ''}><span>${icon(n === 1 ? 'one' : 'team')}${n === 1 ? 'One player or one group' : `${n} teams`}</span></label>`).join('')}</fieldset>
        ${teams > 1 ? `<ul class="gs-names">${Array.from({ length: teams }, (_, i) => row(i)).join('')}</ul>` : ''}
        <div class="gs-options">${select('level', w.level, [[1, w.easy], [2, w.medium], [3, w.hard]], level)}${select('seconds', w.timer, TIMES, seconds)}</div><p role="alert"></p><button type="button" class="gs-go big" data-act="start">${icon('play')} Start</button></form>`);
    }
    const read = () => { const f = $('form', play); if (!f) return; teams = +f.elements.teams.value; level = +f.elements.level.value; seconds = +f.elements.seconds.value; for (let i = 0; i < 4; i++) { if (f.elements['name' + i]) { names[i] = f.elements['name' + i].value.trim() || names[i]; colors[i] = +f.elements['color' + i].value; } } if (teams > 1) store.set(TEAMS, { names, colors }); };
    async function begin() {
      const mine = ++round; closePanel();
      try { cards = await made[kind]({ ...data, level, count: level === 1 ? 5 : 10 }); } catch { if (mine === round) { setup(); $('[role=alert]', play).textContent = w.failed; } return; }
      if (mine !== round || !box.isConnected) return;
      // Fair turns: every team gets the same number of questions.
      if (cards[0]?.kind === 'choice' && teams > 1) { const want = Math.ceil(cards.length / teams) * teams; if (cards.length < want) { const more = await made[kind]({ ...data, level, count: want + 2 }), seen = new Set(cards.map(c => c.ask)); cards.push(...more.filter(c => !seen.has(c.ask)).slice(0, want - cards.length)); } cards = cards.slice(0, Math.floor(cards.length / teams) * teams); }
      if (mine !== round || !box.isConnected) return;
      if (!cards.length || !KIND[cards[0].kind]) { setup(); $('[role=alert]', play).textContent = w.none || 'Nothing here for this lesson yet.'; return; }
      phase = 'play'; at = turn = 0; score = Array(teams).fill(0); asked = Array(teams).fill(0); good = Array(teams).fill(0); show(); banner();
    }
    const show = () => { box.dataset.card = cards[at].kind; board(); live = null; live = RENDER[cards[at].kind](cards[at]); };
    const next = () => { if (cards[at].kind !== 'board') turn++; if (++at < cards.length) { show(); banner(); } else end(); };
    function end() {
      phase = 'end'; stop(); time(); board(); PLAY.end(); $('[data-progress]', box).innerHTML = '';
      const all = asked.reduce((a, b) => a + b, 0), right = good.reduce((a, b) => a + b, 0), share = all ? Math.round(100 * right / all) : 0, top = Math.max(...score), first = score.flatMap((n, i) => n === top ? [i] : []);
      if (teams === 1) progress.score(`${age}-${kind}`, score[0]);
      const stars = share >= 85 ? 3 : share >= 55 ? 2 : 1, praise = share >= 85 ? 'Wonderful! You know this well.' : share >= 55 ? 'Well done! Read the verses again and try once more.' : 'Good start! Read the verses together, then play again.';
      const order = score.map((n, i) => [n, i]).sort((a, b) => b[0] - a[0]);
      put(`<div class="gs-end">${still() ? '' : `<div class="gs-bits" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="--x:${(i * 37) % 100};--d:${(i % 9) * 0.14}s;--c:${i % 5}"></i>`).join('')}</div>`}
        ${teams > 1 ? `<h2>${top === 0 ? 'Thank you for playing!' : first.length > 1 ? (first.length === teams ? 'It is a tie! Well played, everyone.' : `A tie: ${first.map(i => esc(names[i])).join(' and ')}!`) : `${esc(names[first[0]])} wins!`}</h2><ol class="gs-podium">${order.map(([n, i]) => `<li class="${top && n === top ? 'top' : ''}" style="--team:${color(i)};--h:${top ? 0.45 + 0.55 * n / top : 0.45}"><span>${esc(names[i])}</span><b>${n}</b><small>${good[i]} of ${asked[i]} right</small></li>`).join('')}</ol>`
    : `<div class="gs-stars" role="img" aria-label="${stars} of 3 stars">${[1, 2, 3].map(n => icon('star', n <= stars ? 'on' : '')).join('')}</div><h2>${praise}</h2>`}
        <dl><div><dt>${teams > 1 ? 'Points together' : 'Score'}</dt><dd>${score.reduce((a, b) => a + b, 0)}</dd></div><div><dt>Accuracy</dt><dd>${share}%</dd></div><div><dt>Right answers</dt><dd>${right} of ${all}</dd></div></dl>
        ${teams > 1 ? `<p>${praise}</p>` : ''}<p class="gs-buttons"><button type="button" class="gs-go" data-act="replay">${icon('again')} Play again</button><button type="button" class="gs-go alt" data-act="leave">${icon('games')} Choose another game</button></p></div>`);
      $('[data-act="replay"]', play).focus({ preventScroll: true });
    }
    function pause(on = !paused) {
      if (phase !== 'play') return;
      paused = on;
      if (!on) { closePanel(); if (seconds && left > 0 && !$('[data-after] .gs-why', play) && !$('[data-time]', box).hidden) tick(); return; }
      stop();
      panel(`<h2>${icon('pause')} Paused</h2><p class="gs-keys">The question is hidden while the game waits.</p>
        <h3>Correct the scores</h3><ul class="gs-fix">${score.map((n, i) => `<li style="--team:${teams === 1 ? 'var(--gs-key)' : color(i)}"><span>${esc(team(i))}</span><button type="button" data-fix="${i},-1" aria-label="${esc(team(i))}: one point less">−</button><b>${n}</b><button type="button" data-fix="${i},1" aria-label="${esc(team(i))}: one point more">+</button>${teams > 1 ? `<button type="button" class="gs-turn" data-turn="${i}" ${i === now() ? 'disabled' : ''}>${i === now() ? 'Has the turn' : 'Give the turn'}</button>` : ''}</li>`).join('')}</ul>
        <div class="gs-options">${select('time2', w.timer, TIMES, seconds)}</div>
        <p class="gs-buttons"><button type="button" class="gs-go" data-act="pause">${icon('play')} Go on</button><button type="button" class="gs-go alt" data-act="replay">${icon('again')} Start again</button><button type="button" class="gs-go alt" data-act="setup">Settings</button><button type="button" class="gs-go alt" data-act="leave">${icon('exit')} Leave</button></p>
        <p class="gs-keys"><kbd>A</kbd>–<kbd>D</kbd> or <kbd>1</kbd>–<kbd>9</kbd> choose · <kbd>T</kbd> <kbd>F</kbd> true, false · <kbd>→</kbd> next · <kbd>P</kbd> pause · <kbd>R</kbd> restart · <kbd>Shift</kbd>+<kbd>F</kbd> full screen · <kbd>M</kbd> sound</p>`);
    }
    const sure = (what, act, yes) => { stop(); paused = true; panel(`<h2>${what}</h2><p>The scores of this round are not kept.</p><p class="gs-buttons"><button type="button" class="gs-go" data-act="pause">${icon('play')} Go on playing</button><button type="button" class="gs-go alt" data-act="${act}">${yes}</button></p>`); };
    async function full() {
      const on = document.fullscreenElement || document.webkitFullscreenElement;
      try { if (on) await (document.exitFullscreen || document.webkitExitFullscreen).call(document); else await (box.requestFullscreen || box.webkitRequestFullscreen).call(box); } catch { /* a phone without it: the game fills the window already */ }
    }
    const shape = () => { const on = !!(document.fullscreenElement || document.webkitFullscreenElement), b = $('[data-act="full"]', box); b.innerHTML = `${icon(on ? 'small' : 'full')}<span>${on ? 'Leave full screen' : 'Full screen'}</span>`; b.setAttribute('aria-pressed', on); fit(); };
    // A verse is read here, over the game, so that the game is not lost.
    async function verse(a) {
      const r = refFromData(a.dataset.ref), old = over.innerHTML, was = over.hidden; stop();
      let html; try { html = (await verses(r, LANG_ED[data.lang], 12)).map(v => `<sup>${v.v}</sup> ${esc(v.t)}`).join(' '); } catch { html = w.failed; }
      if (!box.isConnected) return;
      panel(`<h2>${icon('lessons')} ${esc(a.textContent)}</h2><p class="gs-verse">${html}</p><p class="gs-buttons"><button type="button" class="gs-go" data-act="close">Back to the game</button></p>`); if (!was) over.dataset.old = old;
    }
    const ACT = { exit: () => phase === 'play' ? sure('Leave this game?', 'leave', 'Leave') : shut(), leave: () => shut(), restart: () => phase === 'play' ? sure('Start again?', 'replay', 'Start again') : phase === 'end' && begin(), replay: () => { paused = false; begin(); }, setup: () => { paused = false; setup(); }, pause: () => pause(), full, next,
      start: () => { read(); begin(); }, close: () => { closePanel(); if (seconds && phase === 'play' && live && !$('[data-after] .gs-why', play) && left > 0) tick(); }, sound: () => { store.set(SOUND, !store.get(SOUND, false)); const on = store.get(SOUND, false), b = $('[data-act="sound"]', box); b.innerHTML = icon(on ? 'sound' : 'mute'); b.setAttribute('aria-pressed', on); PLAY.tap(); } };
    box.onclick = e => {
      const link = e.target.closest('a[data-ref]'); if (link) { e.preventDefault(); return verse(link); }
      const act = e.target.closest('[data-act]'); if (act) return ACT[act.dataset.act]();
      const fix = e.target.closest('[data-fix]'); if (fix) { const [i, n] = fix.dataset.fix.split(',').map(Number); score[i] = Math.max(0, score[i] + n); board(); pause(true); return $(`[data-fix="${i},${n}"]`, over).focus(); }
      const give = e.target.closest('[data-turn]'); if (give) { turn += (+give.dataset.turn - now() + teams) % teams; board(); return pause(true); }
      if (phase === 'play' && !paused) live?.click(e.target);
    };
    box.onchange = e => { if (e.target.name === 'time2') { seconds = +e.target.value; left = seconds; time(); } else if (phase === 'setup' && /teams|color/.test(e.target.name)) { read(); setup(); $('input:checked', play)?.focus({ preventScroll: true }); } };
    box.onsubmit = e => e.preventDefault();
    const keys = e => {
      if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.key !== 'Escape') return;
      const k = e.key.toUpperCase(), press = act => { e.preventDefault(); e.stopPropagation(); ACT[act](); };
      if (e.key === 'Escape') return !over.hidden ? press(phase === 'play' && paused ? 'pause' : 'close') : press('exit');
      if (k === 'F' && (e.shiftKey || !$('[data-key="F"]:not(:disabled)', play))) return press('full');
      if (k === 'M') return press('sound');
      if (k === 'P') return press('pause');
      if (!over.hidden) return;
      if (k === 'R') return press('restart');
      const go = $('[data-act="next"], [data-to-board]', play);
      if (go && ['ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); return go.click(); }
      if (phase === 'setup' && e.key === 'ArrowRight') return press('start');
      const keyed = $$('[data-key]:not(:disabled)', play), hit = keyed.find(b => b.dataset.key === k) || (/^[1-9]$/.test(k) && cards[at]?.kind !== 'match' && $$('[data-key]', play).filter(b => !b.disabled || true)[k - 1]);
      if (hit && !hit.disabled) { e.preventDefault(); e.stopPropagation(); hit.focus({ preventScroll: true }); hit.click(); }
    };
    let wait = 0; const turned = () => { clearTimeout(wait); wait = setTimeout(fit, 80); };
    const before = document.activeElement, dead = ['fullscreenchange', 'webkitfullscreenchange'];
    shut = () => { round++; stop(); clearTimeout(held); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); box.remove(); removeEventListener('keydown', keys, true); removeEventListener('hashchange', shut); removeEventListener('resize', turned); document.fonts?.removeEventListener('loadingdone', turned); dead.forEach(k => document.removeEventListener(k, shape)); document.body.classList.remove('gs-open'); shut = () => {}; before?.focus?.({ preventScroll: true }); dispatchEvent(new Event('fot-game-closed')); };
    addEventListener('keydown', keys, true); addEventListener('hashchange', shut); addEventListener('resize', turned); document.fonts?.addEventListener('loadingdone', turned); dead.forEach(k => document.addEventListener(k, shape));
    document.body.append(box); document.body.classList.add('gs-open');
    if (quick?.start) begin(); else setup();
    box.focus({ preventScroll: true }); document.fonts?.ready.then(() => { if (box.isConnected) fit(); });
  }
  return { open, READY, HOW, builders, whole, sentence };
})();
