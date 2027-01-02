// Every kind of presentation content becomes the same list of slides here:
// Select → build(request, language) → Preview → Schedule or Go Live. Source records are never changed.
const FOTContent = (() => {
  const EDITION = { en: 'KJV', tl: 'ADB', ceb: 'BUGNA' };
  const clean = s => String(s ?? '').replace(/\s+/g, ' ').trim();

  // A related study in reading order: each passage is its own section, so its verses follow the words before them.
  function studySections(study) {
    const sections = [], plain = s => s;
    let heading = study.t, open = null;
    const section = () => open ||= (sections.push({ heading, text: '', refs: [] }), sections[sections.length - 1]);
    const add = line => { const s = section(); s.text += (s.text ? '\n' : '') + line; };
    for (const [kind, , body] of study.blocks) {
      if (kind === 'link') break;
      if (kind === 'heading') { heading = body.replaceAll('**', ''); open = null; }
      else if (kind === 'passage') { const refs = body.split('|'); sections.push({ heading: refs.join(', '), text: '', refs }); open = null; }
      else if (kind === 'text') add(plain(body));
      else if (kind === 'list') JSON.parse(body).forEach(x => add('• ' + plain(x)));
      else if (kind === 'table') {
        const rows = JSON.parse(body).map(r => r.map(plain)), s = section();
        s.intro = s.text; s.rows = rows;
        rows.slice(1).forEach(r => add(r.filter(Boolean).join(' — ')));
        open = null;
      }
    }
    return sections;
  }

  // ---------- lesson catalogue ----------
  function catalog() {
    const out = [];
    // A lesson's drawings are offered as extra sections, so the operator can preview and send them.
    const drawings = id => {
      if (typeof FOTVisuals === 'undefined') return [];
      const [, kind, key] = id.match(/^(lesson|theology):(.+)$/) || (id === 'daniel' ? [0, 'lesson', 'daniel'] : id === 'gospel:five' ? [0, 'lesson', 'five-things'] : []);
      return kind ? FOTVisuals.linked(kind === 'lesson' ? 'lesson' : 'theology', key).map(v => ({ heading: 'Drawing: ' + v.title, text: '', refs: [], visual: v.id })) : [];
    };
    const add = (group, id, title, make) => out.push({ group, id, title, make: (lang = 'en') => { const doc = make(lang); doc.sections.push(...drawings(id)); return doc; } });
    // A lesson the administrator has written in this language is shown in those words (js/core.js, ownWords).
    const own = (group, key, x, lang, make) => { const y = typeof ownWords === 'undefined' ? x : ownWords(group, key, x, lang); return { ...make(y), lang: y === x ? 'en' : lang }; };
    for (const l of typeof LESSONS !== 'undefined' ? LESSONS : []) add('Bible lessons', 'lesson:' + l[0], l[0] + '. ' + l[1], lang => own('lessons', l[0], l, lang, l => ({
      title: l[1],
      sections: [{ heading: l[1], text: l[7], refs: [] }, ...l[8].map(p => ({
        heading: p[0], text: [p[1], ...(p[3] || []).map(row => row.filter(Boolean).join(' — '))].join('\n'), refs: p[2] || [],
        ...(p[3]?.length ? { intro: p[1], rows: p[3] } : {}) }))],
    })));
    for (const r of typeof THEOLOGY !== 'undefined' ? THEOLOGY : []) add('Theology', 'theology:' + r.n, r.n + '. ' + r.t, lang => own('theology', r.n, r, lang, r => ({
      title: r.t,
      sections: [{ heading: 'Definition', text: r.def, refs: r.main }, ...r.p.map(p => ({ heading: p[1], text: p[2], refs: p[3] })),
        ...(r.ex ? [{ heading: 'Bible examples and history', text: r.ex, refs: [] }] : []),
        ...r.x.map(x => ({ heading: 'Common misunderstanding', text: 'Wrong: ' + x[0] + '\nThe Bible: ' + x[1], refs: x[2] })),
        { heading: 'Practical application', text: r.app, refs: [] }, { heading: 'Conclusion', text: r.end, refs: [] }].filter(s => s.text),
    })));
    // A doctrinal comparison keeps the name of its part in every heading.
    const PARTS = { teaching: 'Doctrine Being Taught', used: 'Scripture Used to Support the Doctrine', clarifies: 'Scripture That Clarifies the Doctrine', divide: 'Rightly Dividing Scripture', conclusion: 'Biblical Conclusion' };
    const compared = d => d.parts.map(p => ({ heading: PARTS[p.part] + ': ' + p.heading, text: p.body, refs: p.refs || [] }));
    for (const s of typeof FOT_COMPARATIVE !== 'undefined' ? FOT_COMPARATIVE.studies : []) add('Comparative Religion', 'comparative:' + s.slug, s.title, () => ({
      title: s.title,
      sections: [{ heading: 'Summary', text: s.summary, refs: [] }, ...s.points.map(p => ({ heading: p.heading, text: p.body, refs: p.refs || [] })),
        ...s.comparison.map((c, i) => ({ heading: 'Comparison ' + (i + 1), text: 'Their teaching: ' + c.teaching + '\nBible position: ' + c.position, refs: c.refs || [] })),
        ...(s.doctrines || []).flatMap(compared)],
    }));
    for (const t of typeof FOT_COMPARATIVE !== 'undefined' ? FOT_COMPARATIVE.traditions || [] : []) for (const d of t.doctrines)
      add('Comparative Religion', `comparative:${t.slug}--${d.slug}`, `${t.name}: ${d.title}`, () => ({ title: `${t.name}: ${d.title}`, sections: compared(d) }));
    for (const s of typeof RELATED_STUDIES !== 'undefined' ? RELATED_STUDIES : []) add('Related studies', 'study:' + s.id, s.t, lang => own('related', s.id, s, lang, s => ({ title: s.t, sections: studySections(s) })));
    const five = typeof FOT_GOSPEL_FIVE_THINGS !== 'undefined' ? FOT_GOSPEL_FIVE_THINGS : null;
    const titled = list => (list || []).map(x => ({ heading: x.title, text: x.explanation, refs: split(x.refs) }));
    // A heading with its verses: the words on one slide, then the Scripture.
    const headed = (heading, text, refs) => ({ heading, text, refs: split(refs) });
    // In the order of the Study page: Sin and its two kinds, then the three requirements, then Death and the rest.
    if (five) add('Gospel Sharing', 'gospel:five', five.title, () => {
      const [sin, ...rest] = titled(five.sections), [head, ...three] = five.requirements;
      return { title: five.title, sections: [sin, ...titled(five.sinTypes),
        { heading: head.title, parts: [headed(head.title, three.map(x => x.title + ' — ' + x.refs).join('\n'), ''), ...three.map(x => headed(x.title, x.refs, x.refs))] },
        ...rest] };
    });
    for (const road of typeof FOT_GOSPEL_ROADS !== 'undefined' ? FOT_GOSPEL_ROADS : []) add('Gospel Sharing', 'gospel:road-' + road.id, road.title, () => ({
      title: road.title, sections: [{ heading: road.title, text: road.description, refs: [] }, ...titled(road.steps)] }));
    const standards = typeof FOT_GOSPEL_STANDARDS !== 'undefined' ? FOT_GOSPEL_STANDARDS : null;
    if (standards) add('Gospel Sharing', 'gospel:standards', standards.title, () => ({ title: standards.title, sections: [{ heading: standards.title, text: standards.intro, refs: [] },
      ...standards.sections.map(s => ({ heading: s.title, parts: [headed(s.title, s.refs, s.refs), ...titled(s.points)] }))] }));
    const daniel = typeof FOT_DANIEL_LESSON !== 'undefined' ? FOT_DANIEL_LESSON : null;
    if (daniel) add('Bible lessons', 'daniel', daniel.title, () => ({ title: daniel.title, sections: [{ heading: 'Summary', text: daniel.summary, refs: [] }, ...daniel.sections.map(x => ({ heading: x.heading, text: x.explanation, refs: split(x.refs) }))] }));
    for (const n of typeof PASSAGE_NOTES !== 'undefined' ? PASSAGE_NOTES : []) if (n.sources?.length) add('Bible Notes', 'note:' + n.id, n.title + ' · ' + n.primary, () => ({
      title: n.title, sections: [{ heading: n.title, text: n.explanation, refs: [n.primary] },
        ...(n.related?.length ? [{ heading: 'Related Scripture', text: '', refs: n.related }] : [])],
    }));
    return out;
  }
  const split = refs => (Array.isArray(refs) ? refs : String(refs || '').split(';')).map(clean).filter(Boolean);
  const lesson = id => catalog().find(x => x.id === id);

  // ---------- Scripture: always an approved edition, never translated ----------
  // Slides are measured with the projector's own letters, so they must have arrived.
  async function fontsReady() {
    if (typeof document === 'undefined') return;
    await Promise.all(['400', '700'].map(w => document.fonts?.load(w + ' 60px "FOT Sans"').catch(() => {})));
    // Just after start the page still shows a stand-in font; slides measured with it would break in other places.
    if (document.documentElement?.classList?.contains('fot-font-pending'))
      await new Promise(done => { document.addEventListener('fot-font-ready', done, { once: true }); setTimeout(done, 3000); });
  }

  // footer: the name of the event, kept on each of its Scripture slides.
  async function scripture(ref, lang, only, footer = '') {
    const ed = EDITION[lang] || 'KJV';
    const book = await loadBook(ed, ref.b);
    const list = [];
    for (let c = ref.c; c <= ref.c2; c++) {
      const chapter = book[c - 1];
      if (!chapter) throw Error('That chapter does not exist.');
      const first = c === ref.c ? ref.v || 1 : 1, last = c === ref.c2 ? (ref.v2 || chapter.length) : chapter.length;
      if (first > chapter.length || last > chapter.length || last < first) throw Error('Verse is outside this chapter.');
      for (let v = first; v <= last; v++) {
        if (only && !only.includes(c * 1000 + v)) continue;
        if (!chapter[v - 1]) throw Error(`${bookName(ref.b, ed)} ${c}:${v} is not available in ${ed}.`);
        list.push({ c, v, text: chapter[v - 1] });
      }
    }
    if (!list.length) throw Error('Select at least one verse.');
    const headingFor = batch => {
      const a = batch[0], z = batch[batch.length - 1];
      const range = a.c === z.c ? a.c + ':' + a.v + (z.v !== a.v ? '-' + z.v : '') : `${a.c}:${a.v}-${z.c}:${z.v}`;
      return `${bookName(ref.b, ed)} ${range} · ${ed}`;
    };
    await fontsReady();
    const verses = list.map(x => ({ ...x, label: x.c === list[0].c ? String(x.v) : x.c + ':' + x.v }));
    const slides = FOTSlides.scripturePages(verses, headingFor, undefined, footer).map(batch => {
      const shown = batch.filter(x => !x.continued);
      return { kind: 'scripture', heading: headingFor(batch), lang, numbers: shown.map(x => x.label), ...(footer ? { footer } : {}),
        body: batch.map(x => (x.continued ? '' : x.label + ' ') + x.text).join('\n') };
    });
    return slides;
  }

  // ---------- hymns: original words only, original order, never translated ----------
  function hymnParts(hymn) {
    if (hymn.order) return hymn.order.map(i => ({ kind: hymn.parts[i][0] === 'c' ? 'chorus' : 'verse', text: hymn.parts[i][1] }));
    return hymn.parts.map(p => ({ kind: p.kind, text: p.text, ...(p.name ? { label: p.name } : {}) }));
  }
  // A person's own song names its sections itself (js/fot-my-songs.js) and may have no number.
  const SECTION = { chorus: 'Chorus', refrain: 'Refrain', bridge: 'Bridge', ending: 'Ending', other: '' };
  function hymnSlides(hymn, lang, song = false) {
    const footer = [hymn.number, hymn.title].filter(Boolean).join(' · ');
    const slides = [{ kind: 'hymn', heading: hymn.title, body: hymn.number ? (song ? 'Song ' : 'Hymn ') + hymn.number : '', lang }];
    let verse = 0;
    for (const part of hymnParts(hymn)) {
      const label = part.label || (SECTION[part.kind] ?? 'Verse ' + (++verse));
      // A verse stays on one slide unless it is genuinely too long; the renderer sizes the letters to fit.
      const pages = FOTSlides.canMeasure() ? FOTSlides.hymnPages(label, part.text, footer) : FOTSlides.paginate(part.text, { chars: 64, lines: 12 });
      for (const page of pages) slides.push({ kind: 'hymn', heading: label, body: page, footer, lang });
    }
    return slides;
  }
  // The private Cebuano records keep their source text; only explicit markers are labelled.
  function privateHymn(record) {
    const blocks = String(record.raw_body).replace(/\r\n?/g, '\n').split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
    const parts = [];
    for (const body of blocks) {
      const first = body.split('\n')[0].trim();
      if (/^(?:words by|music by|lyrics by|author|composer|text by|tune by)\s*:/i.test(first)) continue;
      const stanza = /^(\d{1,2})\s*[.)]\s+/.exec(first);
      const chorus = /^(?:coro|chorus|refrain)(?:\s*\([^\n]*\))?\s*:/i.test(first);
      parts.push({ kind: chorus ? 'chorus' : stanza ? 'verse' : 'other', label: stanza ? 'Stanza ' + stanza[1] : chorus ? 'Chorus / Refrain' : 'Part ' + (parts.length + 1), text: body });
    }
    return { number: String(record.number), title: record.title, parts };
  }

  // Splits long teaching at the ends of sentences, so a slide does not break off in the middle of a thought.
  function prose(text, chars = FOTSlides.CHARS, lines = FOTSlides.LINES) {
    const pages = [];
    let page = [], used = 0;
    const flush = () => { if (page.length) pages.push(page.join('\n')); page = []; used = 0; };
    const need = x => Math.max(1, Math.ceil(x.length / chars));
    for (const paragraph of String(text ?? '').split('\n')) {
      let line = '';
      const sentences = paragraph.match(/[^.!?]+(?:[.!?]+["”’)]*(?=\s|$)|$)|[.!?]+/g) || [paragraph];
      // A short opening such as "How to read it." stays with the sentence it introduces.
      const whole = sentences.map(x => x.trim()).filter(Boolean);
      if (whole.length > 1 && whole[0].length < 40) whole.splice(0, 2, whole[0] + ' ' + whole[1]);
      for (const sentence of whole) {
        const joined = line ? line + ' ' + sentence : sentence;
        if (used + need(joined) <= lines) { line = joined; continue; }
        if (line) { page.push(line); used += need(line); line = ''; }
        if (used + need(sentence) <= lines) { line = sentence; continue; }
        flush();
        if (need(sentence) <= lines) { line = sentence; continue; }
        const parts = FOTSlides.paginate(sentence, { chars, lines });
        parts.slice(0, -1).forEach(part => pages.push(part));
        line = parts[parts.length - 1] || '';
      }
      if (line) { page.push(line); used += need(line); }
    }
    flush();
    return pages;
  }

  // ---------- translated text ----------
  async function translated(source, lang, from, statuses, approved) {
    const r = await FOTTranslate.translate(source, lang, from, approved);
    statuses.push(r.status);
    return r;
  }
  function textSlides(heading, result, lang, source, footer, pages = FOTSlides.paginate) {
    const shown = result.body.status === 'unavailable' || result.body.status === 'original' ? source.from : lang;
    // On the page, slides are measured; without one (tests in Node) their size is estimated.
    const bodies = FOTSlides.canMeasure() ? FOTSlides.textPages(heading.text, result.body.text, footer) : pages(result.body.text);
    return bodies.map(body => ({ kind: 'text', heading: heading.text, body, footer, lang: shown, source: source.body, from: source.from, status: result.body.status, ...(result.marks ? { marks: true } : {}) }));
  }

  // The drawing uses the operator's colour theme on the live screen too.
  function themeColors() {
    if (typeof document === 'undefined' || typeof getComputedStyle !== 'function' || !document.documentElement) return undefined;
    const css = getComputedStyle(document.documentElement);
    return Object.fromEntries(['bg', 'panel', 'p2', 'ink', 'mut', 'gold', 'line'].map(k => [k, css.getPropertyValue('--' + k).trim()]));
  }
  // At most six table rows to a slide, fewer when they are tall; the first row is the heading and repeats.
  function tableSlides(heading, [head, ...rows], footer) {
    if (FOTSlides.canMeasure()) return FOTSlides.tablePages(heading, [head, ...rows], footer).map(group => ({ kind: 'table', heading, rows: group, footer, lang: 'en' }));
    const each = 1150 / Math.max(1, head.length) / 16;
    const lines = row => Math.max(1, ...row.map(cell => Math.ceil(String(cell ?? '').length / each)));
    const out = [];
    let batch = [], used = 0;
    const flush = () => { if (batch.length) out.push({ kind: 'table', heading, rows: [head, ...batch], footer, lang: 'en' }); batch = []; used = 0; };
    for (const [i, row] of rows.entries()) {
      const tall = lines(row) * 40 + 20;
      // A seventh row joins the slide when it is the last one and there is room, rather than standing alone.
      const last = i === rows.length - 1 && batch.length === 6;
      if ((batch.length === 6 && !last) || (batch.length && used + tall > 460)) flush();
      batch.push(row); used += tall;
    }
    flush();
    return out;
  }

  // request: {type, ...source reference}. ctx: {hymn(collection,number), media(id)}
  // A background choice {id, mediaId?, overlay?} becomes what the renderer draws. Photos stay on this computer.
  async function background(choice, ctx = {}) {
    if (!choice || choice.id !== 'photo') return { id: choice?.id || 'classic' };
    const blob = await ctx.media?.(choice.mediaId);
    return blob ? { id: 'photo', overlay: choice.overlay === 'light' ? 'light' : 'dark', blob, mediaId: choice.mediaId } : { id: 'classic', missing: true };
  }

  async function build(request, lang, ctx = {}) {
    await fontsReady();
    const statuses = [];
    let slides = [];
    const from = request.from || 'en';
    // A chosen edition is used as it is; otherwise the language picks one. Scripture is never translated.
    if (request.type === 'bible') slides = await scripture(request.ref, Object.keys(EDITION).find(k => EDITION[k] === request.edition) || lang, request.verses);
    else if (request.type === 'lesson') {
      // The Teaching Library loads what the item needs, then gives its sections. Without it, lessons still work.
      const doc = typeof FOTLibrary !== 'undefined' ? await FOTLibrary.doc(request.id, lang) : lesson(request.id)?.make(lang);
      if (!doc) throw Error('This lesson is no longer available.');
      // A title the app's own data already has in this language is used as it is.
      const mine = lang !== 'en' && doc.lang === lang, from = mine ? lang : 'en';
      const words = async (text, own) => mine ? { text, status: 'original' } : own?.[lang] ? { text: own[lang], status: 'original' } : translated(text, lang, 'en', statuses, ctx.approved);
      const title = await words(doc.title, doc.own);
      slides.push({ kind: 'title', heading: title.text, body: doc.credit || '', lang, source: doc.title, from, status: title.status });
      const chosen = request.sections ? doc.sections.filter((_, i) => request.sections.includes(i)) : doc.sections;
      if (!chosen.length) throw Error('Select at least one lesson section.');
      const footer = doc.credit ? `${title.text} · ${doc.credit}` : title.text;
      const pages = doc.library && !/^(lesson|theology|comparative|gospel|note|daniel)\b/.test(request.id) ? prose : undefined;
      // A long section is made of parts, shown in their own order under the section's heading unless a part has one.
      // A section that is an event opens with its name and the Gospels that tell it, before any of its Scripture.
      for (const s of chosen.flatMap(x => x.parts ? [...(x.event ? [{ opens: x }] : []), ...x.parts.map(p => ({ ...p, heading: p.heading || x.heading, ...(x.event ? { of: x.heading } : {}) }))] : [x])) {
        if (s.opens) {
          const name = await words(s.opens.heading), lines = s.opens.event.length ? await words(s.opens.event.join('\n')) : { text: '' };
          slides.push({ kind: 'title', heading: name.text, body: lines.text, footer: title.text, lang, source: s.opens.heading, from, status: name.status });
          continue;
        }
        if (s.visual) { slides.push({ kind: 'visual', heading: '', visual: s.visual, colors: themeColors(), footer: title.text, lang: 'en' }); continue; }
        const heading = await words(s.heading, s.own);
        // The title is not repeated under a drawing that already carries it as its heading.
        if (s.art) { slides.push({ kind: 'art', heading: heading.text, art: s.art, ...(s.step ? { step: s.step } : {}), colors: themeColors(), footer: heading.text === title.text && !doc.credit ? '' : footer, lang: 'en' }); continue; }
        // In English a table is shown as a table; other languages keep the translated lines.
        // The library's own tables are names, dates and verses, so they stay tables and are labelled English.
        const table = s.rows && (lang === from || s.table), text = table ? s.intro : s.text;
        // The emphasis of the lesson is kept in its own words. A translation is looked up, and shown, without it.
        if (text) slides.push(...textSlides(heading, { body: lang === from ? { text: perWord(text), status: 'original' } : await translated(unmark(text), lang, 'en', statuses, ctx.approved), marks: lang === from }, lang, { body: unmark(text), from }, title.text, pages));
        if (table) { slides.push(...tableSlides(heading.text, s.rows.map(r => r.map(c => lang === from ? perWord(c) : unmark(c))), title.text).map(x => ({ ...x, marks: true }))); if (lang !== from) statuses.push('unavailable'); }
        for (const ref of s.refs) {
          const found = parseRef(ref);
          if (found?.b && found.c) slides.push(...await scripture(found, lang, undefined, s.of ? (await words(s.of)).text : ''));
        }
      }
    } else if (request.type === 'text' && request.slides) {
      // Slides imported from Word or Excel: each keeps its own title, lines and background.
      for (const s of request.slides) {
        const none = { text: '', status: 'original' };
        const title = s.title ? await translated(s.title, lang, from, statuses, ctx.approved) : none;
        const body = s.body ? await translated(s.body, lang, from, statuses, ctx.approved) : none;
        const made = textSlides(title, { body }, lang, { body: s.body, from });
        slides.push(...(s.background ? made.map(x => ({ ...x, background: { id: s.background } })) : made));
      }
      if (!slides.length) throw Error('This file has no slides.');
    } else if (request.type === 'text') {
      const title = request.title ? await translated(request.title, lang, from, statuses, ctx.approved) : { text: '', status: 'original' };
      const body = await translated(request.body, lang, from, statuses, ctx.approved);
      slides = textSlides(title, { body }, lang, { body: request.body, from });
      if (!slides.length) throw Error('Type the text to present.');
    } else if (request.type === 'hymn') {
      const hymn = request.hymn || ctx.hymn?.(request.collection, request.number);
      if (!hymn) throw Error(request.collection === 'ceb' ? 'Activate the Cebuano hymnal in Hymnal to show this hymn.' : 'This hymn is not available.');
      slides = hymnSlides(hymn, request.collection || hymn.language || 'en', Boolean(request.mine));
    } else if (request.type === 'photo' || request.type === 'media') {
      if (request.url) slides = [{ kind: 'youtube', heading: request.title, url: request.url, lang }];
      else {
        const blob = await ctx.media?.(request.mediaId);
        if (!blob) throw Error('This file is not stored on this computer any more. Choose it again.');
        slides = [{ kind: request.kind || 'photo', heading: request.title, blob, mediaId: request.mediaId, lang }];
      }
    } else throw Error('Unknown content.');
    let warning = '';
    if (request.background) {
      const behind = await background(request.background, ctx);
      if (behind.missing) warning = 'The background photo is not stored on this computer any more. Classic Dark is used.';
      slides = slides.map(s => ['photo', 'video', 'audio', 'youtube'].includes(s.kind) ? s : { ...s, background: s.background || behind });
    }
    return { slides, status: FOTTranslate.worst(statuses), warning };
  }
  return Object.freeze({ catalog, lesson, scripture, hymnSlides, hymnParts, privateHymn, background, build, prose, tableSlides, EDITION });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTContent;
