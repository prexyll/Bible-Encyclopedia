// Presentation Control Center. Four areas on one screen: Service Schedule, Preview, Live Output, Content Library.
// Selecting anything only changes Preview. The projector changes only through Go Live and the Live controls.
const FOTControlMemory = { lang: null, tab: 'bible', preview: null };
// A language pressed at the top ends the choices made here. Saved schedule items keep their own Bible.
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('fot-language', () => {
  FOTControlMemory.lang = null;
  if (FOTControlMemory.bible) delete FOTControlMemory.bible.edition;
  if (FOTControlMemory.preview?.request?.type === 'bible' && !FOTControlMemory.preview.editing) FOTControlMemory.preview = null;
});

// A typeable list (book, chapter, verse): type to filter, arrows to move, Enter or click to pick.
function fotCombo(label, options, onPick) {
  const box = document.createElement('div'); box.className = 'fot-combo';
  const input = document.createElement('input'), list = document.createElement('div');
  const id = 'fot-combo-' + label.replace(/\W+/g, '-').toLowerCase();
  input.type = 'text'; input.autocomplete = 'off'; input.placeholder = label; input.setAttribute('aria-label', label);
  input.setAttribute('role', 'combobox'); input.setAttribute('aria-expanded', 'false'); input.setAttribute('aria-controls', id);
  list.id = id; list.className = 'fot-combo-list'; list.setAttribute('role', 'listbox'); list.hidden = true;
  let shown = [], active = -1;
  const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); };
  const pick = option => { if (!option) return; input.value = option.label; close(); onPick(option.value, option.label); };
  const mark = () => [...list.children].forEach((el, i) => {
    el.setAttribute('aria-selected', String(i === active));
    if (i === active) el.scrollIntoView({ block: 'nearest' });
  });
  function open(all) {
    const q = all ? '' : input.value.trim().toLowerCase();
    const every = options();
    const names = o => [o.label, ...(o.keys || [])].map(x => x.toLowerCase());
    shown = every.filter(o => !q || names(o).some(n => n.startsWith(q)));
    if (q) shown = shown.concat(every.filter(o => !shown.includes(o) && names(o).some(n => n.includes(q))));
    list.replaceChildren(...shown.map(o => {
      const el = document.createElement('div'); el.setAttribute('role', 'option'); el.textContent = o.label;
      el.onmousedown = e => { e.preventDefault(); pick(o); };
      return el;
    }));
    active = shown.length ? 0 : -1;
    list.hidden = !shown.length; input.setAttribute('aria-expanded', String(!list.hidden));
    if (!list.hidden) {
      // Fixed to the window, so the scrolling Library panel cannot cut the list off.
      const at = input.getBoundingClientRect(), below = window.innerHeight - at.bottom - 8, above = at.top - 8, up = above > below;
      list.style.left = at.left + 'px'; list.style.minWidth = at.width + 'px';
      list.style.maxHeight = Math.min(260, up ? above : below) + 'px';
      list.style.top = up ? '' : at.bottom + 'px'; list.style.bottom = up ? window.innerHeight - at.top + 'px' : '';
    }
    mark();
  }
  input.onfocus = () => { input.select(); open(true); };
  input.oninput = () => open(false);
  input.onblur = close;
  input.onkeydown = e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (list.hidden) return open(true);
      active = Math.max(0, Math.min(shown.length - 1, active + (e.key === 'ArrowDown' ? 1 : -1))); mark();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const typed = input.value.trim().toLowerCase();
      const exact = options().find(o => [o.label, ...(o.keys || [])].some(n => n.toLowerCase() === typed));
      pick(exact || (list.hidden ? null : shown[active]));
    } else if (e.key === 'Escape') close();
  };
  box.append(input, list);
  return { element: box, input, set(text) { input.value = text; }, value: () => input.value.trim() };
}

// Giving up the activation also forgets what this page remembered about a Cebuano hymn, even when the page is closed.
if (typeof FOTHymnVault !== 'undefined') FOTHymnVault.subscribe(reason => {
  if (reason !== 'user') return;
  const request = FOTControlMemory.preview?.request;
  if (request?.type === 'hymn' && request.collection === 'ceb' && !request.hymn) FOTControlMemory.preview = null;
  if (FOTControlMemory.hymns) FOTControlMemory.hymns.q = '';
  if (typeof FOTHymnalMemory !== 'undefined') { FOTHymnalMemory.ceb = {}; FOTHymnalMemory.all = {}; }
});

// The word index is kept while the app is open, so it is built only once.
let fotIndex = null;
const fotBibleIndex = () => fotIndex ||= FOTBibleSearch.create({ load: loadBook, books: BIBLE_BOOKS, parse: parseRef });

