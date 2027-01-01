// Personal progress in the 52-week reading plan (v261). The readings and their order stay in data/reading-plan.js and the
// date rule in js/reading-calendar.js: a personal plan counts the same weeks from its own first day instead of January 1.
// Progress is kept on this device only, by the reading's place in the plan (week and column) and never by date or
// language. So another starting date or another Bible keeps every completed chapter.
const ReadingPlan = (() => {
  const KEY = 'fot-reading', AT = 'fot-reading-at', DAYS = 364, DAY = 864e5, ISO = /^\d{4}-\d{2}-\d{2}$/;
  const WORDS = {
    en: {
      title: 'Daily Bible Reading', plan: 'Reading Plan', today: 'Today', mark: 'Mark as Read', unmark: 'Mark as Unread', read: 'Read', all: 'Mark all as Read', none: 'Mark all as Unread',
      next: 'Next Scheduled Reading', back: 'Return to Reading Plan', missed: 'Missed readings', catchup: 'Catch up', progress: 'Overall progress', day: 'Day', of: 'of', week: 'Week', chapters: 'chapters', dayMany: 'days',
      begin: 'Choose your starting date', beginHint: 'Follow the January 1 calendar, start today, or choose any date.', printed: 'You can also mark a chapter that you read in a printed Bible.',
      before: 'Your plan begins on', after: 'Your plan ended on', extra: 'Catch-up and review day', extraHint: 'The 364 readings of the year have all been given. Use this day to catch up or to review.', done: 'Completed', part: 'Partly completed', miss: 'Missed', now: 'Today', coming: 'Coming', early: 'Before you began', last: 'This was the last reading of the plan.', complete: 'You have completed the whole plan.',
      days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      kinds: ['Epistles', 'Law', 'History', 'Psalms', 'Poetry', 'Prophecy', 'Gospels'],
    },
    tl: {
      title: 'Araw-araw na Pagbasa ng Biblia', plan: 'Plano ng Pagbasa', today: 'Ngayon', mark: 'Markahang Nabasa', unmark: 'Markahang Hindi Nabasa', read: 'Nabasa', all: 'Markahang nabasa lahat', none: 'Markahang hindi nabasa lahat',
      next: 'Susunod na Nakatakdang Pagbasa', back: 'Bumalik sa Plano ng Pagbasa', missed: 'Mga hindi nabasa', catchup: 'Humabol', progress: 'Kabuuang pagsulong', day: 'Araw', of: 'sa', week: 'Linggo', chapters: 'kabanata', dayMany: 'araw',
      begin: 'Piliin ang petsa ng simula', beginHint: 'Sundin ang kalendaryong mula Enero 1, magsimula ngayon, o pumili ng anumang petsa.', printed: 'Maaari ring markahan ang kabanatang binasa mo sa nakalimbag na Biblia.',
      before: 'Magsisimula ang plano mo sa', after: 'Natapos ang plano mo noong', extra: 'Araw ng paghabol at pagbabalik-aral', extraHint: 'Naibigay na ang lahat ng 364 na pagbasa ng taon. Gamitin ang araw na ito para humabol o magbalik-aral.', done: 'Tapos na', part: 'Hindi pa tapos', miss: 'Hindi nabasa', now: 'Ngayon', coming: 'Darating', early: 'Bago ka nagsimula', last: 'Ito ang huling pagbasa sa plano.', complete: 'Natapos mo na ang buong plano.',
      days: ['Linggo', 'Lunes', 'Martes', 'Miyerkules', 'Huwebes', 'Biyernes', 'Sabado'], months: ['Enero', 'Pebrero', 'Marso', 'Abril', 'Mayo', 'Hunyo', 'Hulyo', 'Agosto', 'Setyembre', 'Oktubre', 'Nobyembre', 'Disyembre'],
      kinds: ['Mga Sulat', 'Kautusan', 'Kasaysayan', 'Mga Awit', 'Tula', 'Propesiya', 'Mga Ebanghelyo'],
    },
    ceb: {
      title: 'Adlaw-adlaw nga Pagbasa sa Biblia', plan: 'Plano sa Pagbasa', today: 'Karon', mark: 'Markahi nga Nabasa', unmark: 'Markahi nga Wala Mabasa', read: 'Nabasa', all: 'Markahi nga nabasa tanan', none: 'Markahi nga wala mabasa tanan',
      next: 'Sunod nga Nakatakda nga Pagbasa', back: 'Balik sa Plano sa Pagbasa', missed: 'Mga wala mabasa', catchup: 'Apasa', progress: 'Kinatibuk-ang pag-uswag', day: 'Adlaw', of: 'sa', week: 'Semana', chapters: 'kapitulo', dayMany: 'ka adlaw',
      begin: 'Pilia ang petsa sa pagsugod', beginHint: 'Sunda ang kalendaryo nga gikan sa Enero 1, sugdi karong adlawa, o pagpili og bisan unsang petsa.', printed: 'Mahimo usab markahan ang kapitulo nga imong nabasa sa giimprinta nga Biblia.',
      before: 'Magsugod ang imong plano sa', after: 'Natapos ang imong plano niadtong', extra: 'Adlaw sa pag-apas ug pagbalik-tuon', extraHint: 'Nahatag na ang tanang 364 ka pagbasa sa tuig. Gamita kining adlawa sa pag-apas o pagbalik-tuon.', done: 'Nahuman', part: 'Wala pa mahuman', miss: 'Wala mabasa', now: 'Karon', coming: 'Umaabot', early: 'Sa wala ka pa magsugod', last: 'Kini ang kataposang pagbasa sa plano.', complete: 'Nahuman na nimo ang tibuok plano.',
      days: ['Dominggo', 'Lunes', 'Martes', 'Miyerkules', 'Huwebes', 'Biyernes', 'Sabado'], months: ['Enero', 'Pebrero', 'Marso', 'Abril', 'Mayo', 'Hunyo', 'Hulyo', 'Agosto', 'Septiyembre', 'Oktubre', 'Nobyembre', 'Disyembre'],
      kinds: ['Mga Sulat', 'Kasugoan', 'Kasaysayan', 'Mga Salmo', 'Balak', 'Propesiya', 'Mga Ebanghelyo'],
    },
  };
  const w = k => (WORDS[LANG] || WORDS.en)[k];

  // ---------- dates: whole days counted in UTC, so that a clock change never moves a reading ----------
  function num(iso) {
    if (!ISO.test(iso)) throw Error('Invalid date');
    const [y, m, d] = iso.split('-').map(Number); readingDateInfo(y, m, d); // a day that does not exist is refused
    return Date.UTC(y, m - 1, d) / DAY;
  }
  const iso = n => new Date(n * DAY).toISOString().slice(0, 10);
  const yearOf = n => new Date(n * DAY).getUTCFullYear();
  const today = () => num(readingIso(readingToday()));
  const valid = value => { try { const y = yearOf(num(value)); return y >= 1900 && y <= 2200; } catch { return false; } };
  function long(n) {
    const d = new Date(n * DAY);
    return `${w('days')[d.getUTCDay()]}, ${w('months')[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
  }

  // ---------- the 364 readings ----------
  let list = null;
  const readings = () => list ||= READING_PLAN_52.flatMap(week => week.map(text => { const { book, from, to } = readingAssignment(text); return { book, chapters: Array.from({ length: to - from + 1 }, (_, i) => from + i) }; }));
  const chaptersIn = () => readings().reduce((sum, r) => sum + r.chapters.length, 0);

  // ---------- what is saved: { v, mode: 'year' | 'own', year, start, from, done: { place: [chapters] }, past: { year: … } } ----------
  // year: the January 1 calendar; each year has its own progress and earlier years stay in "past". from: nothing before this
  // day counts as missed. own: start is Day 1.
  const fresh = () => ({ v: 1, mode: 'year', year: yearOf(today()), from: iso(today()), start: '', done: {}, past: {} });
  function cleanDone(done) {
    const out = {};
    for (const [place, chapters] of Object.entries(done && typeof done === 'object' ? done : {})) {
      const reading = /^\d{1,3}$/.test(place) && readings()[+place];
      const kept = reading && Array.isArray(chapters) ? reading.chapters.filter(c => chapters.includes(c)) : [];
      if (kept.length) out[+place] = kept;
    }
    return out;
  }
  // Anything that is not a reading of the plan is left out; null when it is no saved plan at all.
  function clean(raw) {
    if (!raw || typeof raw !== 'object' || raw.v !== 1 || !['year', 'own'].includes(raw.mode)) return null;
    if (raw.mode === 'own' && !valid(raw.start)) return null;
    const year = Number.isInteger(raw.year) && raw.year >= 1900 && raw.year <= 2200 ? raw.year : yearOf(today()), past = {};
    for (const [y, p] of Object.entries(raw.past && typeof raw.past === 'object' ? raw.past : {})) if (/^\d{4}$/.test(y) && p) past[y] = { from: valid(p.from) ? p.from : `${y}-01-01`, done: cleanDone(p.done) };
    return { v: 1, mode: raw.mode, year, start: raw.mode === 'own' ? raw.start : '', from: valid(raw.from) ? raw.from : `${year}-01-01`, done: cleanDone(raw.done), past };
  }
  let seen, kept = null; // the text last read, so that a page with many days reads the storage once
  function load() {
    let text = null; try { text = localStorage.getItem(KEY); } catch { /* blocked */ }
    if (text !== seen) { seen = text; try { kept = clean(JSON.parse(text)); } catch { kept = null; } }
    const year = yearOf(today());
    // A new year begins the calendar again. The year that ended is kept; a wrong clock that is set right gets its year back.
    if (kept?.mode === 'year' && kept.year !== year) {
      const old = kept, back = old.past[year];
      const past = { ...old.past, [old.year]: { from: old.from, done: old.done } }; delete past[year];
      save({ ...old, year, from: back?.from || `${year}-01-01`, done: back?.done || {}, past });
    }
    return kept;
  }
  function save(state) { kept = state; if (store.set(KEY, state)) { try { seen = localStorage.getItem(KEY); } catch { /* blocked */ } return true; } return false; }
  const state = () => load() || fresh();

  // ---------- one day ----------
  const firstDay = s => s.mode === 'own' ? num(s.start) : num(`${s.year}-01-01`);
  const lastDay = s => firstDay(s) + DAYS - 1;
  function day(n, s = state()) {
    const out = { n, iso: iso(n), weekday: (n + 4) % 7 };
    let first = firstDay(s), from = s.mode === 'own' ? first : num(s.from), done = s.done;
    if (s.mode === 'year' && yearOf(n) !== s.year) { const y = yearOf(n), past = s.past[y]; first = num(`${y}-01-01`); from = past ? num(past.from) : n + 1; done = past?.done || {}; }
    const passed = n - first;
    const at = readingAt(passed);
    // extra: the last day or two of a calendar year, after the 364 readings.
    if (!at) return { ...out, outside: passed < 0 ? 'before' : s.mode === 'own' ? 'after' : 'extra', state: 'none', chapters: [], done: [] };
    const { week, column, place } = at, reading = readings()[place], read = done[place] || [], now = today();
    const part = read.length > 0, full = read.length === reading.chapters.length;
    return { ...out, kind: w('kinds')[column], week, place, passed, book: reading.book, chapters: reading.chapters, done: read,
      state: full ? 'done' : n === now ? 'today' : part ? 'part' : n > now ? 'next' : n < from ? 'early' : 'missed' };
  }
  const label = d => `${bookName(d.book, ED())} ${d.chapters[0]}${d.chapters.length > 1 ? '–' + d.chapters.at(-1) : ''}`;
  // Every day from the first counted one until yesterday that is not complete, each reading once.
  function missed(s = state()) {
    const out = []; if (!load()) return out;
    for (let n = Math.max(firstDay(s), s.mode === 'own' ? firstDay(s) : num(s.from)), end = Math.min(today() - 1, lastDay(s)); n <= end; n++) { const d = day(n, s); if (d.state === 'missed' || d.state === 'part') out.push(d); }
    return out;
  }
  function totals(s = state()) {
    let read = 0, full = 0, part = 0;
    readings().forEach((r, place) => { const n = s.done[place]?.length || 0; read += n; if (n === r.chapters.length) full++; else if (n) part++; });
    const all = chaptersIn();
    // Never 100 before the last chapter.
    return { read, all, left: all - read, full, part, leftDays: DAYS - full, days: DAYS, percent: Math.floor(read / all * 1000) / 10, first: firstDay(s), last: lastDay(s) };
  }
  // The next chapter to read after this one: the rest of its day, then the first unread day after it.
  function next(n, chapter = 0, s = state()) {
    const here = day(n, s), rest = here.chapters.find(c => c > chapter && !here.done.includes(c));
    if (rest) return { d: here, chapter: rest };
    const end = s.mode === 'own' ? lastDay(s) : num(`${yearOf(n)}-12-31`);
    for (let i = Math.max(n + 1, firstDay(s)); i <= end; i++) { const d = day(i, s), c = d.chapters.find(x => !d.done.includes(x)); if (c) return { d, chapter: c }; }
    return null;
  }

  // ---------- changes ----------
  function mark(n, chapters, on) {
    const s = structuredClone(state()), d = day(n, s);
    if (d.outside || s.mode === 'year' && yearOf(n) > s.year) return false;
    const year = yearOf(n), old = s.mode === 'year' && year !== s.year;
    if (old) s.past[year] ||= { from: `${year}-12-31`, done: {} }; // only what is marked: the year was not followed here
    const done = old ? s.past[year].done : s.done, now = new Set(done[d.place] || []);
    for (const c of chapters || d.chapters) if (d.chapters.includes(c)) now[on ? 'add' : 'delete'](c);
    if (now.size) done[d.place] = d.chapters.filter(c => now.has(c)); else delete done[d.place];
    const ok = save(s); changed(); return ok;
  }
  // Another start keeps everything that is marked. since: also count the days from January 1 until today.
  function begin(mode, start, since = false) {
    if (mode === 'own' && !valid(start)) return false;
    const s = structuredClone(state()), year = yearOf(today());
    const ok = save({ ...s, mode, year, start: mode === 'own' ? start : '', from: mode === 'year' ? since ? `${year}-01-01` : load()?.mode === 'year' && s.from > `${year}-01-01` ? s.from : iso(today()) : s.from });
    changed(); return ok;
  }
  function restart(mode, start) { const s = state(); if (mode === 'own' && !valid(start)) return false; const ok = save({ ...s, mode, year: yearOf(today()), start: mode === 'own' ? start : '', from: iso(today()), done: {} }); changed(); return ok; }
  const backup = () => JSON.stringify({ app: 'Foundation of Truth', type: 'reading-progress', saved: iso(today()), data: state() }, null, 1);
  function open(text) { // reads a backup file without using it yet
    let raw; try { raw = JSON.parse(text); } catch { return null; }
    return raw?.type === 'reading-progress' ? clean(raw.data) : null;
  }
  const restore = s => { const ok = save(s); load(); changed(); return ok; };

  // ---------- on the page ----------
  const CSS = `.rp{border:2px solid var(--gold);border-radius:14px;background:var(--panel);padding:18px 20px}.rp h2{margin:0 0 4px}.rp p{margin:4px 0}.rp .rp-dim{color:var(--mut)}
.rp-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:8px;margin:12px 0;padding:0;list-style:none}
.rp-list li{display:flex;align-items:stretch;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--p2)}
.rp-list a{flex:1;display:flex;align-items:center;min-height:48px;padding:6px 12px;color:var(--ink);font-weight:700;font-size:1.05rem;text-decoration:underline;text-decoration-color:var(--gold);text-underline-offset:4px}
.rp-list button{flex:none;min-width:44px;max-width:52%;border:0;border-left:1px solid var(--line);padding:6px 12px;background:none;color:var(--ink);font:inherit;font-size:.92rem;cursor:pointer}
.rp-list li.is{border-color:var(--gold)}.rp-list li.is button{background:var(--gold);color:var(--bg);font-weight:700}
.rp-bar{height:12px;border-radius:6px;background:var(--p2);border:1px solid var(--line);overflow:hidden}.rp-bar i{display:block;height:100%;background:var(--gold)}
.rp-acts{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:12px}.rp-acts .btn{min-height:46px;font-size:1rem;padding:8px 16px}.rp-acts .btn.main{background:var(--gold);border-color:var(--gold);color:var(--bg);font-weight:700}
.rp-top{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;margin:0 0 10px;padding:8px 12px;border-left:4px solid var(--gold);background:var(--panel)}.rp-end{margin:22px 0}
@media(max-width:700px){.rp{padding:14px}.rp-list{grid-template-columns:minmax(0,1fr)}.rp-end .rp-acts .btn{width:100%}}
body.teaching .rp-top,body.teaching .rp-end{display:none}@media print{.rp-top,.rp-end{display:none}}`;
  function styles() { if (!$('#rp-css')) { const el = document.createElement('style'); el.id = 'rp-css'; el.textContent = CSS; document.head.append(el); } }
  const url = (d, c) => `#/bible/${d.book}/${c}`;
  const link = (d, c, text, cls = '') => `<a class="${cls}" href="${url(d, c)}" data-plan="${d.iso}">${text}</a>`;
  const button = (d, c, text, on, cls = '') => `<button type="button" class="${cls}" data-rp="${d.n}:${c}:${on ? 1 : 0}">${text}</button>`;
  // The chapters of one day, each with its own mark.
  const chapterList = d => `<ul class="rp-list">${d.chapters.map(c => { const is = d.done.includes(c), name = `${esc(bookName(d.book, ED()))} ${c}`; return `<li class="${is ? 'is' : ''}">${link(d, c, `<span translate="no">${name}</span>`)}<button type="button" data-rp="${d.n}:${c}:${is ? 0 : 1}" aria-pressed="${is}" aria-label="${name}: ${is ? w('read') + '. ' + w('unmark') : w('mark')}">${is ? '✓ ' + w('read') : w('mark')}</button></li>`; }).join('')}</ul>`;
  const allButton = d => d.chapters.length < 2 ? '' : button(d, 'all', w(d.done.length === d.chapters.length ? 'none' : 'all'), d.done.length < d.chapters.length, 'btn');
  const progress = t => `<div class="rp-bar" role="progressbar" aria-label="${w('progress')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${t.percent}"><i style="width:${t.percent}%"></i></div>`;

  // A box draws itself again after every change, also one made in another window, and keeps the keyboard's place.
  function mount(box, draw) {
    styles();
    box.dataset.rpBox = '';
    box.rpDraw = () => {
      const at = document.activeElement, spot = box.contains(at) && at.dataset.rp?.split(':').slice(0, 2).join(':');
      box.innerHTML = draw();
      if (spot) box.querySelector(`[data-rp^="${spot}:"]`)?.focus({ preventScroll: true });
    };
    box.rpDraw();
  }
  function changed() { if (typeof document !== 'undefined') document.querySelectorAll('[data-rp-box]').forEach(box => box.rpDraw?.()); }

  // A day without a reading: before the plan, after it, or a catch-up day at the end of a calendar year.
  const outside = (d, s) => d.outside === 'extra' ? `<p><b>${w('extra')}</b></p><p>${w('extraHint')}</p>` : `<p><b>${w(d.outside)} ${long(d.outside === 'before' ? firstDay(s) : lastDay(s))}.</b></p>`;
  // The front page: today's readings and one line of progress. The calendar itself loads only when it is opened.
  function home(box) {
    mount(box, () => {
      const s = state(), on = Boolean(load()), d = day(today(), s), t = totals(s), late = missed(s).length;
      const head = `<h2>${w('title')}</h2><p class="rp-dim">${long(d.n)}${d.outside ? '' : ` · ${d.kind}`}${on && s.mode === 'own' && !d.outside ? ` · ${w('day')} ${d.passed + 1} ${w('of')} ${DAYS}` : ''}</p>`;
      const body = d.outside ? outside(d, s) : chapterList(d);
      const line = on ? `${progress(t)}<p>${w('progress')}: <b>${t.percent}%</b> · ${t.read} ${w('of')} ${t.all} ${w('chapters')}</p>` : `<p class="rp-dim">${w('beginHint')}</p>`;
      return `${head}${body}${line}<div class="rp-acts">${on ? '' : `<a class="btn main" href="#/reading/settings">${w('begin')}</a>`}${late ? `<a class="btn main" href="#/reading/missed">${w('missed')}: ${late} · ${w('catchup')}</a>` : ''}${d.outside ? '' : allButton(d)}<a class="btn" href="#/reading">${w('plan')}</a></div>`;
    });
  }

  // The Bible reader: only for a chapter opened from the plan, and only while it is one of that day's chapters.
  const at = () => { try { const v = sessionStorage.getItem(AT); return valid(v) ? num(v) : null; } catch { return null; } };
  function reader(el, book, chapter) {
    const n = at(), first = n === null ? null : day(n);
    if (!first || first.outside || first.book !== book || !first.chapters.includes(chapter)) return;
    const page = el.querySelector('.page'), top = document.createElement('div'), end = document.createElement('section'), row = page.querySelector(':scope > .row.between');
    top.className = 'rp-top'; end.className = 'rp rp-end'; end.setAttribute('aria-label', w('plan'));
    const back = `<a href="#/reading/${first.iso}">${w('back')}</a>`;
    mount(top, () => { const d = day(n); return `<b>${long(n)}</b> <span translate="no">${esc(label(d))}</span> <span>${d.done.length} ${w('of')} ${d.chapters.length} ${w('read').toLowerCase()}</span> ${back}`; });
    mount(end, () => {
      const d = day(n), is = d.done.includes(chapter), to = next(n, chapter), name = `${esc(bookName(book, ED()))} ${chapter}`;
      return `<h2><span translate="no">${name}</span>${is ? ` · ✓ ${w('read')}` : ''}</h2><p class="rp-dim">${w('plan')} · ${long(n)}</p><div class="rp-acts">${button(d, chapter, w(is ? 'unmark' : 'mark'), !is, is ? 'btn' : 'btn main')}`
        + `${to ? link(to.d, to.chapter, `<span>${w('next')}: <b translate="no">${esc(bookName(to.d.book, ED()))} ${to.chapter}</b>${to.d.n === n ? '' : ` (${w('months')[new Date(to.d.n * DAY).getUTCMonth()]} ${new Date(to.d.n * DAY).getUTCDate()})`} →</span>`, is ? 'btn main' : 'btn') : `<span>${w(totals().left ? 'last' : 'complete')}</span>`}<a class="btn" href="#/reading/${first.iso}">${w('back')}</a></div>`;
    });
    page.prepend(top); page.insertBefore(end, row);
  }

  if (typeof addEventListener === 'function') {
    document.addEventListener('click', e => {
      const go = e.target.closest?.('a[data-plan]'), act = e.target.closest?.('button[data-rp]');
      if (go) try { sessionStorage.setItem(AT, go.dataset.plan); } catch { /* blocked: the chapter opens without the plan's buttons */ }
      if (act) { const [n, c, on] = act.dataset.rp.split(':'); mark(+n, c === 'all' ? null : [+c], on === '1'); }
    });
    addEventListener('storage', e => { if (e.key === KEY || e.key === null) changed(); });
    // The app left open over midnight shows the new day. (The other two files may arrive after this one: nothing of theirs is used here.)
    const date = () => new Date().toDateString(); let shown = date(); document.addEventListener('visibilitychange', () => { if (!document.hidden && shown !== date()) { shown = date(); changed(); } });
  }
  return Object.freeze({ KEY, AT, DAYS, w, num, iso, long, today, valid, yearOf, state, get started() { return Boolean(load()); }, firstDay, lastDay, day, label, missed, totals, next, mark, begin, restart, backup, open, restore, chapterList, allButton, progress, link, outside, mount, home, reader });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = ReadingPlan;
