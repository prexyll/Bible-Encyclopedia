// The preview beside the editor: the real app in a window of its own, with the lesson as it is at this moment.
// It is drawn at the size of a computer screen, a phone or a slide, and made smaller to fit here.
const Preview = (() => {
  const { h, $$ } = Panel;
  const VIEWS = [['reading', 'Reading', 1040, 760], ['teaching', 'Teaching', 1280, 720], ['slides', 'Presentation', 900, 620], ['mobile', 'Mobile', 390, 780], ['print', 'Print', 1040, 760]];
  function mount(box, { spec, views = VIEWS.map(v => v[0]) }) {
    let view = localStorage.getItem('fot-admin-view') || 'reading', theme = localStorage.getItem('fot-admin-preview-theme') || savedTheme(), timer = 0, ready = null, ended = false;
    if (!views.includes(view)) view = views[0];
    const frame = h('iframe', { title: 'Preview of the lesson in the app', allow: "fullscreen 'none'" }), holder = h('div.pv-hold', frame), note = h('p.pv-note', { role: 'status' });
    const tabs = h('div.seg', { role: 'group', 'aria-label': 'Preview' }, ...VIEWS.filter(v => views.includes(v[0])).map(([id, name]) => h('button', { type: 'button', data: { view: id }, onclick: () => { view = id; try { localStorage.setItem('fot-admin-view', id); } catch { /* not kept */ } press(); size(); now(); } }, name)));
    const colours = h('select', { 'aria-label': 'Colours of the preview', onchange: () => { theme = colours.value; try { localStorage.setItem('fot-admin-preview-theme', theme); } catch { /* not kept */ } now(); } }, ...Object.entries(THEMES).map(([id, t]) => h('option', { value: id }, t.name)));
    const whole = h('button.btn', { type: 'button', onclick: () => { const on = box.classList.toggle('pv-whole'); whole.textContent = on ? '✕ Close full screen' : 'Full screen'; document.body.classList.toggle('pv-open', on); size(); } }, 'Full screen');
    const esc = e => { if (e.key === 'Escape' && box.classList.contains('pv-whole')) whole.click(); };
    colours.value = theme; addEventListener('keydown', esc);
    box.classList.add('pv'); box.replaceChildren(h('div.pv-bar', tabs, colours, whole), note, holder);
    const press = () => $$('[data-view]', tabs).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    function size() {
      const [, , wide] = VIEWS.find(v => v[0] === view), room = holder.clientWidth, tall = holder.clientHeight;
      if (!room || !tall) return;
      // A phone keeps its own size; the other views are never larger than the real thing.
      const w = view === 'mobile' ? wide : box.classList.contains('pv-whole') ? Math.max(wide, Math.min(room, 1280)) : wide, s = Math.min(1, room / w);
      const high = view === 'mobile' ? Math.min(844, tall) : tall / s;
      Object.assign(frame.style, { width: w + 'px', height: high + 'px', transform: `scale(${s})`, left: Math.max(0, (room - w * s) / 2) + 'px' });
      frame.classList.toggle('phone', view === 'mobile');
    }
    const watch = new ResizeObserver(size); watch.observe(holder);
    // The app opens once; after that only the lesson is drawn again.
    function start() {
      return ready ||= new Promise((ok, no) => {
        frame.onload = () => {
          const doc = frame.contentDocument, s = doc.createElement('script');
          s.src = '/admin/preview-inside.js'; s.onload = ok; s.onerror = () => no(Error('The preview could not start.')); doc.head.append(s);
        };
        frame.onerror = () => no(Error('The app could not open here.')); frame.src = '/app/index.html#/more';
      }).catch(e => { ready = null; throw e; });
    }
    async function now() {
      clearTimeout(timer);
      try {
        await start(); if (ended) return;
        await frame.contentWindow.FOTPreview.show({ ...spec(), view, theme });
        note.textContent = ''; box.dataset.shown = view; box.dispatchEvent(new CustomEvent('shown'));
      } catch (error) { note.textContent = 'This cannot be shown yet: ' + error.message; }
    }
    press(); size(); now();
    return { now, soon() { clearTimeout(timer); timer = setTimeout(now, 220); }, end() { ended = true; clearTimeout(timer); watch.disconnect(); removeEventListener('keydown', esc); document.body.classList.remove('pv-open'); } };
  }
  return { mount };
})();
