// The ministry’s activity engines (docs/children-youth-ministry/PROPOSAL.md). One small builder for each activity;
// ministry/games-more.js adds the rest, ministry/scenes.js draws and plays the cards, ministry/stage.js runs the round.
// They use the lessons’ quiz questions and memory verses, the app’s Bible and book list, and ministry/data/play.<lang>.js.
// Loaded only when an activity opens. No names, nothing sent. A score is only a score.
var FOTGames = globalThis.FOTGames || (() => {
  const WORDS = {
    // …Picture: English only until a native reader has checked the picture names; the other languages play with words.
    en: { pairPicture: 'Tap a picture, then its name.', flashcards: 'Flashcards', reference: 'Where is it written?', categories: 'Book Groups', whichRef: 'Which reference is this verse?', whichGroup: 'Which group does this book belong to?', recall: 'Say the verse, then check it.', knew: 'I knew it', groups: ['Law', 'History', 'Poetry and wisdom', 'Major prophets', 'Minor prophets', 'Gospels', 'Acts (history)', 'Letters of Paul', 'Other letters', 'Prophecy of the New Testament'], ordered: 'Now it is in order.', later: 'Good try. Say it again later.', who: 'Who Am I?', scramble: 'Verse Scramble', match: 'Bible Matching', books: '66 Bible Books', disappear: 'Disappearing Verse', detective: 'Bible Detective', timeline: 'Timeline Challenge', drill: 'Sword Drill', level: 'Level', easy: 'Easy', medium: 'Medium', hard: 'Hard', timer: 'Timer', off: 'Off', seconds: 'seconds', left: 'Time left', timeUp: 'Time is up.', another: 'Another clue', clue: 'Who am I?', inOrder: 'Tap the parts of the verse in order.', earlier: 'Tap what happened first, then the next.', notThat: 'Not that one yet.', pair: 'Tap a name, then what that person did.', matched: 'All matched.', whereIs: 'Which part of the Bible is this book in?', ot: 'Old Testament', nt: 'New Testament', after: 'Which book comes right after this one?', between: 'Which book is between these two?', say: 'Read the verse aloud. Then hide some words and say it again.', hide: 'Hide more words', check: 'Show the verse', said: 'I said it all', notYet: 'Not yet', find: 'Find this verse in your Bible.', found: 'Found it', first: 'Which team found it first?', nobody: 'Neither', reading: 'Read the verse to the group if they cannot read it yet.', failed: 'The Bible text could not be loaded. Check the connection, then try again.', trivia: 'Bible Trivia', truefalse: 'True or False', verse: 'Complete the Verse', note: 'Questions from the lessons for this age group.', one: 'One player or one group', two: 'Two teams take turns', team: 'Team', turn: 'Turn of team', yes: 'True', no: 'False', answer: 'The answer given is', missing: 'Which word is missing?', next: 'Next', score: 'Score', done: 'Well played! Read the verses again and try once more.', again: 'Play again', back: 'Choose another activity', right: 'Correct.', wrong: 'Not yet. The right answer is marked.', question: 'Question' },
    tl: { flashcards: 'Mga Flashcard', reference: 'Saan Ito Nakasulat?', categories: 'Pangkat ng mga Aklat', whichRef: 'Anong sanggunian ang talatang ito?', whichGroup: 'Saang pangkat kabilang ang aklat na ito?', recall: 'Bigkasin ang talata, saka tingnan.', knew: 'Alam ko', groups: ['Kautusan', 'Kasaysayan', 'Tula at karunungan', 'Malalaking propeta', 'Maliliit na propeta', 'Mga Ebanghelyo', 'Mga Gawa (kasaysayan)', 'Mga sulat ni Pablo', 'Iba pang mga sulat', 'Hula ng Bagong Tipan'], ordered: 'Ayan, sunod-sunod na.', later: 'Magaling ang subok. Bigkasin muli mamaya.', who: 'Sino Ako?', scramble: 'Ayusin ang Talata', match: 'Pagtambalin', books: '66 Aklat ng Biblia', disappear: 'Nawawalang Talata', detective: 'Detektib sa Biblia', timeline: 'Ayos ng Pangyayari', drill: 'Sword Drill', level: 'Antas', easy: 'Madali', medium: 'Katamtaman', hard: 'Mahirap', timer: 'Orasan', off: 'Wala', seconds: 'segundo', left: 'Natitirang oras', timeUp: 'Ubos na ang oras.', another: 'Isa pang palatandaan', clue: 'Sino ako?', inOrder: 'Pindutin ang mga bahagi ng talata ayon sa pagkakasunod.', earlier: 'Pindutin ang unang nangyari, saka ang sumunod.', notThat: 'Hindi pa iyan.', pair: 'Pindutin ang pangalan, saka ang ginawa niya.', matched: 'Natambal nang lahat.', whereIs: 'Saang bahagi ng Biblia ang aklat na ito?', ot: 'Lumang Tipan', nt: 'Bagong Tipan', after: 'Anong aklat ang kasunod nito?', between: 'Anong aklat ang nasa pagitan ng dalawang ito?', say: 'Basahin nang malakas ang talata. Pagkatapos ay itago ang ilang salita at bigkasin muli.', hide: 'Itago pa ang mga salita', check: 'Ipakita ang talata', said: 'Nabigkas ko lahat', notYet: 'Hindi pa', find: 'Hanapin ang talatang ito sa iyong Biblia.', found: 'Nahanap ko', first: 'Aling koponan ang unang nakahanap?', nobody: 'Wala', reading: 'Basahin ang talata sa grupo kung hindi pa sila marunong bumasa.', failed: 'Hindi ma-load ang teksto ng Biblia. Tingnan ang koneksyon at subukan muli.', trivia: 'Tanong sa Biblia', truefalse: 'Tama o Mali', verse: 'Buuin ang Talata', note: 'Mga tanong mula sa mga aralin para sa edad na ito.', one: 'Isang manlalaro o isang grupo', two: 'Dalawang koponan na halinhinan', team: 'Koponan', turn: 'Pagkakataon ng koponan', yes: 'Tama', no: 'Mali', answer: 'Ang ibinigay na sagot ay', missing: 'Aling salita ang nawawala?', next: 'Susunod', score: 'Iskor', done: 'Mahusay! Basahin muli ang mga talata at subukan ulit.', again: 'Maglaro muli', back: 'Pumili ng ibang gawain', right: 'Tama.', wrong: 'Hindi pa. Minarkahan ang tamang sagot.', question: 'Tanong' },
    ceb: { flashcards: 'Mga Flashcard', reference: 'Asa Kini Nahisulat?', categories: 'Mga Grupo sa Libro', whichRef: 'Unsang reperensiya kining bersikulo?', whichGroup: 'Asang grupo sakop kining libroha?', recall: 'Sultiha ang bersikulo, unya susiha.', knew: 'Kabalo ko', groups: ['Balaod', 'Kasaysayan', 'Balak ug kaalam', 'Dagkong propeta', 'Gagmayng propeta', 'Mga Ebanghelyo', 'Mga Buhat (kasaysayan)', 'Mga sulat ni Pablo', 'Uban pang sulat', 'Panagna sa Bag-ong Tugon'], ordered: 'Karon nahan-ay na.', later: 'Maayong pagsulay. Sultiha pag-usab unya.', who: 'Kinsa Ako?', scramble: 'Han-aya ang Bersikulo', match: 'Ipares', books: '66 ka Libro sa Biblia', disappear: 'Nawala nga Bersikulo', detective: 'Detektib sa Biblia', timeline: 'Han-ay sa Hitabo', drill: 'Sword Drill', level: 'Ang-ang', easy: 'Sayon', medium: 'Kasarangan', hard: 'Lisod', timer: 'Orasan', off: 'Wala', seconds: 'ka segundo', left: 'Nahibiling oras', timeUp: 'Nahurot na ang oras.', another: 'Laing timaan', clue: 'Kinsa ako?', inOrder: 'Pislita ang mga bahin sa bersikulo sumala sa han-ay.', earlier: 'Pislita ang unang nahitabo, unya ang sunod.', notThat: 'Dili pa kana.', pair: 'Pislita ang ngalan, unya ang iyang gibuhat.', matched: 'Napares na ang tanan.', whereIs: 'Asang bahin sa Biblia kining libroha?', ot: 'Daang Tugon', nt: 'Bag-ong Tugon', after: 'Unsang libro ang sunod niini?', between: 'Unsang libro ang tunga niining duha?', say: 'Basaha og kusog ang bersikulo. Unya tagoi ang pipila ka pulong ug sultiha pag-usab.', hide: 'Tagoi ang dugang pulong', check: 'Ipakita ang bersikulo', said: 'Nasulti nako tanan', notYet: 'Wala pa', find: 'Pangitaa kini nga bersikulo sa imong Biblia.', found: 'Nakit-an nako', first: 'Unsang team ang unang nakakita?', nobody: 'Wala', reading: 'Basaha ang bersikulo sa grupo kon dili pa sila makabasa.', failed: 'Dili ma-load ang teksto sa Biblia. Susiha ang koneksyon ug sulayi pag-usab.', trivia: 'Pangutana sa Biblia', truefalse: 'Tinuod o Sayop', verse: 'Kompletoha ang Bersikulo', note: 'Mga pangutana gikan sa mga leksiyon alang niining edara.', one: 'Usa ka magdudula o usa ka grupo', two: 'Duha ka team nga magpulipuli', team: 'Team', turn: 'Turno sa team', yes: 'Tinuod', no: 'Sayop', answer: 'Ang gihatag nga tubag', missing: 'Unsang pulong ang kulang?', next: 'Sunod', score: 'Puntos', done: 'Maayo! Basaha pag-usab ang mga bersikulo ug sulayi og usab.', again: 'Dula pag-usab', back: 'Pili og laing kalingawan', right: 'Husto.', wrong: 'Dili pa. Gimarkahan ang hustong tubag.', question: 'Pangutana' },
  };
  const BOOK_GROUPS = [5, 17, 22, 27, 39, 43, 44, 57, 65, 66];
  const shuffle = list => list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  // Two lessons may ask a question with the same words: a round asks it once, with the answers of one of them.
  const pick = (list, n) => { const asked = new Set(), words = x => x?.q?.replace(/[[\]]/g, ''); return shuffle(list).filter(x => !words(x) || !asked.has(words(x)) && asked.add(words(x))).slice(0, Math.max(0, n)); };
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
  // A verse with one word missing.
  async function gaps({ memory, lang, rich, level, count }) {
    const all = await Promise.all(memory.map(async ref => ({ ref, verse: await text(ref, lang) })));
    const WORD = /\p{L}[\p{L}’'-]{2,}\p{L}/gu;
    const words = [...new Set(all.flatMap(v => v.verse.match(WORD) || []))];
    return pick(all, count).flatMap(({ ref, verse }) => {
      const found = pick([...verse.matchAll(WORD)], 1)[0];
      if (!found) return [];
      const word = found[0];
      return [{ kind: 'choice', look: 'verse', before: esc(verse.slice(0, found.index)), after: esc(verse.slice(found.index + word.length)), note: WORDS[lang].missing,
        ...choose(word, [...new Set(like(word, words))], level), why: `${esc(verse)} ${cite(ref, rich)}` }];
    });
  }

  // ---------- True or False ----------
  // Most quiz items stop where the answer begins ("God made man in His own … image"): together they are one whole
  // sentence, in the words of the lesson. A real question stays a question, with an answer under it: turning it into a
  // sentence by machine gives wrong grammar ("All has sinned").
  const whole = q => !/\?\s*$/.test(q.q);
  const sentence = (q, i, rich) => {
    const a = q.choices[i].trim(), s = q.q.trim();
    if (!whole(q)) return `${rich(s)} <span class="gs-given">${rich(a)}</span>`;
    const all = s.includes('____') ? s.replace(/_{2,}/, a) : /-$/.test(s) ? s.slice(0, -1) + a : `${s.replace(/\s*(\.\.\.|…)$/, '')} ${a}`;
    return rich(/[.!?]$/.test(all) ? all : all + '.');
  };

  // ---------- One builder for each activity ----------
  // A builder gives the cards of a round as plain descriptions: what is asked, which answer is right, and why. How a card
  // looks and is played is ministry/scenes.js. kind: how it is played; look: how it is drawn.
  const choice = (look, model) => ({ kind: 'choice', look, ...model });
  const BUILD = {
    trivia: ({ quiz, rich, level, count }) => pick(quiz, count).map(q =>
      choice('trivia', { ask: rich(q.q), ...choose(plain(q.choices[q.correct]), q.choices.map(plain), level), why: rich(q.why) })),
    truefalse: ({ quiz, w, rich, count }) => {
      // Two questions with another gap can make the same sentence ("God is … a Spirit", "God … is a Spirit"): it comes once.
      const said = new Set(), fresh = q => { const s = sentence(q, q.correct, plain); return !said.has(s) && said.add(s); };
      const good = pick(quiz.filter(whole), quiz.length).filter(fresh).slice(0, count), some = shuffle([...good, ...pick(quiz.filter(q => !whole(q)), quiz.length).filter(fresh).slice(0, count - good.length)]);
      return some.map(q => {
        const other = pick(q.choices.map((_, i) => i).filter(i => i !== q.correct), 1)[0], at = Math.random() < 0.5 ? q.correct : other;
        return choice('truefalse', { ask: sentence(q, at, rich), choices: [w.yes, w.no], correct: at === q.correct ? 0 : 1, truth: sentence(q, q.correct, rich), why: rich(q.why) });
      });
    },
    who: ({ play, w, rich, level, count, picture, only }) => pick(only ? play.who.filter(x => x.lessons?.includes(only)) : upTo(play.who, level, count), count).map(x =>
      // Easy starts from the clearest clue; harder levels keep it for last. The portrait comes only with the answer.
      choice('who', { label: w.clue, clues: (level === 1 ? [...x.clues].reverse() : x.clues).map(esc), portrait: picture(x.id.replace('WHO-', 'CHR-')),
        ...choose(x.name, play.who.map(y => y.name), level), why: cite(x.ref, rich) })),
    detective: ({ play, rich, level, count, only }) => pick(only ? play.cases.filter(x => x.lessons?.includes(only)) : upTo(play.cases, level, count), count).map(x =>
      choice('detective', { story: esc(x.case), ask: esc(x.q), ...choose(x.choices[0], x.choices, level), why: `${esc(x.why)} ${cite(x.ref, rich)}` })),
    verse: gaps,
    scramble: ({ memory, lang, w, rich, level, count }) => Promise.all(pick(memory, count).map(async ref => {
      const parts = (await text(ref, lang)).split(' '), n = Math.min(parts.length, [3, 5, 8][level - 1]);
      const pieces = Array.from({ length: n }, (_, i) => parts.slice(Math.round(i * parts.length / n), Math.round((i + 1) * parts.length / n)).join(' '));
      return { kind: 'order', look: 'scramble', label: w.inOrder, pieces, why: cite(ref, rich) };
    })),
    disappear: ({ memory, lang, rich, level, count }) => Promise.all(pick(memory, count).map(async ref =>
      ({ kind: 'hide', verse: await text(ref, lang), ref: cite(ref, rich), steps: level + 1 }))),
    match: async ({ play, rich, level, pictureCards }) => {
      const all = await pictureCards(), rounds = [0, 1].slice(0, level === 1 ? 1 : 2);
      if (all.length) return rounds.map(() => ({ kind: 'match', look: 'pictures', pairs: pick(all, [3, 4, 6][level - 1]).map(x => [x, x.word]), why: '' }));
      return rounds.map(() => {
        const some = pick(upTo(play.who, level, 6), [3, 4, 6][level - 1]);
        return { kind: 'match', look: 'words', pairs: some.map(x => [x.name, x.clues.at(-1)]), why: '', refs: some.map(x => cite(x.ref, rich)) };
      });
    },
    books: ({ lang, w, level, count }) => {
      const names = BIBLE_BOOKS.map(b => b[LANG_ED[lang]]);
      // Above easy, Genesis and Revelation have no book before or after them to ask for.
      return pick(names.map((_, i) => i).slice(level === 1 ? 0 : 1, level === 1 ? 66 : 65), count).map((i, n) => {
        if (level === 1) return choice('books', { label: w.whereIs, shelf: [names[i]], choices: [w.ot, w.nt], correct: i < 39 ? 0 : 1, why: esc(`${names[i]}: ${i < 39 ? w.ot : w.nt}`) });
        const between = level === 3 && n % 2 === 0, answer = names[between ? i : i + 1];
        // The other choices are books from the same neighbourhood. null is the open place on the shelf.
        const near = names.slice(Math.max(0, i - 5), i + 7).filter(x => x !== names[i] && x !== names[i - 1] && !(between && x === names[i + 1]));
        return choice('books', { label: between ? w.between : w.after, shelf: between ? [names[i - 1], null, names[i + 1]] : [names[i], null], ...choose(answer, near, level), why: esc(names.slice(i - 1, i + 2).join(' → ')) });
      });
    },
    timeline: ({ play, w, rich, level, only }) => (only ? [0] : [0, 1, 2]).map(() => {
      // The list is in Bible order; dates are not shown. For one lesson, its events are in the set with some others.
      const mine = play.events.filter(x => x.lessons?.includes(only)), size = [3, 4, 6][level - 1];
      const some = [...mine, ...pick(upTo(play.events, level, 6).filter(x => !mine.includes(x)), size - mine.length)].sort((a, b) => play.events.indexOf(a) - play.events.indexOf(b));
      return { kind: 'order', look: 'timeline', label: w.earlier, pieces: some.map(x => x.name), why: some.map(x => `${esc(x.name)}: ${cite(x.ref, rich)}`).join(' · ') };
    }),
    flashcards: ({ memory, lang, rich, count }) => Promise.all(pick(memory, count).map(async ref =>
      ({ kind: 'flash', front: refName(refList(ref)[0], LANG_ED[lang]), verse: await text(ref, lang), ref: cite(ref, rich) }))),
    // Which reference is this verse? The other choices come from the same age group's readings.
    reference: ({ memory, drill, lang, w, rich, level, count }) => {
      const name = ref => refName(refList(ref)[0], LANG_ED[lang]);
      return Promise.all(pick(memory, count).map(async ref => choice('reference', { label: w.whichRef, quote: esc(await text(ref, lang)),
        ...choose(name(ref), [...new Set(elsewhere(ref, drill).map(name))], level), why: cite(ref, rich) })));
    },
    categories: ({ lang, w, level, count }) => pick(BIBLE_BOOKS.map((_, i) => i), count).map(i => {
      const right = w.groups[BOOK_GROUPS.findIndex(last => i < last)], name = BIBLE_BOOKS[i][LANG_ED[lang]];
      return choice('categories', { label: w.whichGroup, shelf: [name], ...choose(right, w.groups, level), why: `${esc(name)}: ${esc(right)}` });
    }),
    drill: ({ drill, lang, w, rich, level, count }) => Promise.all(pick(drill, count).map(async ref => {
      const r = refList(ref)[0];
      return { kind: 'drill', name: refName(r, LANG_ED[lang]), ref: cite(ref, rich), verse: await text(ref, lang), hint: level === 1 ? (r.b < 40 ? w.ot : w.nt) : '' };
    })),
  };
  const kit = { pick, shuffle, upTo, choose, plain, text, cite, elsewhere, like, gaps, choice, BUILD };
  let all;
  return { WORDS, builders: () => all ||= { ...BUILD, ...FOTMore.build(kit) }, pick, plain, whole, sentence };
})();
