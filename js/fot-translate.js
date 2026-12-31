// The one translation layer for presentation text. It reuses the app's own dictionaries (UI strings and
// Bisaya titles), then translations the operator typed, then the browser's on-device translator if it has one.
// It is never given Scripture or hymn lyrics, and it never changes the stored original.
const FOTTranslate = (() => {
  const KEY = 'fot-translations-v1', LANGS = { en: 'English', tl: 'Tagalog', ceb: 'Cebuano' }, CODE = { en: 'en', tl: 'fil', ceb: 'ceb' };
  const PHRASES = {
    'God Bless': { tl: 'Pagpalain Kayo ng Diyos', ceb: 'Panalanginan Kamo sa Dios' },
    'Happy Birthday': { tl: 'Maligayang Kaarawan', ceb: 'Malipayong Adlawng Natawhan' },
  };
  const LABEL = {
    original: 'Original text', verified: 'Verified translation', operator: 'Your translation',
    machine: 'Machine translation: read it before Go Live', unavailable: 'No translation available: showing the original',
  };
  const storage = () => { try { return globalThis.localStorage; } catch { return null; } };
  let cache = null;
  function all() {
    if (cache) return cache;
    try { cache = JSON.parse(storage()?.getItem(KEY) || '{}'); } catch { cache = {}; }
    return cache;
  }
  const save = () => { try { storage()?.setItem(KEY, JSON.stringify(cache)); } catch { /* full or blocked: keep for this session */ } };
  const id = (from, to, text) => from + '>' + to + '|' + text;

  function verified(text, to) {
    if (PHRASES[text]?.[to]) return PHRASES[text][to];
    if (to === 'ceb' && typeof CEB !== 'undefined' && Object.hasOwn(CEB, text)) return CEB[text];
    if (typeof UI !== 'undefined') {
      const key = Object.keys(UI.en).find(k => UI.en[k] === text);
      if (key && UI[to]?.[key]) return UI[to][key];
    }
    return null;
  }

  function remember(from, to, text, value) {
    all();
    if (value && value.trim() && value !== text) cache[id(from, to, text)] = { t: value, s: 'operator' };
    else delete cache[id(from, to, text)];
    save();
  }

  const translators = {};
  async function machine(text, from, to) {
    const api = globalThis.Translator;
    if (!api?.create) return null;
    const pair = { sourceLanguage: CODE[from], targetLanguage: CODE[to] };
    try {
      if (api.availability && await api.availability(pair) === 'unavailable') return null;
      translators[from + to] ||= api.create(pair);
      const out = [];
      for (const line of text.split('\n')) out.push(line.trim() ? await (await translators[from + to]).translate(line) : line);
      return out.join('\n');
    } catch { delete translators[from + to]; return null; }
  }

  // approved: nobody reads the words before they are shown (js/phone-show.js), so a machine translation is never used.
  async function translate(text, to, from = 'en', approved = false) {
    const source = String(text ?? '');
    if (!source.trim() || to === from || !LANGS[to]) return { text: source, status: 'original' };
    const known = from === 'en' && verified(source, to);
    if (known) return { text: known, status: 'verified' };
    const saved = all()[id(from, to, source)];
    if (saved && !(approved && saved.s === 'machine')) return { text: saved.t, status: saved.s };
    const out = approved ? null : await machine(source, from, to);
    if (out) { cache[id(from, to, source)] = { t: out, s: 'machine' }; save(); return { text: out, status: 'machine' }; }
    return { text: source, status: 'unavailable' };
  }

  // The weakest status of a set of slides is the one the operator must know about.
  const worst = list => ['unavailable', 'machine', 'operator', 'verified'].find(s => list.includes(s)) || 'original';
  return Object.freeze({ translate, remember, worst, LANGS, LABEL, reset() { cache = null; } });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTTranslate;
