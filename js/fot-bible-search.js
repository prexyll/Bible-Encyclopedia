// Smart Bible Search: references and remembered words across KJV, Ang Dating Biblia and Bugna, offline.
// The Scripture files are only read, never changed. The word index is built in memory the first time it is needed.
const FOTBibleSearch = (() => {
  const EDITIONS = ['KJV', 'ADB', 'BUGNA'];
  // Accents, apostrophes and hyphens are ignored, so "pag-ibig", "pagibig" and "Lord's" match as typed.
  const normalize = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[’'`\-]/g, '').replace(/[^a-z0-9ñ]+/g, ' ').trim();

  // Edit distance with swapped letters counted once; gives up early when it must exceed max.
  function distance(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let before = [], row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      let low = i;
      for (let j = 1; j <= b.length; j++) {
        let d = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, before[j - 2] + 1);
        next[j] = d; if (d < low) low = d;
      }
      if (low > max) return max + 1;
      before = row; row = next;
    }
    return row[b.length];
  }

  // ---------- references ----------
  // "Jn 3:16", "john 3 16-18", "Psalm 23", "Jhon 3:16". Returns {ref, corrected} or null.
  function reference(query, { parse, books }) {
    let q = String(query).trim().replace(/[–—]/g, '-').replace(/[\s:.\-]+$/, '');
    q = q.replace(/(\d+)\s+(\d+(?:\s*-\s*\d+)?)$/, '$1:$2');
    if (!/\d/.test(q)) return null;
    // Tagalog and Cebuano titles are often said without "Mga": Awit 23, Salmo 23, Romano 8.
    const direct = parse(q) || parse('Mga ' + q);
    if (direct) return direct.c2 === direct.c && direct.v && direct.v2 < direct.v ? null : { ref: direct, corrected: false };
    const m = q.match(/^((?:[1-3]\s*)?[A-Za-zÀ-ÿñÑ' ]{3,}?)\.?\s*(\d.*)$/);
    if (!m) return null;
    const wanted = normalize(m[1]).replace(/ /g, '');
    let best = null, score = 3;
    for (const book of books) for (const edition of EDITIONS) {
      const name = normalize(book[edition]).replace(/ /g, '');
      if (name[0] !== wanted[0]) continue;
      const d = distance(wanted, name, wanted.length > 6 ? 2 : 1);
      if (d <= (wanted.length > 6 ? 2 : 1) && d < score) { score = d; best = book; }
    }
    const fixed = best && parse(best.KJV + ' ' + m[2]);
    return fixed ? { ref: fixed, corrected: true } : null;
  }

  // ---------- word index ----------
  // load(edition, bookId) resolves to chapters[verse[]].
  function create({ load, books, parse, pause = () => new Promise(r => setTimeout(r, 0)) }) {
    const index = {}; // edition -> {text: Map(id -> normalized), words: Map(word -> ids[])}
    let building = null, ready = false;

    function prepare(progress = () => {}) {
      return building ||= (async () => {
        let done = 0;
        for (const edition of EDITIONS) {
          const text = new Map(), words = new Map();
          for (const book of books) {
            const chapters = await load(edition, book.id);
            chapters.forEach((verses, c) => verses.forEach((raw, v) => {
              const plain = normalize(raw);
              if (!plain) return;
              const id = book.id * 1e6 + (c + 1) * 1e3 + v + 1;
              text.set(id, plain);
              for (const word of new Set(plain.split(' '))) {
                const list = words.get(word);
                if (list) list.push(id); else words.set(word, [id]);
              }
            }));
            progress(++done / (EDITIONS.length * books.length));
            await pause();
          }
          index[edition] = { text, words };
        }
        ready = true;
      })().catch(error => { building = null; throw error; });
    }

    // Vocabulary words that can stand for one typed word, each with a penalty.
    function variants(words, term, typing) {
      const found = new Map();
      if (words.has(term)) found.set(term, 0);
      if (typing && term.length >= 2) for (const word of words.keys()) if (word !== term && word.startsWith(term)) found.set(word, 1);
      if (!found.size && term.length >= 4) {
        const max = term.length >= 8 ? 2 : 1;
        for (const word of words.keys()) {
          const d = distance(term, word, max);
          if (d <= max) found.set(word, 4 + d);
        }
      }
      return found;
    }

    function searchEdition(edition, terms, phrase) {
      const { text, words } = index[edition];
      const sets = terms.map((term, i) => {
        const ids = new Map();
        for (const [word, cost] of variants(words, term, i === terms.length - 1))
          for (const id of words.get(word)) if (!ids.has(id) || ids.get(id) > cost) ids.set(id, cost);
        return ids;
      });
      // With four or more words, one may be wrong or missing.
      const need = terms.length >= 4 ? terms.length - 1 : terms.length;
      const hits = new Map();
      for (const ids of sets) for (const [id, cost] of ids) {
        const hit = hits.get(id);
        if (hit) { hit.count++; hit.cost += cost; } else hits.set(id, { count: 1, cost });
      }
      const out = [];
      for (const [id, hit] of hits) {
        if (hit.count < need) continue;
        const padded = ' ' + text.get(id) + ' ';
        let score;
        if (padded.includes(' ' + phrase + ' ')) score = 1000;
        else if (padded.includes(' ' + phrase)) score = 900;
        else score = (hit.count === terms.length ? 600 : 300) - hit.cost * 20;
        out.push({ id, score });
      }
      return out;
    }

    // Results ranked: exact reference, exact phrase, all words, then close spellings. One entry per verse.
    async function search(query, { prefer = 'KJV', limit = 40 } = {}) {
      const results = [];
      const typed = reference(query, { parse, books });
      if (typed) {
        const { ref } = typed;
        const chapter = (await load(prefer, ref.b))[ref.c - 1];
        results.push({ type: 'reference', ref, editions: [], edition: prefer, corrected: typed.corrected, excerpt: chapter?.[(ref.v || 1) - 1] || '' });
        return results;
      }
      const phrase = normalize(query);
      if (phrase.length < 3 || !ready) return results;
      const terms = phrase.split(' ').slice(0, 24);
      const found = new Map();
      for (const edition of EDITIONS) for (const { id, score } of searchEdition(edition, terms, phrase)) {
        const entry = found.get(id);
        if (!entry) found.set(id, { id, score, editions: [edition] });
        else {
          entry.editions.push(edition);
          if (score > entry.score) { entry.score = score; entry.editions = [edition, ...entry.editions.filter(e => e !== edition)]; }
        }
      }
      const best = [...found.values()].sort((a, b) => b.score - a.score || a.id - b.id).slice(0, limit);
      for (const hit of best) {
        const b = Math.floor(hit.id / 1e6), c = Math.floor(hit.id / 1e3) % 1000, v = hit.id % 1000;
        const edition = hit.editions[0];
        results.push({ type: hit.score >= 900 ? 'phrase' : hit.score >= 500 ? 'words' : 'close', ref: { b, c, v, c2: c, v2: v },
          editions: EDITIONS.filter(e => hit.editions.includes(e)), edition, excerpt: (await load(edition, b))[c - 1][v - 1] });
      }
      return results;
    }

    return Object.freeze({ prepare, search, get ready() { return ready; } });
  }
  return Object.freeze({ create, reference, normalize, distance, EDITIONS });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTBibleSearch;
