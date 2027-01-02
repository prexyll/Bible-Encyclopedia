// Teaching Library: one list of every teaching item that can be presented.
// Every item is built from the app's own data when it is chosen; nothing is copied or rewritten here.
// data/teaching-library.js holds only titles, categories and verse references, made by tools/build-library.mjs.
const FOTLibrary = (() => {
  const CATEGORIES = ['Lessons', 'Theology', 'Discipleship', 'Gospel Sharing', 'Bible Study Notes', 'Life of Christ', 'Prophecy',
    'Bible Story', 'Church & World History', 'Comparative Religion', 'Bible Maps', 'Books & Words', 'Calendar & Reading', 'Drawings & Charts'];
  // The kind is the first part of an item's number: "theology:4" → "theology". Saved schedules use these numbers.
  const KINDS = {
    lesson: ['Lesson'], theology: ['Theology'], disciple: ['Discipleship'], gospel: ['Gospel'], note: ['Note'], jesus: ['Jesus lesson'],
    chron: ['Chronology'], 'chron-event': ['Gospel event'], prophecy: ['Prophecy'], endtimes: ['Chart'],
    story: ['Story'], biblestory: ['Bible story'], disp: ['Dispensation'], stream: ['Timeline'], era: ['Timeline'], event: ['History'],
    bh: ['History'], bcad: ['History'], study: ['Study'], trail: ['History'], lines: ['History'],
    comparative: ['Comparison'], map: ['Map'], wild: ['Map'], tribes: ['Map'], survey: ['Book survey'], term: ['Word'], word: ['Word'],
    calendar: ['Calendar'], calview: ['Calendar'], reading: ['Reading plan'], drawing: ['Drawing'], daniel: ['Lesson'], topic: ['Lesson'],
    gloss: ['Term'], person: ['Person'], place: ['Place'],
  };
  const kindOf = id => String(id).split(':')[0];
  const label = id => KINDS[kindOf(id)]?.[0] || 'Item';

  // What each kind needs before it can be built: a group of js/core.js, or one data file.
  const NEEDS = {
    lesson: ['curriculum', 'visuals'], daniel: ['visuals'], theology: ['theology', 'visuals'], comparative: ['comparative', 'visuals'], gospel: ['visuals'],
    note: ['data/passage-notes.js'], jesus: ['gospelChron', 'data/jesus-lessons.js', 'js/jesus-lessons.js', 'atlas', 'visuals'], disciple: ['data/topic-lessons.js', 'data/discipleship.js', 'curriculum', 'theology', 'visuals'], topic: ['data/topic-lessons.js'], chron: ['gospelChron'], 'chron-event': ['gospelChron', 'atlas'],
    bcad: ['data/bc-ad-lessons.js'], bh: ['data/bible-history-lessons.js'], study: ['data/historical-studies.js', 'related'],
    calendar: ['data/calendar-lessons.js'], calview: ['calendarTools'], reading: ['data/reading-plan.js'], survey: ['data/survey.js'],
    drawing: ['visuals'], map: ['atlas'], wild: ['atlas', 'mapWild'], event: ['atlas'], tribes: ['maps', 'tribes'],
    term: ['encyclopedia', 'encTerms'], gloss: ['encyclopedia', 'encTerms'], person: ['encyclopedia', 'encNames'], place: ['encyclopedia', 'encNames'],
  };
  // The kinds the administrator can write in Tagalog and Cebuano (js/core.js, LESSON_WORDS).
  const WORDED = { lesson: 'lessons', theology: 'theology', disciple: 'discipleship', jesus: 'jesus', study: 'related', bh: 'bibleHistory', bcad: 'bcAd', calendar: 'calendarLessons' };
  const local = (kind, key, x, lang, make) => { const y = typeof ownWords === 'undefined' ? x : ownWords(WORDED[kind], key, x, lang); return { ...make(y), lang: y === x ? 'en' : lang }; };
  const loadOne = name => name.includes('/') ? loadLaterFile(name) : loadLater([name]);
  async function prepare(id) {
    if (typeof loadLater !== 'function') return;
    for (const name of NEEDS[kindOf(id)] || []) await loadOne(name);
  }

  // ---------- helpers ----------
  const slugged = s => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const split = refs => (Array.isArray(refs) ? refs : String(refs || '').split(';')).map(x => String(x).trim()).filter(Boolean);
  const plainYear = y => y === null || y === undefined ? '' : y < 0 ? `${-y} BC` : `AD ${Math.max(1, y)}`;
  // How many verses a list of references covers, to keep one section from becoming hundreds of slides.
  function verseCount(refs) {
    let n = 0;
    for (const text of refs) {
      const r = parseRef(text);
      if (!r?.b) continue;
      const counts = BIBLE_BOOKS[r.b - 1].counts;
      for (let c = r.c; c <= r.c2; c++) n += c === r.c2 && r.v2 ? r.v2 - (c === r.c ? r.v || 1 : 1) + 1 : counts[c - 1] - (c === r.c ? Math.max(0, (r.v || 1) - 1) : 0);
    }
    return n;
  }
  // A section of a slide lesson. Short passages are shown as Scripture; long ones are named for the teacher to open.
  function sec(heading, text, refs = [], extra = {}) {
    const list = split(refs), long = list.length && verseCount(list) > (extra.most || 60);
    const { most, ...rest } = extra;
    return { heading, text: [text, long ? 'Read: ' + list.join('; ') : ''].filter(Boolean).join('\n'), refs: long ? [] : list, ...rest };
  }
  // A table: the first row is the heading. It stays a table in every language (its words are not translated).
  const table = (heading, rows, intro = '') => ({ heading, text: [intro, ...rows.map(r => r.filter(Boolean).join(' — '))].filter(Boolean).join('\n'), intro, rows, refs: [], table: true });
  const art = (heading, svg, extra = {}) => ({ heading, text: '', refs: [], art: svg, ...extra });
  const drawn = (heading, scene) => art(heading, Art.svg(scene()));
  const cebTitle = title => typeof CEB_TITLES === 'string' ? (cebMap ||= new Map(CEB_TITLES.trim().split('\n').map(x => x.split('|')))).get(title) : undefined;
  let cebMap;
  const list = value => typeof value === 'undefined' ? [] : value;

  // ---------- the sources ----------
  // Each returns entries: { id, cat, sub, title, ceb?, tl?, keys?, refs?, make() }.
  const SOURCES = [];
  const source = (kind, fn) => SOURCES.push({ kind, fn });
  const CAT = name => CATEGORIES.indexOf(name);
  const entry = (cat, sub, id, title, make, more = {}) => ({ id, cat: CAT(cat), sub, title, make, ...more });

  // Lessons, theology, comparative religion, gospel sharing and study notes keep the numbers they already had.
  const catalogued = () => FOTContent.catalog();
  source('lesson', () => catalogued().filter(x => x.id.startsWith('lesson:')).map(x => {
    const l = [...LESSONS].find(y => y[0] === +x.id.slice(7));
    const topics = { ...(typeof CURRICULUM_TOPICS === 'undefined' ? {} : CURRICULUM_TOPICS), ...LESSON_TOPICS };
    return entry('Lessons', topics[l[2]] || l[2], x.id, x.title, x.make, { refs: [...l[6], ...l[8].flatMap(p => p[2] || [])], keys: l[8].map(p => p[0]) });
  }));
  source('daniel', () => catalogued().filter(x => x.id === 'daniel').map(x => entry('Prophecy', 'Daniel', x.id, x.title, x.make,
    { refs: FOT_DANIEL_LESSON.sections.flatMap(s => split(s.refs)), keys: ['Seventy weeks', ...FOT_DANIEL_LESSON.sections.map(s => s.heading)] })));
  source('theology', () => catalogued().filter(x => x.id.startsWith('theology:')).map(x => {
    const r = THEOLOGY.find(y => 'theology:' + y.n === x.id);
    return entry('Theology', THEO_CATS[r.c][0].split(' — ')[0], x.id, x.title, x.make, { refs: [...r.main, ...r.p.flatMap(p => p[3] || [])], keys: r.p.map(p => p[1]) });
  }));
  source('comparative', () => catalogued().filter(x => x.id.startsWith('comparative:')).map(x => {
    const s = FOT_COMPARATIVE.studies.find(y => 'comparative:' + y.slug === x.id);
    if (!s) { // one comparison of a tradition that has no study of its own
      const [slug, part] = x.id.slice('comparative:'.length).split('--'), t = FOT_COMPARATIVE.traditions.find(y => y.slug === slug), d = t.doctrines.find(y => y.slug === part);
      return entry('Comparative Religion', t.name, x.id, x.title, x.make, { refs: d.parts.flatMap(p => p.refs), keys: [t.name, d.title, ...d.parts.map(p => p.heading)] });
    }
    const cat = FOT_COMPARATIVE.categories?.find(c => (c.slug || c.id) === s.category);
    return entry('Comparative Religion', cat?.title || cat?.name || String(s.category || 'Studies').replace(/^./, c => c.toUpperCase()), x.id, x.title, x.make,
      { refs: [...s.points.flatMap(p => p.refs || []), ...s.comparison.flatMap(c => c.refs || []), ...(s.doctrines || []).flatMap(d => d.parts.flatMap(p => p.refs))], keys: [...s.points.map(p => p.heading), ...(s.doctrines || []).map(d => d.title)] });
  }));
  source('gospel', () => catalogued().filter(x => x.id.startsWith('gospel:')).map(x => {
    const road = typeof FOT_GOSPEL_ROADS === 'undefined' ? null : FOT_GOSPEL_ROADS.find(r => 'gospel:road-' + r.id === x.id);
    const data = road ? road.steps : x.id === 'gospel:five' ? [...FOT_GOSPEL_FIVE_THINGS.sections, ...FOT_GOSPEL_FIVE_THINGS.sinTypes, ...FOT_GOSPEL_FIVE_THINGS.requirements] : FOT_GOSPEL_STANDARDS.sections.flatMap(s => [s, ...s.points]);
    return entry('Gospel Sharing', road ? 'Gospel roads' : 'Outlines', x.id, x.title, x.make, { refs: data.flatMap(s => split(s.refs)), keys: data.map(s => s.title) });
  }));
  const BOOK_GROUPS = [[5, 'Law'], [17, 'History'], [22, 'Wisdom'], [27, 'Major prophets'], [39, 'Minor prophets'], [43, 'Gospels'], [44, 'Acts'], [57, 'Paul’s letters'], [65, 'General letters'], [66, 'Revelation']];
  const bookGroup = b => BOOK_GROUPS.find(([last]) => b <= last)[1];
  source('note', () => catalogued().filter(x => x.id.startsWith('note:')).map(x => {
    const n = PASSAGE_NOTES.find(y => 'note:' + y.id === x.id), b = parseRef(n.primary)?.b || 1;
    return entry('Bible Study Notes', bookGroup(b), x.id, x.title, x.make, { refs: [n.primary, ...(n.related || [])] });
  }));

  source('disciple', () => (typeof DISCIPLESHIP === 'undefined' ? [] : DISCIPLESHIP.steps).map(s => entry('Discipleship', 'The 14 steps', 'disciple:' + s.step, `${s.step}. ${s.title}`, lang => local('disciple', s.step, s, lang, s => {
    const KIND = { command: 'A command of Christ', promise: 'A promise', pattern: 'A pattern to follow', teaching: 'Teaching', practice: 'Good practice', view: 'Our teaching position' };
    // Names the lessons and theology studies the step points to, when they are loaded.
    const named = ([type, n]) => {
      const found = type === 'lesson' ? LESSONS.find(l => l[0] === n)?.[1] : typeof THEOLOGY === 'undefined' ? null : THEOLOGY.find(t => t.n === n)?.t;
      return found ? `${type === 'lesson' ? 'Lesson' : 'Theology'} ${n}: ${found}` : '';
    };
    const also = [...(s.reuse || []), ...(s.more || [])].map(named).filter(Boolean);
    // v36: a step's own teaching, with its drawing and tables, comes before the reused notes, as on the study page.
    const added = [...(s.rights || []), ...(s.teaching || [])].flatMap(x => [
      x.rows ? { ...table(x.title, x.rows, x.text), refs: x.refs } : sec(x.title, x.text, x.refs),
      ...(x.drawing && typeof FOTVisuals !== 'undefined' && FOTVisuals.get(x.drawing) ? [{ heading: 'Drawing: ' + FOTVisuals.get(x.drawing).title, text: '', refs: [], visual: x.drawing }] : []),
    ]);
    return { title: s.title, sections: [
      sec('The aim of this step', s.objective, s.main), ...(s.intro ? [sec('What baptism is', s.intro)] : []), ...added, ...(s.context ? [sec('In context', s.context)] : []),
      ...(s.points || []).map(p => sec(p[0], p[1], p[2])),
      ...(s.duties || []).map(d => sec(`${KIND[d.kind] || d.kind}: ${d.title}`, d.text, d.refs)),
      ...(s.apply ? [sec('Living it', [].concat(s.apply).join('\n'))] : []),
      ...(s.review ? [sec('Review questions', s.review.map((x, i) => `${i + 1}. ${x}`).join('\n'))] : []),
      ...(s.related ? [sec('Read also', '', s.related)] : []),
      ...(also.length ? [sec('Study more', also.join('\n'))] : []),
      ...topicLessons().filter(x => x.step === s.step).map(x => sec('Complete lesson on prayer', x.t)),
      ...(s.next ? [sec('Next step', s.next)] : []),
    ] };
  }), { refs: [s.main, ...[...(s.rights || []), ...(s.teaching || [])].flatMap(x => x.refs), ...(s.points || []).flatMap(p => split(p[2])), ...(s.duties || []).flatMap(d => split(d.refs)), ...split(s.related)], keys: [...[...(s.rights || []), ...(s.teaching || [])].map(x => x.title), ...(s.points || []).map(p => p[0]), ...(s.duties || []).map(d => d.title)] })));

  // ---------- topic lessons (data/topic-lessons.js): the same record as the Study page ----------
  const topicLessons = () => list(typeof TOPIC_LESSONS === 'undefined' ? undefined : TOPIC_LESSONS);
  // One section for each heading, with its words and Scripture in the lesson's own order.
  function topicSections(x) {
    const out = [];
    let at = null;
    for (const [kind, , body] of x.blocks) {
      if (kind === 'heading') { out.push(at = { heading: body, text: '', refs: [], parts: [] }); continue; }
      if (kind === 'passage') {
        // A point that opens with its verse gets a first slide naming the point and the verse.
        const refs = split(body.split('|'));
        if (!at.parts.length) at.parts.push({ text: refs.join('; '), refs: [] });
        at.parts.push({ text: '', refs });
      } else {
        const text = kind === 'list' ? JSON.parse(body).map((item, i) => `${i + 1}. ${item}`).join('\n') : body, last = at.parts[at.parts.length - 1];
        if (last && !last.refs.length) last.text += '\n' + text; else at.parts.push({ text, refs: [] });
      }
    }
    return out.filter(s => s.parts.length);
  }
  source('topic', () => topicLessons().map(x => entry('Lessons', x.group, 'topic:' + x.slug, x.t, () => ({ title: x.t, sections: topicSections(x) }), {
    refs: x.blocks.filter(b => b[0] === 'passage').flatMap(b => split(b[2].split('|'))),
    keys: ['New Believers Step ' + x.step, ...x.blocks.filter(b => b[0] === 'heading').map(b => b[2])] })));

  // ---------- Jesus' Life and Ministry: 52 lessons (data/jesus-lessons.js, the same text as the Study pages) ----------
  const plain = s => String(s).replace(/\*\*(.+?)\*\*/g, '$1');
  // Headings every lesson has would make a search find all 52, so they are not search words.
  const SAME_HEADING = /^(before you begin|what it means|maps|written beforehand|whole-bible connections|unresolved or interpreted points)$/i;
  const passagesOf = item => item.blocks.filter(b => b[0] === 'passage').flatMap(b => split(b[2].split('|')));
  // One section for each heading; its parts keep the lesson's own order of Scripture, words, tables and maps.
  function jesusSections(item) {
    const out = [];
    let at = null, sub = '';
    const part = more => {
      if (!at) out.push(at = { heading: item.t, text: '', refs: [], parts: [] });
      at.parts.push({ ...(sub ? { heading: sub } : {}), text: '', refs: [], ...more });
    };
    const words = text => {
      const last = at?.parts[at.parts.length - 1];
      if (last?.words && (last.heading || '') === sub) last.text += '\n' + text; else part({ text, words: true });
    };
    for (const [i, [kind, level, body]] of item.blocks.entries()) {
      if (kind === 'heading' && level < 3) { out.push(at = { heading: plain(body), text: '', refs: [], parts: [], at: i }); sub = ''; }
      else if (kind === 'heading') sub = plain(body);
      else if (kind === 'text') words(body);
      else if (kind === 'list') words(JSON.parse(body).map((x, i) => (level ? i + 1 + '. ' : '• ') + x).join('\n'));
      else if (kind === 'table') {
        const rows = JSON.parse(body);
        // As on the Study page: the connections read as short lines, true comparisons stay as tables.
        if (rows[0][0] === 'Type') words(rows.slice(1).map(([type, passage, note]) => `**${plain(type)}:** ${passage}. ${note}`).join('\n'));
        else { const t = table('', rows); part({ text: t.text, intro: '', rows, table: true }); }
      } else if (kind === 'passage') part({ refs: split(body.split('|')) });
      else {
        const [map, title] = body.split('|'), e = typeof Atlas === 'undefined' ? null : Atlas.list().find(x => x.id === map);
        if (e) part({ ...mapSection(title, e) });
      }
    }
    // A section that reads Scripture is an event: the projector names it first, with the Gospels that tell it.
    for (const s of out) if (s.parts.some(p => p.refs.length))
      s.event = typeof jesusEventLines === 'function' ? jesusEventLines(item.events?.[s.at]) : [];
    return out.filter(s => s.parts.length);
  }
  // Each Life of Christ drawing goes to the lesson that reads the most of its verses.
  let drawingsByLesson = null;
  function jesusDrawings(n) {
    if (typeof FOT_VISUALS === 'undefined' || typeof JESUS_LESSONS === 'undefined') return [];
    if (!drawingsByLesson) {
      drawingsByLesson = new Map();
      const spans = refs => refs.map(x => parseRef(x)).filter(Boolean).map(rangeOf);
      const read = JESUS_LESSONS.map(x => [x.n, spans(passagesOf(x))]);
      for (const v of FOT_VISUALS.filter(v => drawingGroup(v.id) === 'The Life of Christ')) {
        const quoted = spans([...new Set(JSON.stringify(v).match(/(?:Matthew|Mark|Luke|John|Acts) \d+:\d+(?:-\d+)?/g) || [])]);
        const hits = read.map(([lesson, seen]) => [lesson, quoted.filter(q => seen.some(s => s[0] <= q[1] && s[1] >= q[0])).length]);
        const most = Math.max(0, ...hits.map(h => h[1]));
        for (const [lesson, count] of hits) if (most && count === most) drawingsByLesson.set(lesson, [...(drawingsByLesson.get(lesson) || []), v]);
      }
    }
    return (drawingsByLesson.get(n) || []).map(v => ({ heading: 'Drawing: ' + v.title, text: '', refs: [], visual: v.id }));
  }
  source('jesus', () => {
    if (typeof JESUS_LESSONS === 'undefined' || typeof GOSPEL_CHRONOLOGY === 'undefined') return [];
    // The 52 groups of the Gospel Chronology are the 52 lessons, in order, so the periods come from there.
    const periods = GOSPEL_CHRONOLOGY.periods.flatMap(p => p.groups.map(() => p.t));
    return JESUS_LESSONS.map(x => entry('Life of Christ', periods[x.n - 1], 'jesus:' + x.n, `${x.n}. ${x.t}`,
      lang => local('jesus', x.n, x, lang, x => ({ title: x.t, sections: [...jesusSections(x), ...jesusDrawings(x.n)] })),
      { refs: passagesOf(x), keys: ['Jesus life and earthly ministry', ...x.blocks.filter(b => b[0] === 'heading' && !SAME_HEADING.test(b[2])).map(b => plain(b[2]))] }));
  });

  // ---------- Life of Christ: the Gospel chronology ----------
  const eventName = key => typeof key === 'number' ? GOSPEL_HARMONY[key - 1][0] : GOSPEL_CHRONOLOGY.markers[key]?.text || key;
  const eventRefs = key => typeof key === 'number' ? [GOSPEL_HARMONY[key - 1][1], GOSPEL_CHRONOLOGY.events[key]?.add].filter(Boolean).join('; ') : GOSPEL_CHRONOLOGY.markers[key]?.ref || '';
  const WHY = { S: 'Linked by Scripture', O: 'Gospel order', U: 'Uncertain', N: 'Not one moment' };
  const HOW = { H: 'A historical event', I: 'Given to Israel under the law or the kingdom message', T: 'Given to the Twelve or to named persons', L: 'Teaching with lasting use (our reading)', P: 'Looks forward (prophecy)' };
  function why(info) {
    if (!info) return '';
    const quote = info.q ? `“${info.q}” (${info.r}). ` : '';
    const text = info.c === 'S' ? quote + info.w : info.c === 'O' ? (info.g ? 'Follows the order of ' + info.g.join(', ') + '. ' : '') + info.w : info.c === 'N' ? info.w : info.w + (info.q ? ' Scripture says: ' + quote.trim() : '');
    return `${WHY[info.c] || ''}: ${text}`;
  }
  const UNSURE = /uncertain|debated|not precisely|not stated|not specified|differ|distinct|textual.history|exact (?:date|time|place|interval)|may differ|different settings|whether/i;
  function chronEvent(n) {
    const [title, refs, note] = GOSPEL_HARMONY[n - 1], info = GOSPEL_CHRONOLOGY.events[n];
    const facts = [info?.at && info.at !== '-' && ['Where', info.at], info?.who && ['Who', info.who], info?.by && ['Speaker and hearers', `${info.by} → ${info.to}`],
      info?.set && ['Setting', info.set], info?.sc && ['How to read it', [...info.sc].map(x => HOW[x]).join('; ')], info?.p && ['Miracle', info.p]].filter(Boolean);
    const sections = [sec(title, note + (UNSURE.test(note) ? '\nChronology or interpretation note: the precise placement or relationship of these accounts is not certain.' : ''), split(refs), { most: 120 })];
    if (info) sections.push(sec('Why it is here', why(info)));
    if (facts.length) sections.push(table('The setting', [['', 'Details'], ...facts]));
    for (const [kind, text] of (info?.n || []).map(x => x === 'gifts' ? GOSPEL_CHRONOLOGY.gifts : x)) sections.push(sec(kind, text));
    if (info?.add) sections.push(sec('Verses also belonging to this event', '', info.add));
    const route = info?.map?.[0]?.match(/^#\/map\/bible\/(.+)$/);
    if (route && typeof Atlas !== 'undefined') {
      const e = Atlas.list().find(x => x.id === route[1]);
      if (e) sections.push(mapSection(info.map[1] || e.t, e));
    }
    return { title, sections };
  }
  source('chron', () => {
    const data = typeof GOSPEL_CHRONOLOGY === 'undefined' ? null : GOSPEL_CHRONOLOGY;
    if (!data) return [];
    const out = [], used = new Set();
    data.periods.forEach((period, i) => {
      const rows = period.groups.map(g => [g.t, `${g.items.length} events`, eventRefs(g.items.find(x => typeof x === 'number') ?? g.items[0]).split(';')[0]]);
      out.push(entry('Life of Christ', 'Periods', 'chron:period-' + (i + 1), period.t, () => ({
        title: period.t, sections: [table(period.t, [['Group', 'Events', 'Begins at'], ...rows])],
      }), { keys: period.groups.map(g => g.t), refs: period.groups.flatMap(g => g.items.map(x => eventRefs(x).split(';')[0])) }));
      for (const g of period.groups) {
        let id = 'chron:' + slugged(g.t);
        while (used.has(id)) id += '-' + (i + 1);
        used.add(id);
        out.push(entry('Life of Christ', period.t, id, g.t, () => ({
          title: g.t,
          sections: [sec(g.t, [period.t, g.setting, g.link, g.note].filter(Boolean).join('\n')),
            table('The events in order', [['#', 'Event', 'Passages'], ...g.items.map(x => [String(x), eventName(x), eventRefs(x)])]),
            ...g.items.map(x => typeof x === 'number'
              ? sec(`${x}. ${eventName(x)}`, GOSPEL_HARMONY[x - 1][2] + '\nPassages: ' + eventRefs(x), split(GOSPEL_HARMONY[x - 1][1]).slice(0, 1), { most: 30 })
              : sec(eventName(x), '', eventRefs(x)))],
        }), { keys: g.items.map(eventName), refs: g.items.flatMap(x => split(eventRefs(x))) }));
      }
    });
    data.threads?.forEach((t, i) => out.push(entry('Life of Christ', 'Threads', 'chron:thread-' + (i + 1), 'Thread: ' + t.t, () => ({
      title: t.t, sections: [table(t.t, [['#', 'Event', 'Passages'], ...t.ids.map(n => [String(n), eventName(n), eventRefs(n)])])],
    }), { keys: t.ids.map(eventName), refs: t.ids.flatMap(n => split(eventRefs(n))) })));
    return out;
  });
  source('chron-event', () => {
    const data = typeof GOSPEL_CHRONOLOGY === 'undefined' ? null : GOSPEL_CHRONOLOGY;
    if (!data) return [];
    return data.periods.flatMap(period => period.groups.flatMap(g => g.items.filter(x => typeof x === 'number').map(n =>
      entry('Life of Christ', period.t, 'chron-event:' + n, `${n}. ${GOSPEL_HARMONY[n - 1][0]}`, () => chronEvent(n), { refs: split(eventRefs(n)), keys: [g.t] }))));
  });

  // ---------- Prophecy ----------
  const STATUS = { fulfilled: 'Fulfilled', partly: 'Partly fulfilled', future: 'Still future', type: 'A picture (type), not a prophecy' };
  source('prophecy', () => PROPHECIES.map(p => entry('Prophecy', PGROUPS[p.group] || p.group, 'prophecy:' + p.id, p.en, () => {
    const svg = Art.svg(SCENES[p.id]());
    return { title: p.en, own: { tl: p.tl, ceb: p.ceb }, sections: [
      sec(STATUS[p.status] || 'Prophecy', prophecyWords(p, p.sum), p.key), art('The whole picture', svg),
      ...p.steps.flatMap((s, i) => [art(s.t, svg, { step: i + 1 }), sec(s.t, `${prophecyWords(p, s.w)}\n${s.x}`, s.r)]),
      sec('How this is understood', [p.view, p.src].filter(Boolean).join('\n')),
    ] };
  }, { tl: p.tl, ceb: p.ceb, refs: [...(p.key || []), ...p.steps.flatMap(s => split(s.r))], keys: p.steps.map(s => s.t) })));
  source('endtimes', () => [
    entry('Prophecy', 'End times', 'endtimes:chart', 'The end times in order', () => ({
      title: 'The end times in order',
      sections: [sec('The order of events', 'The Bible gives the order, not the dates. No date is set here.\nThis is a premillennial, pretribulational reading; other Christians differ.'),
        // Eight boxes to a slide, so the words stay large enough to read.
        ...Array.from({ length: Math.ceil(ENDTIMES.length / 8) }, (_, i) => art(`In order, part ${i + 1}`,
          FOTLibraryArt.flow(ENDTIMES.slice(i * 8, i * 8 + 8).map(e => ({ title: e[0], note: bothYears(e[1]) })), { label: 'End times chart, part ' + (i + 1), from: i * 8 + 1 }))),
        ...ENDTIMES.map(e => sec(e[0], bothYears(e[1]), e[2])),
        table('Revelation 19–21 in order', [['Event', 'Verses'], ...REV_ORDER.map(e => [e[0], e[1]])]),
        ...GOG_NOTES.map(([h, x, r]) => sec(h, x, r))],
    }), { refs: ENDTIMES.flatMap(e => split(e[2])), keys: ENDTIMES.map(e => e[0]) }),
    entry('Prophecy', 'End times', 'endtimes:tribulation', 'The Tribulation, event by event', () => ({
      title: 'The Tribulation, event by event',
      sections: [sec('Seven years', 'Daniel’s seventieth week (Daniel 9:27). The Bible gives the order, not the dates.', ['Daniel 9:27']),
        ...[0, 1, 2].map(half => table(TRIB_HALF[half], [['Event', 'Verses'], ...TRIB.filter(e => e[0] === half).map(e => [e[1], e[2]])])),
        ...TRIB.map(e => sec(e[1], '', e[2]))],
    }), { refs: TRIB.flatMap(e => split(e[2])), keys: TRIB.map(e => e[1]) }),
  ]);

  // ---------- Bible story, dispensations, history stories ----------
  const events = rows => rows.length ? [table('What happened', [['Year', 'What happened', 'Verses'], ...rows])] : [];
  source('biblestory', () => [
    ...BSTORY.map((h, i) => {
      const years = h.c === 'future' ? 'No dates given' : `${plainYear(storyYear(h.a))} to ${h.b >= NOW ? 'today' : plainYear(storyYear(h.b))}${h.c === 'disputed' ? ' (dates disputed)' : ' (about)'}`;
      const year = y => y === null ? '' : y === 'cross' ? 'The Cross' : y === 'baptism' ? 'Before the Cross' : plainYear(storyYear(y));
      return entry('Bible Story', 'The story in 16 parts', 'biblestory:' + (i + 1), `${i + 1}. ${h.t}`, () => ({
        title: h.t, sections: [sec(h.t, `${years}\n${h.s}`), drawn('Picture', CH_ART[i]),
          ...events(h.ev.map(e => [year(e[0]), e[1], e[2]])),
          sec('Read it in', [...h.tell.map(([b, c]) => `${b} ${c}`), ...(h.also || [])].join('; ')),
          ...h.ev.map(e => sec(e[1], year(e[0]), e[2]))],
      }), { ceb: cebTitle(h.t), refs: h.ev.flatMap(e => split(e[2])), keys: h.ev.map(e => e[1]) });
    }),
    ...ENDS.map((e, i) => entry('Bible Story', 'What is still to come', 'biblestory:end-' + (i + 1), e.t, () => ({
      title: e.t, sections: [sec(e.t, `${e.when}\n${e.s}`), drawn('Picture', SCENES[e.pic]),
        sec('Read it in', e.tell.map(([b, c]) => `${b} ${c}`).join('; '))],
    }), { ceb: cebTitle(e.t), refs: e.tell.map(([b, c]) => `${b} ${c}`) })),
  ]);
  source('disp', () => [
    entry('Bible Story', 'Dispensations', 'disp:chart', 'The seven dispensations', () => ({
      title: 'The seven dispensations',
      sections: [art('The seven dispensations', FOTLibraryArt.flow(DISPS.map(d => ({ title: d.t, note: d.when })), { label: 'The seven dispensations' })),
        table('The seven dispensations', [['Time', 'When'], ...DISPS.map(d => [d.t, d.when])]), sec('Good to know', DISP_VIEW)],
    }), { keys: DISPS.map(d => d.t), refs: ['Ephesians 1:10', 'Ephesians 3:2'] }),
    ...DISPS.map((d, i) => entry('Bible Story', 'Dispensations', 'disp:' + (i + 1), 'Dispensation of ' + d.t, () => ({
      title: d.t, sections: [sec(d.t, `${d.when}\n${d.s}`), drawn('Picture', DISP_ART[i]),
        table('In this time', [['', 'What happened', 'Verses'], ...d.q.map(q => [q[0], q[1], q[2]])]),
        ...d.q.map(q => sec(q[0], q[1], q[2])), sec('Good to know', DISP_VIEW)],
    }), { ceb: cebTitle(d.t), refs: d.q.flatMap(q => split(q[2])), keys: d.q.map(q => q[1]) })),
  ]);
  source('story', () => STORIES.map(s => {
    const own = () => (s.ev || []).map(id => HISTORY.find(h => h.id === id)).filter(Boolean);
    return entry('Church & World History', 'Stories', 'story:' + s.id, s.t, () => ({
      title: s.t,
      sections: [sec(s.t, s.d), drawn('Picture', s.draw), ...(s.note ? [sec('Good to know', s.note)] : []),
        ...(own().length ? [table('In order', [['Year', 'What happened'], ...own().map(e => [plainYear(histYear(e)), e.title])])] : []),
        ...own().map(e => sec(`${plainYear(histYear(e))}: ${e.title}`, crossGaps(e.text), e.refs)),
        ...(s.qa || []).map(q => sec(q[0], q[1], q[2] || []))],
    }), { refs: own().flatMap(e => split(e.refs)), keys: own().map(e => e.title) });
  }));

  // ---------- the timeline ----------
  const LAYER = { bible: ['Bible Story', 'Timeline: Bible events'], jewish: ['Bible Story', 'Timeline: Jewish history'], canon: ['Church & World History', 'Timeline: the Bible’s books'],
    church: ['Church & World History', 'Timeline: churches'], martyr: ['Church & World History', 'Timeline: martyrs'], father: ['Church & World History', 'Timeline: early writers'], world: ['Church & World History', 'Timeline: world events'] };
  const CERTAIN = { exact: '', about: ' (about)', disputed: ' (date disputed)', future: ' (no date)' };
  const when = e => plainYear(histYear(e)) + (e.end_year && e.end_year !== e.year ? ' to ' + plainYear(e.end_year) : '') + (CERTAIN[e.certainty] || '');
  // The places an event names, when the app knows where they are.
  const placesOf = names => names.map(s => typeof mapPlace === 'function' ? mapPlace(s) : PLACES[PLACE_SAME[s] || s]).filter(Boolean);
  source('event', () => HISTORY.map(e => {
    const [cat, sub] = LAYER[e.layer] || LAYER.world;
    return entry(cat, sub, 'event:' + e.id, `${e.title} · ${plainYear(histYear(e))}`, () => {
      const places = placesOf(String(e.place || '').split(',').map(s => s.trim()).filter(Boolean));
      return { title: e.title, sections: [
        sec(e.title, [when(e), e.place, e.people].filter(Boolean).join(' · ') + '\n' + crossGaps(e.text), e.refs),
        ...(places.length && typeof ATLAS !== 'undefined' ? [art('Where it happened', FOTLibraryArt.map({ j: false }, places, { title: e.title }))] : []),
        ...(e.source ? [sec('Source', e.source)] : []),
      ] };
    }, { refs: split(e.refs), keys: [e.people, e.place].filter(Boolean) });
  }));
  source('era', () => Object.entries(LAYER).map(([layer, [cat, sub]]) => {
    const title = 'Chart: ' + sub.replace('Timeline: ', '').replace(/^./, c => c.toUpperCase());
    const rows = () => HISTORY.filter(e => e.layer === layer).sort((a, b) => a.year - b.year);
    return entry(cat, sub, 'era:' + layer, title, () => {
      const all = rows(), size = 8;
      return { title, sections: [
        ...Array.from({ length: Math.ceil(all.length / size) }, (_, i) => {
          const part = all.slice(i * size, i * size + size), name = `${plainYear(histYear(part[0]))} – ${plainYear(histYear(part[part.length - 1]))}`;
          return art(name, FOTLibraryArt.timeline(part.map(e => ({ from: histYear(e), to: e.end_year ?? histYear(e), label: e.title })), { label: title + ' ' + name }));
        }),
        table(title, [['Year', 'Event'], ...all.map(e => [when(e), e.title])]),
      ] };
    }, { keys: ['timeline'] });
  }));
  source('stream', () => Object.entries(STREAM_INFO).filter(([key]) => STREAMS.some(s => s[5] === key)).map(([key, I]) => {
    const own = () => STREAMS.filter(s => s[5] === key);
    return entry(/angelsline|satanline|demonsline/.test(key) ? 'Prophecy' : 'Bible Story', 'Timeline lines', 'stream:' + key, I.t, () => {
      const dated = own().filter(s => s[1] !== null && s[1] !== undefined);
      return { title: I.t, sections: [
        sec(I.t, I.d),
        ...(dated.length ? [art(I.t, FOTLibraryArt.timeline(dated.map(s => ({ from: s[1], to: Math.min(s[2] ?? s[1], NOW), label: s[3], color: s[4] })), { label: I.t }))] : []),
        sec('Bible', I.b), ...(I.h ? [sec('History', I.h)] : []), ...(I.p ? [sec('Prophecy', I.p)] : []),
      ] };
    }, { keys: own().map(s => s[3]) });
  }));
  source('trail', () => [entry('Church & World History', 'Baptist history', 'trail:churches', 'The Trail of Blood: churches through history', () => ({
    title: 'The Trail of Blood: churches through history',
    sections: [sec('A view of history', 'This is the Baptist succession view of J. M. Carroll (1931) and John T. Christian (1922). Most historians, and many Baptists, say that no record shows one unbroken chain of churches; some of these groups also held beliefs Baptists reject. The promise of Christ to keep His church does not depend on this chart.', ['Matthew 16:18']),
      art('The groups followed', FOTLibraryArt.timeline(TRAIL.map(g => ({ from: g[1], to: g[2], label: g[0], color: g[7] })), { label: 'Baptist trail chart' })),
      ...TRAIL.map(g => sec(g[0], `About AD ${g[1]} to ${g[2] >= NOW ? 'today' : 'AD ' + g[2]} · ${g[3]}\n${g[4]}`))],
  }), { keys: TRAIL.map(g => g[0]) })]);
  source('lines', () => [
    ...[['good', 'From Antioch to the King James Bible'], ['bad', 'The line from Alexandria to the modern versions']].map(([side, title]) => entry('Church & World History', 'How the Bible came to us', 'lines:' + side, title, () => ({
      title, sections: [art(title, FOTLibraryArt.flow(BIBLE_LINES[side].map(([t, d]) => ({ title: t, note: d })), { label: title })),
        ...BIBLE_LINES[side].map(([t, d, s, x]) => sec(t, `${d}\n${s}\n${x}`)), sec('About this chart', 'This chart shows Biblical Truth — Rightly Divided.')],
    }), { keys: BIBLE_LINES[side].map(x => x[0]) })),
    entry('Church & World History', 'How the Bible came to us', 'lines:verses', 'Verses that many modern versions leave out', () => ({
      title: 'Verses that many modern versions leave out',
      sections: [table('These words stand in the King James Bible', [['Verse', 'Many modern versions'], ...LINE_VERSES]), ...LINE_VERSES.map(([ref, what]) => sec(ref, what, ref))],
    }), { refs: LINE_VERSES.map(x => x[0]) }),
  ]);

  // ---------- history lessons ----------
  const history = (kind, sub, data) => source(kind, () => list(data()).map(item => entry('Church & World History', sub, `${kind}:${item.id}`, item.title, lang => local(kind, item.id, item, lang, item => ({
    title: item.title, sections: [sec(item.title, item.summary, item.refs || []),
      ...item.sections.map(([h, body]) => sec(h, body)),
      ...(item.chart?.length ? [table('At a glance', [['', 'Meaning'], ...item.chart])] : []),
      ...(item.application ? [sec('Application', item.application)] : []),
      ...(item.sources?.length ? [sec('Sources', item.sources.map(s => [].concat(s.title || s[0] || s).join('')).join('\n'))] : [])],
  })), { refs: split(item.refs || []), keys: item.sections.map(s => s[0]) })));
  history('bh', 'History of the Bible', () => typeof FOT_BIBLE_HISTORY_LESSONS === 'undefined' ? undefined : FOT_BIBLE_HISTORY_LESSONS);
  history('bcad', 'BC and AD', () => typeof FOT_BC_AD_LESSONS === 'undefined' ? undefined : FOT_BC_AD_LESSONS);
  const MODULES = { 11: 'Church history', 12: 'Missionary history', 13: 'Philippine church history' };
  // History studies, then the studies that go with one lesson (data/related-studies.js): both are numbered "study:…".
  source('study', () => [...list(typeof FOT_HISTORICAL_STUDIES === 'undefined' ? undefined : FOT_HISTORICAL_STUDIES).map(x => entry('Church & World History', MODULES[x.module] || 'Studies', 'study:' + x.id, x.title, () => ({
    title: x.title, sections: [sec(x.title, [x.date_note, x.people].filter(Boolean).join('\n'), x.refs || []),
      ...x.sections.map(s => sec(s.heading, s.body)),
      ...(x.application ? [sec('Application', x.application)] : []),
      ...(x.sources?.length ? [sec('Sources', x.sources.map(s => [s.title, s.author].filter(Boolean).join(' — ') || String(s)).join('\n'))] : [])],
  }), { refs: split(x.refs || []), keys: [x.category, ...x.sections.map(s => s.heading)] })),
    ...catalogued().filter(x => x.id.startsWith('study:')).map(x => {
      const s = RELATED_STUDIES.find(y => 'study:' + y.id === x.id);
      return entry('Lessons', 'Related studies', x.id, x.title, x.make,
        { refs: s.blocks.filter(b => b[0] === 'passage').flatMap(b => split(b[2].split('|'))), keys: [s.label, ...s.blocks.filter(b => b[0] === 'heading').map(b => plain(b[2]))] });
    })]);

  // ---------- Bible maps ----------
  const HOW_SURE = { sure: 'Known place', likely: 'Likely place', debated: 'Uncertain', region: 'Wide area' };
  function mapSection(heading, e) {
    Object.assign(PLACES, MAP_STUDY.places);
    return art(heading, FOTLibraryArt.map(e, placesOf(e.p), { title: e.t }));
  }
  function mapDoc(e) {
    const places = placesOf(e.p), seen = new Set();
    const rows = places.filter(p => !seen.has(p.n) && seen.add(p.n)).map(p => [p.n, p.now || '', HOW_SURE[p.sure] || '']);
    const also = [...(e.toward ? [e.toward.note] : []), ...(e.over || []).map(c => `The straight line from the ${c.from} to the ${c.to} is an illustration. Scripture does not mark the exact spot.`)];
    return { title: e.t, sections: [
      mapSection(e.t, e),
      sec(e.t, [e.y, e.x, ...also].filter(Boolean).join('\n'), e.r),
      ...(rows.length ? [table('The places', [['In the Bible', 'Today', 'How sure'], ...rows])] : []),
      ...(e.stops ? [table('The camps of Numbers 33', [['#', 'Camp', 'Verse'], ...e.stops.map(c => [String(c.n), c.name + (c.place ? '' : ' (not on the map)'), 'Numbers 33:' + c.v])])] : []),
    ] };
  }
  const mapEntry = (id, sub, e) => entry('Bible Maps', sub, id, `${e.t}${e.y ? ' · ' + e.y : ''}`, () => mapDoc(e),
    { ceb: e.c, refs: split(e.r), keys: e.p.map(p => PLACES[PLACE_SAME[p] || p]?.n).filter(Boolean) });
  source('map', () => {
    if (typeof Atlas === 'undefined') return [];
    // Atlas.list() gives Bisaya titles when the app is in Bisaya; the library keeps English and offers Bisaya beside it.
    const english = new Map([...MAP_EVENTS.map((e, i) => [String(i + 1), MAP_STUDY.patch[i + 1]?.t || e.t]), ...MAP_STUDY.events.map(e => [e.id, e.t])]);
    return Atlas.list().map(e => mapEntry('map:' + e.id, typeof BSTORY === 'undefined' ? 'Bible events' : BSTORY[e.g]?.t || 'Bible events', { ...e, t: english.get(e.id) || e.t }));
  });
  source('wild', () => typeof Atlas === 'undefined' || typeof MAP_WILD === 'undefined' ? [] :
    Atlas.wild().map((e, i) => mapEntry('wild:' + e.id, 'The 40-year journey', { ...e, t: MAP_WILD.stages[i].t })));

  // The twelve tribes: the whole map, then each tribe's words. Offered once its files are here (NEEDS above).
  source('tribes', () => typeof Tribes === 'undefined' ? [] : [entry('Bible Maps', 'The twelve tribes', 'tribes:map', 'The Division of the Promised Land: the twelve tribes of Israel', () => ({
    title: Tribes.title(), sections: [art(Tribes.title(), Tribes.svg(1000, 1250, { paper: true })),
      ...Object.values(TRIBES.tribes).map(([n, ref, words]) => sec(n[0], `${ref}. ${words[0]}`)),
      sec(TRIBES.words.levi[0], TRIBES.words.leviText[0], 'Joshua 13:33'), sec(TRIBES.words.joseph[0], TRIBES.words.josephText[0], 'Joshua 14:4'), sec('About this map', TRIBES.words.note[0])],
  }), { refs: ['Joshua 13-19', 'Joshua 21'], keys: Object.values(TRIBES.tribes).map(x => x[0][0]) })]);

  // ---------- Books of the Bible and Bible words ----------
  const SURVEY_CREDIT = 'From “Bible Survey, Lecture Notes” by Matthew B. Gage, BaptistBasics.org. Licence: CC BY-NC-SA 3.0. The dates are the ones in these notes. The Writer lines were added for this app.';
  // The same lines as the survey page: the Writer entry first, then the notes' own lines.
  const writers = ({ writer: w, rows }) => [['Writer', w.name], ['About the writer', w.refs ? `${w.basis} (${w.refs})` : w.basis],
    ...rows.filter(([k, v]) => !(k === 'Author' && v === w.name)).map(([k, v]) => [/^Authors?$/.test(k) ? k.replace('Author', 'Writer') + ' in the lecture notes' : k, v.replace('New Testament authors', 'New Testament writers')])];
  source('survey', () => typeof SURVEY === 'undefined' ? [] : BIBLE_BOOKS.map((b, i) => [b, SURVEY[i]]).filter(x => x[1]).map(([b, s]) =>
    entry('Books & Words', b.id < 40 ? 'Old Testament surveys' : 'New Testament surveys', 'survey:' + b.id, 'Survey of ' + b.KJV, () => ({
      title: 'Survey of ' + b.KJV, credit: SURVEY_CREDIT,
      sections: [table('About the book', [['', b.KJV], ...writers(s)]),
        table('Outline', [['Part', 'Where'], ...s.out.map(([level, text, where]) => ['   '.repeat(level) + text, where || ''])]),
        sec('Credit', SURVEY_CREDIT)],
    }), { refs: [String(b.KJV) + ' 1-' + b.counts.length], keys: s.out.filter(x => !x[0]).map(x => x[1]) })));
  // Written glossary entries and profiles: the same text as their pages, one part to a section.
  const BASIS = { scripture: 'Bible', interpretation: 'Interpretation', history: 'History', tradition: 'Tradition', uncertain: 'Not certain' };
  const writtenData = kind => kind === 'term' ? (typeof ENCYCLOPEDIA_TERMS === 'undefined' ? null : ENCYCLOPEDIA_TERMS)
    : kind === 'person' ? (typeof ENCYCLOPEDIA_PEOPLE === 'undefined' ? null : ENCYCLOPEDIA_PEOPLE) : (typeof ENCYCLOPEDIA_PLACES === 'undefined' ? null : ENCYCLOPEDIA_PLACES);
  const writtenList = kind => typeof ENCYCLOPEDIA === 'undefined' ? [] : ENCYCLOPEDIA.entries[kind];
  function writtenSections(kind, e) {
    const d = writtenData(kind)?.[e.slug];
    if (!d) return null;
    const out = [sec(e.t, e.d, e.refs)];
    if (d.facts.length) out.push(table('Facts', [['', ''], ...d.facts.map(([label, value, basis]) => [label, value, BASIS[basis]])]));
    for (const s of d.sections) {
      const heading = `${s.h} (${BASIS[s.basis]})`, text = [], refs = [], tables = [];
      for (const [type, body] of s.blocks) {
        if (type === 'p') text.push(body);
        else if (type === 'ul' || type === 'ol') text.push(...body.map((x, i) => (type === 'ol' ? `${i + 1}. ` : '• ') + x));
        else if (type === 'refs') refs.push(...body);
        else if (type === 'words') tables.push(table(s.h, [['Word', 'Said', 'Strong’s', 'Meaning'], ...body.map(([id, lemma, translit, ref, english, meaning]) => [lemma, translit, id, `“${english}” (${ref}) ${meaning}`])]));
        else tables.push(table(heading, body));
      }
      if (text.length || refs.length) out.push(sec(heading, text.join('\n'), refs));
      out.push(...tables);
    }
    return out;
  }
  const writtenEntry = (kind, idKind, sub, e) => entry('Books & Words', sub, idKind + ':' + e.slug, e.t, () => ({ title: e.t, sections: writtenSections(kind, e) || [sec(e.t, e.d, e.refs)] }), { refs: e.refs, keys: [e.d] });
  source('term', () => TERMS.map(x => entry('Books & Words', 'Bible words', 'term:' + slugged(x.t), x.t, () => {
    const written = writtenList('term').find(e => e.t === x.t), sections = written && writtenSections('term', written);
    return { title: x.t, sections: sections ? [...sections, ...(x.v ? [sec('Other views', x.v)] : [])] : [sec(x.t, x.d + '\n' + x.x, x.r), ...(x.v ? [sec('Other views', x.v)] : []),
      ...(x.w?.length ? [table('Words in the first languages', [['Word', 'Said', 'Meaning'], ...x.w.map(n => STRONGS.find(s => s[0] === n)).filter(Boolean).map(s => [s[1], s[2], s[4]])])] : [])] };
  }, { refs: split(x.r), keys: [x.d] })));
  source('gloss', () => writtenList('term').filter(e => !TERMS.some(x => x.t === e.t)).map(e => writtenEntry('term', 'gloss', 'Bible words', e)));
  source('person', () => writtenList('person').map(e => writtenEntry('person', 'person', 'People', e)));
  source('place', () => writtenList('place').map(e => writtenEntry('place', 'place', 'Places', e)));
  source('word', () => STRONGS.map(s => entry('Books & Words', 'Hebrew and Greek words', 'word:' + s[0], `${s[2]} (${s[0]})`, () => ({
    title: `${s[1]} · ${s[2]}`, sections: [sec(`${s[1]} · ${s[2]}`, `${s[0]} · ${s[0][0] === 'H' ? 'Hebrew' : 'Greek'}\n${s[4]}`)],
  }), { keys: [s[4], s[1]] })));

  // ---------- Calendar and reading ----------
  source('calendar', () => list(typeof FOT_CALENDAR_LESSONS === 'undefined' ? undefined : FOT_CALENDAR_LESSONS).map(x => entry('Calendar & Reading', 'Calendar lessons', 'calendar:' + x.id, x.title, lang => local('calendar', x.id, x, lang, x => ({
    title: x.title, sections: [sec('History', x.history), sec('The Bible', x.bible, x.refs || [])],
  })), { refs: split(x.refs || []) })));
  source('calview', () => [
    entry('Calendar & Reading', 'Calendar charts', 'calview:feasts', 'The feasts of the LORD this year', () => {
      const now = new Date().getFullYear(), rows = [...FOTCalendarTools.feastDates(now + 3760), ...FOTCalendarTools.feastDates(now + 3761)].filter(f => f.date.endsWith(' ' + now));
      return { title: `The feasts of the LORD, ${now}`, sections: [
        table(`Feast days in ${now}`, [['Feast', 'Date', 'Day', 'Leviticus'], ...rows.map(f => [f.name, f.date.replace(' AD ' + now, ''), f.weekday, f.lev || ''])]),
        sec('How these dates are found', 'They are worked out with the fixed Hebrew calendar used today. A Jewish day begins the evening before.', ['Leviticus 23:2']),
      ] };
    }, { refs: ['Leviticus 23:1-44'], keys: ['Passover', 'Pentecost', 'Tabernacles', 'Atonement', 'Trumpets'] }),
    entry('Calendar & Reading', 'Calendar charts', 'calview:hours', 'The hours of the day and watches of the night', () => {
      const t = FOTCalendarTools.timekeeping('06:00', '18:00', '4'), at = FOTCalendarTools.ampm;
      return { title: 'Hours and watches in Bible times', sections: [
        sec('Twelve hours in the day', 'Jesus said, “Are there not twelve hours in the day?” The hours were counted from sunrise, so their length changed with the seasons. The times below use a 6 AM sunrise and 6 PM sunset.', ['John 11:9', 'Matthew 20:1-7']),
        table('Hours of the day', [['Hour', 'From', 'To'], ...t.hours.map((h, i) => [FOTCalendarTools.ordinal(i + 1), at(h.start), at(h.end)])]),
        table('Watches of the night (Roman, four)', [['Watch', 'From', 'To'], ...t.watches.map(w => [w.name, at(w.start), at(w.end.replace(' (+1 day)', ''))])]),
        sec('In the Bible', '', ['Mark 13:35', 'Matthew 14:25']),
      ] };
    }, { refs: ['John 11:9', 'Matthew 20:1-7', 'Mark 13:35', 'Matthew 14:25'], keys: ['third hour', 'sixth hour', 'ninth hour', 'cockcrowing'] }),
    entry('Calendar & Reading', 'Calendar charts', 'calview:daniel', 'Daniel’s seventy weeks on a calendar', () => {
      const d = FOTCalendarTools.danielWeeks({});
      return { title: 'Daniel’s seventy weeks', sections: [
        sec('The seventy weeks', d.note, ['Daniel 9:24-27']),
        art('Seven, sixty-two and one week', FOTLibraryArt.flow([{ title: 'Seven weeks', note: '49 years: city and wall built again' }, { title: 'Sixty-two weeks', note: '434 years: unto Messiah' }, { title: 'One week', note: '7 years: still to come' }], { label: 'Seventy weeks' })),
        table(`Counting from ${d.start}, ${d.daysPerYear}-day years`, [['Point', 'Arithmetic date'], ['After 7 weeks', d.seven], ['After 69 weeks', d.sixtyNine], ['70 weeks of years, with no gap', d.seventy]]),
      ] };
    }, { refs: ['Daniel 9:24-27'] }),
  ]);
  source('reading', () => typeof READING_PLAN_52 === 'undefined' ? [] : [entry('Calendar & Reading', 'Reading plan', 'reading:52', '52-week Bible reading plan', () => {
    const kinds = ['Law', 'History', 'Psalms', 'Poetry', 'Prophecy', 'Gospels', 'Epistles'], credit = '52 Week Bible Reading Plan © Michael Coley (1995–2009). Used with permission. Source: Bible-Reading.com.';
    return { title: '52-week Bible reading plan', credit, sections: Object.values(READING_PLAN_52).map((week, i) => table('Week ' + (i + 1), [['Day', 'Read'], ...kinds.map((kind, d) => [`${i * 7 + d + 1} · ${kind}`, week[(d + 1) % 7]])])) };
  }, { keys: ['bible reading', 'daily reading'] })]);

  // ---------- drawings ----------
  const DRAWING_GROUPS = [[1, 'Rightly Dividing and Interpretation'], [9, 'Genesis and Early History'], [19, 'The Gospel, Salvation and Eternity'], [29, 'Satan and Spiritual Warfare'], [38, 'The Life of Christ'], [48, 'The Church and Doctrine'], [58, 'Tabernacle and Worship'], [68, 'Prophecy'], [78, 'Angels and Heavenly Beings']];
  const drawingGroup = id => [...DRAWING_GROUPS].reverse().find(g => id >= g[0])[1];
  source('drawing', () => list(typeof FOT_VISUALS === 'undefined' ? undefined : FOT_VISUALS).map(v => entry('Drawings & Charts', drawingGroup(v.id), 'drawing:' + v.id, v.title, () => ({
    title: v.title, sections: [{ heading: v.title, text: '', refs: [], visual: v.id },
      // The Tribulation chart goes on with its three series and its notes, each on a slide of its own.
      ...(v.art === 'tribulation' && typeof Trib !== 'undefined' ? [...Trib.slides().map(p => art(p.title, p.svg)), ...Trib.notes().map(n => sec(n.head, n.lines.join('\n')))] : [])],
  }), { keys: (v.items || []).flat().filter(x => typeof x === 'string').slice(0, 8) })));

  // ---------- finding one item ----------
  const made = new Map();
  function entries(kind) {
    const found = SOURCES.find(s => s.kind === kind);
    if (!found) return [];
    // Kept once it has something: before the data is loaded the list is empty.
    const key = kind + crossYear(); // the dates in it follow the Cross AD 33 / AD 30 choice
    if (!made.get(key)?.length) made.set(key, found.fn());
    return made.get(key);
  }
  const all = () => SOURCES.flatMap(s => entries(s.kind));
  const find = id => entries(kindOf(id)).find(x => x.id === id);
  // Diagrams and charts the lesson pages add themselves. They go after the lesson's own sections,
  // so the section numbers kept in saved schedules still point to the same words.
  function extras(id) {
    const out = [];
    if (id === 'daniel') {
      const d = FOT_DANIEL_LESSON;
      out.push(table('Complete chronological chart', [['Part', 'When', 'Verses'], ...d.timeline.map(x => [x.label, x.chronology, x.kjv_references || x.refs])]));
      if (d.notes) out.push(sec('Chronology and interpretation notes', d.notes));
    }
    const l = id.startsWith('lesson:') && typeof LESSONS !== 'undefined' ? LESSONS.find(x => x[0] === +id.slice(7)) : null;
    if (l?.[0] === 108 && typeof SATAN_STEPS !== 'undefined') out.push(table('Timeline of the ten steps', [['When', 'Step', 'Verses'], ...SATAN_STEPS.map(([w, title, refs]) => [w[0].toUpperCase() + w.slice(1), title, refs])]));
    if (l?.[0] === 129 && typeof tabernacleDiagram === 'function') {
      const plan = tabernacleDiagram();
      // The page's width limit is taken off, so the plan fills the slide.
      const drawing = plan.match(/<svg[\s\S]*<\/svg>/)?.[0].replace(' style="max-width:720px"', ''), names = [...plan.matchAll(/<li>(.*?)<\/li>/g)].map((m, i) => `${i + 1}. ${m[1]}`);
      if (drawing) out.push(art('The tabernacle plan', drawing), sec('The tabernacle plan', names.join('\n') + '\nA simple plan, not to scale.', ['Exodus 27:18']));
    }
    return out;
  }
  // The item as sections ready for slides, with everything it needs loaded first.
  async function doc(id, lang = 'en') {
    await prepare(id);
    if (WORDED[kindOf(id)] && typeof loadLessonWords === 'function') await loadLessonWords(WORDED[kindOf(id)], lang);
    const found = find(id);
    if (!found) return null;
    // Drawings that stand on their own do not need the hills; maps do.
    if (typeof loadLater === 'function' && (NEEDS[kindOf(id)] || []).includes('atlas')) await loadLater(['atlasHills', 'atlasHoly']);
    const out = found.make(lang);
    out.sections.push(...extras(id));
    out.sections = out.sections.filter(s => s.parts?.length || s.text || s.rows || s.art || s.visual || s.refs?.length);
    return { ...out, library: true };
  }

  // ---------- search over the small index ----------
  const fold = s => String(s ?? '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, '');
  const unpack = ranges => ranges ? ranges.split(' ').map(x => { const [a, b] = x.split('-'); return [parseInt(a, 36), b === undefined ? parseInt(a, 36) : parseInt(a, 36) + parseInt(b, 36)]; }) : [];
  const point = (b, c, v) => b * 1e6 + c * 1e3 + v;
  function rangeOf(r) { return [point(r.b, r.c, r.v || 0), point(r.b, r.c2 || r.c, r.v ? r.v2 || r.v : 999)]; }
  let prepared = null, preparedYear = 0, preparedFrom = null;
  // index: FOT_LIBRARY. Each row: [id, category, subcategory number, title, extra words, verse ranges, Bisaya title, Tagalog title]
  function rows(index) {
    const year = typeof crossYear === 'function' ? crossYear() : 33;
    if (preparedFrom === index && preparedYear === year) return prepared;
    preparedFrom = index; preparedYear = year;
    // The catalogue is written with the Cross in AD 33. The years in its titles follow the choice.
    const dated = (id, title) => year !== 33 && /^(map|event):/.test(id) ? crossWords(title, 33) : title;
    prepared = index.items.map(([id, cat, sub, title, keys = '', refs = '', ceb = '', tl = ''], at) => ({
      id, cat, sub, title: dated(id, title), ceb, tl, at, refs,
      head: fold([title, ceb, tl].filter(Boolean).join(' ')),
      words: fold([CATEGORIES[cat], index.subs[cat][sub], label(id), keys].join(' ')),
    }));
    return prepared;
  }
  function search(index, { q = '', cat = -1, sub = -1 } = {}) {
    const all = rows(index).filter(x => (cat < 0 || x.cat === cat) && (sub < 0 || x.sub === sub));
    const text = fold(q).trim();
    if (!text) return all;
    // Small words are skipped, so "Jesus' life and ministry" matches as written.
    const typed = text.split(/\s+/), main = typed.filter(t => !['and', 'of', 'the'].includes(t));
    const terms = main.length ? main : typed;
    const ref = typeof parseRef === 'function' && /\d/.test(text) ? parseRef(q.trim()) : null;
    // A book's name alone also finds what quotes that book.
    const book = !ref && typeof bookId === 'function' && text.length > 3 && !/\d$/.test(text) ? bookId(q.trim()) : null;
    const want = ref?.b ? rangeOf(ref) : book ? [point(book, 0, 0), point(book, 999, 999)] : null;
    const scored = [];
    for (const x of all) {
      let score = 0;
      if (terms.every(t => x.head.includes(t))) score = x.head.startsWith(text) ? 100 : (' ' + x.head).includes(' ' + text) ? 90 : 80;
      else if (terms.every(t => x.head.includes(t) || x.words.includes(t))) score = 50;
      if (want) {
        x.ranges ||= unpack(x.refs);
        // Nearer the exact verse scores higher than a whole-book quotation.
        let best = 0;
        for (const [a, b] of x.ranges) if (a <= want[1] && b >= want[0]) best = Math.max(best, ref ? 70 - Math.min(20, (b - a) / 100) : 30);
        score = Math.max(score, best);
      }
      if (score) scored.push([score, x]);
    }
    return scored.sort((a, b) => b[0] - a[0] || a[1].at - b[1].at).map(x => x[1]);
  }

  return Object.freeze({ CATEGORIES, KINDS, NEEDS, label, kindOf, prepare, doc, find, all, entries, extras, search, verseCount, slugged, kinds: () => SOURCES.map(s => s.kind) });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTLibrary;
