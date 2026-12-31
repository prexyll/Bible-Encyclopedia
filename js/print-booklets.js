// Print Studio, New Believers Booklets: #/print/booklets and #/print/booklets/<name>. data/print-sets.js names the approved
// lessons each booklet is made of; js/print-docs.js reads them. Pages are A5 on A4 and folded, or one page on a sheet.
const PrintBooklets = (() => {
  const P = PrintPages, B = PrintBase, D = PrintDocs, KEY = 'fot-print-booklets';
  const LIST = PRINT_SETS.booklets;
  const DEFAULTS = { lang: '', appLang: '', design: 'olive', paper: 'a4', fold: 'fold', size: 10, margin: 12, length: 'two', words: true, verses: true, questions: true, apply: true, contents: true, skip: '', duplex: 'long', sides: 'both', nudgeX: 0, nudgeY: 0 };
  const skipKey = (slug, id) => `${slug}/${id}`;

  // One line for each card, only naming what the lessons inside are about (their titles). Not printed. Drafts, for the owner to read.
  const ABOUT = {
    salvation: ['How to be saved, by grace and not by works.', 'Kung paano maligtas: sa biyaya, hindi sa mga gawa.', 'Unsaon pagkaluwas: pinaagi sa grasya, dili sa mga buhat.'],
    assurance: ['How to know from the Bible that you are saved.', 'Kung paano malalaman mula sa Biblia na ikaw ay ligtas.', 'Unsaon pagkahibalo gikan sa Biblia nga ikaw naluwas.'],
    security: ['Why a believer is kept safe forever in Christ.', 'Kung bakit ligtas magpakailanman kay Cristo ang mananampalataya.', 'Nganong ang magtutuo luwas sa kahangtoran diha kang Cristo.'],
    baptism: ['Why a believer should be baptized.', 'Kung bakit dapat magpabautismo ang mananampalataya.', 'Nganong ang magtutuo kinahanglan magpabautismo.'],
    bible: ['Reading, studying and rightly dividing the Bible.'],
    prayer: ['What to do, and what not to do, when you pray.'],
    church: ['Joining a local church, going to church and the Lord’s Supper.'],
    growth: ['Obeying God, growing in grace and being filled with the Spirit.'],
    temptation: ['How temptation works, resisting the devil, and victory over sin.'],
    witness: ['Why and how to tell others the gospel.'],
  };
  // Small covers, as the front page is printed: the picture whole (4 to 3), the title below it, on paper of the A5 shape. A drawing is
  // made only when its card comes near the screen. The full-size cover is on the booklet's own page.
  function shelf(el) {
    const lang = store.get(KEY, {}).appLang === LANG && store.get(KEY, {}).lang || LANG, design = store.get(KEY, {}).design || 'olive';
    loadStyle('print-studio');
    el.innerHTML = `<div class="page wide ps ps-shelf">${LessonView.crumb('#/print', 'Print Studio')}<h1>New Believers Booklets</h1>
      <p class="lead">Ten small booklets made from the lessons already in Foundation of Truth. Print on A4, fold once and staple.</p>
      <ul class="ps-books">${LIST.map((x, i) => {
        const own = x.title[lang] ? lang : 'en', title = esc(x.title[own]), words = own === 'tl' ? 'fil' : own;
        return `<li class="ps-book"><span class="ps-cover t-${design}" aria-hidden="true"><span class="ps-pic" data-art="${x.art}"></span><b lang="${words}">${title}</b></span>
          <div><h2 lang="${words}">${i + 1}. ${title}</h2><p lang="${words}">${ABOUT[x.slug][own === 'tl' ? 1 : own === 'ceb' ? 2 : 0]}</p><small>${Object.keys(x.title).length > 1 ? 'English, Tagalog, Bisaya (Cebuano)' : 'English'}</small><a class="btn main" href="#/print/booklets/${x.slug}" aria-label="Select ${title}">Select</a></div></li>`;
      }).join('')}</ul></div>`;
    const draw = box => { box.innerHTML = PrintArt.own(PrintArt.scene(box.dataset.art)); }, boxes = [...el.querySelectorAll('.ps-pic')];
    if (typeof IntersectionObserver !== 'function') { boxes.forEach(draw); return null; }
    const watch = new IntersectionObserver(seen => seen.forEach(x => { if (x.isIntersecting) { watch.unobserve(x.target); draw(x.target); } }), { root: el, rootMargin: '200px' });
    boxes.forEach(x => watch.observe(x));
    return () => watch.disconnect();
  }

  async function compose(slug, s, current = () => true) {
    const set = LIST.find(x => x.slug === slug), lang = set.title[s.lang] ? s.lang : 'en', T = D.named(lang), ed = LANG_ED[lang], key = `booklet:${slug}|${lang}`, edits = P.editsOf(key);
    const skipped = s.skip.split(';'), ids = set.from[lang].filter(id => !skipped.includes(skipKey(slug, id)));
    if (!ids.length) return { error: 'Choose at least one lesson for this booklet.' };
    const docs = await Promise.all(ids.map(id => D.get(id, lang)));
    const verse = set.refs[0];
    await D.loadRefs([verse, ...docs.flatMap(D.refsIn)], ed);
    if (!current()) return null;
    const [short, long] = PrintLayout.paperSize({ paper: s.paper, orient: 'portrait' }), folded = s.fold === 'fold', w = folded ? long / 2 : short, h = folded ? short : long;
    const pad = [s.margin, s.margin, s.margin + 4, s.margin], width = w - 2 * s.margin, tall = h - pad[0] - pad[2], size = s.size, title = edits.title ?? set.title[lang], church = P.churchHTML(lang);
    const page = (inner, no, foot = title) => P.pageHTML({ w, h, design: s.design, size, pad, inner, foot: no ? `<span>${esc(foot)}</span><span class="pg-no">${no}</span>` : '' });
    const pour = blocks => P.pour(blocks, s.design, size, width, () => tall);
    // Each lesson starts on a new page. The contents page needs their page numbers, so the lessons are laid out first.
    const chapters = docs.map((doc, i) => {
      const name = edits[`c${i}.title`] ?? doc.title, words = doc.lang === 'tl' ? 'fil' : doc.lang;
      const lay = tight => pour([{ tag: 'p', cls: 'sub', text: `${T.lesson} ${i + 1}`, keep: true }, { id: `c${i}.title`, tag: 'h1', text: name, edit: true, keep: true, lang: words }, ...D.print(doc, { ...s, lang, key: `c${i}.`, tight, edits })]);
      // With one writing line under each question a lesson often needs a page less.
      let boxes = lay(false);
      if (s.questions) { const closer = lay(true); if (closer.length < boxes.length) boxes = closer; }
      return { name, words, boxes };
    });
    const pages = [], inner = [], listed = s.contents && docs.length > 1;
    let no = listed ? 3 : 2, over = false;
    for (const c of chapters) { c.at = no; no += c.boxes.length; over ||= c.boxes.over; inner.push(...c.boxes.map((b, i) => [b.join(''), c.at + i])); }
    const artTall = Math.min(tall * .5, width / PrintArt.narrowest(set.art)), by = church || '<p class="cover-by">Foundation of Truth · Biblical Truth — Rightly Divided</p>';
    pages.push(page(`<div class="pg-cover">${P.picture(set.art, width, artTall)}<div><h1 class="b" lang="${ED_LANG[ed]}"><span data-e="title">${esc(title)}</span></h1><p class="sub">${esc(T.booklet)}</p></div>${by}</div>`, 0));
    if (listed) pages.push(page(`<h1 class="b">${esc(T.contents)}</h1><ol class="pg-toc">${chapters.map((c, i) => `<li><span lang="${c.words}">${i + 1}. ${esc(c.name)}</span><i></i><b>${c.at}</b></li>`).join('')}</ol>`, 2));
    pages.push(...inner.map(([html, n]) => page(html, n)));
    // The number of pages of a folded booklet is a multiple of four. Pages left over are for notes, never blank.
    const back = page(`<div class="pg-cover end"><div>${P.blockHTML({ tag: 'blockquote', cls: 'v', text: D.wordsOf(verse, ed), cite: D.nameOf(verse, ed), lang: ED_LANG[ed] })}</div>${by}</div>`, 0);
    const total = folded ? Math.ceil((pages.length + 1) / 4) * 4 : pages.length + 1;
    while (pages.length < total - 1) pages.push(page(`<h1 class="b">${esc(T.notes)}</h1><div class="b wl">${'<i></i>'.repeat(Math.floor((tall - 14) * 72 / 25.4 / size / 1.95))}</div>`, pages.length + 1));
    pages.push(back);
    const warn = [];
    if (over) warn.push('One table is taller than the page. Use larger paper or smaller margins.');
    if (docs.some(d => d.draft)) warn.push('Draft translation: a native reader has not checked it yet.');
    const looks = pages.map((html, i) => ({ html, w, h, label: i ? i === total - 1 ? 'Back cover' : `${T.page} ${i + 1}` : 'Front cover' }));
    if (!folded) return { sheets: pages.map(html => P.sheetHTML(w, h, [{ x: 0, y: 0, w, h, html }])), looks, W: w, H: h, pages: total, warn, over, changed: Object.keys(edits).length > 0, note: `<b>${total} pages</b>, one on each sheet · letters ${size} pt` };
    if (total > 60) warn.push(`${total} pages are too thick for one fold. Print fewer lessons in one booklet, or use smaller letters.`);
    const out = P.foldSheets(pages, w, h, s);
    return { ...out, looks, names: out.sheets.map((_, i) => s.sides === 'both' ? `Sheet ${(i >> 1) + 1}, ${i % 2 ? 'back' : 'front'}` : `Sheet ${i + 1}, ${s.sides}`), pages: total, warn, over, changed: Object.keys(edits).length > 0,
      note: `<b>${total} pages</b> on ${total / 4} sheet${total > 4 ? 's' : ''} of paper · letters ${size} pt` };
  }

  function editor(el, slug) {
    const set = LIST.find(x => x.slug === slug), titles = {};
    const own = s => `booklet:${slug}|${s.lang}`;
    return P.studio(el, {
      title: set.title.en, back: ['#/print/booklets', 'Booklets'], key: KEY, defaults: DEFAULTS, redraw: ['lang'],
      hint: 'Print on both sides, stack the sheets, fold them in the middle and staple the fold. Print one booklet first to test your printer.',
      when: s => ({ fold: s.fold === 'fold' }),
      fix(s) { if (s.appLang !== LANG || !s.lang) { s.lang = LANG; s.appLang = LANG; } if (!set.title[s.lang]) s.lang = 'en'; },
      controls: (s, f) => B.group('Booklet', `${f.select(s, 'lang', 'Language', Object.keys(B.LANG_NAMES).filter(l => set.title[l]).map(l => [l, B.LANG_NAMES[l]]))}
          <fieldset class="ps-lessons"><legend>Lessons in this booklet</legend>${set.from[s.lang].map(id => `<label class="ps-check"><input type="checkbox" data-lesson="${id}"${s.skip.split(';').includes(skipKey(slug, id)) ? '' : ' checked'}> <span data-name="${id}">${esc(titles[s.lang + id] || id)}</span></label>`).join('')}</fieldset>`)
        + B.group('What to print', `${f.select(s, 'length', 'Verses', [['two', 'The main verse of each point'], ['full', 'Every verse written out']])}${[['contents', 'Contents page'], ['words', 'Explanation'], ['verses', 'Verses written out'], ['apply', 'Practical application'], ['questions', 'Questions']].map(([k, n]) => f.check(s, k, n)).join('')}`)
        + B.group('Design', f.design(s))
        + B.group('Paper and fold', `${f.select(s, 'fold', 'Make', [['fold', 'Folded booklet, two pages on a side'], ['pages', 'One page on each sheet']])}${f.paper(s, ['a4', 'a3', 'letter', 'legal'])}<div class="ps-pair">${f.number(s, 'size', 'Letters (points)', 8, 15, .5)}${f.number(s, 'margin', 'Margin (mm)', 8, 25)}</div><div data-when="fold">${f.duplex(s)}</div>`),
      async build(s, current) {
        const all = await Promise.all(set.from[s.lang].map(id => D.get(id, s.lang)));
        all.forEach(d => { titles[s.lang + d.id] = d.title; const at = el.querySelector(`[data-name="${d.id}"]`); if (at) at.textContent = d.title; });
        return compose(slug, s, current);
      },
      change(input, api) {
        if (!input.dataset.lesson) return;
        const key = skipKey(slug, input.dataset.lesson), rest = api.s.skip.split(';').filter(x => x && x !== key);
        api.set({ skip: (input.checked ? rest : [...rest, key]).join(';') });
      },
      edited(block, text, api) { P.edit(own(api.s), block, text); },
      act(act, b, api) { if (act === 'forget') { P.forget(own(api.s)); api.later(0); toast('The words of the lessons are back'); } },
    });
  }
  const view = (el, slug) => LIST.some(x => x.slug === slug) ? editor(el, slug) : shelf(el);
  return Object.freeze({ view, compose, DEFAULTS });
})();
