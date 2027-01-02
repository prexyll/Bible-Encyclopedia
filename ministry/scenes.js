// How each activity looks and is played (docs/children-youth-ministry/GAME-DESIGN-REVIEW.md). The rules, points and turns
// are those of the activities before the redesign. ministry/stage.js gives the frame (c) and ends a card with c.finish().
// A card answers: click(target); show(), when the time is up; and, where it needs them, scores(), turned() and waits().
var FOTScenes = globalThis.FOTScenes || (c => {
  const { play, put, fit, start, wait, stop, api, board, bump, finish, say, w, u, kind, still, sound, fill, icon } = c;
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const again = (b, name) => { b.classList.remove(name); void b.offsetWidth; b.classList.add(name); };
  const shuffled = list => FOTGames.pick(list, list.length);
  const go = (attr, text, alt = '', key = '') => `<button type="button" class="gs-go ${alt}" ${attr}${key ? ` data-key="${key}"` : ''}>${text}</button>`;
  // The words of an answer: each has its own colour, letter and place, so nothing depends on colour alone.
  const tile = (text, i, attr, cls = '', key = LETTERS[i], sign = key) => `<button type="button" class="gs-tile c${i % 4} ${cls}" ${attr} data-key="${key}"><kbd>${sign}</kbd><span data-fit>${text}</span></button>`;

  // ---------- The frames of the question games ----------
  const spines = (names, look) => `<div class="gs-shelf ${look}" translate="no"><i></i>${names.map((x, i) => x === null ? '<span class="gs-spine open" data-open data-fit>?</span>' : `<span class="gs-spine b${i}" data-fit>${esc(x)}</span>`).join('')}<i></i></div>`;
  const ask = (m, html = m.ask, cls = '') => {
    // Words that stop where the answer begins get a dotted end: the answer completes the sentence.
    const open = !['truefalse', 'facts'].includes(m.look) && /[\p{L}\d,;’']$/u.test(html) ? ' …' : '';
    return `<div class="gs-ask ${cls}" data-fit><p>${html}${open}</p></div>`;
  };
  const label = text => text ? `<p class="gs-label">${text}</p>` : '';
  const TREE = '<svg viewBox="0 0 240 110" aria-hidden="true"><path class="l" d="M60 32v22h120V32M120 54v18M50 100V72h140v28"/><circle cx="60" cy="18" r="14"/><circle cx="180" cy="18" r="14"/><circle cx="50" cy="96" r="11"/><circle cx="190" cy="96" r="11"/></svg>';
  const FRAME = {
    who: m => `${label(m.label)}<ol class="gs-clues">${m.clues.map((x, i) => `<li class="${i ? 'shut' : ''}" data-clue-card><b>${i + 1}</b><span data-fit>${i ? '' : x}</span></li>`).join('')}</ol>${m.clues.length > 1 ? `<p class="gs-more">${go('data-clue', `${icon('detective')} ${w.another}`, 'alt')}</p>` : ''}`,
    whosaid: m => `${label(m.label)}<blockquote class="gs-bubble" data-fit>${m.quote}</blockquote>`,
    reference: m => `${label(m.label)}<div class="gs-book"><blockquote data-fit>${m.quote}</blockquote></div>`,
    riddles: m => `<div class="gs-scroll"><p data-fit>${m.ask}</p></div>`,
    prophets: m => `<div class="gs-scroll sealed">${icon('prophets', 'seal')}<p data-fit>${m.ask}</p></div>`,
    detective: m => `<div class="gs-case"><b class="tab">${fill(u.case, { n: c.at + 1 })}</b><p class="story" data-fit>${m.story}</p>${ask(m)}</div>`,
    mysteries: m => `<div class="gs-box"><svg viewBox="0 0 200 120" aria-hidden="true"><path class="in" d="M40 44h120v18H40z"/><path class="glow" d="M60 50L40 4h120l-20 46z"/><path class="base" d="M30 54h140v58H30z"/><path class="band" d="M92 54h16v58H92z"/><path class="lid" d="M24 34h152v22H24z"/></svg>${ask(m)}</div>`,
    verse: m => `${label(m.note)}<div class="gs-ask" data-fit><p>${m.before}<b class="gs-gap" data-open>?</b>${m.after}</p></div>`,
    books: m => `${label(m.label)}${spines(m.shelf, '')}`,
    categories: m => `${label(m.label)}${spines(m.shelf, 'single')}`,
    places: m => `<div class="gs-post">${icon('places', 'gs-big')}${ask(m)}</div>`,
    family: m => `<div class="gs-tree"><div class="t">${TREE}<b data-open data-fit>?</b></div>${ask(m)}</div>`,
    kings: m => `<div class="gs-throne">${icon('kings', 'gs-big')}${ask(m)}</div>`,
    rightly: m => `<div class="gs-calm"><p class="gs-passage">${icon('lessons')} ${u.passage} <b>${m.passage}</b></p>${ask(m)}</div>`,
    salvation: m => `<div class="gs-road" aria-hidden="true">${c.cards.map((_, i) => `<i class="${i < c.at ? 'was' : i === c.at ? 'is' : ''}"></i>`).join('')}</div>${ask(m)}`,
    apologetics: m => `<div class="gs-asks">${icon('who', 'gs-big')}${ask(m, m.ask, 'gs-bubble')}</div>`,
  };
  // Two answers that are always the same two: very large, side by side.
  const TWO = { truefalse: ['✓', '✗', 'T', 'F'], facts: ['✓', '✗', 'A', 'B'] };

  // One question with its answers. Used by most games, and inside the board and the climb.
  function choice(m, { who = c.now(), point = api.point, side = '', top = '', buttons, after } = {}) {
    const two = TWO[m.look], frame = FRAME[m.look];
    let over = false, seen = 1;
    const tiles = m.choices.map((x, i) => tile(esc(x), i, `data-pick="${i}"`, two ? `two${i}` : '', two ? two[i + 2] : LETTERS[i], two ? two[i] : LETTERS[i])).join('');
    put(`<div class="gs-q l-${m.look} n${m.choices.length}">${side}<div class="gs-body">${label(top)}<div class="gs-frame">${frame ? frame(m) : ask(m)}</div><div class="gs-tiles">${tiles}</div><div data-after></div></div></div>`);
    start();
    const turnClues = () => $$('[data-clue-card]', play).forEach((li, i) => { if (i < seen && li.classList.contains('shut')) { li.classList.remove('shut'); li.classList.add('gs-turned'); $('span', li).innerHTML = m.clues[i]; } });
    const end = chosen => {
      over = true;
      const right = chosen < 0 ? undefined : chosen === m.correct, answer = esc(m.choices[m.correct]);
      if (right) point();
      $$('[data-pick]', play).forEach(b => { const i = +b.dataset.pick, k = $('kbd', b); b.disabled = true; b.classList.add(i === m.correct ? 'right' : i === chosen ? 'wrong' : 'other'); if (i === m.correct || i === chosen) k.textContent = i === m.correct ? '✓' : '✗'; else if (two) k.textContent = ''; });
      const open = $('[data-open]', play); if (open) { open.innerHTML = answer; open.classList.add('gs-filled'); }
      $('.gs-box', play)?.classList.add('opened'); $('.gs-scroll', play)?.classList.add('opened');
      if (m.clues) { $('.gs-more', play)?.remove(); seen = m.clues.length; turnClues(); if (m.portrait) $('.gs-frame', play).insertAdjacentHTML('afterbegin', `<div class="gs-portrait">${m.portrait}</div>`); }
      finish(right, `${m.truth ? `<b>${m.truth}</b> ` : right ? '' : `${u.answerIs} <b>${answer}</b>. `}${m.why}`, { who, buttons });
      after?.(right);
    };
    return {
      click: t => {
        if (over) return;
        if (t.closest('[data-clue]')) { seen++; sound.tap(); if (seen >= m.clues.length) $('.gs-more', play).remove(); turnClues(); return fit(); }
        const b = t.closest('[data-pick]'); if (b) end(+b.dataset.pick);
      },
      show: () => { if (!over) end(-1); },
    };
  }

  // The mountain of the Climbing Challenge: one camp for each question a team gets.
  const camps = () => { const n = Math.ceil(c.cards.length / c.teams); return Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return [40 + 150 * k + (i % 2 ? 26 : -8) * (k < 1 ? 1 : 0), 372 - 318 * k]; }); };
  // A score that the teacher has put higher than the mountain stays at the top.
  const climber = (n, i, path) => { const [x, y] = path[Math.min(path.length - 1, n)]; return `transform:translate(${x + (c.teams > 1 ? (i - (c.teams - 1) / 2) * 20 : 0)}px,${y - 14}px)`; };
  const climb = () => {
    const path = camps(), steps = path.length - 1, line = path.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(0)} ${y.toFixed(0)}`).join('');
    return `<svg class="gs-climb" viewBox="0 0 300 400" role="img" aria-label="${esc(c.score.map((n, i) => fill(u.campsOf, { x: c.team(i), n, of: steps })).join('. '))}"><path class="m1" d="M-10 400L120 150l50 60 40-170 110 360z"/><path class="m2" d="M-10 400L90 250l60 50 60-120 110 220z"/><path class="m3" d="M190 100l20-60 26 78-20-12-14 14z"/><path class="way" d="${line}"/>${path.map(([x, y], i) => i ? `<circle class="camp${i === steps ? ' top' : ''}" cx="${x}" cy="${y}" r="${i === steps ? 11 : 6}"/>` : '').join('')}<path class="flag" d="M190 54V22l26 8-26 9"/>${c.score.map((n, i) => `<g class="who" style="${climber(n, i, path)};--team:${c.color(i)}"><path d="M0 14C-14-2-11-16 0-16S14-2 0 14z"/><circle cy="-4" r="4.500"/></g>`).join('')}</svg>`;
  };
  const climbOn = () => { const path = camps(); $$('.gs-climb .who', play).forEach((g, i) => { g.setAttribute('style', `${climber(c.score[i], i, path)};--team:${c.color(i)}`); }); };

  // ---------- Pieces in their order: a verse, events on a road, stops of a journey ----------
  function order(m) {
    let next = 0, clean = true, over = false; const pieces = shuffled(m.pieces), road = m.look !== 'scramble';
    const slots = () => m.pieces.map((x, i) => `<li class="${i < next ? 'in' : i === next ? 'here' : ''}">${road ? `<i>${i + 1}</i>` : ''}<span data-fit>${i < next ? esc(x) : road ? '' : `<b>${i + 1}</b>`}</span></li>`).join('');
    put(`<div class="gs-order l-${m.look}">${label(m.title ? `<b>${m.title}</b> · ${m.label}` : m.label)}<ol data-slots style="--n:${m.pieces.length}">${slots()}</ol><div class="gs-pieces">${pieces.map((x, i) => `<button type="button" class="gs-piece c${i % 4}" data-piece data-key="${LETTERS[i]}"><kbd>${LETTERS[i]}</kbd><span data-fit>${esc(x)}</span></button>`).join('')}</div><div data-after></div></div>`);
    start();
    const end = right => {
      over = true; next = m.pieces.length; const list = $('[data-slots]', play); list.innerHTML = slots(); list.classList.add('done'); $('.gs-pieces', play).remove();
      finish(right, right ? m.why : `${w.ordered} ${m.why}`);
    };
    return {
      click: t => {
        const b = t.closest('[data-piece]'); if (!b || over) return;
        // Compared by words, not by place: two pieces of a verse may read the same.
        if ($('span', b).textContent !== m.pieces[next]) { clean = false; again(b, 'gs-no'); sound.wrong(); return say(w.notThat); }
        const from = b.getBoundingClientRect(); b.remove(); next++; $('[data-slots]', play).innerHTML = slots(); sound.tap(); say('');
        if (next === m.pieces.length) { if (clean) api.point(); return end(clean); }
        fit(); // before the piece moves
        const to = $('span', $('[data-slots]', play).children[next - 1]), r = to.getBoundingClientRect();
        if (!still() && to.animate) to.animate([{ transform: `translate(${from.left - r.left}px,${from.top - r.top}px)`, opacity: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'ease-out' });
      },
      show: () => { if (!over) end(); },
    };
  }

  // ---------- Two that belong together. Each try is one turn. ----------
  function match(m) {
    const mixed = () => shuffled(m.pairs.map((_, i) => i)), pictured = !!m.pairs[0][0].file; let first = null, found = 0, over = false; const linked = [];
    const face = x => x.file ? `<img src="ministry/art/${esc(x.file)}" alt="${esc(x.word)}" data-picture-card draggable="false">` : `<span data-fit>${esc(x)}</span>`;
    const row = side => mixed().map((x, n) => `<button type="button" class="gs-card s${side}${m.pairs[x][side].file ? ' pic' : ''}" data-side="${side}" data-pair="${x}" data-key="${side ? LETTERS[n] : n + 1}" aria-pressed="false"><kbd>${side ? LETTERS[n] : n + 1}</kbd>${face(m.pairs[x][side])}</button>`).join('');
    const heads = m.look === 'prophecy' ? [u.promise, u.fulfilled] : null;
    // Promise and Fulfilment: an arch joins each pair that was found.
    const links = () => {
      const svg = $('.gs-links', play); if (!svg) return; const o = svg.getBoundingClientRect();
      svg.innerHTML = linked.map(([a, b]) => { const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(), x1 = p.right - o.left, x2 = q.left - o.left, y1 = p.top + p.height / 2 - o.top, y2 = q.top + q.height / 2 - o.top; return `<path d="M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}"/>`; }).join('');
    };
    put(`<div class="gs-match ${pictured ? 'pics' : 'words'} l-${m.look}" style="--n:${m.pairs.length};--a:${m.pairs.length > 4 ? 3 : m.pairs.length};--b:${m.pairs.length % 2 ? 3 : m.pairs.length > 4 ? 3 : 2}">${label(pictured ? w.pairPicture : m.label || w.pair)}<div class="gs-row">${heads ? `<h3>${heads[0]}</h3>` : ''}${row(0)}</div>${heads ? '<svg class="gs-links" aria-hidden="true"></svg>' : ''}<div class="gs-row">${heads ? `<h3>${heads[1]}</h3>` : ''}${row(1)}</div><div data-after></div></div>`, { redraw: links });
    start();
    const end = done => {
      over = true; if (!done) $$('button.gs-card', play).forEach(b => { b.disabled = true; });
      // Words: at the end each pair stands together, with its verse.
      if (m.refs) $('.gs-match', play).outerHTML = `<div class="gs-match"><ul class="gs-pairs">${m.pairs.map(([a, b], i) => `<li data-fit><b>${esc(a)}</b> <span>${esc(b)}</span> <small>${m.refs[i]}</small></li>`).join('')}</ul><div data-after></div></div>`;
      finish(done ? true : undefined, `${m.why}`, { head: done ? `✓ ${u.allMatched}` : undefined, counted: false });
    };
    return {
      click: t => {
        const b = t.closest('[data-side]'); if (!b || b.disabled || over) return;
        if (b.dataset.side === '0') { first = b; $$('[data-side="0"]', play).forEach(x => x.setAttribute('aria-pressed', x === b)); sound.tap(); return say(''); }
        if (!first) { $$('[data-side="0"]:not(:disabled)', play).forEach(x => again(x, 'gs-hint')); return say(pictured ? w.pairPicture : m.label || w.pair); }
        const right = first.dataset.pair === b.dataset.pair, who = c.now(); api.tried(right);
        if (right) { found++; linked.push([first, b]); for (const x of [first, b]) { x.disabled = true; x.classList.add('found'); x.setAttribute('aria-pressed', 'false'); $('kbd', x).textContent = `✓${found}`; } first = null; api.point(); links(); }
        else again(b, 'gs-no');
        if (found === m.pairs.length) { board(); bump(who); return end(true); }
        api.pass(); board(); if (right) bump(who);
      },
      show: () => { if (!over) end(false); },
    };
  }

  // ---------- Say the verse ----------
  const verseCard = (verse, ref) => `<div class="gs-ask gs-text" data-fit data-verse-text>${esc(verse)}<small>${ref}</small></div>`;
  const said = (yes, no) => `<p class="gs-buttons">${go('data-said="1"', `✓ ${yes}`, '', 'A')}${go('data-said="0"', no, 'alt', 'B')}</p>`;
  // The answer to "did you know it?" is honest work of the class: "not yet" is not wrong, so it is never marked as a mistake.
  const spoken = (yes, text = '') => finish(yes, text || (yes ? '' : w.later), { head: yes ? `✓ ${u.correct}` : w.notYet });

  function hide(m) {
    const parts = m.verse.split(' '), gone = shuffled(parts.map((_, i) => i)); let step = 0, over = false;
    const draw = () => {
      const n = Math.ceil(parts.length * step / m.steps), out = new Set(gone.slice(0, n));
      put(`<div class="gs-hide">${label(w.say)}<div class="gs-ask gs-text" data-fit><span data-shown>${parts.map((x, i) => `<span class="${out.has(i) ? 'out' : ''}">${esc(out.has(i) ? x.replace(/[\p{L}\p{N}]/gu, '_') : x)}</span>`).join(' ')}</span><small>${m.ref}</small></div>
        <p class="gs-pips" role="img" aria-label="${fill(u.hiddenStep, { n: step, of: m.steps })}">${Array.from({ length: m.steps }, (_, i) => `<i class="${i < step ? 'on' : ''}"></i>`).join('')}</p><p class="gs-buttons">${step < m.steps ? go('data-hide', `${icon('disappear')} ${w.hide}`, '', 'A') : go('data-check', w.check, '', 'A')}</p><div data-after></div></div>`);
      $(step < m.steps ? '[data-hide]' : '[data-check]', play).focus({ preventScroll: true });
    };
    const verse = ask => put(`<div class="gs-hide">${verseCard(m.verse, m.ref)}${ask ? said(w.said, w.notYet) : ''}<div data-after></div></div>`);
    draw(); start();
    return {
      click: t => {
        if (over) return;
        if (t.closest('[data-hide]')) { step++; sound.tap(); draw(); }
        else if (t.closest('[data-check]')) { stop(); verse(true); }
        else { const b = t.closest('[data-said]'); if (!b) return; over = true; const yes = b.dataset.said === '1'; if (yes) api.point(); verse(); spoken(yes); }
      },
      show: () => { if (over) return; over = true; verse(); finish(undefined, ''); },
    };
  }

  // A card with the reference on one side and the verse on the other. In the Memory Review it shows how well it is known.
  function flash(m) {
    let over = false;
    const steps = () => { if (!m.step) return ''; const n = m.step(); return `<p class="gs-steps" role="img" aria-label="${fill(u.known, { n })}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}" style="--i:${i}"></i>`).join('')}</p>`; };
    const back = ask => put(`<div class="gs-flash back">${verseCard(m.verse, m.ref)}${steps()}${ask ? said(w.knew, w.notYet) : ''}<div data-after></div></div>`);
    put(`<div class="gs-flash">${label(w.recall)}<button type="button" class="gs-front" data-flip data-key="A"><b translate="no" data-fit>${esc(m.front)}</b><span>${icon('again')} ${w.check}</span></button>${steps()}<div data-after></div></div>`);
    start();
    return {
      click: t => {
        if (over) return;
        if (t.closest('[data-flip]')) { stop(); sound.tap(); back(true); if (!still()) $('.gs-text', play).classList.add('gs-turned'); return; }
        const b = t.closest('[data-said]'); if (!b) return;
        over = true; const yes = b.dataset.said === '1'; m.said?.(yes); if (yes) api.point(); back(); spoken(yes);
      },
      show: () => { if (over) return; over = true; back(); finish(undefined, ''); },
    };
  }

  // One word of the verse was changed. The exact verse is always what the card ends on.
  function spot(m) {
    let over = false;
    put(`<div class="gs-spot">${label(w.wrongWord)}<div class="gs-words" translate="no">${m.words.map((x, i) => `<button type="button" data-word="${i}" data-fit>${esc(i === m.at ? m.wrong : x)}</button>`).join('')}</div><p class="gs-label">${m.ref}</p><div data-after></div></div>`);
    start();
    const end = right => {
      over = true;
      $('.gs-spot', play).innerHTML = `<div class="gs-ask gs-text" data-fit data-verse-text><p>${m.words.map((x, i) => i === m.at ? `<mark>${esc(x)}</mark>` : esc(x)).join(' ')}</p><small>${m.ref}</small></div><div data-after></div>`;
      finish(right, `<s>${esc(m.wrong)}</s> → <b>${esc(m.words[m.at])}</b>`);
    };
    return { click: t => { const b = t.closest('[data-word]'); if (!b || over) return; const right = +b.dataset.word === m.at; if (right) api.point(); end(right); }, show: () => { if (!over) end(); } };
  }

  // Bibles up … find! The clock starts with the reference, and the first team to find it gets the point.
  function drill(m) {
    let phase = 0;
    const teams = c.teams > 1;
    put(`<div class="gs-drill">${icon('drill', 'gs-big')}<h2>${u.biblesUp}</h2><p>${u.ready}</p><p class="gs-buttons">${go('data-go', `${icon('play')} ${u.go}`, 'big', 'A')}</p><div data-after></div></div>`); wait();
    const find = () => { phase = 1; put(`<div class="gs-drill">${label(`${w.find}${m.hint ? ` (${m.hint})` : ''}`)}<h2 class="ref" translate="no" data-fit>${esc(m.name)}</h2><p class="gs-buttons">${go('data-check', w.check, '', 'A')}</p><div data-after></div></div>`); start(); };
    const check = ask => {
      phase = 2; stop();
      put(`<div class="gs-drill">${verseCard(m.verse, m.ref)}${!ask ? '' : `${label(teams ? w.first : '')}<p class="gs-buttons">${teams ? c.names.slice(0, c.teams).map((n, i) => `<button type="button" class="gs-go gs-pickteam" data-team="${i}" data-key="${i + 1}" style="--team:${c.color(i)}">${esc(n)}</button>`).join('') : go('data-team="0"', `✓ ${w.found}`, '', 'A')}${go('data-team="-1"', teams ? w.nobody : w.notYet, 'alt', teams ? '0' : 'B')}</p>`}<div data-after></div></div>`);
    };
    const end = who => {
      phase = 3; check(); phase = 3;
      if (who >= 0) api.point(who);
      for (let i = 0; i < c.teams; i++) api.mark(i === who, i);
      finish(who >= 0, who >= 0 ? '' : w.later, { head: who < 0 ? w.notYet : teams ? `✓ ${esc(c.names[who])}` : `✓ ${u.correct}`, counted: false }); if (who >= 0) { sound.right(); bump(who); }
    };
    return {
      click: t => { if (phase === 0 && t.closest('[data-go]')) return find(); if (phase === 1 && t.closest('[data-check]')) return check(true); const b = phase === 2 && t.closest('[data-team]'); if (b) end(+b.dataset.team); },
      show: () => { if (phase === 1) { check(true); say(w.timeUp); } }, waits: () => phase !== 1,
    };
  }

  // ---------- A card the class acts, draws, explains or talks about ----------
  function reveal(m) {
    const at = ['charades', 'drawing', 'taboo'].indexOf(m.look); let phase = m.hidden ? 0 : 2, over = false, notes = false;
    const card = extra => `<div class="gs-prompt" data-fit><p>${m.ask}</p>${m.avoid ? `<div class="gs-avoid"><small>${m.label}:</small>${m.avoid.map(x => `<span>✗ ${x}</span>`).join('')}</div>` : ''}${extra || ''}</div>`;
    const cover = () => { phase = 0; put(`<div class="gs-cover">${icon(m.look, 'gs-big')}<h2>${u.cover[at]}</h2><p>${u.others}</p><p class="gs-buttons">${go('data-look', u.seeCard, 'big', 'A')}</p><div data-after></div></div>`); wait(); };
    const secret = () => { phase = 1; put(`<div class="gs-secretcard">${card()}${m.hint ? `<p class="gs-rule">${m.hint}</p>` : ''}<p class="gs-buttons">${go('data-start', `${icon('play')} ${u.hideCard}`, '', 'A')}</p><div data-after></div></div>`); };
    const act = first => {
      phase = 2;
      put(`<div class="gs-act">${icon(m.look, 'gs-big')}<h2>${u.nowAct[at] || u.guess}</h2>${u.nowAct[at] ? `<p>${u.guess}</p>` : ''}<p class="gs-buttons">${go('data-said="1"', `✓ ${w.guessed}`, '', 'A')}${go('data-said="0"', w.notDone, 'alt', 'B')}${go('data-look', u.lookAgain, 'alt', 'C')}</p><div data-after></div></div>`);
      if (first) start();
    };
    const open = () => {
      const number = m.look === 'treasure' ? `<b class="gs-number">${fill(u.clueN, { n: c.at + 1 })}</b>` : '';
      put(`<div class="gs-talk l-${m.look}">${number}${card(m.hint ? `<small>${m.hint}</small>` : '')}${notes ? `<div class="gs-notes" data-text data-fit><strong>${w.notes}:</strong> ${m.notes}</div>` : ''}<p class="gs-buttons">${over ? '' : `${go('data-said="1"', `✓ ${w.talked}`, '', 'A')}${go('data-said="0"', w.notDone, 'alt', 'B')}${m.notes && !notes ? go('data-notes', w.showNotes, 'alt', 'C') : ''}`}</p><div data-after></div></div>`);
    };
    const end = yes => {
      over = true; if (yes) api.point();
      if (m.hidden) put(`<div class="gs-act">${card()}<div data-after></div></div>`); else { notes = false; open(); }
      const head = yes === undefined ? undefined : m.hidden ? (yes ? `✓ ${w.guessed}` : w.notDone) : yes ? `✓ ${w.talked}` : w.notDone;
      finish(yes, m.notes ? `<span data-text>${m.notes}</span>` : '', { head });
    };
    let begun = false;
    if (m.hidden) cover(); else { open(); start(); }
    return {
      click: t => {
        if (over) return;
        if (t.closest('[data-look]')) return secret();
        if (t.closest('[data-start]')) { act(!begun); begun = true; return; }
        if (t.closest('[data-notes]')) { notes = true; return open(); }
        const b = t.closest('[data-said]'); if (b) end(b.dataset.said === '1');
      },
      // Talking and practising has no wrong end: the time only says that it is up.
      show: () => { if (over) return; if (m.hidden) end(); else sound.end(); }, waits: () => m.hidden && !begun,
    };
  }

  // ---------- Puzzles ----------
  // The largest square cells with which the whole grid is on the screen, beside or above its words.
  const cells = (cols, rows, wideShare, highShare, most = 90) => () => {
    const g = $('[data-cells]', play), W = play.clientWidth - 20, H = play.clientHeight - 20, wide = innerWidth >= innerHeight;
    if (g) g.style.setProperty('--s', `${Math.min(most, Math.max(14, Math.floor(Math.min(W * (wide ? wideShare : 1) / cols, H * (wide ? 0.98 : highShare) / rows))))}px`);
  };

  function search(m) {
    const made = FOTMore.wordsearch(m.list), size = made.grid.length, found = new Set(); let first = null, over = false;
    const words = () => made.words.map((x, i) => `<li class="${found.has(i) ? 'in' : ''} h${i % 4}">${esc(x.text)}</li>`).join('');
    put(`<div class="gs-search"><div class="gs-letters" data-cells style="--cols:${size}" translate="no">${made.grid.flatMap((r, y) => r.map((x, n) => `<button type="button" data-at="${y},${n}" aria-pressed="false">${esc(x)}</button>`)).join('')}</div><div class="gs-side">${label(w.findWord)}<ul data-words data-fit>${words()}</ul><p class="gs-label" data-left>${fill(u.wordsLeft, { n: 0, of: made.words.length })}</p><div data-after></div></div></div>`, { resize: cells(size, size, 0.58, 0.68) });
    start();
    const mark = (i, at) => { found.add(i); at.forEach(([y, x]) => { const b = $(`[data-at="${y},${x}"]`, play); b.classList.add('in', `h${i % 4}`); }); $('[data-words]', play).innerHTML = words(); $('[data-left]', play).textContent = fill(u.wordsLeft, { n: found.size, of: made.words.length }); };
    const end = done => { over = true; $('[data-left]', play).remove(); finish(done ? true : undefined, '', { counted: false }); };
    return {
      click: t => {
        const b = t.closest('[data-at]'); if (!b || over) return;
        if (!first) { first = b; b.setAttribute('aria-pressed', 'true'); return sound.tap(); }
        // Any straight line that spells the word finds it: a short word can also stand inside a longer one.
        const [[y, x], [toY, toX]] = [first, b].map(z => z.dataset.at.split(',').map(Number)).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
        const line = y === toY || x === toX ? Array.from({ length: toY - y + toX - x + 1 }, (_, n) => y === toY ? [y, x + n] : [y + n, x]) : [], spelled = line.map(([r, k]) => made.grid[r][k]).join('');
        first.setAttribute('aria-pressed', 'false'); first = null;
        const i = made.words.findIndex((z, n) => !found.has(n) && z.text === spelled), who = c.now();
        if (i < 0) { again(b, 'gs-no'); return api.tried(false); }
        mark(i, line); api.tried(true); api.point();
        if (found.size === made.words.length) { board(); bump(who); return end(true); }
        api.pass(); board(); bump(who);
      },
      show: () => { if (over) return; made.words.forEach((x, i) => { if (!found.has(i)) mark(i, x.at); }); end(false); },
    };
  }

  function cross(m) {
    const made = FOTMore.crossword(m.items), at = new Map(), numbers = new Map(), inside = new Map(); let over = false, word = made.words[0];
    for (const p of made.words) { numbers.set(`${p.y},${p.x}`, p.number); p.cells = p.letters.map((x, i) => { const k = `${p.y + (p.down ? i : 0)},${p.x + (p.down ? 0 : i)}`; at.set(k, x); inside.set(k, [...(inside.get(k) || []), p]); return k; }); }
    const clues = down => `<h3>${down ? w.down : w.across}</h3><ul>${made.words.map((p, i) => p.down === down ? `<li data-clue-of="${i}"><b>${p.number}.</b> ${esc(p.clue)} (${p.letters.length})</li>` : '').join('')}</ul>`;
    // The letters are measured with every clue above the grid at once, one over the other, so no clue pushes the game off a small screen.
    const size = cells(made.cols, made.rows, 0.54, 0.6, 64), line = p => `<b>${p.number} ${p.down ? w.down : w.across}</b> ${esc(p.clue)} (${p.letters.length}) ${icon('next')}`;
    const write = html => { const now = $('[data-now]', play); if (now) now.innerHTML = html; }, every = `<span style="display:grid">${made.words.map(p => `<span style="grid-area:1/1">${line(p)}</span>`).join('')}</span>`;
    put(`<div class="gs-cross"><button type="button" class="gs-now" data-now></button><div class="gs-letters" data-cells style="--cols:${made.cols}" translate="no">${Array.from({ length: made.rows * made.cols }, (_, n) => { const k = `${Math.floor(n / made.cols)},${n % made.cols}`; return at.has(k) ? `<span><small>${numbers.get(k) || ''}</small><input data-cell="${k}" maxlength="1" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${inside.get(k).map(p => `${p.number} ${p.down ? w.down : w.across}`).join(', ')}"></span>` : '<span></span>'; }).join('')}</div>
      <div class="gs-side"><div class="gs-clue-list" data-fit>${clues(false)}${clues(true)}</div><p class="gs-buttons">${go('data-check', `✓ ${w.checkIt}`)}</p><div data-after></div></div></div>`, { resize: () => { size(); write(every); }, redraw: () => write(line(word)) });
    start();
    const inputs = $$('[data-cell]', play), cell = k => $(`[data-cell="${k}"]`, play);
    const lead = p => { word = p; inputs.forEach(x => x.classList.toggle('on', p.cells.includes(x.dataset.cell))); $$('[data-clue-of]', play).forEach(x => x.classList.toggle('on', made.words[x.dataset.clueOf] === p)); write(line(p)); };
    lead(word);
    const root = $('.gs-cross', play), all = () => inputs.filter(x => x.value.toUpperCase() !== at.get(x.dataset.cell));
    root.addEventListener('focusin', e => { const k = e.target.dataset?.cell; if (!k || over) return; e.target.select(); const some = inside.get(k); lead(some.includes(word) ? word : some[0]); });
    // A second tap on a letter that belongs to two words changes the direction.
    root.addEventListener('pointerdown', e => { const k = e.target.dataset?.cell; if (k && e.target === document.activeElement) { const some = inside.get(k); if (some.length > 1) lead(some.find(p => p !== word)); } });
    root.addEventListener('keydown', e => { const k = e.target.dataset?.cell; if (!k) return; const i = word.cells.indexOf(k), [y, x] = k.split(',').map(Number), to = { ArrowRight: `${y},${x + 1}`, ArrowLeft: `${y},${x - 1}`, ArrowDown: `${y + 1},${x}`, ArrowUp: `${y - 1},${x}` }[e.key]; if (to && cell(to)) { e.preventDefault(); cell(to).focus(); } else if (e.key === 'Backspace' && !e.target.value && i > 0) { e.preventDefault(); const b = cell(word.cells[i - 1]); b.value = ''; b.focus(); } });
    const end = right => { over = true; inputs.forEach(x => { x.value = at.get(x.dataset.cell); x.readOnly = true; x.removeAttribute('aria-invalid'); x.classList.remove('on'); x.classList.add('in'); }); $('[data-now]', play).remove(); $('.gs-side .gs-buttons', play).remove(); document.activeElement?.blur?.(); finish(right, right ? '' : w.ordered); };
    return {
      // After a letter, the next open place of the same word is ready.
      input: x => { if (!x.dataset.cell || over) return; x.removeAttribute('aria-invalid'); const next = word.cells.slice(word.cells.indexOf(x.dataset.cell) + 1).map(cell).find(z => !z.value); if (x.value && next) next.focus(); },
      click: t => {
        const one = t.closest('[data-clue-of]') || (t.closest('[data-now]') && { dataset: { clueOf: (made.words.indexOf(word) + 1) % made.words.length } }); if (one && !over) { const p = made.words[one.dataset.clueOf]; lead(p); return (p.cells.map(cell).find(x => !x.value) || cell(p.cells[0])).focus(); }
        if (!t.closest('[data-check]') || over) return;
        const wrong = all(); if (!wrong.length) { api.point(); return end(true); }
        inputs.forEach(x => x.setAttribute('aria-invalid', wrong.includes(x))); wrong.forEach(x => { x.value = ''; }); sound.wrong(); say(w.notThat); $('[data-now]', play).innerHTML = `<b>${w.notThat}</b>`;
      },
      show: () => { if (!over) end(); },
    };
  }

  // The leader reads the clue on the left; the card is on the right.
  function bingo(m) {
    const card = FOTGames.pick(m.terms, m.side ** 2), side = m.side, calls = shuffled(card), marked = new Set(), pictured = !!card[0].file, all = [...Array(side).keys()]; let call = 0, over = false;
    const lines = [...all.flatMap(i => [all.map(j => i * side + j), all.map(j => j * side + i)]), all.map(i => i * side + i), all.map(i => i * side + side - 1 - i)];
    const now = () => calls[call % calls.length], longest = Math.max(...card.map(x => Math.max(...x.word.split(/[\s-]/).map(y => y.length))));
    // Pictures have square places. Words have wide ones, with letters as large as the longest word allows.
    const resize = () => {
      const g = $('[data-cells]', play), wide = innerWidth >= innerHeight, W = Math.min(230, (play.clientWidth - 30) * (wide ? 0.68 : 1) / side), H = Math.min(230, (play.clientHeight - 30) * (wide ? 0.98 : 0.58) / side);
      const w1 = pictured ? Math.min(W, H) : W, h1 = pictured ? w1 : Math.min(H, W * 0.8);
      if (g) g.style.cssText += `;--s:${Math.floor(w1)}px;--r:${Math.floor(h1)}px;--f:${Math.min(h1 * 0.3, (w1 * 0.96 - 4) / (longest * 0.58)).toFixed(1)}px`;
    };
    put(`<div class="gs-bingo ${pictured ? 'pics' : ''}"><div class="gs-side"><p class="gs-label">${u.called}</p><div class="gs-call" data-call data-fit></div><p class="gs-label">${pictured ? w.bingoPicture || w.bingoNote : w.bingoNote}</p><p class="gs-buttons">${go('data-next-clue', `${w.nextClue} ${icon('next')}`, 'alt')}</p><div data-after></div></div><div class="gs-letters" data-cells style="--cols:${side}">${card.map((x, i) => `<button type="button" data-bingo="${i}" aria-pressed="false">${x.file ? `<img src="ministry/art/${esc(x.file)}" alt="${esc(x.word)}" data-picture-card draggable="false">` : `<span data-fit>${esc(x.word)}</span>`}</button>`).join('')}</div></div>`, { resize });
    // A clue whose word is already marked is passed over.
    const clue = () => { while (marked.has(card.indexOf(now()))) call++; $('[data-call]', play).textContent = now().meaning; fit(); };
    clue(); start();
    const end = done => { over = true; $('[data-next-clue]', play)?.closest('p').remove(); finish(done ? true : undefined, '', { head: done ? w.bingoWin : undefined, counted: false }); };
    return {
      click: t => {
        if (over) return;
        if (t.closest('[data-next-clue]')) { call++; sound.tap(); return clue(); }
        const b = t.closest('[data-bingo]'); if (!b || b.getAttribute('aria-pressed') === 'true') return; const i = +b.dataset.bingo, who = c.now();
        if (card[i] !== now()) { again(b, 'gs-no'); return api.tried(false); }
        marked.add(i); b.classList.add('in'); b.setAttribute('aria-pressed', 'true'); api.tried(true);
        const line = lines.find(l => l.every(n => marked.has(n)));
        if (line) { api.point(); line.forEach(n => $(`[data-bingo="${n}"]`, play).classList.add('line')); board(); bump(who); return end(true); }
        api.pass(); board(); call++; clue();
      },
      show: () => { if (!over) end(false); },
    };
  }

  // A = 1. Each letter has its number under it, and lights up when it is solved.
  function secret(m) {
    const plain = x => /\p{L}/u.test(x) ? x.toUpperCase().normalize('NFD')[0] : '', number = x => { const n = plain(x) ? plain(x).charCodeAt(0) - 64 : 0; return n > 0 && n < 27 ? n : 0; };
    const used = [...m.verse].filter(number).map(plain), order = [...new Set(used)].sort((a, b) => used.filter(x => x === b).length - used.filter(x => x === a).length), shown = new Set(order.slice(0, 3)); let phase = 0; // the most used letters are given first
    const code = () => m.verse.split(' ').map(x => `<span class="wd">${[...x].map(z => number(z) ? `<i class="${shown.has(plain(z)) ? 'on' : ''}"><b>${shown.has(plain(z)) ? esc(z) : ''}</b><small>${number(z)}</small></i>` : `<em>${esc(z)}</em>`).join('')}</span>`).join(' ');
    put(`<div class="gs-secret">${label(w.code)}<div class="gs-code" data-code translate="no">${code()}</div><p class="gs-buttons">${go('data-letter', `${icon('secret')} ${w.giveLetter}`, 'alt', 'A')}${go('data-flip', w.check, '', 'B')}</p><div data-after></div></div>`); start();
    const open = ask => { stop(); put(`<div class="gs-secret">${verseCard(m.verse, m.ref)}${ask ? said(w.secretDone, w.notDone) : ''}<div data-after></div></div>`); };
    return {
      click: t => {
        if (phase === 0 && t.closest('[data-letter]')) { const next = order.find(x => !shown.has(x)); if (!next) return; shown.add(next); sound.tap(); $('[data-code]', play).innerHTML = code(); if (shown.size === order.length) $('[data-letter]', play).disabled = true; return fit(); }
        if (phase === 0 && t.closest('[data-flip]')) { phase = 1; return open(true); }
        const b = phase === 1 && t.closest('[data-said]'); if (!b) return;
        phase = 2; const yes = b.dataset.said === '1'; if (yes) api.point(); open(); spoken(yes);
      },
      show: () => { if (phase === 2) return; phase = 2; open(); finish(undefined, ''); },
    };
  }

  // A wrong answer can be tried again, and only the right one opens the lock. A point for the first try.
  function lock(m) {
    let clean = true, over = false;
    const door = n => `<svg class="gs-door" viewBox="0 0 140 220" role="img" aria-label="${fill(u.locks, { n, of: m.of })}"><path class="wall" d="M4 216V60a66 56 0 0 1 132 0v156z"/><path class="wood" d="M16 216V64a54 46 0 0 1 108 0v152z"/><path class="line" d="M52 216V26M88 216V26"/>${Array.from({ length: m.of }, (_, i) => { const y = 200 - (i + 1) * (148 / m.of), open = i < n; return `<g class="${open ? 'open' : i === n ? 'next' : ''}" transform="translate(${i % 2 ? 97 : 43} ${y})"><path class="bow" d="${open ? 'M-9 0v-9a9 9 0 0 1 17-4' : 'M-9 0v-6a9 9 0 0 1 18 0v6'}"/><rect x="-13" y="0" width="26" height="19" rx="4"/><text y="14.500">${open ? '✓' : i + 1}</text></g>`; }).join('')}</svg>`;
    put(`<div class="gs-q gs-escape n${m.choices.length}"><div data-door>${door(m.n - 1)}</div><div class="gs-body">${label(`${w.lock} ${m.n} / ${m.of}`)}<div class="gs-frame">${ask({ look: 'escape', ask: m.ask })}</div><div class="gs-tiles">${m.choices.map((x, i) => tile(esc(x), i, `data-lock="${i}"`)).join('')}</div><div data-after></div></div></div>`); start();
    const end = right => {
      over = true; $$('[data-lock]', play).forEach((b, i) => { b.disabled = true; if (i === m.correct) { b.classList.add('right'); $('kbd', b).textContent = '✓'; } else if (!b.classList.contains('wrong')) b.classList.add('other'); });
      $('[data-door]', play).innerHTML = door(m.n); finish(right, `${w.opened} ${m.why}`, { head: right === undefined ? undefined : `✓ ${u.correct}`, counted: right && clean });
    };
    return {
      click: t => {
        const b = t.closest('[data-lock]'); if (!b || b.disabled || over) return;
        if (+b.dataset.lock !== m.correct) { if (clean) api.tried(false); else sound.wrong(); clean = false; b.disabled = true; b.classList.add('wrong'); $('kbd', b).textContent = '✗'; again(b, 'gs-no'); $('.gs-label', play).textContent = w.tryAgain; return say(w.tryAgain); }
        if (clean) api.point(); end(true);
      },
      show: () => { if (!over) end(); },
    };
  }

  // Nine questions in three columns, for 1, 2 or 3 points. The team that answers takes the points.
  function grid(m) {
    const used = new Map(), total = m.columns.reduce((n, x) => n + Math.min(3, x.length), 0); let live = null, open = false;
    const draw = () => {
      live = null; open = false; const all = used.size === total;
      put(`<div class="gs-board"><div class="gs-grid">${w.boards.map((x, i) => `<h3 class="c${i}">${icon(['trivia', 'lessons', 'who'][i])}<span data-fit>${esc(x)}</span></h3>`).join('')}${[0, 1, 2].flatMap(r => m.columns.map((x, i) => { const id = `${i},${r}`, was = used.get(id); return `<button type="button" class="gs-cell c${i}" data-cell="${id}" data-key="${r * 3 + i + 1}" ${was !== undefined || !x[r] ? 'disabled' : ''}>${was === undefined ? `<b>${r + 1}</b><small>${r ? w.points : w.point}</small>` : `<i style="--team:${was < 0 ? 'var(--mut)' : c.color(was)}">${was < 0 ? '–' : '✓'}</i>`}</button>`; })).join('')}</div><div data-after>${all ? go('data-act="next"', `${u.results} ${icon('next')}`) : `<p class="gs-label">${c.teams > 1 ? `<b style="--team:${c.color(c.now())}" class="gs-chip">${esc(c.names[c.now()])}</b> ` : ''}${u.chooseQ}</p>`}</div></div>`);
      board(); wait();
    };
    draw();
    return {
      click: t => {
        const x = !open && t.closest('[data-cell]');
        if (x) {
          const id = x.dataset.cell, [i, r] = id.split(',').map(Number), who = c.now(); open = true; sound.tap();
          live = choice(m.columns[i][r], { who, top: `${esc(w.boards[i])} · ${r + 1} ${r ? w.points : w.point}`, point: () => { for (let n = 0; n <= r; n++) api.point(who); }, after: right => used.set(id, right ? who : -1), buttons: go('data-to-board', `${u.toBoard} ${icon('next')}`) });
          return;
        }
        if (t.closest('[data-to-board]')) { api.pass(); draw(); if (used.size < total) c.banner(); return; }
        live?.click(t);
      },
      show: () => live?.show(), waits: () => !open, turned: () => { if (!open) draw(); },
    };
  }

  return {
    choice: m => kind !== 'progressive' ? choice(m) : { ...choice(m, { side: climb(), top: u.camps[Math.min(2, Math.floor(c.at * 3 / c.cards.length))], after: () => setTimeout(climbOn, 30) }), scores: climbOn },
    order, match, hide, flash, spot, drill, reveal, search, cross, bingo, secret, lock, board: grid,
  };
});
