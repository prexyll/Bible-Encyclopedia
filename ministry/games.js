// The ministry's activity engines (docs/children-youth-ministry/PROPOSAL.md, stage 1): Trivia, True or False and
// Complete the Verse, all made from the quiz questions and memory verses the lessons already have. Loaded only when the
// activities open. No artwork, no timer, no names, nothing stored. A score is only a score.
var FOTGames = globalThis.FOTGames || (() => {
  const WORDS = {
    en: { failed: 'The Bible text could not be loaded. Check the connection, then try again.', trivia: 'Bible Trivia', truefalse: 'True or False', verse: 'Complete the Verse', note: 'Questions from the Level 1 lessons for this age group.', one: 'One player or one group', two: 'Two teams take turns', team: 'Team', turn: 'Turn of team', yes: 'True', no: 'False', answer: 'The answer given is', missing: 'Which word is missing?', next: 'Next', score: 'Score', done: 'Well played! Read the verses again and try once more.', again: 'Play again', back: 'Choose another activity', right: 'Correct.', wrong: 'Not yet. The right answer is marked.', question: 'Question' },
    tl: { failed: 'Hindi ma-load ang teksto ng Biblia. Tingnan ang koneksyon at subukan muli.', trivia: 'Tanong sa Biblia', truefalse: 'Tama o Mali', verse: 'Buuin ang Talata', note: 'Mga tanong mula sa mga aralin sa Antas 1 para sa edad na ito.', one: 'Isang manlalaro o isang grupo', two: 'Dalawang koponan na halinhinan', team: 'Koponan', turn: 'Pagkakataon ng koponan', yes: 'Tama', no: 'Mali', answer: 'Ang ibinigay na sagot ay', missing: 'Aling salita ang nawawala?', next: 'Susunod', score: 'Iskor', done: 'Mahusay! Basahin muli ang mga talata at subukan ulit.', again: 'Maglaro muli', back: 'Pumili ng ibang gawain', right: 'Tama.', wrong: 'Hindi pa. Minarkahan ang tamang sagot.', question: 'Tanong' },
    ceb: { failed: 'Dili ma-load ang teksto sa Biblia. Susiha ang koneksyon ug sulayi pag-usab.', trivia: 'Pangutana sa Biblia', truefalse: 'Tinuod o Sayop', verse: 'Kompletoha ang Bersikulo', note: 'Mga pangutana gikan sa mga leksiyon sa Ang-ang 1 alang niining edara.', one: 'Usa ka magdudula o usa ka grupo', two: 'Duha ka team nga magpulipuli', team: 'Team', turn: 'Turno sa team', yes: 'Tinuod', no: 'Sayop', answer: 'Ang gihatag nga tubag', missing: 'Unsang pulong ang kulang?', next: 'Sunod', score: 'Puntos', done: 'Maayo! Basaha pag-usab ang mga bersikulo ug sulayi og usab.', again: 'Dula pag-usab', back: 'Pili og laing kalingawan', right: 'Husto.', wrong: 'Dili pa. Gimarkahan ang hustong tubag.', question: 'Pangutana' },
  };
  const ROUND = 10;
  const shuffle = list => list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const plain = s => String(s).replace(/\s*\[[^\]]+\]/g, '').trim() || String(s).replace(/[[\]]/g, '');

  // Each card: what is asked (HTML), the choices (text), which is right, and what is shown after (HTML).
  const fromQuiz = (quiz, kind, w, rich) => shuffle(quiz).map(q => {
    if (kind === 'trivia') return { ask: rich(q.q), choices: q.choices.map(plain), correct: q.correct, why: rich(q.why) };
    const shownAt = Math.random() < 0.5 ? q.correct : shuffle(q.choices.map((_, i) => i).filter(i => i !== q.correct))[0];
    return { ask: `${rich(q.q)}<br><strong>${w.answer}: ${esc(plain(q.choices[shownAt]))}</strong>`, choices: [w.yes, w.no], correct: shownAt === q.correct ? 0 : 1,
      why: `${esc(plain(q.choices[q.correct]))}. ${rich(q.why)}` };
  });
  const WORD = /\p{L}[\p{L}’'-]{2,}\p{L}/gu;
  async function fromVerses(refs, lang, rich) {
    const all = [];
    for (const ref of refs) for (const r of refList(ref)) all.push({ ref, text: (await verses(r, LANG_ED[lang], 6)).map(x => x.t).join(' ') });
    const words = [...new Set(all.flatMap(v => v.text.match(WORD) || []).filter(x => x.length > 3).map(x => x.toLowerCase()))];
    return shuffle(all).flatMap(({ ref, text }) => {
      const found = shuffle([...text.matchAll(WORD)].filter(m => m[0].length > 3))[0];
      if (!found) return [];
      const word = found[0], others = shuffle(words.filter(x => x !== word.toLowerCase())).slice(0, 2);
      // The other choices take the capital of the missing word, so that the capital does not give it away.
      const like = x => word[0] === word[0].toUpperCase() ? x[0].toUpperCase() + x.slice(1) : x;
      const choices = shuffle([word, ...others.map(like)]);
      return [{ ask: `${esc(text.slice(0, found.index))}<strong>_____</strong>${esc(text.slice(found.index + word.length))}`, choices, correct: choices.indexOf(word), why: `${esc(text)} ${rich(`[${ref}]`)}` }];
    });
  }

  function start(box, { lang, quiz, memory, rich }) {
    const w = WORDS[lang];
    let teams = 1, round = 0;
    const menu = () => {
      round++;
      box.innerHTML = `<p class="hint">${w.note}</p>
        <fieldset class="card"><legend class="sr-only">${w.team}</legend>${[1, 2].map(n => `<p><label><input type="radio" name="teams" value="${n}"${n === teams ? ' checked' : ''}> ${n === 1 ? w.one : w.two}</label></p>`).join('')}</fieldset>
        <p>${['trivia', 'truefalse', 'verse'].map(k => `<button type="button" class="btn main" data-game="${k}">${w[k]}</button>`).join(' ')}</p><p role="alert"></p>`;
      box.onclick = e => {
        const button = e.target.closest('[data-game]');
        if (!button) return;
        teams = +$('input[name=teams]:checked', box).value;
        play(button.dataset.game);
      };
    };
    async function play(kind) {
      const mine = ++round;
      let cards;
      try { cards = (kind === 'verse' ? await fromVerses(memory, lang, rich) : fromQuiz(quiz, kind, w, rich)).slice(0, ROUND); }
      catch {
        // Only the verses can fail to load. The activities stay on the screen, so the same button tries again.
        if (mine === round && box.isConnected) { const note = $('[role=alert]', box); if (note) note.textContent = w.failed; else { menu(); $('[role=alert]', box).textContent = w.failed; } }
        return;
      }
      // Another activity was chosen, or the page was left, while this one was loading.
      if (mine !== round || !box.isConnected) return;
      const score = Array(teams).fill(0);
      let at = 0;
      const scores = () => teams === 1 ? `${w.score}: ${score[0]}` : score.map((n, i) => `${w.team} ${i + 1}: ${n}`).join(' · ');
      const card = () => {
        const c = cards[at];
        box.innerHTML = `<h2>${w[kind]}</h2><p class="hint">${w.question} ${at + 1} / ${cards.length} · ${scores()}${teams > 1 ? ` · ${w.turn} ${at % teams + 1}` : ''}</p>
          <div class="card"><p>${c.ask}</p>${kind === 'verse' ? `<p class="hint">${w.missing}</p>` : ''}${c.choices.map((x, i) => `<p><button type="button" class="btn" data-pick="${i}">${esc(x)}</button></p>`).join('')}<div role="status"></div></div>
          <p><button type="button" class="btn" data-menu>${w.back}</button></p>`;
        let answered = false;
        box.onclick = e => {
          if (e.target.closest('[data-menu]')) return menu();
          if (e.target.closest('[data-next]')) return ++at < cards.length ? card() : end();
          const pick = e.target.closest('[data-pick]');
          if (!pick || answered) return;
          answered = true;
          const right = +pick.dataset.pick === c.correct;
          if (right) score[at % teams]++;
          $$('[data-pick]', box).forEach(b => { b.classList.toggle('main', +b.dataset.pick === c.correct); b.setAttribute('aria-pressed', b === pick); b.textContent = (+b.dataset.pick === c.correct ? '✓ ' : b === pick ? '✗ ' : '') + b.textContent.replace(/^[✓✗] /, ''); });
          $('[role=status]', box).innerHTML = `<p><strong>${right ? w.right : w.wrong}</strong> ${c.why}</p><p><button type="button" class="btn main" data-next>${w.next}</button></p>`;
        };
      };
      const end = () => {
        box.innerHTML = `<h2>${w[kind]}</h2><p role="status"><strong>${scores()}</strong> / ${cards.length}</p><p>${w.done}</p>
          <p><button type="button" class="btn main" data-again>${w.again}</button> <button type="button" class="btn" data-menu>${w.back}</button></p>`;
        box.onclick = e => e.target.closest('[data-again]') ? play(kind) : e.target.closest('[data-menu]') ? menu() : null;
      };
      card();
    }
    menu();
  }
  return { start };
})();
