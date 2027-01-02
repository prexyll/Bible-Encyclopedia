// Shared helpers: language, verse references, Bible loading, details panel, saved notes.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { toast(t('nosave')); return false; } },
};

// ---------- Language ----------
const EDITIONS = { KJV: 'King James (English)', ADB: 'Ang Dating Biblia (Tagalog)', BUGNA: 'Ang Biblia, Bugna (Cebuano)' };
const LANG_ED = { en: 'KJV', tl: 'ADB', ceb: 'BUGNA' };
const ED_LANG = { KJV: 'en', ADB: 'fil', BUGNA: 'ceb' };
const ED_SHORT = { KJV: 'KJV', ADB: 'Ang Dating Biblia', BUGNA: 'Bugna' };
const UI = {
  en: { teach: 'Teach', home: 'Home', time: 'Timeline', prophecy: 'Prophecy', bible: 'Bible', links: 'Links', calendar: 'Calendar', study: 'Study', about: 'About', more: 'More', search: 'Search', find: 'Word or verse', all: 'All time', back: 'Back', next: 'Next', prev: 'Previous', play: 'Play', pause: 'Pause', compare: 'Compare 3 Bibles', related: 'MySword cross references', map: 'Connection map', openBible: 'Open in Bible', fulfilled: 'Fulfilled', partly: 'Partly fulfilled', future: 'Still future', type: 'A picture (type)', save: 'Save', copy: 'Copy', today: 'Today', given: 'Given', done: 'Fulfilled', lessons: 'Lessons', endtimes: 'End times chart', loading: 'Loading…', none: 'Nothing found.', nosave: 'This browser blocks saving. Your change was not kept.', english: '', chosen: 'Showing {0}, your choice. The language buttons use {1}.', useTop: 'Use {0}' },
  tl: { teach: 'Pagtuturo', home: 'Simula', time: 'Timeline', prophecy: 'Propesiya', bible: 'Biblia', links: 'Ugnayan', calendar: 'Kalendaryo', study: 'Pag-aaral', about: 'Tungkol sa FOT', more: 'Iba pa', search: 'Hanapin', find: 'Salita o talata', all: 'Lahat ng panahon', back: 'Bumalik', next: 'Susunod', prev: 'Nauna', play: 'I-play', pause: 'Ihinto', compare: 'Ihambing ang 3 Biblia', related: 'Mga kaugnay na talata', map: 'Mapa ng ugnayan', openBible: 'Buksan sa Biblia', fulfilled: 'Natupad na', partly: 'Bahagyang natupad', future: 'Mangyayari pa', type: 'Larawan (tipo)', save: 'I-save', copy: 'Kopyahin', today: 'Ngayon', given: 'Ibinigay', done: 'Natupad', lessons: 'Mga aralin', endtimes: 'Tsart ng huling panahon', loading: 'Naglo-load…', none: 'Walang nakita.', nosave: 'Hindi pinapayagan ng browser ang pag-save. Hindi naitago ang binago mo.', english: 'Nasa Ingles pa ang mga paliwanag.', chosen: '{0} ang pinili mong ipakita. {1} ang gamit ng napiling wika.', useTop: 'Gamitin ang {0}' },
  ceb: { teach: 'Pagtudlo', home: 'Sinugdanan', time: 'Timeline', prophecy: 'Propesiya', bible: 'Biblia', links: 'Koneksyon', calendar: 'Kalendaryo', study: 'Pagtuon', about: 'Bahin sa FOT', more: 'Uban pa', search: 'Pangita', find: 'Pulong o bersikulo', all: 'Tanang panahon', back: 'Balik', next: 'Sunod', prev: 'Nauna', play: 'I-play', pause: 'Hunong', compare: 'Itandi ang 3 ka Biblia', related: 'Mga may kalabotan nga bersikulo', map: 'Mapa sa koneksyon', openBible: 'Ablihi sa Biblia', fulfilled: 'Natuman na', partly: 'Natuman ang uban', future: 'Mahitabo pa', type: 'Hulagway (tipo)', save: 'I-save', copy: 'Kopyaha', today: 'Karon', given: 'Gihatag', done: 'Natuman', lessons: 'Mga leksyon', endtimes: 'Tsart sa kataposang panahon', loading: 'Nagkarga…', none: 'Walay nakita.', nosave: 'Dili motugot ang browser sa pag-save. Wala matipigi ang imong giusab.', english: 'English pa ang mga pagpasabot.', chosen: '{0} ang imong gipiling ipakita. {1} ang gamit sa gipiling pinulongan.', useTop: 'Gamita ang {0}' },
};
// Where this visit started. A new reader who followed a link straight to the Timeline is shown the way to Home once.
const ARRIVED = globalThis.location?.hash || '';
// Someone who has never used the app on this device, decided once, before anything is saved. Anything the app saved
// earlier, or an installed earlier version, means a returning reader: their view stays as it was.
const NEW_HERE = (() => {
  try {
    const known = localStorage.getItem('be-new');
    if (known !== null) return known === '1';
    const used = !!navigator.serviceWorker?.controller || Object.keys(localStorage).some(k => /^(be|fot)[-_]/i.test(k));
    localStorage.setItem('be-new', used ? '0' : '1');
    return !used;
  } catch { return false; }
})();
let LANG = (() => { let s; try { s = localStorage.getItem('be-lang'); } catch {} if (UI[s]) return s; const n = (navigator.language || '').toLowerCase(); return n.startsWith('ceb') ? 'ceb' : /^(tl|fil)/.test(n) ? 'tl' : 'en'; })();
const t = k => UI[LANG][k] ?? UI.en[k] ?? k;
const ED = () => LANG_ED[LANG];
// Choosing a language at the top (or in Teaching) ends every earlier Bible choice.
function setLang(l) {
  LANG = l;
  try { localStorage.setItem('be-lang', l); localStorage.removeItem('be-ed'); localStorage.removeItem('be-plus'); } catch {}
  document.dispatchEvent(new Event('fot-language'));
}
// Where a reader picked another Bible than the language's own, say so and offer the way back.
const chosenNote = shown => t('chosen').replace('{0}', EDITIONS[shown]).replace('{1}', EDITIONS[ED()]);
const useTopText = () => t('useTop').replace('{0}', ED_SHORT[ED()]);
// A heading may say "KJV" only while the passages under it are King James.
const scriptureTitle = (king, plain) => ED() === 'KJV' ? king : plain;
const langNote = () => t('english') ? `<p class="hint">${t('english')}</p>` : '';

