// The app's own lessons, made ready for paper. Each lesson keeps its own record; here it is only read and put in one shape:
//   {id, title, lang, draft, main, lead, sections: [{h, parts: [[kind, value]]}], apply, end, review}
// js/print-handouts.js and js/print-booklets.js print it with js/print-pages.js.
const PrintDocs = (() => {
  // Each group of lessons, with the files it needs. Nothing else is downloaded.
  const GROUPS = {
    lessons: { name: 'Bible lessons', files: ['lessons', 'curriculum'] },
    believers: { name: 'New Believers and topics', files: ['discipleship'] },
    tracts: { name: 'Gospel studies in three languages', files: ['printTracts'] },
    theology: { name: 'Theology', files: ['theology'] },
    studies: { name: 'Comparative and related studies', files: ['comparative', 'related', 'lessonText'] },
  };
  const KIND = { lesson: 'lessons', step: 'believers', topic: 'believers', tract: 'tracts', theology: 'theology', comparative: 'studies', study: 'studies', gospel: 'studies', daniel: 'studies', note: 'studies' };
  const WORDED = { lesson: 'lessons', theology: 'theology', step: 'discipleship', study: 'related' };
  const load = id => loadLater(GROUPS[KIND[id.split(':')[0]]].files);
  const named = lang => PRINT_SETS.labels[lang];
  const refsOf = x => (Array.isArray(x) ? x : String(x || '').split(';')).map(s => s.trim()).filter(Boolean);
  const point = (h, text, refs, rows) => ({ h, parts: [...String(text || '').split('\n').filter(Boolean).map(t => ['text', t]), ...(rows?.length ? [['rows', rows]] : []), ...(refs?.length ? [['refs', refs]] : [])] });

  function lesson(l) {
    return { title: l[1], main: l[6].slice(0, 1), lead: l[7], sections: l[8].map(p => point(p[0], p[1], p[2], p[3])) };
  }
  function theology(r) {
    return { title: r.t, main: r.main, lead: r.def, sections: [...r.p.map(p => point(p[1], p[2], p[3])),
      ...r.x.map(x => ({ h: x[0], wrong: true, parts: [['text', x[1]], ['refs', x[2]]] }))], more: r.ex, apply: r.app, end: r.end };
  }
  function step(s) {
    return { title: s.title, main: refsOf(s.main), lead: s.objective, sections: [...(s.intro ? [point('', s.intro)] : []), point('', s.context),
      ...[...(s.rights || []), ...(s.teaching || [])].map(x => point(x.title, x.text, x.refs, x.rows)), ...s.points.map(p => point(p[0], p[1], p[2])),
      ...s.duties.map(d => point(d.title, d.text, refsOf(d.refs)))], apply: s.apply, review: s.review };
  }
  // A lesson in reading order: a heading opens a part, and its words and passages follow.
  function blocks(list, read) {
    const out = [];
    for (const [kind, level, body] of list) {
      if (kind === 'link') continue;
      if (kind === 'heading') out.push({ h: read(body), level, parts: [] });
      else {
        if (!out.length) out.push({ h: '', parts: [] });
        out.at(-1).parts.push(kind === 'passage' ? ['refs', body.split('|')] : kind === 'list' ? ['list', JSON.parse(body).map(read)] : kind === 'table' ? ['rows', JSON.parse(body).map(r => r.map(read))] : ['text', read(body)]);
      }
    }
    return out;
  }
  function topic(x, lang) {
    const own = globalThis.FOT_TRANSLATED?.['topic-lessons.' + lang]?.[x.slug], y = { ...x, ...own };
    return { title: y.t, main: refsOf(x.main), lead: y.summary, sections: blocks(y.blocks, s => s), lang: own ? lang : 'en', draft: !!own && own.status !== 'reviewed' };
  }
  function tract(slug, lang) {
    const all = PRINT_TRACTS.tracts[slug].blocks, name = r => refName({ b: r[1], c: r[2], v: r[3], c2: r[2], v2: r[4] }, 'KJV'), of = (b, ...roles) => b.refs.filter(r => roles.includes(r[0])).map(name);
    const [cover, ...rest] = all;
    return { title: cover[lang].head, main: of(cover, 'main'), lead: cover[lang].text, lang, sections: rest.map(b => {
      const t = b[lang], answer = of(b, 'answer');
      return { h: t.head, parts: [['text', t.text], ['refs', of(b, 'main', 'more')], ...(answer.length ? [['text', `${PRINT_TRACTS.labels[lang].provides}: ${t.answer}`], ['refs', answer]] : [])] };
    }) };
  }
  function study(id, lang) {
    const doc = FOTContent.lesson(id).make(lang), flat = doc.sections.flatMap(s => s.parts || [s]).filter(s => !s.visual);
    return { title: doc.title, lang: doc.lang || 'en', main: [], lead: '', sections: flat.map(s => point(s.heading === doc.title ? '' : s.heading, s.rows ? s.intro : s.text, s.refs, s.rows)).filter(s => s.parts.length) };
  }

  // The lessons of one group: [id, title, languages its words are in].
  function list(group, lang) {
    if (group === 'lessons') return LESSONS.map(l => ['lesson:' + l[0], `${l[0]}. ${l[1]}`]);
    if (group === 'theology') return THEOLOGY.map(r => ['theology:' + r.n, `${r.n}. ${r.t}`]);
    if (group === 'believers') return [...DISCIPLESHIP.steps.map(s => ['step:' + s.step, `Step ${s.step}. ${s.title}`]), ...TOPIC_LESSONS.map(x => ['topic:' + x.slug, topic(x, lang).title])];
    if (group === 'tracts') return PRINT_TRACTS.library.filter(t => t.ready).map(t => ['tract:' + t.slug, `${t.n}. ${t.title[lang]}`]);
    return FOTContent.catalog().filter(x => /^(comparative|study|gospel):/.test(x.id)).map(x => [x.id, x.title]);
  }
  async function get(id, lang) {
    await load(id);
    const [kind, key] = [id.slice(0, id.indexOf(':')), id.slice(id.indexOf(':') + 1)];
    if (kind === 'topic' && lang !== 'en') await loadLaterFile(`data/topic-lessons.${lang}.js`).catch(() => {});
    if (kind === 'step') await loadLater(['lessons', 'curriculum']);
    if (WORDED[kind]) await loadLessonWords(WORDED[kind], lang);
    // A lesson the administrator has written in this language (js/core.js, ownWords).
    const own = (group, x, at, make) => { const y = ownWords(group, at, x, lang); return y === x ? make(x) : { ...make(y), lang, draft: globalThis.FOT_TRANSLATED[LESSON_WORDS[group].slice(5) + '.' + lang][at].status !== 'reviewed' }; };
    const has = (list_, test) => { const x = list_.find(test); if (!x) throw new Error('No such lesson'); return x; };
    const doc = kind === 'lesson' ? own('lessons', has(LESSONS, l => l[0] === +key), +key, lesson) : kind === 'theology' ? own('theology', has(THEOLOGY, r => r.n === +key), +key, theology) : kind === 'step' ? own('discipleship', has(DISCIPLESHIP.steps, s => s.step === +key), +key, step)
      : kind === 'topic' ? topic(has(TOPIC_LESSONS, x => x.slug === key), lang) : kind === 'tract' ? tract(has(PRINT_TRACTS.library, t => t.slug === key && t.ready).slug, lang) : study(id, lang);
    // Every word carries its own emphasis here, because the page cuts a text between words and sentences.
    const part = ([k, v]) => [k, k === 'text' ? perWord(v) : k === 'list' ? v.map(perWord) : k === 'rows' ? v.map(r => r.map(perWord)) : v];
    return { id, lang: 'en', apply: '', ...doc, ...(doc.more ? { more: perWord(doc.more) } : {}), lead: perWord(doc.lead), apply: perWord(doc.apply || ''), end: perWord(doc.end || ''), review: (doc.review || []).map(perWord), sections: doc.sections.map(s => ({ ...s, h: unmark(s.h), parts: s.parts.map(part) })) };
  }

  // ---------- Verses ----------
  const EDITION = LANG_ED;
  const parsed = ref => typeof ref === 'string' ? parseRef(ref) : ref;
  // Words in the text name a passage in English; on paper it has the book name of the printed Bible.
  const nameOf = (ref, ed) => { const r = parsed(ref); return r ? refName(r, ed) : String(ref); };
  const loadRefs = (refs, ed) => Promise.all([...new Set(refs.map(parsed).filter(Boolean).map(r => r.b))].map(b => loadBook(ed, b)));
  function wordsOf(ref, ed) {
    const r = parsed(ref), book = r && bibleCache[`${ed}/${r.b}`];
    if (!book) return '';
    const out = [];
    for (let c = r.c; c <= r.c2; c++) { const all = book[c - 1] || []; out.push(...all.slice(c === r.c && r.v ? r.v - 1 : 0, c === r.c2 && r.v2 ? r.v2 : all.length)); }
    return out.join(' ');
  }
  const count = ref => { const r = parsed(ref); return !r ? 0 : r.c2 !== r.c ? 99 : r.v ? r.v2 - r.v + 1 : 99; };
  // A name inside a sentence of a Tagalog or Cebuano text follows the printed Bible too.
  const local = (text, ed) => ed === 'KJV' ? text : text.replace(REF_IN_TEXT, (all, b, n) => { const r = /^(AD|BC|Lesson|Year|About|Born|Died|Step)$/.test(b) ? null : parseRef(`${b} ${n}`); return r ? refName(r, ed) : all; });

  // ---------- Blocks for the page ----------
  // The first sentence, for the one-page handout. A short name with a full stop does not end it.
  const first = text => (text.match(/^[\s\S]{30,}?[.!?]["”’)]?(?=\s+["“(]?[A-ZÀ-Ý0-9])/) || [text])[0];
  // short: one sentence for each part and only the main verses written out. Every other verse is still named.
  // trim shortens a one-page handout further: 1 fewer questions, 2 one verse named for each point, 3 the points and their verses only.
  // o: {lang, trim, length: 'one' | 'two' | 'full', outline, words, verses, apply, questions, lines, teacher, edits, key}
  function print(doc, o) {
    const T = named(o.lang), ed = EDITION[o.lang], short = o.length === 'one', trim = o.trim || 0, out = [], pre = o.key || '', words = doc.lang === 'en' ? 'en' : doc.lang === 'tl' ? 'fil' : 'ceb';
    let n = 0;
    const add = b => { out.push(b); return b; };
    const text = (key, value, extra = {}) => { const id = pre + key, now = o.edits?.[id] ?? value; if (now) add({ id, tag: 'p', text: now, edit: true, split: true, rich: true, lang: words, ...extra }); };
    const heading = (key, value, extra = {}) => text(key, value, { tag: 'h2', keep: true, split: false, ...extra });
    const label = (value, cls = '') => add({ tag: 'h2', cls: 'lb ' + cls, text: value, keep: true });
    const named_ = (refs, written) => { if (refs.length) add({ tag: 'p', cls: 'also', text: `${written ? T.also : T.read}: ${refs.map(r => nameOf(r, ed)).join(' · ')}`, split: true }); };
    const quote = ref => add({ tag: 'blockquote', cls: 'v', text: wordsOf(ref, ed), cite: nameOf(ref, ed), split: true, lang: ED_LANG[ed] });
    // Long passages are named, to be read from the Bible itself.
    const passages = (refs, most, longest) => {
      const write = [], name = [];
      if (trim > 1) refs = refs.slice(0, 1);
      for (const r of refs) (write.length < most && count(r) <= longest && wordsOf(r, ed) ? write : name).push(r);
      if (o.verses) write.forEach(quote); else name.unshift(...write);
      named_(name, o.verses && write.length);
    };
    const [most, longest] = o.length === 'full' || o.teacher ? [99, 12] : short ? [0, 0] : [1, 3];

    if (doc.main.length) { label(T.main, 'small'); passages(doc.main, short ? 1 : 9, short ? 4 : 12); }
    if (doc.lead) text('lead', short ? first(doc.lead) : doc.lead, { cls: 'ld' });
    const heads = doc.sections.filter(s => s.h && !s.wrong && (!s.level || s.level > 1));
    if (o.outline && heads.length > 2) {
      label(T.outline);
      heads.forEach((s, i) => add({ tag: 'p', cls: 'ol', text: `${i + 1}. ${s.h.replace(/^\d+\.\s*/, '')}`, lang: words, keep: i < 2 && i < heads.length - 1 }));
    }
    const asked = [];
    doc.sections.forEach((s, i) => {
      const part = s.level === 1, h = s.h.replace(/^\d+\.\s*/, '');
      if (s.wrong) { if (!o.words || trim > 1) return; heading(`s${i}h`, `${T.wrong}: “${s.h}”`, { cls: 'wr' }); } else if (s.h) heading(`s${i}h`, h, { num: part ? 0 : ++n, cls: part ? 'pt' : '' });
      let refs = [];
      s.parts.forEach(([kind, value], j) => {
        if (kind === 'refs') { refs = refs.concat(value); passages(value, most, longest); }
        else if (!o.words || trim > 2) return;
        else if (kind === 'text') { if (!short || !j || !s.parts.slice(0, j).some(p => p[0] === 'text')) text(`s${i}t${j}${short ? 's' : ''}`, `${s.wrong && !j ? T.bible + ': ' : ''}${local(short ? first(value) : value, ed)}`); }
        else if (kind === 'list') { if (!short) value.forEach((x, k) => text(`s${i}t${j}.${k}`, `${k + 1}. ${local(x, ed)}`, { cls: 'li' })); }
        else if (!short) add({ tag: 'table', rows: value, lang: words, rich: true });
      });
      if (s.h && refs.length && !s.wrong) asked.push([h, refs, s.parts.find(p => p[0] === 'text')?.[1] || '']);
      if (o.lines && s.h && !s.wrong && !part) add({ tag: 'div', cls: 'wl', lines: 2 });
    });
    if (doc.more && o.words && !short) text('more', doc.more);
    if (o.apply) {
      label(T.apply);
      if (doc.apply) text('apply', short ? first(doc.apply) : doc.apply);
      if (doc.end && !short) text('end', doc.end);
      // The teacher asks it, so the heading never stands alone.
      add({ tag: 'p', cls: 'qu', text: T.response, keep: true });
      if (!o.teacher) add({ tag: 'div', cls: 'wl', lines: 2 });
    }
    if (o.questions && trim < 3) {
      const own = doc.review?.length ? doc.review.map(q => [q]) : asked.map(([h, refs, answer]) => [`${T.read} ${nameOf(refs[0], ed)}. ${/\?$/.test(h) ? h : T.ask.replace('{x}', h)}`, answer, refs]);
      const step = Math.max(1, own.length / (trim ? 1 : short ? 3 : o.length === 'two' ? 5 : 10)), chosen = own.filter((_, i) => Math.floor(i / step) !== Math.floor((i - 1) / step));
      if (chosen.length) label(T.questions);
      chosen.forEach(([q, answer, refs], i) => {
        text(`q${i}`, `${i + 1}. ${q}`, { cls: 'qu', keep: true, lang: '' });
        if (o.teacher && answer) add({ tag: 'p', cls: 'an', text: `${T.answers}: ${first(answer)} (${refs.map(r => nameOf(r, ed)).join('; ')})`, split: true, rich: true });
        else add({ tag: 'div', cls: 'wl', lines: short || o.tight ? 1 : 2 });
      });
    }
    return out;
  }
  // Every passage a lesson names, so its Bible books can be fetched before the page is laid out.
  const refsIn = doc => [...doc.main, ...doc.sections.flatMap(s => s.parts.filter(p => p[0] === 'refs').flatMap(p => p[1]))];
  return Object.freeze({ GROUPS, list, get, print, refsIn, loadRefs, wordsOf, nameOf, count, named, KIND });
})();