function viewFOTControlCenter(target) {
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const button = (text, action, cls) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = action; return b; };
  const field = (tag, label, attrs = {}) => { const n = el(tag); n.setAttribute('aria-label', label); if (tag !== 'select') n.placeholder = label; Object.assign(n, attrs); return n; };
  const choose = (label, options, value) => { const s = field('select', label); for (const [v, t] of options) s.append(new Option(t, v)); if (value !== undefined) s.value = value; return s; };
  const row = (...children) => { const d = el('div', 'fot-row'); d.append(...children); return d; };

  loadStyle('fot-stage'); loadStyle('fot-control'); loadStyle('fot-hymnal');
  const page = el('div', 'fot-cc');
  const lang = choose('Content language', [['en', 'English'], ['tl', 'Tagalog'], ['ceb', 'Bisaya (Cebuano)']], FOTControlMemory.lang || (typeof LANG === 'string' ? LANG : 'en'));
  const notice = el('p', 'fot-note'); notice.setAttribute('role', 'status');
  const say = text => { notice.textContent = text || ''; notice.title = notice.textContent; };
  const bar = el('header', 'fot-cc-bar');
  const langLabel = el('label', 'fot-lang', 'Language '); langLabel.append(lang);
  bar.append(el('h1', '', 'Presentation Control Center'), langLabel, notice);

  const panel = (cls, title) => { const s = el('section', 'fot-panel ' + cls); s.setAttribute('aria-label', title); const head = el('div', 'fot-panel-head'); head.append(el('h2', '', title)); s.append(head); return [s, head]; };
  const [scheduleBox, scheduleHead] = panel('fot-schedule', 'Service Schedule');
  const [previewBox, previewHead] = panel('fot-preview', 'Preview');
  const [liveBox, liveHead] = panel('fot-live-panel', 'Live Output');
  const [libraryBox, libraryHead] = panel('fot-library', 'Content Library');
  page.append(bar, scheduleBox, previewBox, liveBox, libraryBox);
  target.replaceChildren(page);

  const vault = typeof FOTHymnVault !== 'undefined' ? FOTHymnVault : null;
  const english = () => typeof FOT_ENGLISH_HYMNS !== 'undefined' ? FOT_ENGLISH_HYMNS : [];
  const findHymn = (collection, number) => {
    if (collection === 'ceb') { const r = vault?.find(number); return r ? FOTContent.privateHymn(r) : null; }
    return english().find(h => h.number === number) || null;
  };
  const context = { hymn: findHymn, media: id => FOTShow.media.get(id) };
  const isPrivate = request => request?.type === 'hymn' && request.collection === 'ceb' && !request.hymn;

  // ---------- Preview ----------
  const background = choose('Slide background', [...FOTSlides.BACKGROUNDS, ['photo-dark', 'My photo, dark shade'], ['photo-light', 'My photo, light shade'], ['choose', 'Choose my photo…']]);
  background.className = 'fot-background';
  const photoFile = field('input', 'Choose a background photo', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif', hidden: true });
  const chosenBackground = () => FOTControlMemory.background ||= (() => { try { return JSON.parse(localStorage.getItem('fot-background')) || { id: 'classic' }; } catch { return { id: 'classic' }; } })();
  function keepBackground(choice) {
    FOTControlMemory.background = choice;
    try { localStorage.setItem('fot-background', JSON.stringify(choice)); } catch { /* kept for this session only */ }
    showBackground();
  }
  function showBackground() {
    const choice = chosenBackground();
    background.value = choice.id === 'photo' ? 'photo-' + (choice.overlay || 'dark') : choice.id;
    for (const o of background.options) if (o.value.startsWith('photo-')) o.disabled = !choice.mediaId;
  }
  // Only Preview changes; Live keeps what was sent until the next Go Live.
  function useBackground(choice) {
    keepBackground(choice);
    if (preview) show({ ...preview.request, background: choice }, preview.title, { index: preview.index });
  }
  background.onchange = () => {
    const value = background.value, choice = chosenBackground();
    if (value === 'choose') { showBackground(); return photoFile.click(); }
    useBackground(value.startsWith('photo-') ? { id: 'photo', mediaId: choice.mediaId, overlay: value.slice(6) } : { id: value, ...(choice.mediaId ? { mediaId: choice.mediaId } : {}) });
  };
  photoFile.onchange = async () => {
    const file = photoFile.files[0]; photoFile.value = '';
    if (!file) return;
    if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) return say('Choose a photo (PNG, JPG, WebP or GIF).');
    if (file.size > 25 * 1024 * 1024) return say('That photo is too large.');
    if (!await FOTMedia.real(file, 'image')) return say('This file is not a photo inside. Choose a PNG, JPG, WebP or GIF.');
    useBackground({ id: 'photo', mediaId: await FOTShow.media.put(file), overlay: 'dark' });
  };
  const previewStatus = el('span', 'fot-badge'); previewHead.append(background, photoFile, previewStatus);
  showBackground();
  const previewFrame = el('div', 'fot-frame'), previewStage = el('div'); previewFrame.append(previewStage);
  const previewScreen = FOTSlides.create(previewStage);
  const previewCount = el('output', 'fot-count', '0 / 0');
  const previewPrev = button('◀', () => stepPreview(-1), 'fot-nav'), previewNext = button('▶', () => stepPreview(1), 'fot-nav');
  previewPrev.title = 'Previous preview slide'; previewNext.title = 'Next preview slide';
  const addButton = button('Add to Schedule', () => addToSchedule(), 'fot-main-action');
  const goButton = button('Go Live', () => goLive(), 'fot-go');
  const translateButton = button('Edit translation', () => editTranslation());
  const translation = el('div', 'fot-translation'); translation.hidden = true;
  previewBox.append(previewFrame, row(previewPrev, previewCount, previewNext, translateButton, addButton, goButton), translation);

  let preview = null, building = 0, editing = null;
  function drawPreview() {
    const slide = preview?.slides[preview.index] || null;
    previewScreen.set({ slide, alert: null });
    previewCount.textContent = preview ? `${preview.index + 1} / ${preview.slides.length}` : '0 / 0';
    previewPrev.disabled = !preview || preview.index === 0;
    previewNext.disabled = !preview || preview.index >= preview.slides.length - 1;
    addButton.disabled = goButton.disabled = !preview;
    addButton.textContent = editing ? 'Update schedule item' : 'Add to Schedule';
    previewStatus.textContent = !preview ? '' : preview.request.type === 'hymn' ? 'Original hymn words' : preview.status === 'original' ? '' : FOTTranslate.LABEL[preview.status];
    previewStatus.dataset.status = preview?.status || '';
    translateButton.hidden = !(slide?.source && lang.value !== slide.from);
  }
  function clearPreview() { ++building; preview = null; FOTControlMemory.preview = null; translation.hidden = true; drawPreview(); }
  function stepPreview(delta) {
    if (!preview) return;
    preview.index = Math.max(0, Math.min(preview.slides.length - 1, preview.index + delta));
    FOTControlMemory.preview.index = preview.index;
    translation.hidden = true; drawPreview();
  }
  // Every content type comes through here. Live Output is never touched.
  async function show(request, title, { index = 0, message } = {}) {
    const revision = ++building;
    translation.hidden = true;
    addButton.disabled = goButton.disabled = true;
    previewStatus.textContent = 'Preparing…';
    try {
      request = { ...request, background: request.background || chosenBackground() };
      // A hymn of My Songs is shown as it is now; if it was deleted, the words kept in the schedule are used.
      const mine = request.mine && FOTMySongs.get(request.mine);
      if (mine) request.hymn = JSON.parse(JSON.stringify(FOTHymnEditor.normalize(mine)));
      const built = await FOTContent.build(request, lang.value, context);
      if (revision !== building) return false;
      keepBackground(request.background);
      if (built.warning) message = built.warning;
      preview = { request, title, slides: built.slides, status: built.status, index: Math.min(index, built.slides.length - 1) };
      FOTControlMemory.preview = { request, title, index: preview.index, editing };
      drawPreview(); say(message);
      return true;
    } catch (error) {
      if (revision === building) { clearPreview(); say(error.message); }
      return false;
    }
  }
  // The projector's shape or letter size changed: Preview is divided again and stays at the same place.
  async function reshapePreview() {
    const old = preview, revision = building;
    if (!old) return drawPreview();
    try {
      const built = await FOTContent.build(old.request, lang.value, context);
      if (revision !== building || preview?.request !== old.request) return;
      preview = { ...preview, slides: built.slides, status: built.status, index: FOTShow.samePlace(preview.slides, preview.index, built.slides) };
      FOTControlMemory.preview.index = preview.index;
      drawPreview();
    } catch { drawPreview(); }
  }
  function editTranslation() {
    const slide = preview?.slides[preview.index];
    if (!slide?.source) return;
    const area = field('textarea', 'Translation in ' + FOTTranslate.LANGS[lang.value], { rows: 3 });
    const current = preview.slides.filter(s => s.source === slide.source).map(s => s.body).join('\n');
    area.value = slide.status === 'unavailable' ? '' : current;
    const original = el('p', 'fot-original', slide.source);
    translation.replaceChildren(original, area, row(
      button('Save translation', () => { FOTTranslate.remember(slide.from, lang.value, slide.source, area.value); show(preview.request, preview.title, { index: preview.index, message: 'Translation saved on this computer.' }); }),
      button('Close', () => { translation.hidden = true; })));
    translation.hidden = false; area.focus();
  }

  // ---------- Schedule ----------
  const list = el('ol', 'fot-schedule-list');
  const scheduleName = field('input', 'Schedule name');
  const savedSelect = field('select', 'Saved schedules');
  const importFile = field('input', 'Import schedule file', { type: 'file', accept: '.json,application/json', hidden: true });
  const attempt = fn => () => { try { fn(); } catch (error) { say(error.message); } };
  scheduleBox.append(
    row(scheduleName, button('Save', attempt(() => { say('Schedule saved: ' + FOTShow.saveAs(scheduleName.value || savedSelect.value)); }))),
    row(savedSelect, button('Open', attempt(() => { if (!savedSelect.value) return; FOTShow.open(savedSelect.value); scheduleName.value = savedSelect.value; stopEditing(); say('Schedule opened.'); })),
      button('Delete', attempt(() => { if (savedSelect.value && confirm('Delete the saved schedule "' + savedSelect.value + '"?')) FOTShow.forget(savedSelect.value); }))),
    list,
    row(button('Export file', () => {
      const url = URL.createObjectURL(new Blob([FOTShow.exportText()], { type: 'application/json' })), a = el('a');
      a.href = url; a.download = 'service-schedule.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    }), button('Import file', () => importFile.click()), button('Clear', attempt(() => { if (FOTShow.items().length && confirm('Remove every item from the current schedule?')) { while (FOTShow.items().length) FOTShow.remove(0); stopEditing(); } }))),
    importFile);
  importFile.onchange = async () => {
    const file = importFile.files[0]; importFile.value = '';
    if (!file) return;
    try { if (file.size > 5 * 1024 * 1024) throw Error('Schedule file is too large.'); say(FOTShow.importText(await file.text()) + ' items imported. Photos and videos stay on the computer that added them.'); }
    catch (error) { say(error.message); }
  };
  const itemName = item => item.data && isPrivate(item.data)
    ? (vault?.find(item.data.number) ? `#${item.data.number} ${vault.find(item.data.number).title}` : item.title + ' (locked)') : item.title;
  const TYPE = { bible: 'Bible', lesson: 'Lesson', hymn: 'Hymn', 'manual-hymn': 'Song', text: 'Text', photo: 'Photo', media: 'Media', standby: 'Screen' };
  function renderSchedule() {
    const items = FOTShow.items();
    list.replaceChildren(...items.map((item, i) => {
      const li = el('li'); if (item.id === editing) li.className = 'fot-editing';
      const open = button('', () => select(item), 'fot-item');
      // A library item says what it is: Lesson, Theology, Map, Chart and so on.
      const kind = item.type === 'lesson' && item.data && typeof FOTLibrary !== 'undefined' ? FOTLibrary.label(item.data.id) : TYPE[item.type];
      open.append(el('b', '', itemName(item)), el('small', '', `${kind} · ${item.data?.edition || (item.data?.mine && item.data.hymn ? FOTMySongs.languageOf(item.data.hymn) || 'My Songs' : item.language.toUpperCase())}`));
      const up = button('↑', () => FOTShow.move(i, i - 1)), down = button('↓', () => FOTShow.move(i, i + 1));
      up.title = 'Move up'; down.title = 'Move down'; up.disabled = i === 0; down.disabled = i === items.length - 1;
      const edit = button('Edit', () => editItem(item));
      const remove = button('×', () => { if (editing === item.id) stopEditing(); FOTShow.remove(i); });
      remove.title = 'Remove from schedule'; remove.setAttribute('aria-label', 'Remove ' + itemName(item));
      const tools = el('span', 'fot-item-tools'); tools.append(up, down, edit, remove);
      li.append(open, tools);
      return li;
    }));
    if (!items.length) list.append(el('li', 'fot-empty', 'Preview something, then Add to Schedule.'));
    const chosen = savedSelect.value;
    savedSelect.replaceChildren(new Option('Saved schedules…', ''), ...FOTShow.savedNames().map(n => new Option(n, n)));
    savedSelect.value = FOTShow.savedNames().includes(chosen) ? chosen : '';
  }
  function select(item) {
    if (!item.data) return say('This older item has no source to preview.');
    stopEditing();
    // A Bible item keeps its own edition; and a song of My Songs its own language; only other content sets the content language.
    if (item.data.type !== 'bible' && !item.data.mine) { lang.value = item.language; FOTControlMemory.lang = lang.value; }
    const data = { background: { id: 'classic' }, ...item.data };
    if (data.type === 'bible') picked.edition = data.edition || FOTContent.EDITION[item.language];
    const shown = show(data, itemName(item)).then(ok => { if (ok && preview) preview.item = item.id; return ok; });
    if (tab === 'hymn') renderTab();
    if (tab === 'bible') { const b = body.querySelector('.fot-editions'); b?.refresh?.(); }
    return shown;
  }
  function stopEditing() { if (!editing) return; editing = null; renderSchedule(); drawPreview(); }
  function editItem(item) {
    if (!item.data) return say('This older item cannot be edited.');
    editing = item.id;
    // A Bible item keeps its own edition; and a song of My Songs its own language; only other content sets the content language.
    if (item.data.type !== 'bible' && !item.data.mine) { lang.value = item.language; FOTControlMemory.lang = lang.value; }
    const data = { background: { id: 'classic' }, ...item.data };
    if (data.type === 'bible') data.edition ||= FOTContent.EDITION[item.language];
    setTab({ bible: 'bible', lesson: 'lesson', hymn: 'hymn', text: 'text', photo: 'photo', media: 'media' }[data.type], data);
    show(data, itemName(item), { message: 'Editing a schedule item. Change it, check Preview, then Update.' });
    renderSchedule();
  }
  function addToSchedule() {
    if (!preview) return;
    try {
      const data = preview.request, manual = Boolean(data.hymn);
      const item = {
        type: manual ? 'manual-hymn' : data.type,
        language: data.type === 'hymn' ? (data.collection || data.hymn?.language || 'en') : data.type === 'bible' ? editionLanguage(data.edition) : lang.value,
        title: (isPrivate(data) ? 'Cebuano hymn #' + data.number : preview.title).slice(0, 200), data,
        ref: data.type === 'bible' ? preview.title : '', body: manual ? data.hymn.parts.map(p => p.text).join('\n\n') : '',
        ...(manual ? { hymn: data.hymn } : {}),
      };
      if (editing) { FOTShow.update(editing, item); say('Schedule item updated.'); editing = null; renderSchedule(); drawPreview(); }
      else { FOTShow.add(item); say('Added to the schedule.'); }
    } catch (error) { say(error.message); }
  }

  // ---------- Live ----------
  // Two separate indicators: what is being presented, and whether the projector window is there.
  const badge = el('span', 'fot-badge fot-status'); badge.setAttribute('role', 'status');
  const dot = el('span', 'fot-dot'), badgeText = el('span'); dot.setAttribute('aria-hidden', 'true'); badge.append(dot, badgeText);
  const link = el('span', 'fot-badge fot-connection'); link.setAttribute('role', 'status');
  liveHead.append(badge, link);
  const OUTPUT = { live: 'LIVE', standby: 'Standby', black: 'Black', idle: 'Idle' };
  // Written only on a change, so screen readers hear each status once.
  const write = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  const liveFrame = el('div', 'fot-frame'), liveStage = el('div'); liveFrame.append(liveStage);
  const liveScreen = FOTSlides.create(liveStage);
  const liveCount = el('output', 'fot-count', '0 / 0');
  const livePrev = button('◀', () => FOTShow.step(-1)), liveNext = button('▶', () => FOTShow.step(1));
  livePrev.title = 'Previous live slide (Page Up)'; liveNext.title = 'Next live slide (Page Down)';
  const playButton = button('Play / Pause', () => FOTShow.toggleMedia());
  const blackButton = button('Black Screen', () => FOTShow.black());
  const standby = (kind, phrase) => async () => {
    const language = lang.value;
    const message = phrase ? (await FOTTranslate.translate(phrase, language)).text : '';
    FOTShow.standby(kind, message, language, await FOTContent.background(chosenBackground(), context));
  };
  const customText = field('input', 'Custom standby message', { maxLength: 500 });
  const alertText = field('input', 'Announcement for the lower third', { maxLength: 300 });
  const alertMode = choose('Announcement style', [['fixed', 'Fixed'], ['scroll', 'Scrolling']]);
  const showAlert = async () => {
    const source = alertText.value.trim(), language = lang.value;
    if (!source) return say('Type the announcement first.');
    const result = await FOTTranslate.translate(source, language, 'en');
    FOTShow.setAlert(result.text, alertMode.value, result.status === 'unavailable' ? 'en' : language);
    say(result.status === 'original' ? 'Announcement shown.' : 'Announcement shown. ' + FOTTranslate.LABEL[result.status] + '.');
  };
  alertText.onkeydown = e => { if (e.key === 'Enter') showAlert(); };
  const displayMode = choose('Display mode', [['auto', 'Auto Detect'], ['second', 'Second Monitor'], ['single', 'Single Screen']]);
  const custom = button('Custom Standby', attempt(async () => {
    const text = customText.value.trim(), language = lang.value;
    if (!text) return say('Type the standby message first.');
    FOTShow.standby('custom', (await FOTTranslate.translate(text, language)).text, language, await FOTContent.background(chosenBackground(), context));
  }));
  livePrev.classList.add('fot-nav'); liveNext.classList.add('fot-nav');
  const smaller = button('A−', () => FOTShow.zoomBy(-1)), larger = button('A+', () => FOTShow.zoomBy(1)), letterSize = el('output', 'fot-letter-size');
  smaller.title = 'Smaller letters on the projector'; larger.title = 'Larger letters on the projector';
  liveBox.append(liveFrame,
    row(livePrev, liveCount, liveNext, playButton, blackButton, button('Logo', standby('logo')), button('God Bless', standby('god-bless', 'God Bless')), button('Happy Birthday', standby('happy-birthday', 'Happy Birthday'))),
    row(smaller, letterSize, larger, customText, custom),
    row(alertText, alertMode, button('Alert / Announcement', showAlert), button('Clear Alert', () => FOTShow.clearAlert())));
  // The window controls sit beside the title (owner's layout), which leaves more height for the picture.
  liveHead.append(displayMode, button('Open Live Window', () => FOTShow.openWindow(displayMode.value)), button('Reconnect Live', () => FOTShow.reconnect()));
  // A phone or tablet has no second window: it shows the slides itself and is mirrored. At the end of an item the next one of the schedule follows.
  if (typeof PhoneShow !== 'undefined' && !teachingDesktopAvailable()) liveBox.insertBefore(row(button('⛶ ' + PhoneShow.word('here'), presentHere, 'fot-go fot-here')), liveFrame);
  async function presentHere() {
    const live = FOTShow.live;
    if (preview) goLive(); else if (live.standby || !live.deck.length) { const first = FOTShow.items()[0]; if (!first?.data || !await select(first)) return say(PhoneShow.word('first')); goLive(); }
    PhoneShow.open({ beyond: async by => {
      const items = FOTShow.items(), next = items[items.findIndex(x => x.id === preview?.item) + by];
      if (!preview?.item || !next?.data || !await select(next)) return false;
      if (by < 0) stepPreview(preview.slides.length);
      goLive(); return true;
    } });
  }
  function renderLive() {
    const live = FOTShow.live, view = FOTShow.view();
    liveScreen.set(view);
    letterSize.textContent = Math.round(live.zoom * 100) + '%';
    smaller.disabled = live.zoom <= FOTSlides.ZOOMS[0]; larger.disabled = live.zoom >= FOTSlides.ZOOMS.at(-1);
    liveCount.textContent = live.standby || !live.deck.length ? '—' : `${live.index + 1} / ${live.deck.length}`;
    livePrev.disabled = Boolean(live.standby) || live.index <= 0;
    liveNext.disabled = Boolean(live.standby) || live.index >= live.deck.length - 1;
    playButton.hidden = !['video', 'audio'].includes(view.slide?.kind);
    blackButton.setAttribute('aria-pressed', String(live.screen === 'black'));
    const now = FOTShow.output(), there = FOTShow.connected();
    badge.dataset.output = now; write(badgeText, OUTPUT[now]);
    link.dataset.connection = there ? 'connected' : 'disconnected'; write(link, there ? 'Connected' : 'Disconnected');
    link.title = FOTShow.notice();
  }
  function goLive() {
    if (!preview) return;
    try {
      // Kept so the same content can be divided again if the projector's shape or letter size changes.
      const request = preview.request, language = lang.value;
      FOTShow.go(preview.slides, preview.index, { title: preview.title, isPrivate: isPrivate(request),
        rebuild: async () => (await FOTContent.build(request, language, context)).slides });
      say(FOTShow.connected() ? 'Live: ' + preview.title : 'Set as Live. Open Live Window to send it to the projector.');
    } catch (error) { say(error.message); }
  }

  // ---------- Content Library ----------
  const tabs = el('div', 'fot-tabs'), body = el('div', 'fot-library-body');
  tabs.setAttribute('role', 'tablist');
  libraryHead.append(tabs); libraryBox.append(body);
  let tab = FOTControlMemory.tab;
  const TABS = [['bible', 'Bible'], ['hymn', 'Hymnal'], ['lesson', 'Teaching Library'], ['text', 'Text'], ['photo', 'Photos'], ['media', 'Videos & Media']];
  for (const [key, label] of TABS) {
    const b = button(label, () => { stopEditing(); setTab(key); }); b.dataset.tab = key; b.setAttribute('role', 'tab');
    tabs.append(b);
  }
  function setTab(key, data) { tab = FOTControlMemory.tab = key; renderTab(data); }
  function renderTab(data) {
    for (const b of tabs.children) b.setAttribute('aria-selected', String(b.dataset.tab === tab));
    body.replaceChildren(); body.dataset.tab = tab;
    ({ bible: bibleTab, hymn: hymnTab, lesson: lessonTab, text: textTab, photo: photoTab, media: mediaTab })[tab](data);
  }

  // Bible: one search box over KJV, Ang Dating Biblia and Bugna, three edition buttons,
  // and typeable book, chapter and verse boxes as the other way to choose.
  const picked = FOTControlMemory.bible ||= { b: 43, c: 3, from: 16, to: 16 };
  const BUTTONS = [['KJV', 'KJV'], ['ADB', 'Tagalog'], ['BUGNA', 'Cebuano']];
  const editionLanguage = edition => Object.keys(FOTContent.EDITION).find(k => FOTContent.EDITION[k] === edition) || 'en';
  const passageTitle = (ref, edition) => `${bookName(ref.b, edition)} ${ref.c}${ref.v ? ':' + ref.v : ''}${ref.c2 !== ref.c ? `-${ref.c2}:${ref.v2}` : ref.v2 > ref.v ? '-' + ref.v2 : ''}`;
  function bibleTab(data) {
    picked.edition ||= FOTContent.EDITION[lang.value];
    if (data) Object.assign(picked, { b: data.ref.b, c: data.ref.c, from: data.ref.v, to: data.ref.c2 === data.ref.c ? data.ref.v2 : 0, c2: data.ref.c2, v2: data.ref.v2, edition: data.edition || picked.edition });
    const counts = () => BIBLE_BOOKS[picked.b - 1].counts;
    const numbers = (from, to) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => ({ value: from + i, label: String(from + i) }));
    const verses = el('div', 'fot-verses');

    // ----- search box -----
    const search = field('input', 'Search the Bible: John 3:16, Jn 3:16, Psalm 23, or any words in English, Tagalog or Cebuano', { type: 'search', autocomplete: 'off', value: FOTControlMemory.bibleQuery || '' });
    search.className = 'fot-bible-search'; search.setAttribute('role', 'combobox'); search.setAttribute('aria-controls', 'fot-bible-results'); search.setAttribute('aria-expanded', 'false');
    const results = el('div', 'fot-search-results'); results.id = 'fot-bible-results'; results.setAttribute('role', 'listbox'); results.hidden = true;
    const state = el('p', 'fot-hint'); state.setAttribute('role', 'status'); state.hidden = true;
    let found = [], active = -1, timer = 0, run = 0;
    const showResults = open => { results.hidden = !open; verses.hidden = open; search.setAttribute('aria-expanded', String(open)); };
    const progress = text => { state.textContent = text || ''; state.hidden = !text; };
    const mark = () => [...results.children].forEach((row, i) => {
      row.setAttribute('aria-selected', String(i === active));
      if (i === active) { row.scrollIntoView({ block: 'nearest' }); search.setAttribute('aria-activedescendant', row.id); }
    });
    const KIND = { reference: 'Reference', phrase: 'Exact words', words: 'All words', close: 'Close match' };
    function render() {
      results.replaceChildren(...found.map((hit, i) => {
        const row = button('', () => choose(hit), 'fot-hit'); row.id = 'fot-hit-' + i; row.setAttribute('role', 'option');
        const top = el('span', 'fot-hit-top');
        top.append(Object.assign(el('b', '', passageTitle(hit.ref, picked.edition)), { translate: false }),
          el('small', '', [hit.editions.map(e => BUTTONS.find(x => x[0] === e)[1]).join(', '), KIND[hit.type], hit.corrected ? 'spelling corrected' : ''].filter(Boolean).join(' · ')));
        const words = el('span', 'fot-hit-text', hit.excerpt); words.translate = false;
        row.append(top, words); return row;
      }));
      active = found.length ? 0 : -1; showResults(true); mark();
    }
    async function lookup() {
      const query = search.value.trim(), revision = ++run;
      FOTControlMemory.bibleQuery = search.value;
      if (query.length < 2) { found = []; progress(''); return showResults(false); }
      try {
        const index = fotBibleIndex();
        if (!FOTBibleSearch.reference(query, { parse: parseRef, books: BIBLE_BOOKS }) && !index.ready) {
          progress('Preparing word search for the first time…');
          await index.prepare(part => { if (revision === run) progress(`Preparing word search for the first time… ${Math.round(part * 100)}%`); });
          if (revision !== run) return;
        }
        const hits = await index.search(query, { prefer: picked.edition });
        if (revision !== run) return;
        found = hits; render();
        progress(found.length ? '' : query.length < 3 ? 'Keep typing…' : 'No verse found. Try fewer words or another spelling.');
      } catch (error) { if (revision === run) progress('Search could not run: ' + error.message); }
    }
    function choose(hit) {
      if (!hit) return;
      clearTimeout(timer); ++run; progress(''); showResults(false);
      const ref = hit.ref;
      Object.assign(picked, { b: ref.b, c: ref.c, from: ref.v, to: ref.c2 === ref.c ? ref.v2 : 0, c2: ref.c2, v2: ref.v2 });
      fill(); load({}, ref);
    }
    search.oninput = () => { clearTimeout(timer); ++run; found = []; timer = setTimeout(lookup, 150); };
    search.onfocus = () => { if (found.length && search.value.trim()) showResults(true); };
    search.onkeydown = async e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!found.length) return;
        showResults(true); active = Math.max(0, Math.min(found.length - 1, active + (e.key === 'ArrowDown' ? 1 : -1))); mark();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (!found.length) { clearTimeout(timer); await lookup(); }
        choose(found[active]);
      } else if (e.key === 'Escape') { showResults(false); }
    };

    // ----- the three editions -----
    const editions = el('div', 'fot-editions'); editions.setAttribute('role', 'group'); editions.setAttribute('aria-label', 'Bible translation');
    for (const [code, label] of BUTTONS) {
      const b = button(label, () => useEdition(code)); b.dataset.edition = code; editions.append(b);
    }
    const mine = el('p', 'fot-ed-note');
    const pressed = () => {
      [...editions.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.edition === picked.edition)));
      const own = FOTContent.EDITION[lang.value];
      mine.hidden = picked.edition === own;
      if (!mine.hidden) mine.replaceChildren(`Showing ${EDITIONS[picked.edition]}, your choice. `, button('Use ' + ED_SHORT[own], () => useEdition(own)));
    };
    editions.refresh = pressed;
    function useEdition(code) {
      picked.edition = code; pressed(); fill(); if (found.length) { const keep = !results.hidden; render(); showResults(keep); }
      // Same reference and verses; only the edition changes. Live is not touched.
      const request = preview?.request.type === 'bible' ? preview.request : null;
      if (request) load(request.verses ? { verses: request.verses } : {}, request.ref, preview.index);
      else load(picked.c2 ? {} : null, current());
    }

    // ----- boxes -----
    const names = book => [...BUTTONS.map(([e]) => book[e]), CODES[book.id - 1]];
    const book = fotCombo('Bible book', () => BIBLE_BOOKS.map(x => ({ value: x.id, label: x[picked.edition], keys: names(x) })), id => { Object.assign(picked, { b: id, c: 1, from: 0, to: 0 }); fill(); chapter.input.focus(); });
    const chapter = fotCombo('Chapter', () => numbers(1, counts().length), c => { Object.assign(picked, { c, from: 0, to: 0 }); fill(); load(); first.input.focus(); });
    const first = fotCombo('From verse', () => numbers(1, counts()[picked.c - 1]), v => { picked.from = v; if (!picked.to || picked.to < v) picked.to = v; fill(); load(); last.input.focus(); });
    const last = fotCombo('To verse', () => numbers(picked.from || 1, counts()[picked.c - 1]), v => { picked.to = v; picked.from ||= 1; fill(); load(); });
    function fill() {
      book.set(BIBLE_BOOKS[picked.b - 1][picked.edition]); chapter.set(String(picked.c));
      first.set(picked.from ? String(picked.from) : ''); last.set(picked.from ? String(picked.to || picked.from) : '');
    }
    const current = () => picked.c2 && picked.c2 !== picked.c ? { b: picked.b, c: picked.c, v: picked.from, c2: picked.c2, v2: picked.v2 }
      : { b: picked.b, c: picked.c, v: picked.from || 0, c2: picked.c, v2: picked.from ? picked.to || picked.from : 0 };
    async function load(keep, ref, index = 0) {
      // A choice from the boxes ends an earlier typed range before the passage is worked out.
      if (!keep) picked.c2 = 0;
      ref ||= current();
      const edition = picked.edition, title = passageTitle(ref, edition);
      const request = { type: 'bible', ref, edition, ...(keep?.verses ? { verses: keep.verses } : {}) };
      if (!await show(request, title, { index })) return verses.replaceChildren();
      // Have the other two editions ready, so the buttons switch at once.
      for (const [other] of BUTTONS) loadBook(other, ref.b).catch(() => {});
      try {
        const loaded = await loadBook(edition, ref.b), boxes = [];
        for (let c = ref.c; c <= ref.c2; c++) {
          const from = c === ref.c ? ref.v || 1 : 1, to = c === ref.c2 ? ref.v2 || loaded[c - 1].length : loaded[c - 1].length;
          for (let v = from; v <= to; v++) {
            const label = el('label'), check = el('input'); check.type = 'checkbox'; check.value = String(c * 1000 + v);
            check.checked = !keep?.verses || keep.verses.includes(c * 1000 + v);
            check.onchange = () => {
              const chosen = boxes.filter(x => x.checked).map(x => Number(x.value));
              show({ type: 'bible', ref, edition, ...(chosen.length === boxes.length ? {} : { verses: chosen }) }, title);
            };
            const words = el('span', '', `${c}:${v} ${loaded[c - 1][v - 1]}`); words.translate = false;
            boxes.push(check); label.append(check, words); verses.append(label);
          }
        }
        verses.replaceChildren(...boxes.map(b => b.parentElement));
      } catch (error) { say(error.message); }
    }
    const form = el('div', 'fot-bible-form');
    form.append(editions, book.element, chapter.element, first.element, last.element,
      button('Whole chapter', () => { Object.assign(picked, { from: 0, to: 0 }); fill(); load(); }));
    body.append(search, form, mine, state, results, verses);
    pressed(); fill();
    const before = data ? data.verses : preview?.request.type === 'bible' ? preview.request.verses : undefined;
    load(before ? { verses: before } : data || picked.c2 ? {} : null, data ? data.ref : current(), data ? preview?.index || 0 : 0);
  }

  // The Teaching Library (js/fot-library-view.js): every teaching item, searched and paged.
  function lessonTab(data) {
    FOTLibraryView.mount(body, { data, memory: FOTControlMemory, show, say, lang: () => lang.value });
  }

  // Word and Excel slides. The reader is loaded only when one of these buttons is used.
  async function office() { await loadLater(['office']); return FOTOffice; }
  function template(kind) {
    return async () => {
      try {
        const made = await office(), bytes = kind === 'docx' ? made.wordTemplate() : made.excelTemplate(FOTSlides.BACKGROUNDS);
        const url = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.' + (kind === 'docx' ? 'wordprocessingml.document' : 'spreadsheetml.sheet') })), a = el('a');
        a.href = url; a.download = 'fot-slides-template.' + kind; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
        say('Template saved to your downloads.');
      } catch (error) { say(error.message); }
    };
  }
  function importer(kind, language) {
    const input = field('input', kind === 'docx' ? 'Choose a Word file' : 'Choose an Excel file', { type: 'file', accept: '.' + kind, hidden: true });
    input.onchange = async () => {
      const file = input.files[0]; input.value = '';
      if (!file) return;
      say('Reading ' + file.name + '…');
      try {
        const slides = await (await office()).read(file, FOTSlides.BACKGROUNDS), name = file.name.replace(/\.[^.]+$/, '').slice(0, 80) || 'Imported slides';
        // Only Preview changes here, as with every other content.
        await show({ type: 'text', title: name, from: language.value, slides }, name, { message: `${slides.length} slide${slides.length === 1 ? '' : 's'} from ${file.name}. Check Preview, then Add to Schedule or Go Live.` });
      } catch (error) { say('Import failed: ' + error.message); }
    };
    return [button(kind === 'docx' ? 'Import Word (.docx)' : 'Import Excel (.xlsx)', () => input.click()), input];
  }

  function textTab(data) {
    // An imported file keeps its own slides; the boxes are for typed text.
    const memory = (data?.slides ? null : data) || FOTControlMemory.text || {};
    const title = field('input', 'Title (optional)', { value: memory.title || '', maxLength: 200 });
    const text = field('textarea', 'Type or paste the text to present', { value: memory.body || '' });
    const from = choose('Written in', [['en', 'Written in English'], ['tl', 'Written in Tagalog'], ['ceb', 'Written in Bisaya (Cebuano)']], memory.from || 'en');
    const remember = () => { FOTControlMemory.text = { title: title.value, body: text.value, from: from.value }; };
    title.oninput = text.oninput = from.onchange = remember;
    const apply = () => { remember(); show({ type: 'text', ...FOTControlMemory.text }, title.value.trim() || text.value.trim().split('\n')[0].slice(0, 80)); };
    const files = el('div', 'fot-row fot-office');
    files.append(button('Download Word Template (.docx)', template('docx')), button('Download Excel Template (.xlsx)', template('xlsx')), ...importer('docx', from), ...importer('xlsx', from));
    body.append(row(title, from, button('Preview text', apply, 'fot-main-action')), text, files);
  }

  // Photos and videos are stored in this browser so a saved schedule can show them again.
  function fileTab({ type, accept, label, limit }, data) {
    const input = field('input', label, { type: 'file', accept });
    const caption = field('input', 'Name shown in the schedule', { value: data?.title || '', maxLength: 200 });
    let chosen = data || null;
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      const kind = file.type.split('/')[0];
      const check = FOTMedia.validate({ id: 'local', type: kind, title: file.name, source: 'media/' + file.name.replace(/[?#%\\]/g, '') });
      if (!check.ok || (type === 'photo') !== (kind === 'image')) return say(type === 'photo' ? 'Choose a photo (PNG, JPG, WebP or GIF).' : 'Choose a video or audio file.');
      if (file.size > limit) return say('That file is too large.');
      if (!await FOTMedia.real(file, kind)) return say('This file is not what its name says. Choose another file.');
      say('Adding file…');
      const mediaId = await FOTShow.media.put(file);
      caption.value = file.name;
      chosen = { type, kind: kind === 'image' ? 'photo' : kind, mediaId, title: file.name };
      show(chosen, file.name);
    };
    caption.onchange = () => { if (chosen) { chosen = { ...chosen, title: caption.value.trim() || chosen.title }; show(chosen, chosen.title); } };
    return [input, caption];
  }
  function photoTab(data) {
    const [input, caption] = fileTab({ type: 'photo', accept: 'image/png,image/jpeg,image/webp,image/gif', label: 'Choose a photo', limit: 25 * 1024 * 1024 }, data);
    body.append(row(input, caption), el('p', 'fot-hint', 'The photo stays on this computer. Nothing is uploaded.'));
  }
  function mediaTab(data) {
    const [input, caption] = fileTab({ type: 'media', accept: 'video/mp4,video/webm,video/ogg,audio/mpeg,audio/wav,audio/ogg', label: 'Choose a video or audio file', limit: 500 * 1024 * 1024 }, data?.url ? null : data);
    const youtube = field('input', 'Approved HTTPS YouTube link', { value: data?.url ? data.source || '' : '' });
    const use = () => {
      const item = { id: 'youtube', type: 'youtube', title: caption.value.trim() || 'YouTube video', source: youtube.value.trim() };
      const check = FOTMedia.validate(item);
      if (!check.ok) return say(check.error);
      show({ type: 'media', url: FOTMedia.embedUrl(item), source: item.source, title: item.title }, item.title);
    };
    body.append(row(input, caption), row(youtube, button('Use YouTube link', use)), el('p', 'fot-hint', 'Local files stay on this computer. YouTube needs internet and the owner’s permission to embed.'));
  }

  // Hymns: the language only chooses the original-language collection. Words are never translated.
  const hymnState = FOTControlMemory.hymns ||= { q: '', filter: 'all' };
  function hymnTab(data) {
    if (data?.collection && hymnState.filter !== 'all') hymnState.filter = data.hymn ? 'mine' : data.collection;
    const results = el('div', 'fot-results'), tools = el('div', 'fot-column');
    const search = field('input', 'Search number, title or words', { type: 'search', value: hymnState.q });
    const words = parts => parts.map(p => p.text ?? p[1]).join(' ');
    const collections = {
      en: () => english().map(h => ({ collection: 'en', number: h.number, title: h.title, text: () => words(h.parts || []) })),
      ceb: () => (vault?.records() || []).map(r => ({ collection: 'ceb', number: String(r.number), title: r.title, text: () => r.raw_body })),
      mine: () => FOTMySongs.all().map(h => ({ mine: h, number: h.number, title: h.title, text: () => words(h.parts) })),
    };
    const records = () => hymnState.filter === 'all' ? [...collections.en(), ...collections.ceb(), ...collections.mine()] : collections[hymnState.filter]();
    const name = h => [h.number, h.title].filter(Boolean).join(' · ');
    const pick = h => h.mine ? pickMine(h.mine) : show({ type: 'hymn', collection: h.collection, number: h.number }, name(h));
    const filter = () => {
      hymnState.q = search.value;
      const q = search.value.trim().toLowerCase();
      const matches = records().filter(h => !q || (h.number + ' ' + h.title).toLowerCase().includes(q) || h.text().toLowerCase().includes(q));
      results.replaceChildren(el('p', 'fot-hint', `${matches.length} ${hymnState.filter === 'mine' ? 'song' : 'hymn'}${matches.length === 1 ? '' : 's'}`), ...matches.map(h => button(name(h) + (h.mine && hymnState.filter === 'all' ? ' (My Songs)' : ''), () => pick(h), 'fot-result')));
    };
    search.oninput = filter;
    const filters = el('div', 'fot-row fot-hymn-filters'); filters.setAttribute('role', 'group'); filters.setAttribute('aria-label', 'Hymn collection');
    const press = () => [...filters.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === hymnState.filter)));
    for (const [key, label] of [['all', 'All Hymns'], ['en', 'English'], ['ceb', 'Bisaya (Cebuano)'], ['mine', 'My Songs']]) {
      const b = button(label, () => { hymnState.filter = key; renderTab(); }); b.dataset.filter = key; filters.append(b);
    }
    press();
    const searchRow = el('div', 'fot-row'); searchRow.append(search);
    if (vault) searchRow.append(FOTHymnSheet.mount(searchRow, { say }));
    const left = el('div', 'fot-column'); left.append(filters, searchRow, results);
    if (lang.value === 'tl') tools.append(el('p', 'fot-hint', 'There is no Tagalog hymn collection. Choose English or Cebuano, or add a song of your own. Hymns are never translated.'));
    // The Cebuano hymnal is activated once, on the Hymnal page. This list reads the same hymns.
    if (vault && hymnState.filter !== 'en' && hymnState.filter !== 'mine' && !vault.unlocked) tools.append(el('p', 'fot-hint', vault.problem?.message || 'The Cebuano hymnal is locked. Activate it once in Hymnal; after that it opens here by itself.'),
      button('Open Hymnal to activate', () => { FOTHymnalMemory.tab = 'ceb'; location.hash = '#/hymnal'; }));
    tools.prepend(row(button('+ Add Song', () => hymnWindow(null), 'fot-main-action')));
    const mine = preview?.request.mine && FOTMySongs.get(preview.request.mine);
    if (mine) tools.append(el('p', 'fot-hint', `“${mine.title}” is in My Songs.`), row(button('Edit Song', () => hymnWindow(mine)), button('Duplicate Song', () => FOTHymnEditor.duplicate(mine, hymnActions)), button('Delete Song', () => FOTHymnEditor.erase(mine, hymnActions))));
    body.append(left, tools);
    filter();
  }

  // ---------- a person's own songs ----------
  const mineRequest = hymn => FOTHymnEditor.scheduleItem(hymn);
  async function pickMine(hymn) { const { data, title } = mineRequest(hymn), ok = await show(data, title); if (tab === 'hymn') renderTab(); return ok; }
  const hymnActions = {
    say,
    saved: hymn => { hymnState.q = ''; if (hymnState.filter !== 'all') hymnState.filter = 'mine'; return pickMine(hymn); },
    schedule: async hymn => { FOTShow.add(mineRequest(hymn)); await pickMine(hymn); say(`“${hymn.title}” is saved and is in the schedule.`); },
    // On the projector when it is connected; otherwise full screen on this device.
    present: async hymn => { if (!await pickMine(hymn)) return; goLive(); if (!FOTShow.connected()) PhoneShow.open(); },
    deleted: hymn => { if (preview?.request.mine === hymn.id) clearPreview(); renderTab(); },
  };
  const hymnWindow = hymn => FOTHymnEditor.open({ hymn, language: (['en', 'ceb'].includes(hymnState.filter) ? hymnState.filter : lang.value), actions: hymnActions });

  // ---------- language, keyboard and updates ----------
  lang.onchange = () => {
    FOTControlMemory.lang = lang.value;
    picked.edition = FOTContent.EDITION[lang.value];
    if (tab === 'bible' && preview?.request.type === 'bible') preview.request = { ...preview.request, edition: picked.edition };
    // Only Preview follows the language. A hymn keeps its own words.
    if (preview && preview.request.type !== 'hymn') {
      let { request, title } = preview;
      if (request.type === 'bible') {
        request = { ...request, edition: FOTContent.EDITION[lang.value] };
        title = passageTitle(request.ref, request.edition);
      }
      if (tab !== 'bible') show(request, title, { index: preview.index });
    }
    if (tab === 'bible') renderTab(preview?.request.type === 'bible' ? preview.request : undefined);
    if (tab === 'lesson') renderTab();
    if (tab === 'hymn') { if (lang.value !== 'tl') hymnState.filter = lang.value; renderTab(); }
  };
  const keys = e => {
    if (e.target.closest?.('input,textarea,select,[role=combobox],dialog')) return;
    if (e.key === 'PageDown') { e.preventDefault(); FOTShow.step(1); }
    else if (e.key === 'PageUp') { e.preventDefault(); FOTShow.step(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); stepPreview(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stepPreview(-1); }
  };
  document.addEventListener('keydown', keys);
  const stopShow = FOTShow.subscribe(what => {
    if (what === 'shape') { renderLive(); reshapePreview(); } else if (what === 'live') renderLive(); else renderSchedule();
  });
  const stopVault = vault?.subscribe(reason => {
    if (reason === 'user') {
      if (preview && isPrivate(preview.request)) clearPreview();
      say('The Cebuano hymnal is closed.');
    }
    if (tab === 'hymn') renderTab();
    renderSchedule();
  });

  const stopMine = FOTMySongs.subscribe(() => { if (tab === 'hymn') renderTab(); });
  vault?.open(); FOTMySongs.load();

  // A saved A− / A+ setting applies to Preview before a projector is connected.
  FOTShow.reshape();
  renderSchedule(); renderLive(); drawPreview();
  const memory = FOTControlMemory.preview;
  if (memory && tab !== 'bible') { editing = memory.editing || null; show(memory.request, memory.title, { index: memory.index }); }
  renderTab();

  return () => {
    ++building;
    document.removeEventListener('keydown', keys);
    stopShow(); stopVault?.(); stopMine();
    previewScreen.dispose(); liveScreen.dispose(); page.remove();
  };
}
