// My Songs: the songs and hymns a person adds, in any language, kept on this device (IndexedDB) until that person deletes
// them. They are never mixed into the official hymnals: an update of the app cannot change them, they cannot change an
// official hymn, and they need no password.
const FOTMySongs = (() => {
  // ---------- languages and sections ----------
  // Any language can be typed. A known one also gets its code, so that the browser picks the right letters.
  const LANGUAGES = { en: 'English', tl: 'Tagalog', ceb: 'Bisaya (Cebuano)', ilo: 'Ilocano', hil: 'Hiligaynon (Ilonggo)', war: 'Waray', bik: 'Bikol', pam: 'Kapampangan', pag: 'Pangasinan', cbk: 'Chavacano', tsg: 'Tausug',
    mrw: 'Maranao', mdh: 'Maguindanao', es: 'Spanish', pt: 'Portuguese', fr: 'French', de: 'German', it: 'Italian', nl: 'Dutch', la: 'Latin', ro: 'Romanian', pl: 'Polish', ru: 'Russian', uk: 'Ukrainian', el: 'Greek', he: 'Hebrew',
    ar: 'Arabic', fa: 'Persian', ur: 'Urdu', hi: 'Hindi', bn: 'Bengali', ta: 'Tamil', te: 'Telugu', ml: 'Malayalam', ne: 'Nepali', my: 'Burmese', th: 'Thai', vi: 'Vietnamese', km: 'Khmer', lo: 'Lao', id: 'Indonesian', ms: 'Malay',
    zh: 'Chinese', ja: 'Japanese', ko: 'Korean', sw: 'Swahili', yo: 'Yoruba', ig: 'Igbo', ha: 'Hausa', zu: 'Zulu', am: 'Amharic', ht: 'Haitian Creole', haw: 'Hawaiian', sm: 'Samoan' };
  const ALSO = { bisaya: 'ceb', cebuano: 'ceb', 'cebuano / bisaya': 'ceb', filipino: 'tl', fil: 'tl', pilipino: 'tl', hiligaynon: 'hil', ilonggo: 'hil', ilokano: 'ilo', bicol: 'bik', mandarin: 'zh', 'español': 'es', 'português': 'pt', 'français': 'fr', deutsch: 'de' };
  // 'Ilocano', 'ilo' or 'Ivatan' → { code, name }. 'und' is the standard code for a language that has no code here.
  function language(text) {
    const typed = String(text ?? '').trim().replace(/\s+/g, ' ').slice(0, 40), low = typed.toLowerCase();
    if (!typed || low === 'und') return { code: 'und', name: '' };
    const code = Object.hasOwn(LANGUAGES, low) ? low : ALSO[low] || Object.keys(LANGUAGES).find(k => LANGUAGES[k].toLowerCase() === low);
    return code ? { code, name: LANGUAGES[code] } : { code: 'und', name: typed };
  }
  const languageOf = song => song.languageName || LANGUAGES[song.language] || '';
  const SECTIONS = { verse: 'Verse', chorus: 'Chorus', refrain: 'Refrain', bridge: 'Bridge', ending: 'Ending', other: 'Custom section' };
  // Every section with the name it is shown by, on the page and on the slides: Verse 1, Chorus, Bridge, a custom name.
  function named(parts) {
    let verse = 0;
    return parts.map(p => ({ ...p, label: p.kind === 'verse' ? 'Verse ' + (++verse) : p.kind === 'other' ? p.name || '' : SECTIONS[p.kind] || '' }));
  }

  let list = [], loaded = null, database = null;
  const listeners = new Set();
  const blocked = () => Error('This browser does not let the app save on this device. Private windows do that. Open the app in an ordinary window.');
  const db = () => database ||= new Promise((ok, no) => {
    const request = indexedDB.open('fot-my-songs', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('hymns', { keyPath: 'id' });
    request.onsuccess = () => { request.result.onclose = () => { database = null; }; ok(request.result); };
    request.onerror = request.onblocked = () => no(blocked());
  }).catch(error => { database = null; throw error.name === 'Error' ? error : blocked(); });
  async function use(mode, action) {
    const t = (await db()).transaction('hymns', mode), request = action(t.objectStore('hymns'));
    return new Promise((ok, no) => { t.oncomplete = () => ok(request?.result); t.onerror = t.onabort = () => no(Error('The song could not be saved on this device. Free some space and try again.')); });
  }
  // Another window of the app hears about a change too.
  const wire = typeof BroadcastChannel === 'function' && typeof window !== 'undefined' ? new BroadcastChannel('fot-my-songs') : null;
  const tell = () => listeners.forEach(fn => fn());
  const fresh = async () => { list = (await use('readonly', store => store.getAll())).map(h => Object.freeze(h)); tell(); };
  if (wire) wire.onmessage = () => { if (loaded) fresh().catch(() => {}); };
  const changed = async () => { await fresh(); wire?.postMessage('changed'); };

  // Where saving is not allowed the list is empty; saving then says so.
  const load = () => loaded ||= fresh().catch(() => { loaded = null; });
  const newId = () => 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  async function saveAll(hymns) {
    await loadLater(['hymnEditor']);
    const now = new Date().toISOString();
    const ready = hymns.map(h => { const old = list.find(x => x.id === h.id); return { ...FOTHymnEditor.normalize(h), id: h.id || newId(), created: old?.created || now, updated: now }; });
    await use('readwrite', store => { for (const h of ready) store.put(JSON.parse(JSON.stringify(h))); });
    try { await navigator.storage?.persist?.(); } catch { /* not offered */ }
    await changed();
    return ready.map(h => list.find(x => x.id === h.id));
  }
  const save = async hymn => (await saveAll([hymn]))[0];
  const remove = async id => { await use('readwrite', store => store.delete(id)); await changed(); };

  // ---------- the same number or the same title ----------
  const plain = s => String(s ?? '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
  const number = s => String(s ?? '').trim().toUpperCase().replace(/^([A-Z-]*)0+(?=\d)/, '$1');
  function official() {
    return [...(typeof FOT_ENGLISH_HYMNS !== 'undefined' ? FOT_ENGLISH_HYMNS : []).map(h => ({ language: 'en', number: h.number, title: h.title })),
      ...(typeof FOTHymnVault !== 'undefined' ? FOTHymnVault.records() : []).map(h => ({ language: 'ceb', number: String(h.number), title: h.title }))];
  }
  // → [{ hymn, mine, by: 'number' | 'title' | 'number and title' }], this person's own songs first.
  function alike(hymn, books = official()) {
    const found = (h, mine) => {
      const n = Boolean(number(hymn.number)) && h.language === hymn.language && (h.languageName || '') === (hymn.languageName || '') && number(h.number) === number(hymn.number), t = plain(h.title) === plain(hymn.title);
      return n || t ? [{ hymn: h, mine, by: n && t ? 'number and title' : n ? 'number' : 'title' }] : [];
    };
    return [...list.filter(h => h.id !== hymn.id).flatMap(h => found(h, true)), ...books.flatMap(h => found(h, false))];
  }
  const backup = () => JSON.stringify({ format: 'fot-my-songs', version: 1, saved: new Date().toISOString(), songs: list }, null, 1);

  return Object.freeze({
    LANGUAGES, SECTIONS, language, languageOf, named, load, all: () => list, get: id => list.find(h => h.id === id) || null, save, saveAll, remove, alike, official, backup,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTMySongs;