// ---------- Years. Data uses -4 for 4 BC; maths uses 1 BC = 0 ----------
const astro = y => y < 0 ? y + 1 : y;
const fy = a => { a = Math.round(a); return a <= 0 ? `${1 - a} BC` : `AD ${a}`; };
// The year the chart calls today. Its data was drawn in 2026; every later year moves today, and what is future, along.
const NOW = Math.max(2026, new Date().getFullYear());
const crossYear = () => store.get('be-cross', 33);
// The one rule for dates that hang on the year of the Cross. AD 33 is the app's date; AD 30 is only for comparison.
// The Cross and Pentecost are that year and the baptism of Jesus four years before it. `basis` is the choice a
// date was written with: a date of the life of Jesus, or of the first days of the church, moves with the choice.
const atCross = (y, basis = 33) => y + crossYear() - basis;
// Only years up to `basis` move: what was written as later than the Cross, such as AD 34, does not hang on it.
const crossWords = (text, basis) => {
  const other = text.match(/^AD (33|30) \(others say AD (?:30|33)\)$/);
  if (other) return crossYear() === 33 ? 'AD 33 (others say AD 30)' : `AD ${crossYear()} (main date AD 33)`;
  const move = y => +y >= 24 && +y <= basis ? atCross(+y, basis) : y;
  return text.replace(/AD (\d+)( to (\d+))?/g, (all, a, to, b) => `AD ${move(a)}${to ? ' to ' + move(b) : ''}`);
};
// The calendar year of a history event and of a year in the story parts and book spans, after the choice.
const histYear = e => e.id === 'cross' || e.id === 'pentecost' || e.id === 'baptism' ? atCross(e.year) : e.year;
const storyYear = y => y === 33 || y === 29 ? atCross(y) : y;
// Words that count years from the Cross.
const crossGaps = text => {
  const gap = 33 - crossYear();
  return gap ? String(text).replace(/([\d,]+) years before the Cross/g, (all, n) => `${(n.replace(/,/g, '') - gap).toLocaleString('en-US')} years before the Cross`)
    .replace(/\b37 years (after the Cross|before)/g, (all, rest) => `${37 + gap} years ${rest}`) : text;
};
// Daniel's Seventy Weeks is worked out with the Cross in AD 33, so that one prophecy keeps its own dates.
const prophecyYear = (p, y) => p.id === 'weeks' ? y : storyYear(y);
const prophecyWords = (p, text) => p.id === 'weeks' ? text : crossGaps(crossWords(text, 33));
// Words that name both years, such as "died AD 33 (or AD 30)": the chosen year comes first.
const bothYears = text => crossYear() === 33 ? text : String(text).replace('AD 33 (or AD 30)', 'AD 30 (or AD 33)');
// End of the Cross rule.
const fromCross = a => { const d = Math.round(a) - crossYear(); return d === 0 ? 'the year of the Cross' : `${Math.abs(d)} year${Math.abs(d) === 1 ? '' : 's'} ${d < 0 ? 'before' : 'after'} the Cross`; };

