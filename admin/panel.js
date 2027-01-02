// The Administrator panel: small helpers, the server (tools/fot_admin.py) and the page that is open.
// This runs only on the administrator's own computer. Nothing here is in the public app.
const Panel = (() => {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  // h('button.btn main', { onclick }, 'Save', child, …)
  function h(what, props, ...inside) {
    const [tag, ...cls] = what.split('.'), el = document.createElement(tag || 'div');
    if (cls.length) el.className = cls.join(' ');
    if (props && (props.nodeType || typeof props !== 'object' || Array.isArray(props))) { inside.unshift(props); props = null; }
    for (const [k, v] of Object.entries(props || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k.startsWith('on')) el[k] = v;
      else if (k === 'data') Object.assign(el.dataset, v);
      else if (k in el && !/^(list|form|type|role|for)$/.test(k) && typeof v !== 'object') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    el.append(...inside.flat(9).filter(x => x !== null && x !== undefined && x !== false));
    return el;
  }
  let told = 0;
  function say(text, long = false) {
    // Above an open window: what stands behind one is dimmed, and a reader would not hear it.
    const box = $('#toast'), window_ = $$('dialog[open]').at(-1) || document.body;
    if (box.parentNode !== window_) window_.append(box);
    box.textContent = text; box.classList.add('on');
    clearTimeout(told); told = setTimeout(() => box.classList.remove('on'), long ? 9000 : 4500);
  }
  const when = at => at ? new Date(at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '';
  const clock = at => new Date(at).toLocaleTimeString(undefined, { timeStyle: 'short' });
  const many = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`;

  // ---------- the server ----------
  let token = '';
  const setToken = t => { token = t || ''; };
  async function api(name, body = {}) {
    let answer;
    try {
      answer = await fetch('/api/' + name, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-FOT-Admin': token }, body: JSON.stringify(body) });
    } catch { throw Error('The panel does not answer. Is the window “FOT Administrator” still open on this computer? Start it again; your drafts are kept.'); }
    const out = await answer.json().catch(() => ({ error: 'The panel gave no answer.' }));
    if (answer.ok) { if (name === 'password') setToken(out.token); return out; }
    if (answer.status === 401) { setToken(''); Panel.signIn?.(); }
    throw Object.assign(Error(out.error), { problems: out.problems || [], conflict: answer.status === 409 });
  }
  // The private record of what was done with the key vault: only the kind of work and the short name of the machine.
  const record = (what, about = '') => api('event', { what, about }).catch(() => {});
  const session = async () => (await fetch('/api/session', { credentials: 'same-origin' })).json();
  // Work that takes a while: shows each line of it in the box, and gives the result.
  async function job(name, body, box) {
    box.replaceChildren(h('p', 'Starting…')); box.hidden = false; box.className = 'job viewbox';
    await api(name, body);
    for (;;) {
      await new Promise(ok => setTimeout(ok, 400));
      const now = await api('job');
      box.replaceChildren(...now.lines.map(x => h('p', x)), ...(now.running ? [h('p.hint', 'Working…')] : []));
      if (now.running) continue;
      box.classList.toggle('bad', !now.ok);
      if (!now.ok) throw Error(now.lines.at(-1) || 'It stopped.');
      return now.result;
    }
  }

  // ---------- windows ----------
  // ask({ title, body: [nodes], ok: 'Save', go: async () => value }): a window that gives the value, or undefined.
  function ask({ title, body = [], ok = 'Continue', cancel = 'Cancel', danger = false, wide = false, go = async () => true }) {
    return new Promise(done => {
      const wrong = h('p.wrong', { role: 'alert', hidden: true }), yes = ok && h(`button.btn.${danger ? 'danger' : 'main'}`, { type: 'submit' }, ok);
      const box = h(`dialog.window${wide ? '.wide' : ''}`, { 'aria-label': title });
      const before = Panel.closeWindow, finish = value => { Panel.closeWindow = before; if (box.contains($('#toast'))) document.body.append($('#toast')); box.close(); box.remove(); done(value); };
      const form = h('form', { method: 'dialog', onsubmit: async e => {
        e.preventDefault(); wrong.hidden = true; if (yes) yes.disabled = true;
        try { const value = await go(); if (value !== false) finish(value ?? true); } catch (error) { wrong.textContent = error.message; wrong.hidden = false; }
        if (yes) yes.disabled = false;
      } }, h('h2', title), ...body, wrong, h('div.tools', yes, h('button.btn', { type: 'button', onclick: () => finish() }, cancel)));
      box.append(form); box.oncancel = e => { e.preventDefault(); finish(); };
      document.body.append(box); box.showModal();
      box.close = (old => value => old.call(box, value))(box.close);
      Panel.closeWindow = finish;
    });
  }
  const sure = (title, text, ok, danger = true) => ask({ title, body: [].concat(text).map(x => h('p', x)), ok, danger });
  // The clipboard: the browser's own way, then the older one, then by hand. Always the plain text, whole.
  async function copy(text, name) {
    let done = false;
    try { await navigator.clipboard.writeText(text); done = true; }
    catch {
      const back = document.activeElement, box = h('textarea', { readOnly: true, value: text, style: 'position:fixed;top:0;left:0;opacity:0' });
      ($$('dialog[open]').at(-1) || document.body).append(box); box.focus(); box.select();
      try { done = document.execCommand('copy'); } catch { /* by hand, below */ }
      box.remove(); back?.focus?.();
    }
    if (done) return say(`${name} copied. You can paste it now.`);
    $('#toast').classList.remove('on');
    await ask({ title: `Copy the ${name.toLowerCase()} by hand`, body: [h('p', 'This browser does not let the button copy. The text below is chosen already: press Ctrl+C (Mac: ⌘C). With a finger: hold it, then press Copy.'), whole({ rows: 8, value: text, 'aria-label': name })], ok: '', cancel: 'Close' });
  }
  // A text to copy: one click, a right-click or the Tab key chooses all of it, so that no letter is left behind.
  // The press of a right-click takes the choice away again, and the menu then has no Copy: so it is made once more there.
  const all = e => { if (e.target.selectionStart === e.target.selectionEnd) e.target.select(); };
  const whole = props => h('textarea', { readOnly: true, spellcheck: false, ...props, onfocus: e => e.target.select(), onclick: all, oncontextmenu: all });
  // A button that pastes into a box. Where the browser does not allow it, it says how to paste by hand.
  const paste = input => h('button.btn', { type: 'button', onclick: async () => {
    try { const text = await navigator.clipboard.readText(); if (!text.trim()) return say('Nothing is copied yet.'); input.value = text.trim(); input.dispatchEvent(new Event('input', { bubbles: true })); input.focus(); }
    catch { input.focus(); input.select(); say('Press Ctrl+V to paste (Mac: ⌘V). With a finger: hold the box, then press Paste.', true); }
  } }, 'Paste');
  const field = (label, input, hint) => h('label.field', h('span', label), input, hint && h('small', hint));

  // ---------- the pages ----------
  const pages = {};
  let leave = null;
  const open = async () => {
    const [name = '', ...rest] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
    const page = pages[name] ? name : 'lessons', box = $('#main');
    if (leave) { const stop = leave; leave = null; await stop(); }
    $$('#menu a').forEach(a => a.getAttribute('href') === '#/' + page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.body.dataset.page = page;
    box.replaceChildren(h('div.page', h('p.hint', { role: 'status' }, 'Opening…')));
    const here = location.hash;
    try { const stop = await pages[page](box, rest); if (location.hash === here) leave = stop || null; else await stop?.(); }
    catch (error) { if (token) box.replaceChildren(h('div.page', h('h1', 'This page could not open'), h('p', error.message), h('p', h('button.btn', { onclick: open }, 'Try again')))); }
    document.title = `${$('h1', box)?.textContent || 'Administrator'} · Foundation of Truth`;
  };
  return { $, $$, esc, h, say, when, clock, many, api, record, session, setToken, job, ask, sure, copy, whole, paste, field, pages, open, get signedIn() { return Boolean(token); } };
})();
