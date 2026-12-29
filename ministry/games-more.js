// The rest of the ministry's activities (docs/children-youth-ministry/PROPOSAL.md, section 9), built on the cards of
// ministry/games.js. Their content is ministry/data/more.<lang>.js and talk.<age>.<lang>.js. Loaded only when the
// activities or their printed sheets are asked for. No artwork, no names, nothing sent.
var FOTMore = globalThis.FOTMore || (() => {
  const WORDS = {
    en: { groups: ['Bible knowledge', 'Scripture memory', 'Books, places and history', 'Words and puzzles', 'Doctrine and Christian living', 'Classroom and group'],
      whosaid: 'Who Said It?', riddles: 'Bible Riddles', mysteries: 'Bible Mysteries', correction: 'Find the Wrong Word', review: 'Memory Review', places: 'Bible Places', journeys: 'Journeys', family: 'Family Trees', kings: 'Kings', prophets: 'Prophets', prophecy: 'Promise and Fulfilment', crossword: 'Crossword', wordsearch: 'Word Search', bingo: 'Bible Bingo', secret: 'Secret Message', taboo: 'Say It Another Way', escape: 'Locked Room', facts: 'Does the Bible Say That?', rightly: 'Rightly Dividing', salvation: 'Salvation', doctrine: 'Doctrine Matching', situations: 'Living It', gospel: 'Sharing the Gospel', apologetics: 'Giving an Answer', quizshow: 'Quiz Show', challenge: 'Team Challenge', progressive: 'Climbing Challenge', charades: 'Acting Cards', drawing: 'Drawing Challenge', treasure: 'Treasure Hunt', peer: 'Teach a Friend', discussion: 'Class Discussion',
      whoSaid: 'Who said this, or to whom does it belong?', wrongWord: 'One word has been changed. Tap it.', code: 'Each number is a letter. Work out the verse.', giveLetter: 'Show one letter', secretDone: 'I read it', showNotes: 'Show the notes', talked: 'We did it', notDone: 'Not yet', inStops: 'Tap the places in the order of the journey.', matchRef: 'Tap a promise, then where the New Testament says it was fulfilled.', matchTerm: 'Tap a word, then its meaning.', bible: 'The Bible says this', notBible: 'The Bible does not say this', checkIt: 'Check', across: 'Across', down: 'Down', crossNote: 'Type the letters. One word for each clue.', findWord: 'Tap the first letter of a word, then its last letter.', nextClue: 'Next clue', bingoNote: 'Read the clue, then tap the word on your card. Fill one line.', bingoPicture: 'Listen to the name, then tap its picture. Fill one line.', bingoWin: 'Bingo!', avoid: 'Explain the word without saying it, or these', guessed: 'They guessed it', lock: 'Lock', tryAgain: 'Not yet. Try again.', opened: 'The lock opens.', points: 'points', point: 'point', boards: ['Lessons', 'Verses', 'Who am I?'], notes: 'Notes for the leader', readyWord: 'One learner reads this and does not show the others.', quiet: 'Never act or draw God, or the suffering and death of Christ.', none: 'There is nothing for this yet.' },
    tl: { groups: ['Kaalaman sa Biblia', 'Pagsasaulo ng Kasulatan', 'Mga aklat, lugar at kasaysayan', 'Mga salita at palaisipan', 'Doktrina at pamumuhay Cristiano', 'Gawaing pangklase at pangkat'],
      whosaid: 'Sino ang Nagsabi?', riddles: 'Mga Bugtong sa Biblia', mysteries: 'Mga Hiwaga sa Biblia', correction: 'Hanapin ang Maling Salita', review: 'Balik-Saulo', places: 'Mga Lugar sa Biblia', journeys: 'Mga Paglalakbay', family: 'Mga Angkan', kings: 'Mga Hari', prophets: 'Mga Propeta', prophecy: 'Pangako at Katuparan', crossword: 'Crossword', wordsearch: 'Hanap-Salita', bingo: 'Bingo sa Biblia', secret: 'Lihim na Mensahe', taboo: 'Sabihin sa Ibang Paraan', escape: 'Nakakandadong Silid', facts: 'Sinasabi Ba Iyan ng Biblia?', rightly: 'Wastong Paghahati', salvation: 'Kaligtasan', doctrine: 'Pagtambalin ang Doktrina', situations: 'Isabuhay', gospel: 'Pagbabahagi ng Ebanghelio', apologetics: 'Pagsagot sa Nagtatanong', quizshow: 'Paligsahan', challenge: 'Hamon ng Koponan', progressive: 'Pataas na Hamon', charades: 'Mga Kard ng Pag-arte', drawing: 'Hamon sa Pagguhit', treasure: 'Paghahanap ng Kayamanan', peer: 'Turuan ang Kaibigan', discussion: 'Talakayan ng Klase',
      whoSaid: 'Sino ang nagsabi nito?', wrongWord: 'May isang salitang pinalitan. Pindutin ito.', code: 'Bawat numero ay isang titik. Hulaan ang talata.', giveLetter: 'Magpakita ng isang titik', secretDone: 'Nabasa ko', showNotes: 'Ipakita ang tala', talked: 'Nagawa namin', notDone: 'Hindi pa', inStops: 'Pindutin ang mga lugar ayon sa pagkakasunod ng paglalakbay.', matchRef: 'Pindutin ang pangako, saka kung saan sinasabi ng Bagong Tipan na natupad.', matchTerm: 'Pindutin ang salita, saka ang kahulugan.', bible: 'Sinasabi ito ng Biblia', notBible: 'Hindi ito sinasabi ng Biblia', checkIt: 'Suriin', across: 'Pahalang', down: 'Pababa', crossNote: 'I-type ang mga titik. Isang salita sa bawat palatandaan.', findWord: 'Pindutin ang unang titik ng salita, saka ang huli.', nextClue: 'Susunod na palatandaan', bingoNote: 'Basahin ang palatandaan, saka pindutin ang salita sa iyong kard. Punan ang isang hanay.', bingoWin: 'Bingo!', avoid: 'Ipaliwanag ang salita nang hindi ito binabanggit, o ang mga ito', guessed: 'Nahulaan nila', lock: 'Kandado', tryAgain: 'Hindi pa. Subukan muli.', opened: 'Bumukas ang kandado.', points: 'puntos', point: 'puntos', boards: ['Mga aralin', 'Mga talata', 'Sino ako?'], notes: 'Tala para sa tagapanguna', readyWord: 'Isang mag-aaral ang babasa nito at hindi ipakikita sa iba.', quiet: 'Huwag kailanman iarte o iguhit ang Dios, o ang pagdurusa at kamatayan ni Cristo.', none: 'Wala pang laman para rito.' },
    ceb: { groups: ['Kahibalo sa Biblia', 'Pagsag-ulo sa Kasulatan', 'Mga libro, dapit ug kasaysayan', 'Mga pulong ug hulagway-salita', 'Doktrina ug kinabuhing Kristohanon', 'Buluhaton sa klase ug grupo'],
      whosaid: 'Kinsa ang Miingon?', riddles: 'Mga Tigmo sa Biblia', mysteries: 'Mga Misteryo sa Biblia', correction: 'Pangitaa ang Sayop nga Pulong', review: 'Balik-Sag-ulo', places: 'Mga Dapit sa Biblia', journeys: 'Mga Panaw', family: 'Mga Kaliwatan', kings: 'Mga Hari', prophets: 'Mga Propeta', prophecy: 'Saad ug Katumanan', crossword: 'Crossword', wordsearch: 'Pangita-Pulong', bingo: 'Bingo sa Biblia', secret: 'Tinagong Mensahe', taboo: 'Isulti sa Laing Paagi', escape: 'Naka-kandado nga Kuwarto', facts: 'Giingon ba Kana sa Biblia?', rightly: 'Matul-id nga Pagbahin', salvation: 'Kaluwasan', doctrine: 'Ipares ang Doktrina', situations: 'Kinabuhia', gospel: 'Pagpaambit sa Ebanghelyo', apologetics: 'Pagtubag sa Nangutana', quizshow: 'Indigay', challenge: 'Hagit sa Team', progressive: 'Pasaka nga Hagit', charades: 'Mga Kard sa Pag-arte', drawing: 'Hagit sa Pagdrowing', treasure: 'Pagpangita sa Bahandi', peer: 'Tudloi ang Higala', discussion: 'Panaghisgot sa Klase',
      whoSaid: 'Kinsa ang miingon niini?', wrongWord: 'Adunay usa ka pulong nga giilisan. Pislita kini.', code: 'Matag numero usa ka letra. Tag-ana ang bersikulo.', giveLetter: 'Ipakita ang usa ka letra', secretDone: 'Nabasa nako', showNotes: 'Ipakita ang nota', talked: 'Nabuhat namo', notDone: 'Wala pa', inStops: 'Pislita ang mga dapit sumala sa han-ay sa panaw.', matchRef: 'Pislita ang saad, unya kon asa giingon sa Bag-ong Tugon nga natuman.', matchTerm: 'Pislita ang pulong, unya ang kahulogan.', bible: 'Giingon kini sa Biblia', notBible: 'Wala kini giingon sa Biblia', checkIt: 'Susiha', across: 'Pahigda', down: 'Paubos', crossNote: 'I-type ang mga letra. Usa ka pulong matag timaan.', findWord: 'Pislita ang unang letra sa pulong, unya ang kataposan.', nextClue: 'Sunod nga timaan', bingoNote: 'Basaha ang timaan, unya pislita ang pulong sa imong kard. Pun-a ang usa ka laray.', bingoWin: 'Bingo!', avoid: 'Ipasabot ang pulong nga dili kini litokon, o kining mga', guessed: 'Natag-an nila', lock: 'Kandado', tryAgain: 'Dili pa. Sulayi pag-usab.', opened: 'Naabli ang kandado.', points: 'puntos', point: 'puntos', boards: ['Mga leksiyon', 'Mga bersikulo', 'Kinsa ako?'], notes: 'Nota alang sa nanguna', readyWord: 'Usa ka estudyante ang mobasa niini ug dili ipakita sa uban.', quiet: 'Ayaw gayod i-arte o idrowing ang Dios, o ang pag-antos ug kamatayon ni Cristo.', none: 'Wala pay sulod alang niini.' },
  };
  // The six groups of the roadmap, over both files of engines.
  const GROUPS = [
    ['trivia', 'truefalse', 'who', 'whosaid', 'riddles', 'detective', 'mysteries'],
    ['verse', 'scramble', 'disappear', 'flashcards', 'reference', 'correction', 'review'],
    ['drill', 'books', 'categories', 'timeline', 'places', 'journeys', 'family', 'kings', 'prophets', 'prophecy'],
    ['crossword', 'wordsearch', 'bingo', 'match', 'secret', 'taboo', 'escape'],
    ['facts', 'rightly', 'salvation', 'doctrine', 'situations', 'gospel', 'apologetics'],
    ['quizshow', 'challenge', 'progressive', 'charades', 'drawing', 'treasure', 'peer', 'discussion'],
  ];
  // What ages 3–6 cannot do without reading or writing.
  const NEEDS_READING = ['drill', 'reference', 'correction', 'review', 'journeys', 'kings', 'prophets', 'prophecy', 'crossword', 'wordsearch', 'secret', 'escape', 'rightly', 'apologetics'];
  const SALVATION = ['F04', 'F05', 'F07', 'F08', 'F09', 'F10', 'J08', 'J24', 'L01', 'R16'];
  const CHOICE = ['riddles', 'mysteries', 'places', 'family', 'kings', 'prophets', 'rightly', 'apologetics'];

  // Which activities have something for this age, or for this one lesson.
  // A public package holds only what is approved, so a list can also be short or empty (tools/public_release.py).
  const LEAST = { crossword: 8, bingo: 16, taboo: 6, doctrine: 6 }, PLAY = { who: ['who', 1], match: ['who', 6], detective: ['cases', 1], timeline: ['events', 6] };
  function available(kind, { age, only, more, play }) {
    if (more[kind]?.length === 0 || more.terms.length < (LEAST[kind] || 0) || (PLAY[kind] && play[PLAY[kind][0]].length < PLAY[kind][1])) return false;
    if (age === 'LE' && NEEDS_READING.includes(kind)) return false;
    if (!only) return true;
    const has = list => list.some(x => x.lessons.includes(only));
    if (kind === 'salvation') return SALVATION.includes(only);
    if (CHOICE.includes(kind)) return has(more[kind]);
    if (['whosaid', 'prophecy', 'journeys', 'facts', 'charades', 'drawing', 'treasure', 'gospel', 'peer'].includes(kind)) return has(more[kind]);
    if (['crossword', 'bingo', 'taboo', 'doctrine'].includes(kind)) return false; // they need several words together
    return true;
  }

  // ---------- Puzzles, used on the screen and on paper ----------
  const letters = word => [...word.toUpperCase().replace(/[^\p{L}]/gu, '')];
  const random = n => Math.floor(Math.random() * n);
  function wordsearch(list, size = 11) {
    const grid = Array.from({ length: size }, () => Array(size).fill(''));
    const words = [];
    for (const word of list) {
      const cells = letters(word);
      if (cells.length < 3 || cells.length > size || words.some(w => w.text === cells.join(''))) continue;
      for (let tries = 0; tries < 300; tries++) {
        const down = tries % 2 === 1, line = random(size), from = random(size - cells.length + 1);
        const at = cells.map((_, i) => down ? [from + i, line] : [line, from + i]);
        if (at.every(([y, x], i) => !grid[y][x] || grid[y][x] === cells[i])) { at.forEach(([y, x], i) => { grid[y][x] = cells[i]; }); words.push({ text: cells.join(''), at }); break; }
      }
    }
    const fill = 'ABDEGHIKLMNOPRSTUWY';
    return { grid: grid.map(row => row.map(c => c || fill[random(fill.length)])), words };
  }
  // Words placed so that each one after the first crosses another. items: [{word, clue}].
  function crossword(items) {
    const cells = new Map(), placed = [];
    const key = (y, x) => `${y},${x}`;
    const fits = (word, y, x, down) => {
      const [dy, dx] = down ? [1, 0] : [0, 1];
      if (cells.has(key(y - dy, x - dx)) || cells.has(key(y + dy * word.length, x + dx * word.length))) return false;
      let crosses = 0;
      for (let i = 0; i < word.length; i++) {
        const cy = y + dy * i, cx = x + dx * i, there = cells.get(key(cy, cx));
        if (there) { if (there !== word[i]) return false; crosses++; }
        else if (cells.has(key(cy + dx, cx + dy)) || cells.has(key(cy - dx, cx - dy))) return false;
      }
      return crosses > 0 && crosses < word.length;
    };
    const put = (item, word, y, x, down) => { word.forEach((c, i) => cells.set(key(y + (down ? i : 0), x + (down ? 0 : i)), c)); placed.push({ ...item, letters: word, y, x, down }); };
    for (const item of [...items].sort((a, b) => letters(b.word).length - letters(a.word).length)) {
      const word = letters(item.word);
      if (word.length < 3 || word.length > 12) continue;
      if (!placed.length) { put(item, word, 0, 0, false); continue; }
      let done = false;
      for (const other of placed) {
        for (let j = 0; j < other.letters.length && !done; j++) for (let i = 0; i < word.length && !done; i++) {
          if (word[i] !== other.letters[j]) continue;
          const down = !other.down, y = down ? other.y - i : other.y + j, x = down ? other.x + j : other.x - i;
          if (fits(word, y, x, down)) { put(item, word, y, x, down); done = true; }
        }
        if (done) break;
      }
    }
    const top = Math.min(...placed.map(p => p.y)), left = Math.min(...placed.map(p => p.x));
    placed.forEach(p => { p.y -= top; p.x -= left; });
    placed.sort((a, b) => a.y - b.y || a.x - b.x);
    let number = 0, last = '';
    for (const p of placed) { const at = key(p.y, p.x); if (at !== last) number++; p.number = number; last = at; }
    return { words: placed, rows: Math.max(...placed.map(p => p.y + (p.down ? p.letters.length : 1))), cols: Math.max(...placed.map(p => p.x + (p.down ? 1 : p.letters.length))) };
  }
  // A verse as numbers: A is 1. The punctuation stays.
  const code = (verse, shown = new Set()) => verse.split(' ').map(word => [...word].map(c => {
    if (!/\p{L}/u.test(c)) return c;
    const plain = c.toUpperCase().normalize('NFD')[0], n = plain.charCodeAt(0) - 64;
    return n < 1 || n > 26 || shown.has(plain) ? c : `${n}`;
  }).join('·').replace(/·(?=[^\p{L}\d])/gu, '')).join('   ');

  // ---------- Cards ----------
  const style = 'display:grid;gap:2px;justify-content:start;max-width:100%;overflow:auto';
  const cellStyle = 'width:100%;aspect-ratio:1;min-width:0;padding:0;text-align:center;font:600 16px monospace;border:1px solid var(--line,#999);border-radius:3px;background:var(--panel,#fff);color:var(--ink,#111)';

  function build(kit) {
    const { face, choiceCard, orderCard, matchCard, flashCard, pick, shuffle, upTo, choose, text, cite, elsewhere, like, gaps } = kit;
    const mine = (list, only, level, least) => only ? list.filter(x => x.lessons.includes(only)) : level ? upTo(list, level, least) : list;

    // A prompt the class does together; the notes are for the leader and open when asked.
    const revealCard = kit.revealCard || (({ ask, notes, hint, done, extra }) => (el, api) => {
      const w = WORDS[api.lang];
      el.innerHTML = `${hint ? `<p class="hint">${hint}</p>` : ''}<div>${ask}</div>${notes ? `<p><button type="button" class="btn" data-notes>${w.showNotes}</button></p><p data-text hidden><strong>${w.notes}:</strong> ${notes}</p>` : ''}<p><button type="button" class="btn main" data-said="1">${done || w.talked}</button> <button type="button" class="btn" data-said="0">${w.notDone}</button></p>`;
      extra?.(el);
      const open = () => { const p = $('[data-text]', el); if (p) p.hidden = false; $('[data-notes]', el)?.closest('p').remove(); };
      const end = right => { open(); $$('[data-said]', el).forEach(b => b.closest('p')?.remove()); api.done('', true, right ? api.words.right : ' '); };
      return {
        click: target => {
          if (target.closest('[data-notes]')) return open();
          const said = target.closest('[data-said]');
          if (!said) return;
          if (said.dataset.said === '1') api.point();
          end(said.dataset.said === '1');
        },
        show: () => end(false),
      };
    });

    // One word of the verse was changed; the exact verse is always what the round ends on.
    const spotCard = kit.spotCard || (({ words, at, wrong, verse, ref }) => (el, api) => {
      const w = WORDS[api.lang];
      el.innerHTML = `<p class="hint">${w.wrongWord}</p><p>${words.map((x, i) => `<button type="button" class="btn" data-word="${i}" style="margin:2px">${esc(i === at ? wrong : x)}</button>`).join(' ')}</p><p class="hint">${ref}</p>`;
      const end = right => { el.innerHTML = `<p data-verse-text>${esc(verse)}</p><p class="hint">${ref}</p>`; api.done('', right, right ? api.words.right : api.words.later); };
      return {
        click: target => {
          const button = target.closest('[data-word]');
          if (!button) return;
          const right = +button.dataset.word === at;
          if (right) api.point();
          end(right);
        },
        show: () => end(),
      };
    });

    const secretCard = kit.secretCard || (({ verse, ref }) => (el, api) => {
      const w = WORDS[api.lang], shown = new Set();
      // The most used letters are given first.
      const used = [...verse.toUpperCase().normalize('NFD')].filter(c => c >= 'A' && c <= 'Z');
      const order = [...new Set(used)].sort((a, b) => used.filter(c => c === b).length - used.filter(c => c === a).length);
      order.slice(0, 3).forEach(c => shown.add(c));
      const draw = () => { $('[data-code]', el).textContent = code(verse, shown); $('[data-key]', el).textContent = [...shown].sort().map(c => `${c.charCodeAt(0) - 64}=${c}`).join('  '); };
      el.innerHTML = `<p class="hint">${w.code}</p><p data-key class="hint"></p><p data-code style="white-space:pre-wrap;font-family:monospace;overflow-wrap:anywhere"></p><p><button type="button" class="btn" data-letter>${w.giveLetter}</button> <button type="button" class="btn main" data-flip>${api.words.check}</button></p>`;
      draw();
      const open = () => { el.innerHTML = `<p data-verse-text>${esc(verse)}</p><p class="hint">${ref}</p><p><button type="button" class="btn main" data-said="1">${w.secretDone}</button> <button type="button" class="btn" data-said="0">${w.notDone}</button></p>`; };
      return {
        click: target => {
          if (target.closest('[data-letter]')) { const next = order.find(c => !shown.has(c)); if (next) shown.add(next); return draw(); }
          if (target.closest('[data-flip]')) return open();
          const said = target.closest('[data-said]');
          if (!said) return;
          const right = said.dataset.said === '1';
          if (right) api.point();
          $$('[data-said]', el).forEach(b => b.closest('p')?.remove());
          api.done('', right, right ? api.words.right : api.words.later);
        },
        show: () => { open(); $$('[data-said]', el).forEach(b => b.closest('p')?.remove()); api.done(''); },
      };
    });

    const searchCard = kit.searchCard || (({ list }) => (el, api) => {
      const w = WORDS[api.lang], made = wordsearch(list), size = made.grid.length, found = new Set();
      let first = null;
      el.innerHTML = `<p class="hint">${w.findWord}</p><div style="${style};grid-template-columns:repeat(${size},minmax(0,2.2em))">${made.grid.flatMap((row, y) => row.map((c, x) => `<button type="button" data-at="${y},${x}" aria-pressed="false" style="${cellStyle}">${esc(c)}</button>`)).join('')}</div><p data-words>${made.words.map((word, i) => `<span data-w="${i}">${esc(word.text)}</span>`).join(' · ')}</p><p role="status" data-note></p>`;
      const mark = (i, at) => {
        found.add(i);
        for (const [y, x] of at) { const b = $(`[data-at="${y},${x}"]`, el); b.style.fontWeight = '900'; b.style.textDecoration = 'underline'; b.style.borderWidth = '3px'; }
        $(`[data-w="${i}"]`, el).style.textDecoration = 'line-through';
      };
      const end = right => api.done('', right, right ? api.words.right : ' ');
      return {
        click: target => {
          const button = target.closest('[data-at]');
          if (!button) return;
          if (!first) { first = button; button.setAttribute('aria-pressed', 'true'); return; }
          // Any straight line that spells the word finds it: a short word can also stand inside a longer one.
          const [[y, x], [toY, toX]] = [first, button].map(b => b.dataset.at.split(',').map(Number)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
          const line = y === toY || x === toX ? Array.from({ length: toY - y + toX - x + 1 }, (_, n) => y === toY ? [y, x + n] : [y + n, x]) : [];
          const spelled = line.map(([row, col]) => made.grid[row][col]).join('');
          first.setAttribute('aria-pressed', 'false');
          first = null;
          const i = made.words.findIndex((word, n) => !found.has(n) && word.text === spelled);
          $('[data-note]', el).textContent = i < 0 ? api.words.notThat : api.words.right;
          if (i < 0) return;
          mark(i, line);
          api.point();
          if (found.size === made.words.length) return end(true);
          api.pass();
        },
        show: () => { made.words.forEach((word, i) => { if (!found.has(i)) mark(i, word.at); }); end(false); },
      };
    });

    const crossCard = kit.crossCard || (({ items }) => (el, api) => {
      const w = WORDS[api.lang], made = crossword(items), cells = new Map(), numbers = new Map();
      for (const p of made.words) {
        numbers.set(`${p.y},${p.x}`, p.number);
        p.letters.forEach((c, i) => cells.set(`${p.y + (p.down ? i : 0)},${p.x + (p.down ? 0 : i)}`, c));
      }
      const clues = down => `<p><strong>${down ? w.down : w.across}</strong></p><ul style="list-style:none;padding:0">${made.words.filter(p => p.down === down).map(p => `<li>${p.number}. ${esc(p.clue)} (${p.letters.length})</li>`).join('')}</ul>`;
      el.innerHTML = `<p class="hint">${w.crossNote}</p><div style="${style};grid-template-columns:repeat(${made.cols},minmax(1.4em,2em))">${Array.from({ length: made.rows * made.cols }, (_, n) => {
        const y = Math.floor(n / made.cols), x = n % made.cols, at = `${y},${x}`;
        return cells.has(at) ? `<span style="position:relative"><small style="position:absolute;left:1px;top:0;font-size:9px">${numbers.get(at) || ''}</small><input data-cell="${at}" maxlength="1" autocomplete="off" autocapitalize="characters" aria-label="${y + 1}, ${x + 1}" style="${cellStyle}"></span>` : '<span></span>';
      }).join('')}</div>${clues(false)}${clues(true)}<p><button type="button" class="btn main" data-check>${w.checkIt}</button></p><p role="status" data-note></p>`;
      const inputs = $$('[data-cell]', el);
      // The next letter is ready after one is typed.
      inputs.forEach(input => input.addEventListener('input', () => {
        const [y, x] = input.dataset.cell.split(',').map(Number);
        const next = $(`[data-cell="${y},${x + 1}"]`, el) || $(`[data-cell="${y + 1},${x}"]`, el);
        if (input.value && next && !next.value) next.focus();
      }));
      const end = right => { inputs.forEach(input => { input.value = cells.get(input.dataset.cell); input.readOnly = true; }); $('[data-check]', el)?.closest('p').remove(); api.done('', right, right ? api.words.right : api.words.ordered); };
      return {
        click: target => {
          if (!target.closest('[data-check]')) return;
          const wrong = inputs.filter(input => input.value.toUpperCase() !== cells.get(input.dataset.cell));
          if (!wrong.length) { api.point(); return end(true); }
          inputs.forEach(input => input.setAttribute('aria-invalid', wrong.includes(input)));
          wrong.forEach(input => { input.value = ''; });
          $('[data-note]', el).textContent = api.words.notThat;
        },
        show: () => end(),
      };
    });

    const bingoCard = kit.bingoCard || (({ terms, side }) => (el, api) => {
      const w = WORDS[api.lang], card = pick(terms, side * side), calls = shuffle(card), marked = new Set();
      let call = 0;
      const lines = [...Array(side).keys()].flatMap(i => [[...Array(side).keys()].map(j => i * side + j), [...Array(side).keys()].map(j => j * side + i)])
        .concat([[...Array(side).keys()].map(i => i * side + i), [...Array(side).keys()].map(i => i * side + side - 1 - i)]);
      el.innerHTML = `<p class="hint">${card[0].file ? w.bingoPicture : w.bingoNote}</p><p><strong data-clue></strong></p><div style="${style};grid-template-columns:repeat(${side},minmax(0,9em))">${card.map((x, i) => `<button type="button" class="btn" data-bingo="${i}" aria-pressed="false" style="overflow-wrap:anywhere;min-height:3.5em">${x.file ? face(x, true) : esc(x.word)}</button>`).join('')}</div><p><button type="button" class="btn" data-next-clue>${w.nextClue}</button></p><p role="status" data-note></p>`;
      // A clue whose word is already marked is passed over.
      const show = () => { while (marked.has(card.indexOf(calls[call % calls.length]))) call++; $('[data-clue]', el).textContent = calls[call % calls.length].meaning; };
      show();
      const end = right => { $('[data-next-clue]', el)?.closest('p').remove(); api.done('', right, right ? w.bingoWin : ' '); };
      return {
        click: target => {
          if (target.closest('[data-next-clue]')) { call++; return show(); }
          const button = target.closest('[data-bingo]');
          if (!button) return;
          const at = +button.dataset.bingo;
          if (card[at] !== calls[call % calls.length]) { $('[data-note]', el).textContent = api.words.notThat; return; }
          marked.add(at);
          button.classList.add('main');
          button.setAttribute('aria-pressed', 'true');
          button.prepend('✓ ');
          $('[data-note]', el).textContent = api.words.right;
          if (lines.some(line => line.every(i => marked.has(i)))) { api.point(); return end(true); }
          api.pass();
          call++;
          show();
        },
        show: () => end(false),
      };
    });

    // A locked room: a wrong answer can be tried again, and only the right one opens the lock.
    const lockCard = kit.lockCard || (({ ask, choices, correct, why, n, of }) => (el, api) => {
      const w = WORDS[api.lang];
      let clean = true;
      el.innerHTML = `<p class="hint">${w.lock} ${n} / ${of}</p><div>${ask}</div>${choices.map((c, i) => `<p><button type="button" class="btn" data-lock="${i}">${esc(c)}</button></p>`).join('')}<p role="status" data-note></p>`;
      const end = () => { $$('[data-lock]', el).forEach((b, i) => { b.disabled = true; if (i === correct) { b.classList.add('main'); b.textContent = '✓ ' + b.textContent; } }); $('[data-note]', el).textContent = ''; api.done(why, true, w.opened); };
      return {
        click: target => {
          const button = target.closest('[data-lock]');
          if (!button || button.disabled) return;
          if (+button.dataset.lock !== correct) { clean = false; button.disabled = true; $('[data-note]', el).textContent = w.tryAgain; return; }
          if (clean) api.point();
          end();
        },
        show: end,
      };
    });

    // Nine questions in three columns, worth 1, 2 or 3 points. The team that answers takes the points.
    const boardCard = kit.boardCard || (({ columns }) => (el, api) => {
      const w = WORDS[api.lang], used = new Set();
      const board = note => {
        el.innerHTML = `<div style="${style};grid-template-columns:repeat(3,minmax(0,1fr))">${w.boards.map(x => `<strong>${esc(x)}</strong>`).join('')}${[0, 1, 2].flatMap(row => columns.map((column, c) => `<button type="button" class="btn main" data-cell="${c},${row}"${used.has(`${c},${row}`) || !column[row] ? ' disabled' : ''}>${used.has(`${c},${row}`) ? '—' : `${row + 1} ${row ? w.points : w.point}`}</button>`)).join('')}</div><p role="status">${note}</p>`;
      };
      board('');
      let open = null;
      const total = columns.reduce((n, c) => n + Math.min(3, c.length), 0);
      const answered = chosen => {
        const right = chosen === open.correct;
        if (right) for (let i = 0; i < open.points; i++) api.point();
        board(`${right ? api.words.right : api.words.wrong.split('.')[0] + '.'} ✓ ${esc(open.choices[open.correct])}. ${open.why}`);
        open = null;
        if (used.size === total) return api.done('', true, ' ');
        api.pass();
        api.clock();
      };
      return {
        click: target => {
          const cell = target.closest('[data-cell]');
          if (cell) {
            const [c, row] = cell.dataset.cell.split(',').map(Number);
            open = { ...columns[c][row], points: row + 1 };
            used.add(cell.dataset.cell);
            api.clock();
            el.innerHTML = `<p>${open.points} ${open.points > 1 ? w.points : w.point}</p><div>${open.ask}</div>${open.choices.map((x, i) => `<p><button type="button" class="btn" data-answer="${i}">${esc(x)}</button></p>`).join('')}`;
            return;
          }
          const answer = target.closest('[data-answer]');
          if (answer && open) answered(+answer.dataset.answer);
        },
        // The time is for one question. While a team is still choosing, it starts again.
        show: () => open ? answered(-1) : api.clock(),
      };
    });

    const fromChoice = (items, { level, rich }) => items.map(x => choiceCard({ ask: `<p>${esc(x.q)}</p>`, ...choose(x.answer, x.wrong, level), why: `${esc(x.why)} ${cite(x.ref, rich)}` }));
    const prompts = kind => ({ more, only, rich, lang, count }) => pick(mine(more[kind], only), count).map(x =>
      revealCard({ ask: `<p><strong>${esc(x.prompt)}</strong></p>`, notes: `${esc(x.notes)} ${cite(x.ref, rich)}`, hint: ['charades', 'drawing'].includes(kind) ? `${WORDS[lang].readyWord} ${WORDS[lang].quiet}` : kind === 'treasure' ? cite(x.ref, rich) : '' }));
    const fromLessons = async (talk, only) => { const data = await talk(); return only ? [data.lessons[only]].filter(Boolean) : Object.values(data.lessons); };
    const verseList = (memory, lang, count) => Promise.all(pick(memory, count).map(async ref => ({ ref, verse: await text(ref, lang) })));
    const questions = (quiz, level, rich) => quiz.map(q => { const right = kit.plain(q.choices[q.correct]); return { ask: rich(q.q), ...choose(right, q.choices.map(kit.plain), level), why: rich(q.why) }; });

    const BUILD = {
      ...Object.fromEntries(CHOICE.map(kind => [kind, c => fromChoice(pick(mine(c.more[kind], c.only, c.level, 5), c.count), c)])),
      async whosaid({ more, only, level, lang, rich, count }) {
        const names = more.whosaid.map(x => x.name);
        return Promise.all(pick(mine(more.whosaid, only, level, 5), count).map(async x => {
          // The speaker's name is taken out of the verse, so that it does not give the answer away.
          const hide = x.name.split(' ').filter(part => part.length > 2 && !/^(the|nga)$/i.test(part));
          const verse = (await text(x.ref, lang)).replace(new RegExp(`(?<!\\p{L})(${hide.join('|')})(?!\\p{L})`, 'gu'), '_____');
          return choiceCard({ ask: `<p>${WORDS[lang].whoSaid}</p><p>“${esc(verse)}”</p>`, ...choose(x.name, names, level), why: `${esc(x.name)}. ${cite(x.ref, rich)}` });
        }));
      },
      async correction({ memory, drill, lang, rich, count }) {
        const all = await verseList(memory, lang, memory.length);
        // One lesson has one memory verse: the other words then come from its Bible reading.
        const source = memory.length > 2 ? all : await verseList(drill, lang, drill.length);
        const WORD = /\p{L}[\p{L}’'-]{3,}/u;
        const pool = [...new Set(source.flatMap(v => v.verse.split(' ').map(x => x.match(WORD)?.[0]).filter(Boolean)))];
        return pick(all, count).flatMap(({ ref, verse }) => {
          const words = verse.split(' '), places = words.map((x, i) => [x, i]).filter(([x]) => WORD.test(x));
          if (!places.length) return [];
          const [word, at] = pick(places, 1)[0], real = word.match(WORD)[0];
          const other = pick(like(real, pool.filter(x => !verse.toLowerCase().includes(x.toLowerCase()))), 1)[0];
          if (!other) return [];
          return [spotCard({ words, at, wrong: word.replace(real, other), verse, ref: cite(ref, rich) })];
        });
      },
      // Verses said less surely come back sooner. What was said is remembered on this device only.
      async review({ memory, lang, rich, count, progress }) {
        const box = progress.boxes();
        const due = [...memory].sort((a, b) => (box[a] || 0) - (box[b] || 0) || Math.random() - 0.5).slice(0, count);
        return Promise.all(due.map(async ref => {
          const card = flashCard({ front: refName(refList(ref)[0], LANG_ED[lang]), verse: await text(ref, lang), ref: cite(ref, rich) });
          return (el, api) => {
            const made = card(el, api);
            return { ...made, click: target => { const said = target.closest('[data-said]'); if (said) progress.box(ref, said.dataset.said === '1'); made.click(target); } };
          };
        }));
      },
      journeys: ({ more, only, level, w, lang, rich }) => pick(mine(more.journeys, only, level, 2), only ? 3 : 4).map(x =>
        orderCard({ ask: `<strong>${esc(x.name)}</strong><br>${WORDS[lang].inStops}`, pieces: x.stops, why: cite(x.ref, rich) })),
      prophecy: ({ more, only, level, lang, rich }) => (only ? [0] : [0, 1]).map(() => {
        const first = mine(more.prophecy, only, level, 3), some = [...pick(first, 4), ...pick(more.prophecy.filter(x => !first.includes(x)), Math.max(0, 3 - first.length))];
        const card = matchCard({ pairs: some.map(x => [`${x.name} (${refName(refList(x.promise)[0], LANG_ED[lang])})`, refName(refList(x.fulfilled)[0], LANG_ED[lang])]), why: some.map(x => `${cite(x.promise, rich)} → ${cite(x.fulfilled, rich)}`).join(' · ') });
        return (el, api) => { const made = card(el, api); $('p', el).textContent = WORDS[lang].matchRef; return made; };
      }),
      doctrine: ({ more, level, lang, rich }) => [0, 1].map(() => {
        const some = pick(upTo(more.terms, level, 6), [3, 4, 5][level - 1]);
        const card = matchCard({ pairs: some.map(x => [x.word, x.meaning]), why: some.map(x => `${esc(x.word)}: ${cite(x.ref, rich)}`).join(' · ') });
        return (el, api) => { const made = card(el, api); $('p', el).textContent = WORDS[lang].matchTerm; return made; };
      }),
      crossword: ({ more, level }) => [0, 1].slice(0, level === 1 ? 1 : 2).map(() =>
        crossCard({ items: pick(upTo(more.terms, level, 8), [5, 7, 9][level - 1]).map(x => ({ word: x.word, clue: x.meaning })) })),
      async wordsearch({ more, only, level, memory, lang }) {
        // One lesson: the words of its memory verse. Otherwise the doctrine words of the level.
        const words = only ? [...new Set((await text(memory[0], lang)).match(/\p{L}{4,}/gu))] : upTo(more.terms, level, 8).map(x => x.word);
        return [searchCard({ list: pick(words, level + 4) })];
      },
      bingo: async ({ more, level, pictureCards }) => {
        const all = await pictureCards(); // ages 3–6: pictures; the leader reads the word aloud
        return [bingoCard({ terms: all.length ? all.map(x => ({ ...x, meaning: x.word })) : upTo(more.terms, level, level === 1 ? 9 : 16), side: level === 1 ? 3 : 4 })];
      },
      secret: async ({ memory, lang, rich, level }) => (await verseList(memory, lang, level + 2)).map(({ ref, verse }) => secretCard({ verse, ref: cite(ref, rich) })),
      taboo: ({ more, level, lang, rich, count }) => pick(upTo(more.terms, level, 6), count).map(x =>
        revealCard({ ask: `<p><strong>${esc(x.word)}</strong></p><p>${WORDS[lang].avoid}: ${x.avoid.map(esc).join(', ')}</p>`, notes: `${esc(x.meaning)} ${cite(x.ref, rich)}`, hint: WORDS[lang].readyWord, done: WORDS[lang].guessed })),
      escape: ({ quiz, rich, level }) => { const some = pick(quiz, level === 1 ? 3 : 5); return some.map((q, i) => lockCard({ ...questions([q], level, rich)[0], n: i + 1, of: some.length })); },
      facts: ({ more, only, level, w, lang, rich, count }) => pick(mine(more.facts, only, level, 5), count).map(x =>
        choiceCard({ ask: `<p><strong>${esc(x.statement)}</strong></p>`, choices: [WORDS[lang].bible, WORDS[lang].notBible], correct: x.bible ? 0 : 1, why: `${esc(x.why)} ${cite(x.ref, rich)}` })),
      salvation: ({ quizBy, only, level, rich, count }) => pick(Object.entries(quizBy).filter(([id]) => only ? id === only : SALVATION.includes(id)).flatMap(([, q]) => q), count)
        .map(q => choiceCard(questions([q], level, rich)[0])),
      async situations({ talk, only, rich, count }) {
        const steps = (await fromLessons(talk, only)).flatMap(([, application]) => application);
        return pick(steps, Math.min(count, 5)).map(step => revealCard({ ask: `<p><strong>${rich(step)}</strong></p>` }));
      },
      async discussion({ talk, only, rich, count }) {
        const asked = (await fromLessons(talk, only)).flatMap(([discussion]) => discussion);
        return pick(asked, Math.min(count, 5)).map(([q, a]) => revealCard({ ask: `<p><strong>${rich(q)}</strong></p>`, notes: rich(a) }));
      },
      async quizshow({ quiz, play, memory, drill, lang, age, rich, level, only }) {
        const name = ref => refName(refList(ref)[0], LANG_ED[lang]);
        const verses = age === 'LE' ? [] : await verseList(memory, lang, 3);
        const who = pick(only ? play.who.filter(x => x.lessons?.includes(only)) : play.who, 3);
        return [boardCard({ columns: [
          questions(pick(quiz, 3), level, rich),
          // Ages 3–6 do not know references: they say the missing word.
          age === 'LE' ? await gaps({ memory, lang, rich, level, count: 3 }) : verses.map(({ ref, verse }) => ({ ask: `<p>${esc(verse)}</p>`, ...choose(name(ref), [...new Set(elsewhere(ref, drill).map(name))], level), why: cite(ref, rich) })),
          who.map(x => ({ ask: `<p>${esc(x.clues[0])} ${esc(x.clues[1] || '')}</p>`, ...choose(x.name, play.who.map(y => y.name), level), why: cite(x.ref, rich) })),
        ] })];
      },
      // A mix in which the teams take turns.
      async challenge(c) {
        // The two quiz kinds share no question, and ages 3–6 are not asked for references.
        const quiz = shuffle(c.quiz), half = Math.ceil(quiz.length / 2);
        const made = await Promise.all([['trivia', quiz.slice(0, half)], ['truefalse', quiz.slice(half)], ['who'], [c.age === 'LE' ? 'verse' : 'reference']]
          .map(([kind, some]) => kit.BUILD[kind]({ ...c, quiz: some, count: 3 })));
        return shuffle(made.flat()).slice(0, c.count);
      },
      // Easy questions first, then medium, then hard.
      async progressive(c) {
        const each = c.count === 5 ? 2 : 3, quiz = pick(c.quiz, each * 3), size = Math.ceil(quiz.length / 3); // no question comes twice
        return [1, 2, 3].flatMap(level => kit.BUILD.trivia({ ...c, level, quiz: quiz.slice((level - 1) * size, level * size), count: size }));
      },
      charades: prompts('charades'), drawing: prompts('drawing'), treasure: prompts('treasure'), gospel: prompts('gospel'), peer: prompts('peer'),
    };
    return BUILD;
  }

  return { WORDS, GROUPS, available, build, wordsearch, crossword, code };
})();