// ---------- Verse references ----------
const CODES = 'Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev'.split(' ');
const EXTRA = { psalm: 19, 'song of songs': 22, ex: 2, jn: 43, mt: 40, mk: 41, lk: 42, rm: 45, jas: 59, phil: 50, php: 50, pr: 20, dt: 5, is: 23, '1 kings': 11, '2 kings': 12, jgs: 7, jud: 65, apoc: 66, salmo: 19, kawikaan: 20, romano: 45, apocalipsis: 66 };
// Bugna writes "I Samuel"; "1 Samuel" names the same book.
const arabic = n => n.replace(/^(I{1,3}) /, (_, roman) => roman.length + ' ');
const squash = s => s.toLowerCase().replace(/\./g, '').replace(/[\s-]+/g, ' ').trim();
const BOOK_ID = (() => {
  const m = new Map();
  const add = (n, id) => { n = squash(n); if (!m.has(n)) m.set(n, id); };
  BIBLE_BOOKS.forEach((b, i) => { for (const e in EDITIONS) { add(b[e], b.id); add(arabic(b[e]), b.id); } add(CODES[i], b.id); add(CODES[i].replace(/^(\d)/, '$1 '), b.id); });
  Object.entries(EXTRA).forEach(([k, v]) => add(k, v));
  return m;
})();
function bookId(name) {
  const n = squash(name);
  if (BOOK_ID.has(n)) return BOOK_ID.get(n);
  if (n.length < 2) return null;
  for (const [k, id] of BOOK_ID) if (k.startsWith(n)) return id;
  return null;
}
const bookName = (id, ed = ED()) => BIBLE_BOOKS[id - 1][ed];
const pad = ([b, c, v]) => b * 1e6 + c * 1e3 + (v || 0);
// "Daniel 9:24-27" -> {b,c,v,c2,v2}; whole chapters have v = 0
function parseRef(s) {
  const m = String(s).trim().replace(/[–—]/g, '-').match(/^((?:[1-3]\s*)?[A-Za-zÀ-ÿñÑ' .-]+?)\.?\s*(\d+)(?:\s*[:.]\s*(\d+)(?:\s*-\s*(?:(\d+):)?(\d+))?|\s*-\s*(\d+))?$/);
  if (!m) return null;
  const b = bookId(m[1]); if (!b) return null;
  const counts = BIBLE_BOOKS[b - 1].counts; let c = +m[2], v = +(m[3] || 0);
  if (counts.length === 1 && !v && c > 1) { v = c; c = 1; }
  if (c < 1 || c > counts.length || v > counts[c - 1]) return null;
  const c2 = +(m[4] || m[6] || c), v2 = +(m[5] || 0) || v;
  if (c2 < c || c2 > counts.length) return null;
  return { b, c, v, c2, v2 };
}
const refName = (r, ed = ED()) => `${bookName(r.b, ed)} ${r.c}${r.v ? ':' + r.v : ''}${r.c2 !== r.c ? (r.v ? `-${r.c2}:${r.v2}` : `-${r.c2}`) : r.v2 > r.v ? '-' + r.v2 : ''}`;
const refUrl = r => `#/bible/${r.b}/${r.c}${r.v ? '/' + r.v : ''}`;
const refLink = (r, label) => `<a class="ref" data-ref="${r.b}.${r.c}.${r.v}.${r.c2}.${r.v2}" href="${refUrl(r)}" translate="no">${esc(label || refName(r))}</a>`;
const refList = s => String(s).split(';').map(x => parseRef(x)).filter(Boolean);
const refLinks = s => refList(s).map(r => refLink(r)).join(' ');
// turn verse names inside a sentence into links. Tagalog and Cebuano book names are matched whole ("Mga Romano 4:3").
const BOOK_WORDS = [...new Set(BIBLE_BOOKS.flatMap(b => [b.ADB, b.BUGNA, arabic(b.BUGNA)]))].sort((a, b) => b.length - a.length).map(n => n.replace(/[ -]/g, '[ -]')).join('|');
const REF_IN_TEXT = new RegExp(String.raw`((?<![\p{L}\p{N}])(?:${BOOK_WORDS})|\b(?:[1-3] )?[A-Z][a-z]+(?: of Solomon)?) (\d+(?::\d+(?:-\d+(?::\d+)?)?|(?:-\d+)?))(?![\d:])`, 'gu');
// Emphasis in the text of a lesson: **bold**, ~~italic~~ and __underlined__. The lesson editor writes these marks; readers never
// see them. marks: for escaped text. unmark: the plain words. perWord: each word with its own marks, so a text can be cut anywhere.
const MARKED = /(\*\*|~~|__)(?=\S)([^\n]*?\S)\1/g, MARK_TAG = { '**': 'strong', '~~': 'em', __: 'u' };
const marks = html => html.replace(/(\*\*|~~|__) \1/g, ' ').replace(MARKED, (_, m, x) => `<${MARK_TAG[m]}>${marks(x)}</${MARK_TAG[m]}>`);
const unmark = s => { const t = String(s ?? '').replace(MARKED, '$2'); return t === String(s ?? '') ? t : unmark(t); };
const perWord = s => String(s ?? '').replace(MARKED, (_, m, x) => perWord(x).replace(/\S+/g, w => m + w + m));
const rich = s => marks(esc(s));
const linkify = s => marks(esc(s).replace(REF_IN_TEXT, (all, b, n) => { const r = /^(AD|BC|Lesson|Year|About|Born|Died)$/.test(b) ? null : parseRef(`${b} ${n}`); return r ? refLink(r, all) : all; }));
// The paragraphs of a lesson text: one for each line. A line that starts with "• " or "1. " is an item of a list.
const richParas = (s, cls = '', say = linkify) => String(s ?? '').split('\n').map(x => { const c = [cls, /^(•|\d+\.) /.test(x) ? 'li' : ''].filter(Boolean).join(' '); return `<p${c ? ` class="${c}"` : ''}>${say(x)}</p>`; }).join('');
const keyOf = (b, c, v) => `${CODES[b - 1]}.${c}.${v}`;
const unkey = k => { const [x, c, v] = k.split('.'); const b = CODES.indexOf(x) + 1; return { b, c: +c, v: +v, c2: +c, v2: +v }; };
const covers = (r, b, c, v) => r.b === b && pad([b, c, v]) >= pad([r.b, r.c, r.v]) && pad([b, c, v]) <= (r.v ? pad([r.b, r.c2, r.v2]) : pad([r.b, r.c2, 999]));

// ---------- Loading a file, with an end to the waiting ----------
// One script element per file while it is on its way. A file that gives no answer for a minute counts as failed, so no
// "Loading" stays for ever; the download goes on, and trying again waits for that same one.
let STALL_MS = 60000;
const onTheWay = {};
function fetchScript(src) {
  const load = onTheWay[src] ||= new Promise((ok, bad) => {
    const s = document.createElement('script'), end = failed => { delete onTheWay[src]; s.remove(); failed ? bad(new Error(`Could not load ${src}`)) : ok(); };
    s.src = src; s.onload = () => end(); s.onerror = () => end(true); document.head.append(s);
  });
  return new Promise((ok, bad) => {
    const timer = setTimeout(() => bad(new Error(`Too slow: ${src}`)), STALL_MS);
    load.then(ok, bad).finally(() => clearTimeout(timer));
  });
}

// ---------- Bible text, one small file per book ----------
const bibleCache = {}, bibleWait = {};
function BE_BOOK(ed, id, chapters) { bibleCache[`${ed}/${id}`] = chapters; }
function loadBook(ed, id) {
  const k = `${ed}/${id}`;
  if (bibleCache[k]) return Promise.resolve(bibleCache[k]);
  return bibleWait[k] ||= fetchScript(`data/bible/${k}.js`).then(() => { if (!bibleCache[k]) throw new Error(k); return bibleCache[k]; })
    .catch(e => { delete bibleWait[k]; throw e; });
}
async function verses(r, ed = ED(), max = 12) {
  const bk = await loadBook(ed, r.b), out = [];
  for (let c = r.c; c <= r.c2; c++) {
    const last = r.v ? (c === r.c2 ? r.v2 : bk[c - 1].length) : bk[c - 1].length;
    for (let v = c === r.c ? r.v || 1 : 1; v <= last; v++) { if (out.length >= max) return Object.assign(out, { more: true }); out.push({ c, v, t: bk[c - 1][v - 1] }); }
  }
  return out;
}
const verseHtml = (vs, r, ed = ED()) => vs.map(x => `<p class="vs" translate="no" lang="${ED_LANG[ed]}"><sup>${r.c !== r.c2 ? x.c + ':' : ''}${x.v}</sup> ${esc(x.t)}</p>`).join('') + (vs.more ? '<p class="hint">The passage continues. Open it in the Bible.</p>' : '');
// fill every <div data-verse="..."> under el
async function fillVerses(el) {
  await Promise.all($$('[data-verse]', el).map(async d => {
    const r = refFromData(d.dataset.verse);
    const ed = d.dataset.ed || ED(), tag = ed === ED() ? '' : `<p class="hint ed-tag">${EDITIONS[ed]}</p>`;
    try { d.innerHTML = tag + verseHtml(await verses(r, ed, +d.dataset.max || 12), r, ed); } catch { d.innerHTML = '<p class="hint">This Bible text could not be loaded.</p>'; }
  }));
}
const refData = r => [r.b, r.c, r.v, r.c2, r.v2].join('.');
const refFromData = s => { const [b, c, v, c2, v2] = s.split('.').map(Number); return { b, c, v: v || 0, c2: c2 || c, v2: v2 || v || 0 }; };

// ---------- Large files loaded after the first page (SPEED.md) ----------
// The file names are in <template id="later"> in index.html. Each group loads once; a failed file can be tried again.
const LATER = { history: ['data/history.js'], timeline: ['js/timeline.js'], lessons: ['data/lessons.js', 'data/fot-daniel-lesson.js', 'data/fot-gospel-five-things.js', 'data/fot-gospel-roads.js', 'data/fot-gospel-three-standards.js'], reader: ['data/strongs.js', 'js/words.js', 'js/bible.js'], maps: ['data/places.js', 'js/map.js'], lines: ['js/lines.js'], slideshow: ['js/presentation.js'], gospel: ['data/gospel-harmony.js', 'js/gospel-harmony.js'], studyPages: ['js/calendar.js', 'js/study.js'], menus: ['js/menus.js'], home: ['js/home.js'], offline: ['js/offline.js'], uiWords: ['js/ui-words.js'], trail: ['js/trail.js'], timelinePeople: ['data/timeline-people.js', 'js/timeline-people.js'], timelineBooks: ['data/timeline-books.js', 'js/timeline-books.js'], guide: ['js/guide.js'], printHome: ['js/print-art.js', 'js/print-home.js'], printBase: ['js/print-qr.js', 'js/print-layout.js', 'js/print-base.js'], printTracts: ['data/print-tracts.js'], printStudio: ['js/print-studio.js'], printPages: ['data/print-sets.js', 'js/print-pages.js'], printDocs: ['js/print-docs.js'], lessonText: ['js/fot-content.js'], bibleSearch: ['js/fot-bible-search.js'], printHandouts: ['js/print-handouts.js'], printBooklets: ['js/print-booklets.js'], printCards: ['js/print-cards.js'], printCharts: ['js/print-charts.js'], printCustom: ['js/print-custom.js'], encyclopedia: ['data/encyclopedia-index.js', 'js/encyclopedia.js'], encTerms: ['data/encyclopedia-terms.js'], encNames: ['data/encyclopedia-people.js', 'data/encyclopedia-places.js'], discipleship: ['data/topic-lessons.js', 'js/topic-lessons.js', 'data/discipleship.js', 'js/discipleship.js'], gospelChron: ['data/gospel-chronology.js'], jesus: ['data/jesus-lessons.js', 'js/jesus-lessons.js'], library: ['data/teaching-library.js'], related: ['data/related-studies.js'], atlas: ['data/atlas.js', 'data/map-study.js', 'js/atlas.js'], mapWild: ['data/map-wild.js'], atlasHills: ['data/atlas-hills.js'], atlasHoly: ['data/atlas-holy.js'], tribes: ['data/tribes.js', 'js/tribes.js'], visuals: ['data/visuals.js', 'data/tribulation.js', 'js/visual-art.js', 'js/drawing-art.js', 'js/drawing-pics.js', 'js/tribulation.js', 'js/visuals.js'], curriculum: ['data/curriculum-lessons.js', 'js/curriculum.js', 'js/lesson-figures.js'], survey: ['data/survey.js', 'js/survey.js'], wordVerses: ['js/word-verses.js'], bibleNotes: ['js/bible-notes.js'], churchHistory: ['data/church-history.js', 'js/church-history.js'], historicalStudies: ['data/historical-studies.js'], comparative: ['data/comparative-studies.js', 'js/comparative-studies.js'], bibleHistory: ['data/bible-history-lessons.js', 'js/bible-history-lessons.js'], bcAd: ['data/bc-ad-lessons.js', 'js/bc-ad-lessons.js'], office: ['js/fot-office.js'], calendarTools: ['js/calendar-tools.js'], calendarLessons: ['data/calendar-lessons.js', 'js/calendar-lessons.js'], control: ['js/fot-media.js', 'js/fot-media-player.js', 'js/fot-library-view.js', 'js/fot-control-center.js'], showLibrary: ['js/fot-library-art.js', 'js/fot-library.js'], phoneShow: ['js/fot-service-schedule.js', 'js/fot-show.js', 'js/phone-show.js'], present: ['js/fot-slides.js', 'js/fot-translate.js', 'js/fot-activation.js', 'js/fot-hymn-vault.js', 'js/fot-my-songs.js', 'js/fot-hymn-sheet.js'], hymnEditor: ['js/fot-my-songs.js', 'js/fot-hymn-editor.js'], cebuano: ['data/fot-cebuano-locked.js'], links: ['data/xrefs.js', 'data/passage-notes.js'], theology: ['data/theology.js', 'js/theology.js'], reading: ['js/reading-calendar-view.js'], planData: ['data/reading-plan.js'], planDates: ['js/reading-calendar.js'], planProgress: ['js/reading-progress.js'], readingSchedule: ['js/reading-schedule.js'], hymnal: ['data/fot-english-hymns.js', 'js/fot-hymnal.js', 'js/fot-hymn-slides.js', 'js/fot-private-hymn-slides.js', 'js/fot-hymnal-view.js', 'js/fot-hymnal-app.js'] };
// Parts that were on the first page until v260. Every page but the first ones (LIGHT in js/main.js) waits for all of them.
const PARTS = ['timeline', 'lessons', 'reader', 'maps', 'lines', 'slideshow', 'gospel', 'studyPages'];
// Groups that another group reads, loaded before it.
const FIRST = { tribes: ['atlas', 'atlasHoly'], timeline: ['history'], lessons: ['history'], reader: ['history'], showLibrary: ['history'], reading: ['planData', 'planDates', 'planProgress'], studyPages: ['lessons'], gospel: ['slideshow'], curriculum: ['lessons'], theology: ['lessons'], discipleship: ['lessons'], timelineBooks: ['lessons'], visuals: ['lessons'], encyclopedia: ['lessons', 'maps'], printStudio: ['printBase', 'printTracts'], printPages: ['printBase'], printHandouts: ['printPages', 'printDocs'], printBooklets: ['printPages', 'printDocs'], printCards: ['printPages', 'printDocs', 'bibleSearch'], present: ['history', 'lessonText', 'bibleSearch'], phoneShow: ['present'], control: ['phoneShow', 'showLibrary', 'hymnEditor'], printCharts: ['printPages'], printCustom: ['printPages', 'printDocs'], atlas: ['maps'] };
// Styles of a group, asked for with it.
const STYLES = { slideshow: 'presentation', gospel: 'gospel-harmony', reading: 'reading-calendar' };
const laterDone = new Set(), laterWait = {};
// Styles for a later page, added when it first opens so the first page stays small.
function loadStyle(name) {
  if (document.querySelector(`link[href^="css/${name}.css"]`)) return;
  const link = document.createElement('link'); link.rel = 'stylesheet';
  link.href = document.querySelector('link[href^="css/app.css"]').getAttribute('href').replace('app', name);
  document.head.append(link);
}
const laterSrc = f => [...$('#later').content.querySelectorAll('script')].find(x => x.getAttribute('src').startsWith(f + '?')).getAttribute('src');
function loadLaterFile(f) {
  return laterWait[f] ||= fetchScript(laterSrc(f)).then(() => { if (f === 'data/history.js') historyWords(); }).catch(e => { delete laterWait[f]; throw e; });
}
// Tagalog and Cebuano words of a group, loaded only in that language. Without the file the page stays English.
const TRANSLATED = { timelinePeople: 'data/timeline-people', timelineBooks: 'data/timeline-books', discipleship: 'data/topic-lessons', timeline: 'js/timeline-words' };
const words2 = g => LANG !== 'en' && TRANSLATED[g] ? `${TRANSLATED[g]}.${LANG}.js` : '';
// Tagalog and Cebuano lessons the administrator has written (docs/v267/README.md): one file for each kind, listed in index.html when
// there is one. ownWords gives a lesson in the chosen language, or the English master when it is not translated.
const LESSON_WORDS = { lessons: 'data/lessons', theology: 'data/theology', discipleship: 'data/discipleship', jesus: 'data/jesus-lessons', related: 'data/related-studies', bibleHistory: 'data/bible-history-lessons', bcAd: 'data/bc-ad-lessons', calendarLessons: 'data/calendar-lessons' };
const lessonWords = (g, lang = LANG) => { const f = `${LESSON_WORDS[g]}.${lang}.js`; return lang !== 'en' && LESSON_WORDS[g] && $('#later')?.content.querySelector(`script[src^="${f}?"]`) ? f : ''; };
const loadLessonWords = (g, lang) => { const f = lessonWords(g, lang); return f ? loadLaterFile(f).then(() => laterDone.add(f), () => laterDone.add(f)) : Promise.resolve(); };
const ownWords = (g, key, x, lang = LANG) => globalThis.FOT_TRANSLATED?.[LESSON_WORDS[g].slice(5) + '.' + lang]?.[key]?.x || x;
const wordsNote = (g, key) => { const w = globalThis.FOT_TRANSLATED?.[LESSON_WORDS[g].slice(5) + '.' + LANG]?.[key]; return w && w.status !== 'reviewed' ? `<p class="hint draft" role="note">${LANG === 'tl' ? 'Burador na salin — sinusuri pa.' : 'Draft nga hubad — susihon pa.'}</p>` : ''; };
const laterReady = groups => groups.every(g => laterDone.has(g) && (!words2(g) || laterDone.has(words2(g))) && (!lessonWords(g) || laterDone.has(lessonWords(g))));
// The parts that wait for data/history.js are downloaded beside it, not after it. They still run in order.
const warm = groups => { if (!laterWait['data/history.js']) for (const g of groups) if (FIRST[g]?.includes('history')) for (const f of [...LATER.history, ...LATER[g], words2(g)]) if (f && !laterWait[f]) document.head.append(Object.assign(document.createElement('link'), { rel: 'preload', as: 'script', href: laterSrc(f) })); };
// In one group the files run in order, because js/theology.js reads data/theology.js.
const loadLater = groups => warm(groups) || Promise.all(groups.map(async g => { if (STYLES[g]) loadStyle(STYLES[g]); if (FIRST[g]) await loadLater(FIRST[g]); const w = words2(g); if (w && !laterDone.has(w)) { await loadLaterFile(w).catch(() => {}); laterDone.add(w); } await loadLessonWords(g); for (const f of LATER[g]) await loadLaterFile(f); laterDone.add(g); }));
// Ask for the front page early.
if (globalThis.location?.hash === '') for (const f of ['js/home.js', 'data/reading-plan.js', 'js/reading-calendar.js', 'js/reading-progress.js']) (laterWait[f] = fetchScript(f + new URL(document.currentScript.src).search).catch(e => { delete laterWait[f]; throw e; })).catch(() => {});

// Drawings and encyclopedia entries connected to a verse, prophecy, event, lesson, word or book, filled in after they load.
function connectStudy(box, kind, id) {
  // A verse needs only the small index; the other links are read from the long entries.
  const files = ['encyclopedia', 'visuals', ...(kind === 'verse' ? [] : kind === 'map' ? ['encTerms', 'encNames', 'atlas'] : ['encTerms', 'encNames'])];
  if (box) loadLater(files).then(() => { if (box.isConnected) Encyclopedia.connect(box, kind, id); }).catch(() => {});
}

// ---------- Cross references, both directions ----------
let backIndex;
const NO_XREFS = {}, xrefs = () => typeof MYSWORD_XREFS === 'undefined' ? NO_XREFS : MYSWORD_XREFS;
const crossOut = (b, c, v) => (xrefs()[keyOf(b, c, v)] || []).map(unkey);
function crossBack(b, c, v) {
  if (xrefs() === NO_XREFS) return [];
  if (!backIndex) { backIndex = new Map(); for (const k in MYSWORD_XREFS) for (const x of MYSWORD_XREFS[k]) { if (!backIndex.has(x)) backIndex.set(x, []); backIndex.get(x).push(k); } }
  const out = new Set(xrefs()[keyOf(b, c, v)] || []);
  return (backIndex.get(keyOf(b, c, v)) || []).filter(k => !out.has(k)).map(unkey);
}
// Treasury of Scripture Knowledge: one file per book, loaded when needed
const tskCache = {}, tskWait = {};
function TSK_BOOK(b, out, back) { tskCache[b] = { out, back }; }
function loadTsk(b) {
  if (tskCache[b]) return Promise.resolve(tskCache[b]);
  return tskWait[b] ||= fetchScript(`data/tsk/${b}.js`).then(() => { if (!tskCache[b]) throw new Error(`Could not load links for book ${b}`); return tskCache[b]; })
    .catch(e => { delete tskWait[b]; throw e; });
}
const tskRef = s => { const [a, z] = s.split('-'), [b, c, v] = a.split('.').map(Number), [c2, v2] = z ? z.split('.').map(Number) : [c, v]; return { b, c, v, c2, v2 }; };
const same = r => `${r.b}.${r.c}.${r.v}`;
// groups: [words of the verse, refs]. back: verses that point here.
const tskOut = (d, c, v) => (d.out[`${c}:${v}`] || []).map(([w, r]) => [w, r.split(' ').map(tskRef)]);
const tskBack = (d, c, v) => (d.back[`${c}:${v}`] || '').split(' ').filter(Boolean).map(tskRef);
// One list for the map: links also in MySword's short set, or that point both ways, come first.
async function allLinks(b, c, v) {
  const d = await loadTsk(b), o = tskOut(d, c, v).flatMap(g => g[1]), i = tskBack(d, c, v), mo = crossOut(b, c, v), mi = crossBack(b, c, v);
  const inI = new Set(i.map(same)), inO = new Set(o.map(same)), m = new Set([...mo, ...mi].map(same));
  const join = (first, rest, other) => { const seen = new Set(); return [...first, ...rest].filter(r => !seen.has(same(r)) && seen.add(same(r))).map((r, n) => ({ ...r, n, s: (m.has(same(r)) ? 2 : 0) + (other.has(same(r)) ? 1 : 0) })).sort((x, y) => y.s - x.s || x.n - y.n); };
  const out = join(mo, o, inI), outSet = new Set(out.map(same));
  return { out, back: join(mi, i, inO).filter(r => !outSet.has(same(r))), groups: tskOut(d, c, v) };
}
const groupHtml = (gs, url) => gs.map(([w, rs]) => `<p class="tg">${w ? `<b translate="no" lang="en">${esc(w)}</b>` : ''}${rs.map(r => url ? `<a class="ref" translate="no" href="${url(r)}">${esc(refName(r))}</a>` : refLink(r)).join(' ')}</p>`).join('');
let refsKept; // made when first asked for: data/history.js is not on the first page
const prophecyRefs = () => refsKept ||= PROPHECIES.map(p => ({ p, refs: p.steps.flatMap((s, i) => refList(s.r).map(r => ({ r, i }))) }));
const propheciesAt = (b, c, v) => prophecyRefs().filter(x => x.refs.some(y => y.r.v && covers(y.r, b, c, v))).map(x => x.p);
// Filled by data/lessons.js and js/curriculum.js when they load.
let lessonIndex = [], lessonCount = 0;
const lessonsAt = (b, c, v) => {
  const all = typeof LESSONS === 'undefined' ? [] : LESSONS;
  if (all.length !== lessonCount) { lessonIndex = all.map(l => ({ l, refs: l[6].map(parseRef).filter(Boolean) })); lessonCount = all.length; }
  return lessonIndex.filter(x => x.refs.some(r => covers(r, b, c, v))).map(x => x.l);
};
const termRefs = TERMS.map(x => ({ x, refs: refList(x.r) }));
const termsAt = (b, c, v) => termRefs.filter(y => y.refs.some(r => covers(r, b, c, v))).map(y => y.x);
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pTitle = p => p[LANG] || p.en;
const PGROUPS = { messiah: 'Messiah', nations: 'Nations and Israel', daniel: 'Daniel', church: 'Church', revelation: 'Revelation', end: 'Last things' };
const pById = id => PROPHECIES.find(p => p.id === id);
const pThumb = p => `<a class="pcard" href="#/prophecy/${p.id}"><span class="pic">${Art.svg(SCENES[p.id]())}</span><b>${esc(pTitle(p))}</b><span class="tag ${p.status}">${t(p.status)}</span></a>`;
const pChip = p => `<a class="chip" href="#/prophecy/${p.id}">${esc(pTitle(p))}</a>`;
const lChip = l => `<a class="chip" href="#/study/lesson/${l[0]}">${l[0]}. ${esc(l[1])}</a>`;

// All 66 books as buttons. f(id) gives the attributes of one button or link.
const bookGrid = (tag, f, on) => [['Old Testament', 1, 39], ['New Testament', 40, 66]].map(([h, a, z]) => `<h3>${h} (${z - a + 1})</h3><div class="books66">${BIBLE_BOOKS.slice(a - 1, z).map(b => `<${tag} class="${b.id < 40 ? 'ot' : 'nt'}" translate="no" ${f(b.id)} ${b.id === on ? 'aria-current="true"' : ''}>${esc(b[ED()])}</${tag}>`).join('')}</div>`).join('');

// Side arrows and mouse drag for a wide chart that scrolls sideways. Touch uses the browser's own scroll.
function sideScroll(sc) {
  const wrap = document.createElement('div'); wrap.className = 'sidewrap'; sc.replaceWith(wrap);
  wrap.innerHTML = '<button class="side l" aria-label="Move left">‹</button><button class="side r" aria-label="Move right">›</button>'; wrap.prepend(sc);
  const [l, r] = wrap.querySelectorAll('.side'), show = () => { l.hidden = sc.scrollLeft < 2; r.hidden = sc.scrollLeft + sc.clientWidth > sc.scrollWidth - 2; };
  const go = d => sc.scrollBy({ left: d * sc.clientWidth * .75, behavior: calm() ? 'auto' : 'smooth' });
  l.onclick = () => go(-1); r.onclick = () => go(1); sc.onscroll = show;
  let x = null, far = 0;
  sc.onpointerdown = e => { if (e.pointerType === 'mouse' && !e.button && e.offsetY < sc.clientHeight) { x = e.clientX; far = 0; } };
  sc.onpointermove = e => { if (x === null) return; if (!e.buttons) { x = null; return; } far += Math.abs(e.clientX - x); sc.scrollLeft -= e.clientX - x; x = e.clientX; };
  sc.onpointerup = sc.onpointerleave = () => { x = null; };
  sc.addEventListener('click', e => { if (far > 5) { e.stopPropagation(); e.preventDefault(); } far = 0; }, true);
  const ro = new ResizeObserver(show); ro.observe(sc); return () => ro.disconnect();
}

// Back returns to the same search words and choices of a list: they are kept with that page in the browser's history.
function keepChoices(name, fields) {
  const at = f => f.type === 'checkbox' ? 'checked' : 'value';
  history.state?.[name]?.forEach((x, i) => { if (fields[i]) fields[i][at(fields[i])] = x; });
  const keep = () => { try { history.replaceState({ ...history.state, [name]: fields.map(f => f[at(f)]) }, ''); } catch {} }; // iPhones allow 100 of these in 30 seconds
  for (const f of fields) for (const e of ['input', 'change']) f.addEventListener?.(e, keep);
  return keep;
}

// ---------- Details panel ----------
let panelFrom = null;
const panelHistory = [];
function panelBack() {
  const saved = panelHistory.pop(); if (!saved) return;
  const b = $('#pbody'); b.replaceChildren(...saved.nodes); b.scrollTop = saved.scroll;
  $('#pback').hidden = !panelHistory.length;
  b.focus({preventScroll:true});
}
function openPanel(html, { focus = true } = {}) {
  const p = $('#panel'), wasOpen = !p.hidden; if (!wasOpen) panelFrom = document.activeElement;
  p.hidden = false; document.body.classList.add('has-panel');
  const b = $('#pbody');
  if (wasOpen && b.childNodes.length) panelHistory.push({nodes:[...b.childNodes],scroll:b.scrollTop});
  $('#pback').hidden = !panelHistory.length;
  b.innerHTML = html; b.scrollTop = 0; fillVerses(b);
  if (focus) b.focus({ preventScroll: true });
}
function closePanel() {
  const p = $('#panel'); if (p.hidden) return;
  const inside = p.contains(document.activeElement);
  p.hidden = true; panelHistory.length = 0; $('#pback').hidden = true; $('#pbody').replaceChildren(); document.body.classList.remove('has-panel');
  document.dispatchEvent(new Event('panelclosed'));
  if (inside && panelFrom?.isConnected) panelFrom.focus({ preventScroll: true });
}
let toastTimer;
function toast(m) { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('on'), 2600); }
const doneLoading = () => { const e = $('#toast'); if (e.textContent === t('loading')) e.classList.remove('on'); };

// Panel for one verse or passage. Waits for the cross references the first time; without them it still opens.
let panelAsk = 0;
function versePanel(r) {
  const ask = ++panelAsk, at = location.hash, show = () => { doneLoading(); if (ask === panelAsk && at === location.hash) versePanelNow(r); };
  const need = ['links', 'lessons', 'reader', ...(document.body.dataset.view === 'bible' ? ['curriculum'] : [])];
  if (laterReady(need)) return versePanelNow(r);
  toast(t('loading')); loadLater(need).then(show, show);
}
// Bible Study Notes: one set of records for this panel, the chapter button and Lessons (js/bible-notes.js).
const noteTitle = () => ({en:"Bible Study Notes",tl:"Mga Tala sa Pag-aaral",ceb:"Mga Nota sa Pagtuon"}[LANG]);
const noteUrl = n => '#/study/lesson/bible-notes/' + n.id;
const noteSources = n => (n.sources||[]).length ? `<p class="hint">Source studies: ${n.sources.map(s=>`${esc(s.title)}${s.author ? ` — ${esc(s.author)}` : " — author not established"}, PDF pp. ${esc(s.pages)}`).join("; ")}. Original explanation checked against ${ED() === 'KJV' ? 'the linked KJV passages' : 'these passages in the King James Bible'}.</p>` : "";
// The notes of a verse, or of a whole chapter when there is no verse; then the notes that only use the verse.
function notesAt(r) {
  const all = typeof PASSAGE_NOTES === 'undefined' ? [] : PASSAGE_NOTES, hit = s => { const x = parseRef(s); return x && (r.v ? covers(x, r.b, r.c, r.v) : x.b === r.b && x.c <= r.c && x.c2 >= r.c); };
  const own = all.filter(n => hit(n.primary)).sort((a, b) => parseRef(a.primary).v - parseRef(b.primary).v);
  return [own, r.v ? all.filter(n => !own.includes(n) && n.related.some(hit)) : []];
}
const chapterNotes = (b, c) => { const n = notesAt({ b, c, v: 0 })[0].length; return n ? `<p><button type="button" class="btn" data-ref="${b}.${c}.0.${c}.0">${noteTitle()} (${n})</button></p>` : ''; };
function versePanelNow(r) {
  const one = r.v && r.c === r.c2 && r.v === r.v2;
  const list = (title, html) => html ? `<section class="verse-section"><h3>${title}</h3><div>${html}</div></section>` : '';
  const [notes, using] = notesAt(r);
  const noteHtml = notes.length || using.length ? langNote() + notes.map(n => `<article><h3><a href="${noteUrl(n)}">${esc(n.title)}</a></h3>${r.v ? '' : `<p class="tg">${refLink(parseRef(n.primary))}</p>`}${richParas(n.explanation, '', rich)}${noteSources(n)}<p class="tg">${n.related.map(x => { const q = parseRef(x); return q ? refLink(q) : esc(x); }).join(" ")}</p></article>`).join("") + (using.length ? `<p>Notes on other passages that use this verse:</p><p>${using.map(n => `<a class="chip" href="${noteUrl(n)}">${esc(n.title)}</a>`).join('')}</p>` : '') : "";
  const rows = rs => rs.map(x => `<li>${refLink(x)}<div data-verse="${refData(x)}"></div></li>`).join('');
  const out = r.v ? crossOut(r.b, r.c, r.v) : [], back = r.v ? crossBack(r.b, r.c, r.v) : [];
  const k = `${r.b}.${r.c}.${r.v}`;
  const pr = r.v ? propheciesAt(r.b, r.c, r.v) : [], ls = r.v ? lessonsAt(r.b, r.c, r.v) : [], ts = r.v ? termsAt(r.b, r.c, r.v) : [];
  openPanel(`<h2 translate="no">${esc(refName(r))}</h2><div data-verse="${refData(r)}"></div>
    <div class="row verse-navigation-actions"><a class="btn" href="${refUrl(r)}">${t('openBible')}</a>${r.v ? `<a class="btn" href="#/links/${k.replace(/\./g, '/')}">${t('map')}</a><button class="btn" data-copy="${refData(r)}">${t('copy')}</button>` : ''}</div>
    ${one ? '' : r.v ? '<p class="hint">Links below belong to the first verse.</p>' : ''}
    ${list(`${noteTitle()} (${notes.length + using.length})`, noteHtml)}
    ${list(`${t("lessons")} (${ls.length})`, ls.map(lChip).join(""))}
    ${one ? '<div id="pplus"></div>' : ''}
    ${list(t('prophecy'), pr.map(pChip).join(''))}
    ${list(`${t('related')} (${out.length})`, out.length ? `<ul class="xl">${rows(out)}</ul>` : '')}
    ${r.v ? '<div id="tsk"></div>' : ''}
    ${list(`Verses that point here (${back.length})`, back.length ? `<ul class="xl">${rows(back.slice(0, 12))}</ul>${back.length > 12 ? `<p class="hint">${back.length - 12} more on the connection map.</p>` : ''}` : '')}
    ${list('Terms', ts.map(x => `<a class="chip" href="#/study/term/${slug(x.t)}">${esc(x.t)}</a>`).join(''))}
    ${r.v ? '<div id="pconnect"></div>' : ''}
    `);
  if (r.v) connectStudy($('#pconnect'), 'verse', r);
  if (one) { const box = $('#pplus'); loadPlus(r.b).then(d => { box.innerHTML = list("KJV+ Strong's", `<p class="plus" translate="no" lang="en">${plusVerse(d, r.b, r.c, r.v)}</p><p class="hint">Hover over a word for its meaning, or click for the full dictionary.</p>`); }, () => {}); }
  if (r.v) { const box = $('#tsk'); loadTsk(r.b).then(d => { const g = tskOut(d, r.c, r.v), n = g.reduce((a, x) => a + x[1].length, 0); if (n) box.innerHTML = list(`Treasury of Scripture Knowledge (${n})`, `<p class="hint">Grouped by the words of the ${ED() === 'KJV' ? '' : 'KJV '}verse.</p>${groupHtml(g)}`); }, () => { box.innerHTML = '<p class="hint">The larger link set could not be loaded.</p>'; }); }
}
async function copyRef(r) {
  const vs = await verses(r, ED(), 200), text = `${vs.map(x => x.t).join(' ')} (${refName(r)}, ${ED()})`;
  try { await navigator.clipboard.writeText(text); toast('Copied'); }
  catch { const a = document.createElement('textarea'); a.value = text; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); toast(ok ? 'Copied' : 'Copy is blocked in this browser'); }
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-ref],[data-copy]'); if (!a || e.ctrlKey || e.metaKey) return;
  const d = a.dataset;
  if (d.ref) { e.preventDefault(); versePanel(refFromData(d.ref)); }
  else if (d.copy) copyRef(refFromData(d.copy));
});

 // Desktop Scripture hover preview: no navigation, lazy Bible loading.
 (() => {
   let target, timer, token = 0, tip;
   const hide = () => { clearTimeout(timer); token++; target = null; tip?.remove(); tip = null; };
   const anchor = e => e.target.closest?.('a[data-s], a[data-ref], a[data-preview-ref], a[href^="#/bible/"]');
   const show = async (a, id) => {
     try {
       let html;
       if (a.dataset.s) {
         const ns = a.dataset.s.split(',').map(strongNo).filter(Boolean);
         const es = (await Promise.all(ns.map(strongEntry))).filter(Boolean);
         if (!es.length) return;
         html = es.map(e => '<div><strong>'+esc(e.n)+' — '+esc(e.word)+' ('+esc(e.tr)+')</strong><p class="hint">'+languageBadge(strongLanguage(e))+'</p><p>'+esc(e.def.split(' KJV:')[0])+'</p></div>').join('');
       } else {
         let r;
         if (a.dataset.ref || a.dataset.previewRef) r = refFromData(a.dataset.ref || a.dataset.previewRef);
         else { const m = a.getAttribute('href').match(/^#\/bible\/(\d+)\/(\d+)\/(\d+)$/); if (m) r = refFromData(m.slice(1).join('.')); }
         if (!r?.v || !BIBLE_BOOKS[r.b-1]?.counts[r.c-1]) return;
         const vs = await verses(r, ED(), 200);
         html = '<strong translate="no">'+esc(refName(r))+' — '+esc(ED())+'</strong>'+verseHtml(vs,r);
       }
       if (id !== token || !a.isConnected) return;
       tip = document.createElement('div'); tip.className = 'scripture-hover'; tip.setAttribute('role','tooltip');
       tip.innerHTML = html;
       document.body.append(tip);
       const rect = a.getBoundingClientRect();
       const margin = 12;
       const viewportW = document.documentElement.clientWidth;
       const viewportH = document.documentElement.clientHeight;
       const teaching = document.body.classList.contains('teaching');

       if (teaching) {
         tip.style.maxWidth = Math.max(280, viewportW - margin * 2) + 'px';
         tip.style.maxHeight = 'none';
         tip.style.overflow = 'visible';

         const available = viewportH - margin * 2;
         const chosen = parseFloat(getComputedStyle(document.body)
           .getPropertyValue('--teaching-font')) || 42.6667;

         for (const factor of [1, .9, .8, .7, .6]) {
           tip.style.fontSize = Math.max(18, chosen * factor) + 'px';
           if (tip.getBoundingClientRect().height <= available) break;
         }
       }

       const box = tip.getBoundingClientRect();
       const left = Math.max(margin,
         Math.min(rect.left, viewportW - box.width - margin));

       const below = viewportH - rect.bottom - margin;
       const above = rect.top - margin;

       let top;
       if (box.height <= below) top = rect.bottom + 6;
       else if (box.height <= above) top = rect.top - box.height - 6;
       else top = Math.max(margin, (viewportH - box.height) / 2);

       tip.style.left = left + 'px';
       tip.style.top = top + 'px';
     } catch {}
   };
   document.addEventListener('pointerover', e => {
     if (e.pointerType !== 'mouse' || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
     const a = anchor(e); if (a === target) return; hide(); if (!a) return;
     target = a; const id = token; timer = setTimeout(()=>show(a,id),350);
   });
   document.addEventListener('pointerout', e => {
     if (!target) return;
     const next = e.relatedTarget;
     if (target.contains(next) || tip?.contains(next)) return;
     if (e.target === target || target.contains(e.target) || tip?.contains(e.target)) {
       timer = setTimeout(() => {
         if (!tip?.matches(':hover') && !target?.matches(':hover')) hide();
       }, 250);
     }
   });
   document.addEventListener('click',hide,true);
   document.addEventListener('scroll',hide,true);
   document.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});
   if (typeof window !== 'undefined') {
     window.addEventListener('hashchange',hide);
     window.addEventListener('resize',hide);
   }
 })();
