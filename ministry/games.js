// The ministry's activity engines (docs/children-youth-ministry/PROPOSAL.md). One round runner (score, team turns,
// level, optional timer) and one small builder for each activity; ministry/games-more.js adds the rest. They use the lessons' quiz questions and memory
// verses, the app's Bible and book list, and ministry/data/play.<lang>.js. Loaded only when the activities open. No
// artwork of its own, no names, nothing stored or sent. A score is only a score.
var FOTGames = globalThis.FOTGames || (() => {
  const WORDS = {
    // …Picture: English only until a native reader has checked the picture names; the other languages play with words.
    en: { pairPicture: 'Tap a picture, then its name.', flashcards: 'Flashcards', reference: 'Where is it written?', categories: 'Book Groups', whichRef: 'Which reference is this verse?', whichGroup: 'Which group does this book belong to?', recall: 'Say the verse, then check it.', knew: 'I knew it', groups: ['Law', 'History', 'Poetry and wisdom', 'Major prophets', 'Minor prophets', 'Gospels', 'Acts (history)', 'Letters of Paul', 'Other letters', 'Prophecy of the New Testament'], ordered: 'Now it is in order.', later: 'Good try. Say it again later.', who: 'Who Am I?', scramble: 'Verse Scramble', match: 'Bible Matching', books: '66 Bible Books', disappear: 'Disappearing Verse', detective: 'Bible Detective', timeline: 'Timeline Challenge', drill: 'Sword Drill', level: 'Level', easy: 'Easy', medium: 'Medium', hard: 'Hard', timer: 'Timer', off: 'Off', seconds: 'seconds', left: 'Time left', timeUp: 'Time is up.', another: 'Another clue', clue: 'Who am I?', inOrder: 'Tap the parts of the verse in order.', earlier: 'Tap what happened first, then the next.', notThat: 'Not that one yet.', pair: 'Tap a name, then what that person did.', matched: 'All matched.', whereIs: 'Which part of the Bible is this book in?', ot: 'Old Testament', nt: 'New Testament', after: 'Which book comes right after this one?', between: 'Which book is between these two?', say: 'Read the verse aloud. Then hide some words and say it again.', hide: 'Hide more words', check: 'Show the verse', said: 'I said it all', notYet: 'Not yet', find: 'Find this verse in your Bible.', found: 'Found it', first: 'Which team found it first?', nobody: 'Neither', reading: 'Read the verse to the group if they cannot read it yet.', failed: 'The Bible text could not be loaded. Check the connection, then try again.', trivia: 'Bible Trivia', truefalse: 'True or False', verse: 'Complete the Verse', note: 'Questions from the lessons for this age group.', one: 'One player or one group', two: 'Two teams take turns', team: 'Team', turn: 'Turn of team', yes: 'True', no: 'False', answer: 'The answer given is', missing: 'Which word is missing?', next: 'Next', score: 'Score', done: 'Well played! Read the verses again and try once more.', again: 'Play again', back: 'Choose another activity', right: 'Correct.', wrong: 'Not yet. The right answer is marked.', question: 'Question' },
    tl: { flashcards: 'Mga Flashcard', reference: 'Saan Ito Nakasulat?', categories: 'Pangkat ng mga Aklat', whichRef: 'Anong sanggunian ang talatang ito?', whichGroup: 'Saang pangkat kabilang ang aklat na ito?', recall: 'Bigkasin ang talata, saka tingnan.', knew: 'Alam ko', groups: ['Kautusan', 'Kasaysayan', 'Tula at karunungan', 'Malalaking propeta', 'Maliliit na propeta', 'Mga Ebanghelyo', 'Mga Gawa (kasaysayan)', 'Mga sulat ni Pablo', 'Iba pang mga sulat', 'Hula ng Bagong Tipan'], ordered: 'Ayan, sunod-sunod na.', later: 'Magaling ang subok. Bigkasin muli mamaya.', who: 'Sino Ako?', scramble: 'Ayusin ang Talata', match: 'Pagtambalin', books: '66 Aklat ng Biblia', disappear: 'Nawawalang Talata', detective: 'Detektib sa Biblia', timeline: 'Ayos ng Pangyayari', drill: 'Sword Drill', level: 'Antas', easy: 'Madali', medium: 'Katamtaman', hard: 'Mahirap', timer: 'Orasan', off: 'Wala', seconds: 'segundo', left: 'Natitirang oras', timeUp: 'Ubos na ang oras.', another: 'Isa pang palatandaan', clue: 'Sino ako?', inOrder: 'Pindutin ang mga bahagi ng talata ayon sa pagkakasunod.', earlier: 'Pindutin ang unang nangyari, saka ang sumunod.', notThat: 'Hindi pa iyan.', pair: 'Pindutin ang pangalan, saka ang ginawa niya.', matched: 'Natambal nang lahat.', whereIs: 'Saang bahagi ng Biblia ang aklat na ito?', ot: 'Lumang Tipan', nt: 'Bagong Tipan', after: 'Anong aklat ang kasunod nito?', between: 'Anong aklat ang nasa pagitan ng dalawang ito?', say: 'Basahin nang malakas ang talata. Pagkatapos ay itago ang ilang salita at bigkasin muli.', hide: 'Itago pa ang mga salita', check: 'Ipakita ang talata', said: 'Nabigkas ko lahat', notYet: 'Hindi pa', find: 'Hanapin ang talatang ito sa iyong Biblia.', found: 'Nahanap ko', first: 'Aling koponan ang unang nakahanap?', nobody: 'Wala', reading: 'Basahin ang talata sa grupo kung hindi pa sila marunong bumasa.', failed: 'Hindi ma-load ang teksto ng Biblia. Tingnan ang koneksyon at subukan muli.', trivia: 'Tanong sa Biblia', truefalse: 'Tama o Mali', verse: 'Buuin ang Talata', note: 'Mga tanong mula sa mga aralin para sa edad na ito.', one: 'Isang manlalaro o isang grupo', two: 'Dalawang koponan na halinhinan', team: 'Koponan', turn: 'Pagkakataon ng koponan', yes: 'Tama', no: 'Mali', answer: 'Ang ibinigay na sagot ay', missing: 'Aling salita ang nawawala?', next: 'Susunod', score: 'Iskor', done: 'Mahusay! Basahin muli ang mga talata at subukan ulit.', again: 'Maglaro muli', back: 'Pumili ng ibang gawain', right: 'Tama.', wrong: 'Hindi pa. Minarkahan ang tamang sagot.', question: 'Tanong' },
    ceb: { flashcards: 'Mga Flashcard', reference: 'Asa Kini Nahisulat?', categories: 'Mga Grupo sa Libro', whichRef: 'Unsang reperensiya kining bersikulo?', whichGroup: 'Asang grupo sakop kining libroha?', recall: 'Sultiha ang bersikulo, unya susiha.', knew: 'Kabalo ko', groups: ['Balaod', 'Kasaysayan', 'Balak ug kaalam', 'Dagkong propeta', 'Gagmayng propeta', 'Mga Ebanghelyo', 'Mga Buhat (kasaysayan)', 'Mga sulat ni Pablo', 'Uban pang sulat', 'Panagna sa Bag-ong Tugon'], ordered: 'Karon nahan-ay na.', later: 'Maayong pagsulay. Sultiha pag-usab unya.', who: 'Kinsa Ako?', scramble: 'Han-aya ang Bersikulo', match: 'Ipares', books: '66 ka Libro sa Biblia', disappear: 'Nawala nga Bersikulo', detective: 'Detektib sa Biblia', timeline: 'Han-ay sa Hitabo', drill: 'Sword Drill', level: 'Ang-ang', easy: 'Sayon', medium: 'Kasarangan', hard: 'Lisod', timer: 'Orasan', off: 'Wala', seconds: 'ka segundo', left: 'Nahibiling oras', timeUp: 'Nahurot na ang oras.', another: 'Laing timaan', clue: 'Kinsa ako?', inOrder: 'Pislita ang mga bahin sa bersikulo sumala sa han-ay.', earlier: 'Pislita ang unang nahitabo, unya ang sunod.', notThat: 'Dili pa kana.', pair: 'Pislita ang ngalan, unya ang iyang gibuhat.', matched: 'Napares na ang tanan.', whereIs: 'Asang bahin sa Biblia kining libroha?', ot: 'Daang Tugon', nt: 'Bag-ong Tugon', after: 'Unsang libro ang sunod niini?', between: 'Unsang libro ang tunga niining duha?', say: 'Basaha og kusog ang bersikulo. Unya tagoi ang pipila ka pulong ug sultiha pag-usab.', hide: 'Tagoi ang dugang pulong', check: 'Ipakita ang bersikulo', said: 'Nasulti nako tanan', notYet: 'Wala pa', find: 'Pangitaa kini nga bersikulo sa imong Biblia.', found: 'Nakit-an nako', first: 'Unsang team ang unang nakakita?', nobody: 'Wala', reading: 'Basaha ang bersikulo sa grupo kon dili pa sila makabasa.', failed: 'Dili ma-load ang teksto sa Biblia. Susiha ang koneksyon ug sulayi pag-usab.', trivia: 'Pangutana sa Biblia', truefalse: 'Tinuod o Sayop', verse: 'Kompletoha ang Bersikulo', note: 'Mga pangutana gikan sa mga leksiyon alang niining edara.', one: 'Usa ka magdudula o usa ka grupo', two: 'Duha ka team nga magpulipuli', team: 'Team', turn: 'Turno sa team', yes: 'Tinuod', no: 'Sayop', answer: 'Ang gihatag nga tubag', missing: 'Unsang pulong ang kulang?', next: 'Sunod', score: 'Puntos', done: 'Maayo! Basaha pag-usab ang mga bersikulo ug sulayi og usab.', again: 'Dula pag-usab', back: 'Pili og laing kalingawan', right: 'Husto.', wrong: 'Dili pa. Gimarkahan ang hustong tubag.', question: 'Pangutana' },
  };
  const GAMES = ['trivia', 'truefalse', 'who', 'detective', 'verse', 'scramble', 'disappear', 'flashcards', 'reference', 'match', 'books', 'categories', 'timeline', 'drill'];
  const BOOK_GROUPS = [5, 17, 22, 27, 39, 43, 44, 57, 65, 66];
  const shuffle = list => list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const pick = (list, n) => shuffle(list).slice(0, Math.max(0, n));
  const plain = s => String(s).replace(/\s*\[[^\]]+\]/g, '').trim() || String(s).replace(/[[\]]/g, '');
  // Level 1 (easy) to 3 (hard): content up to that level; when that is too little for a round, everything.
  const upTo = (list, level, least) => { const some = list.filter(x => x.level <= level); return some.length >= least ? some : list; };
  // The right answer and level others: two choices when easy, three, then four.
  const choose = (right, others, level) => { const all = shuffle([right, ...pick(others.filter(x => x !== right), level)]); return { choices: all, correct: all.indexOf(right) }; };
  const text = async (ref, lang) => {
    const out = [];
    for (const r of refList(ref)) out.push(...(await verses(r, LANG_ED[lang], 6)).map(x => x.t));
    return out.join(' ');
  };
  // The readings that hold none of this reference's verses: another reading of the same verse would also be right.
  const elsewhere = (ref, all) => {
    const span = r => [r.b * 1e6 + r.c * 1e3 + (r.v || 0), r.b * 1e6 + r.c2 * 1e3 + (r.v2 || 999)], own = refList(ref).map(span);
    const apart = x => !refList(x).map(span).some(([from, to]) => own.some(([a, z]) => from <= z && a <= to)), out = all.filter(apart);
    if (out.length > 2) return out;
    // One lesson has too few readings: verses of the same book, in other chapters, or in the same one when it has only one.
    const { b, c, v } = refList(ref)[0], book = BIBLE_BOOKS[b - 1], verse = v || 1;
    const more = book.counts.length > 1 ? book.counts.flatMap((n, i) => i + 1 !== c && n >= verse ? [`${book.KJV} ${i + 1}:${verse}`] : []) : Array.from({ length: book.counts[0] }, (_, i) => `${book.KJV} 1:${i + 1}`);
    return out.concat(pick(more.filter(apart), 3));
  };
  // Another word in place of one of a verse, with the same kind of first letter, so that the capital gives nothing away
  // and a name (Jesus) is never written small.
  const capital = x => x[0] !== x[0].toLowerCase();
  const like = (word, pool) => {
    const others = pool.filter(x => x.toLowerCase() !== word.toLowerCase()), small = others.filter(x => !capital(x));
    return capital(word) ? small.map(x => x[0].toUpperCase() + x.slice(1)).concat(others.filter(capital)).map(x => word === word.toUpperCase() ? x.toUpperCase() : x) : small;
  };
  // "Exodus 2:1-10; Exodus 3:1-10" is two verses, each its own link.
  const cite = (ref, rich) => ref.split(';').map(r => rich(`[${r.trim()}]`)).join(' ');
  const buttons = (items, name) => items.map((x, i) => `<p><button type="button" class="btn" data-${name}="${i}">${esc(x)}</button></p>`).join('');

  // ---------- Cards ----------
  // A card draws itself into el and says when it is finished: api.point() scores, api.pass() gives the next team the
  // turn, api.done(html) shows the answer and Next. show() is what happens when the time runs out.
  const choiceCard = ({ ask, choices, correct, why, note, extra }) => (el, api) => {
    el.innerHTML = `<div>${ask}</div>${note ? `<p class="hint">${note}</p>` : ''}${buttons(choices, 'pick')}`;
    const mark = chosen => ($('[data-clue]', el)?.closest('p').remove(), $$('[data-pick]', el).forEach(b => { b.classList.toggle('main', +b.dataset.pick === correct); b.setAttribute('aria-pressed', +b.dataset.pick === chosen); b.textContent = (+b.dataset.pick === correct ? '✓ ' : +b.dataset.pick === chosen ? '✗ ' : '') + b.textContent.replace(/^[✓✗] /, ''); }));
    extra?.(el);
    return {
      click: target => {
        const button = target.closest('[data-pick]');
        if (!button) return;
        const chosen = +button.dataset.pick;
        if (chosen === correct) api.point();
        mark(chosen);
        api.done(why, chosen === correct);
      },
      show: () => { mark(-1); api.done(why); },
    };
  };

  // Tap the pieces in their order. A point for an order made with no wrong tap.
  const orderCard = ({ ask, pieces, why }) => (el, api) => {
    let next = 0, clean = true;
    el.innerHTML = `<p>${ask}</p><ol data-made></ol>${shuffle(pieces).map(x => `<p><button type="button" class="btn" data-piece>${esc(x)}</button></p>`).join('')}<p data-note role="status"></p>`;
    const made = () => { $('[data-made]', el).innerHTML = pieces.slice(0, next).map(x => `<li>${esc(x)}</li>`).join(''); };
    const end = right => { next = pieces.length; made(); $$('[data-piece]', el).forEach(b => b.closest('p').remove()); $('[data-note]', el).textContent = ''; api.done(why, right, right ? api.words.right : api.words.ordered); };
    return {
      click: target => {
        const button = target.closest('[data-piece]');
        if (!button) return;
        // Compared by words, not by place: two pieces of a verse may read the same.
        if (button.textContent !== pieces[next]) { clean = false; $('[data-note]', el).textContent = api.words.notThat; return; }
        button.closest('p').remove();
        next++;
        made();
        $('[data-note]', el).textContent = '';
        if (next === pieces.length) { if (clean) api.point(); end(clean); }
      },
      show: () => end(),
    };
  };

  // A picture card, or words. A picture that does not come (offline, not saved) leaves its words (view.js).
  const face = (x, fill) => x.file ? `<img data-picture-card src="ministry/art/${esc(x.file)}" alt="${esc(x.word)}" width="112" height="112" style="display:block;${fill ? 'width:100%' : 'max-width:100%'};height:auto;background:#FFF8E9;border-radius:6px">` : esc(x);

  // Names on one side, what they did on the other. Each try is one turn.
  const matchCard = ({ pairs, why }) => (el, api) => {
    let name = null, left = pairs.length;
    const column = (items, side) => items.map(x => `<p><button type="button" class="btn" data-side="${side}" data-key="${x}" aria-pressed="false">${face(pairs[x][side])}</button></p>`).join('');
    const order = () => shuffle(pairs.map((_, i) => i));
    const pictured = pairs[0][0].file;
    el.innerHTML = `<p>${pictured ? api.words.pairPicture : api.words.pair}</p><div class="${pictured ? '' : 'section-grid'}"${pictured ? ' style="display:grid;grid-template-columns:1fr 1fr;gap:.5em;max-width:30em"' : ''}><div>${column(order(), 0)}</div><div>${column(order(), 1)}</div></div><p data-note role="status"></p>`;
    const done = button => { button.disabled = true; button.prepend('✓ '); button.setAttribute('aria-pressed', false); };
    return {
      click: target => {
        const button = target.closest('[data-side]');
        if (!button || button.disabled) return;
        if (button.dataset.side === '0') {
          name = button;
          $$('[data-side="0"]', el).forEach(b => b.setAttribute('aria-pressed', b === button));
          $$('[data-side="0"]', el).forEach(b => b.classList.toggle('main', b === button));
          return;
        }
        if (!name) return;
        const right = name.dataset.key === button.dataset.key;
        $('[data-note]', el).textContent = right ? api.words.right : api.words.notThat;
        if (right) { done(name); done(button); name.classList.remove('main'); name = null; left--; api.point(); }
        if (!left) return api.done(why, true, api.words.matched);
        api.pass();
      },
      show: () => { $$('button', el).forEach(b => { b.disabled = true; }); api.done(why); },
    };
  };

  // Read, hide more words at each step, say it, then check.
  const hideCard = ({ verse, ref, steps }) => (el, api) => {
    const parts = verse.split(' '), order = shuffle(parts.map((_, i) => i));
    let step = 0;
    const shown = () => parts.map((x, i) => order.indexOf(i) < Math.ceil(parts.length * step / steps) ? x.replace(/[\p{L}\p{N}]/gu, '_') : x).join(' ');
    const draw = () => {
      el.innerHTML = `<p class="hint">${api.words.say}</p><p data-verse-text>${esc(shown())}</p><p class="hint">${ref}</p><p>${step < steps ? `<button type="button" class="btn main" data-hide>${api.words.hide}</button>` : `<button type="button" class="btn main" data-check>${api.words.check}</button>`}</p>`;
    };
    draw();
    const check = () => { el.innerHTML = `<p data-verse-text>${esc(verse)}</p><p class="hint">${ref}</p><p><button type="button" class="btn main" data-said="1">${api.words.said}</button> <button type="button" class="btn" data-said="0">${api.words.notYet}</button></p>`; };
    return {
      click: target => {
        if (target.closest('[data-hide]')) { step++; draw(); }
        else if (target.closest('[data-check]')) check();
        else { const said = target.closest('[data-said]'); if (!said) return; if (said.dataset.said === '1') api.point(); $$('[data-said]', el).forEach(b => b.closest('p')?.remove()); const right = said.dataset.said === '1'; api.done('', right, right ? api.words.right : api.words.later); }
      },
      show: () => { el.innerHTML = `<p data-verse-text>${esc(verse)}</p><p class="hint">${ref}</p>`; api.done(''); },
    };
  };

  // The reference on one side, the verse on the other.
  const flashCard = ({ front, verse, ref }) => (el, api) => {
    el.innerHTML = `<p><strong translate="no">${esc(front)}</strong></p><p class="hint">${api.words.recall}</p><p><button type="button" class="btn main" data-flip>${api.words.check}</button></p>`;
    const flip = () => { el.innerHTML = `<p data-verse-text>${esc(verse)}</p><p class="hint">${ref}</p><p><button type="button" class="btn main" data-said="1">${api.words.knew}</button> <button type="button" class="btn" data-said="0">${api.words.notYet}</button></p>`; };
    return {
      click: target => {
        if (target.closest('[data-flip]')) return flip();
        const said = target.closest('[data-said]');
        if (!said) return;
        const right = said.dataset.said === '1';
        if (right) api.point();
        $$('[data-said]', el).forEach(b => b.closest('p')?.remove());
        api.done('', right, right ? api.words.right : api.words.later);
      },
      show: () => { flip(); $$('[data-said]', el).forEach(b => b.closest('p')?.remove()); api.done(''); },
    };
  };

  // Find the verse in a Bible, then check it here.
  const drillCard = ({ name, verse, ref, hint }) => (el, api) => {
    el.innerHTML = `<p class="hint">${api.words.find}${hint ? ` (${hint})` : ''}</p><p><strong translate="no">${esc(name)}</strong></p><p><button type="button" class="btn main" data-check>${api.words.check}</button></p>`;
    const check = () => {
      el.innerHTML = `<p><strong>${ref}</strong></p><p>${esc(verse)}</p>${api.teams > 1
        ? `<p>${api.words.first}</p><p><button type="button" class="btn main" data-team="0">${api.words.team} 1</button> <button type="button" class="btn main" data-team="1">${api.words.team} 2</button> <button type="button" class="btn" data-team="-1">${api.words.nobody}</button></p>`
        : `<p><button type="button" class="btn main" data-team="0">${api.words.found}</button> <button type="button" class="btn" data-team="-1">${api.words.notYet}</button></p>`}`;
    };
    return {
      click: target => {
        if (target.closest('[data-check]')) return check();
        const team = target.closest('[data-team]');
        if (!team) return;
        if (+team.dataset.team >= 0) api.point(+team.dataset.team);
        $$('[data-team]', el).forEach(b => b.closest('p')?.remove());
        api.done('', true, +team.dataset.team >= 0 ? api.words.right : ' ');
      },
      show: () => { check(); $$('[data-team]', el).forEach(b => b.closest('p')?.remove()); api.done(''); },
    };
  };

  // A verse with one word missing.
  async function gaps({ memory, lang, rich, level, count }) {
    const all = await Promise.all(memory.map(async ref => ({ ref, verse: await text(ref, lang) })));
    const WORD = /\p{L}[\p{L}’'-]{2,}\p{L}/gu;
    const words = [...new Set(all.flatMap(v => v.verse.match(WORD) || []))];
    return pick(all, count).flatMap(({ ref, verse }) => {
      const found = pick([...verse.matchAll(WORD)], 1)[0];
      if (!found) return [];
      const word = found[0];
      return [{ ask: `<p>${esc(verse.slice(0, found.index))}<strong>_____</strong>${esc(verse.slice(found.index + word.length))}</p>`, note: WORDS[lang].missing,
        ...choose(word, [...new Set(like(word, words))], level), why: `${esc(verse)} ${cite(ref, rich)}` }];
    });
  }

  // ---------- One builder for each activity: the cards of a round, and how many points it holds ----------
  // The cards are given, so that another look of the same games keeps their questions and rules (ministry/design/stage.js).
  const makeBuild = ({ choiceCard, orderCard, matchCard, hideCard, flashCard, drillCard }) => ({
    trivia: ({ quiz, rich, level, count }) => pick(quiz, count).map(q => {
      const right = plain(q.choices[q.correct]);
      return choiceCard({ ask: rich(q.q), ...choose(right, q.choices.map(plain), level), why: rich(q.why) });
    }),
    truefalse: ({ quiz, w, rich, count }) => pick(quiz, count).map(q => {
      const shownAt = Math.random() < 0.5 ? q.correct : pick(q.choices.map((_, i) => i).filter(i => i !== q.correct), 1)[0];
      return choiceCard({ ask: `${rich(q.q)}<br><strong>${w.answer}: ${esc(plain(q.choices[shownAt]))}</strong>`, choices: [w.yes, w.no], correct: shownAt === q.correct ? 0 : 1, why: `${esc(plain(q.choices[q.correct]))}. ${rich(q.why)}` });
    }),
    who: ({ play, w, rich, level, count, picture, only }) => pick(only ? play.who.filter(x => x.lessons?.includes(only)) : upTo(play.who, level, count), count).map(x => {
      // Easy starts from the clearest clue; harder levels keep it for last.
      const clues = level === 1 ? [...x.clues].reverse() : x.clues;
      return choiceCard({ ask: `<p><strong>${w.clue}</strong></p><ul><li>${esc(clues[0])}</li></ul>${clues.length > 1 ? `<p><button type="button" class="btn" data-clue>${w.another}</button></p>` : ''}`,
        ...choose(x.name, play.who.map(y => y.name), level), why: `${esc(x.name)}. ${cite(x.ref, rich)}${picture(x.id.replace('WHO-', 'CHR-'))}`,
        extra: el => {
          let n = 1;
          $('[data-clue]', el)?.addEventListener('click', e => {
            e.stopPropagation();
            $('ul', el).insertAdjacentHTML('beforeend', `<li>${esc(clues[n++])}</li>`);
            if (n === clues.length) e.target.closest('p').remove();
          });
        } });
    }),
    detective: ({ play, rich, level, count, only }) => pick(only ? play.cases.filter(x => x.lessons?.includes(only)) : upTo(play.cases, level, count), count).map(x =>
      choiceCard({ ask: `<p>${esc(x.case)}</p><p><strong>${esc(x.q)}</strong></p>`, ...choose(x.choices[0], x.choices, level), why: `${esc(x.why)} ${cite(x.ref, rich)}` })),
    async verse(c) { return (await gaps(c)).map(choiceCard); },
    scramble: ({ memory, lang, w, rich, level, count }) => Promise.all(pick(memory, count).map(async ref => {
      const parts = (await text(ref, lang)).split(' '), n = Math.min(parts.length, [3, 5, 8][level - 1]);
      const pieces = Array.from({ length: n }, (_, i) => parts.slice(Math.round(i * parts.length / n), Math.round((i + 1) * parts.length / n)).join(' '));
      return orderCard({ ask: w.inOrder, pieces, why: cite(ref, rich) });
    })),
    disappear: ({ memory, lang, rich, level, count }) => Promise.all(pick(memory, count).map(async ref =>
      hideCard({ verse: await text(ref, lang), ref: cite(ref, rich), steps: level + 1 }))),
    match: async ({ play, rich, level, pictureCards }) => {
      const all = await pictureCards(), rounds = [0, 1].slice(0, level === 1 ? 1 : 2);
      if (all.length) return rounds.map(() => matchCard({ pairs: pick(all, [3, 4, 6][level - 1]).map(x => [x, x.word]), why: '' }));
      return rounds.map(() => {
        const some = pick(upTo(play.who, level, 6), [3, 4, 6][level - 1]);
        return matchCard({ pairs: some.map(x => [x.name, x.clues.at(-1)]), why: some.map(x => `${esc(x.name)}: ${cite(x.ref, rich)}`).join(' · ') });
      });
    },
    books: ({ lang, w, level, count }) => {
      const names = BIBLE_BOOKS.map(b => b[LANG_ED[lang]]);
      // Above easy, Genesis and Revelation have no book before or after them to ask for.
      return pick(names.map((_, i) => i).slice(level === 1 ? 0 : 1, level === 1 ? 66 : 65), count).map((i, n) => {
        if (level === 1) return choiceCard({ ask: `<p>${w.whereIs}</p><p><strong translate="no">${esc(names[i])}</strong></p>`, choices: [w.ot, w.nt], correct: i < 39 ? 0 : 1, why: esc(`${names[i]}: ${i < 39 ? w.ot : w.nt}`) });
        const between = level === 3 && n % 2 === 0, at = i;
        const answer = names[at + 1 - (between ? 1 : 0)];
        // The other choices are books from the same neighbourhood.
        const near = names.slice(Math.max(0, at - 5), at + 7).filter(x => x !== names[at] && x !== names[at - 1] && !(between && x === names[at + 1]));
        const shown = between ? `${names[at - 1]} … ${names[at + 1]}` : names[at];
        return choiceCard({ ask: `<p>${between ? w.between : w.after}</p><p><strong translate="no">${esc(shown)}</strong></p>`, ...choose(answer, near, level), why: esc(names.slice(at - 1, at + 2).join(' → ')) });
      });
    },
    timeline: ({ play, w, rich, level, only }) => (only ? [0] : [0, 1, 2]).map(() => {
      // The list is in Bible order; dates are not shown. For one lesson, its events are in the set with some others.
      const mine = play.events.filter(x => x.lessons?.includes(only)), size = [3, 4, 6][level - 1];
      const some = [...mine, ...pick(upTo(play.events, level, 6).filter(x => !mine.includes(x)), size - mine.length)].sort((a, b) => play.events.indexOf(a) - play.events.indexOf(b));
      return orderCard({ ask: w.earlier, pieces: some.map(x => x.name), why: some.map(x => `${esc(x.name)}: ${cite(x.ref, rich)}`).join(' · ') });
    }),
    flashcards: ({ memory, lang, rich, count }) => Promise.all(pick(memory, count).map(async ref =>
      flashCard({ front: refName(refList(ref)[0], LANG_ED[lang]), verse: await text(ref, lang), ref: cite(ref, rich) }))),
    // Which reference is this verse? The other choices come from the same age group's readings.
    reference: ({ memory, drill, lang, w, rich, level, count }) => {
      const name = ref => refName(refList(ref)[0], LANG_ED[lang]);
      return Promise.all(pick(memory, count).map(async ref => choiceCard({ ask: `<p>${w.whichRef}</p><p>${esc(await text(ref, lang))}</p>`,
        ...choose(name(ref), [...new Set(elsewhere(ref, drill).map(name))], level), why: cite(ref, rich) })));
    },
    categories: ({ lang, w, level, count }) => pick(BIBLE_BOOKS.map((_, i) => i), count).map(i => {
      const at = BOOK_GROUPS.findIndex(last => i < last), right = w.groups[at];
      return choiceCard({ ask: `<p>${w.whichGroup}</p><p><strong translate="no">${esc(BIBLE_BOOKS[i][LANG_ED[lang]])}</strong></p>`,
        ...choose(right, w.groups, level), why: `${esc(BIBLE_BOOKS[i][LANG_ED[lang]])}: ${esc(right)}` });
    }),
    drill: ({ drill, lang, w, rich, level, count }) => Promise.all(pick(drill, count).map(async ref => {
      const r = refList(ref)[0];
      return drillCard({ name: refName(r, LANG_ED[lang]), ref: cite(ref, rich), verse: await text(ref, lang), hint: level === 1 ? (r.b < 40 ? w.ot : w.nt) : '' });
    })),
  });
  const CARDS = { choiceCard, orderCard, matchCard, hideCard, flashCard, drillCard };
  const allBuilders = (own = {}, change = {}) => {
    const set = { ...CARDS, ...own }, BUILD = { ...makeBuild(set), ...change };
    return { ...BUILD, ...FOTMore.build({ face, ...set, pick, shuffle, upTo, choose, plain, text, cite, elsewhere, like, gaps, BUILD }) };
  };

  function start(box, { cards: pictureCards, lang, age, quiz, quizBy, memory, drill, play, more, talk, progress, rich, picture, only }) {
    const extra = FOTMore.WORDS[lang], w = { ...WORDS[lang], ...extra, groups: WORDS[lang].groups };
    const builders = allBuilders();
    // Easy for ages 3–6, medium for 7–12, hard for 13–18; anyone can change it. A Sword Drill needs a reader.
    let level = { LE: 1, BA: 2, RT: 3 }[age], teams = 1, seconds = 0, round = 0, clock = 0;
    // For one lesson, only the activities that have something from that lesson.
    const has = list => list.some(x => x.lessons?.includes(only));
    const offered = FOTMore.GROUPS.map(group => group.filter(k => FOTMore.available(k, { age, only, more, play }) && (!only || !({ who: !has(play.who), detective: !has(play.cases), timeline: !has(play.events), match: 1, books: 1, categories: 1 })[k])));
    const stop = () => { clearInterval(clock); clock = 0; };
    addEventListener('hashchange', stop, { once: true });
    const select = (name, label, options, value) => `<label>${label} <select name="${name}">${options.map(([v, x]) => `<option value="${v}"${v === value ? ' selected' : ''}>${x}</option>`).join('')}</select></label>`;
    const menu = () => {
      round++;
      stop();
      box.innerHTML = `<p class="hint">${w.note}${age === 'LE' ? ' ' + w.reading : ''}</p>
        <fieldset class="card"><legend class="sr-only">${w.team}</legend>${[1, 2].map(n => `<p><label><input type="radio" name="teams" value="${n}"${n === teams ? ' checked' : ''}> ${n === 1 ? w.one : w.two}</label></p>`).join('')}
          <p>${select('level', w.level, [[1, w.easy], [2, w.medium], [3, w.hard]], level)} ${select('seconds', w.timer, [[0, w.off], [60, `60 ${w.seconds}`], [30, `30 ${w.seconds}`]], seconds)}</p></fieldset>
        ${offered.map((group, i) => group.length ? `<h2>${extra.groups[i]}</h2><p>${group.map(k => { const best = progress.best(`${age}-${k}`); return `<button type="button" class="btn main" data-game="${k}">${w[k]}${best ? ` · ★ ${best}` : ''}</button>`; }).join(' ')}</p>` : '').join('')}<p role="alert"></p>`;
      box.onclick = e => {
        const button = e.target.closest('[data-game]');
        if (!button) return;
        teams = +$('input[name=teams]:checked', box).value;
        level = +$('[name=level]', box).value;
        seconds = +$('[name=seconds]', box).value;
        run(button.dataset.game);
      };
    };
    async function run(kind) {
      const mine = ++round;
      let cards;
      try { cards = await builders[kind]({ pictureCards: age === 'LE' ? pictureCards : () => [], quiz, quizBy, memory, drill, play, more, talk, progress, lang, age, w, rich, picture, only, level, count: level === 1 ? 5 : 10 }); }
      catch {
        // Only Bible text can fail to load. The activities stay on the screen, so the same button tries again.
        if (mine !== round || !box.isConnected) return;
        if (!$('[data-game]', box)) menu();
        $('[role=alert]', box).textContent = w.failed;
        return;
      }
      // Another activity was chosen, or the page was left, while this one was loading.
      if (mine !== round || !box.isConnected) return;
      if (!cards.length) { if (!$('[data-game]', box)) menu(); $('[role=alert]', box).textContent = extra.none; return; }
      const score = Array(teams).fill(0);
      let at = 0, turn = 0;
      const scores = () => teams === 1 ? `${w.score}: ${score[0]}` : score.map((n, i) => `${w.team} ${i + 1}: ${n}`).join(' · ');
      const head = () => { $('[data-head]', box).textContent = `${w.question} ${at + 1} / ${cards.length} · ${scores()}${teams > 1 && kind !== 'drill' ? ` · ${w.turn} ${turn % teams + 1}` : ''}`; };
      const show = () => {
        // data-round: an app update waits while a round is on the screen (js/main.js, presenting).
        box.innerHTML = `<h2>${w[kind]}</h2><p class="hint" data-head data-round></p><p class="hint" data-time></p>
          <div class="card"><div data-card></div><div role="status" data-result></div></div><p><button type="button" class="btn" data-menu>${w.back}</button></p>`;
        head();
        let finished = false;
        const api = {
          words: w, teams, lang,
          point: team => { score[team ?? turn % teams]++; head(); },
          pass: () => { turn++; head(); },
          clock: () => time(),
          done: (why, right, title) => {
            finished = true;
            stop();
            $('[data-result]', box).innerHTML = `<p><strong>${title || (right === undefined ? '' : right ? w.right : w.wrong)}</strong> ${why}</p><p><button type="button" class="btn main" data-next>${w.next}</button></p>`;
            head();
          },
        };
        const card = cards[at]($('[data-card]', box), api);
        const time = () => {
          stop();
          if (!seconds) return;
          let left = seconds;
          const shown = $('[data-time]', box);
          shown.textContent = `${w.left}: ${left}`;
          clock = setInterval(() => {
            if (!shown.isConnected) return stop();
            shown.textContent = `${w.left}: ${--left}`;
            if (left > 0) return;
            shown.textContent = w.timeUp;
            stop();
            card.show();
          }, 1000);
        };
        time();
        box.onclick = e => {
          if (e.target.closest('[data-menu]')) return menu();
          if (e.target.closest('[data-next]')) { turn++; return ++at < cards.length ? show() : end(); }
          if (!finished) card.click(e.target);
        };
      };
      const end = () => {
        // The best score of one player or group is kept on this device.
        if (teams === 1) progress.score(`${age}-${kind}`, score[0]);
        box.innerHTML = `<h2>${w[kind]}</h2><p role="status"><strong>${scores()}</strong></p><p>${w.done}</p>
          <p><button type="button" class="btn main" data-again>${w.again}</button> <button type="button" class="btn" data-menu>${w.back}</button></p>`;
        box.onclick = e => e.target.closest('[data-again]') ? run(kind) : e.target.closest('[data-menu]') ? menu() : null;
      };
      show();
    }
    menu();
  }
  return { start, WORDS, builders: allBuilders, pick, plain };
})();
