// The Activation Manager: one password for one installation of the app. The list is private: it is in the key vault.
const Activations = (() => {
  const { h, say, ask, sure, copy, when, many, field, pages, record } = Panel;
  const TODAY = () => new Date().toISOString().slice(0, 10), NAMES = { active: 'Active', ended: 'Ended', revoked: 'Revoked' };
  const stateOf = x => x.revoked ? 'revoked' : x.expires && x.expires < TODAY() ? 'ended' : 'active';
  const note = (x, what) => { x.history.unshift({ at: new Date().toISOString(), what }); };
  const days = x => x.expires ? `until ${new Date(x.expires + 'T00:00').toLocaleDateString(undefined, { dateStyle: 'medium' })}` : 'permanent';

  async function give(x, expires, what) {
    const s = Hymnal.secret, made = await HymnalKeys.issue(s.keys, x.id, { expires });
    Object.assign(x, { expires, password: made.password, serial: made.serial, name: made.name, given: made.issued, revoked: false });
    x.serials = [...(x.serials || []), made.serial]; note(x, `${what} (${days(x)})`);
    await Hymnal.save(); return x;
  }
  const passwordWindow = (x, title) => ask({ title, wide: true, ok: '', cancel: 'Close', body: [h('p', `For ${x.owner || x.church || 'this installation'}, Machine ID name ${x.name}, ${days(x)}.`), h('textarea.password', { readOnly: true, rows: 6, value: x.password, 'aria-label': 'Activation password', onfocus: e => e.target.select() }),
    h('div.tools', h('button.btn.main', { type: 'button', onclick: () => copy(x.password, 'Password') }, 'Copy Password'), h('button.btn', { type: 'button', onclick: () => copy(message(x), 'Message') }, 'Copy with instructions')),
    h('p.hint', 'Send it by message, so that it can be pasted. It works only in the browser that made this Machine ID, and is pasted one time.')] });
  const message = x => `Foundation of Truth — Cebuano hymnal\n\n1. Open Foundation of Truth in the same browser that gave the Machine ID.\n2. Open Hymnal, then Cebuano.\n3. Paste this password and press Activate. You do this only once.\n\n${x.password}\n`;

  async function add(list) {
    const id = h('textarea', { rows: 3, required: true, placeholder: 'Paste the Machine ID', autocomplete: 'off', spellcheck: false }), owner = h('input', { maxLength: 120, required: true }), church = h('input', { maxLength: 160 }), device = h('input', { maxLength: 160, placeholder: 'For example: laptop of the church, Chrome' });
    const expires = h('input', { type: 'date', min: TODAY() }), seen = h('p.hint', { role: 'status' });
    id.oninput = async () => { try { const key = await HymnalKeys.readMachineId(id.value), name = await FOTActivation.machineName?.(key); seen.textContent = name ? `Machine ID name: ${name}. The same name stands on the screen of the user.` : 'The Machine ID is complete.'; } catch (error) { seen.textContent = id.value.trim() ? error.message : ''; } };
    const x = await ask({ title: 'New activation', wide: true, ok: 'Generate Password', body: [field('Machine ID', id), seen, h('div.two', field('Owner name', owner), field('Church name', church)), field('Device', device), field('End date', expires, 'Leave it empty for a permanent activation.')], go: async () => {
      await HymnalKeys.readMachineId(id.value);
      const clean = id.value.replace(/[^0-9a-z]/gi, '').toUpperCase(), same = list.find(y => y.id === clean);
      if (same) throw Error(`This installation is already in the list (${same.owner || same.church}). Open it there and reissue its password.`);
      const made = { key: crypto.randomUUID(), id: clean, owner: owner.value.trim(), church: church.value.trim(), device: device.value.trim(), remark: '', added: new Date().toISOString(), history: [] };
      await give(made, expires.value, 'Password given'); list.unshift(made); await Hymnal.save(); await record('activation made', made.name); return made;
    } });
    if (x) { Panel.open(); await passwordWindow(x, 'Activation password'); }
  }
  async function one(x, again) {
    const owner = h('input', { value: x.owner, maxLength: 120 }), church = h('input', { value: x.church, maxLength: 160 }), device = h('input', { value: x.device, maxLength: 160 }), remark = h('textarea', { rows: 2, value: x.remark || '', maxLength: 1000 });
    const act = async go => { try { Panel.closeWindow(); await go(); } catch (error) { say(error.message, true); } again(); };
    const state = stateOf(x);
    await ask({ title: x.owner || x.church || 'Activation', wide: true, ok: 'Save', cancel: 'Close', body: [h('p', h(`span.state.is-${state}`, NAMES[state]), ` ${days(x)}. Given ${x.given}.`), h('div.two', field('Owner name', owner), field('Church name', church)), field('Device', device), field('Notes', remark),
      field('Machine ID', h('textarea', { readOnly: true, rows: 2, value: x.id.match(/.{1,7}/g).join('-') }), `Name: ${x.name}`),
      h('div.tools', state !== 'revoked' ? h('button.btn', { type: 'button', onclick: () => act(() => passwordWindow(x, 'Activation password')) }, 'Show Password') : null,
        h('button.btn', { type: 'button', onclick: () => act(() => reissue(x)) }, state === 'revoked' ? 'Authorize again' : 'Reissue'), state !== 'revoked' ? h('button.btn', { type: 'button', onclick: () => act(() => revoke(x)) }, 'Revoke') : h('button.btn', { type: 'button', onclick: () => act(() => remove(x)) }, 'Remove from the list')),
      h('h3', 'History'), h('ul.plain', ...x.history.map(y => h('li', `${when(y.at)}: ${y.what}`)))], go: async () => { Object.assign(x, { owner: owner.value.trim(), church: church.value.trim(), device: device.value.trim(), remark: remark.value.trim() }); await Hymnal.save(); return true; } });
    again();
  }
  async function reissue(x) {
    const expires = h('input', { type: 'date', min: TODAY(), value: x.expires && x.expires >= TODAY() ? x.expires : '' });
    const was = x.revoked;
    const ok = await ask({ title: 'Reissue the password', ok: 'Generate Password', body: [h('p', 'For the same installation: when the password was lost, or for another end date. A new browser or a cleared browser has a new Machine ID, and needs a new activation instead.'), field('End date', expires, 'Leave it empty for a permanent activation.')], go: async () => { await give(x, expires.value, was ? 'Authorized again' : 'Password reissued'); return true; } });
    if (ok) { await record('activation reissued', x.name); await passwordWindow(x, 'New activation password'); }
  }
  async function revoke(x) {
    const turn = h('input', { type: 'checkbox', checked: true });
    await ask({ title: 'Revoke this authorization?', ok: 'Revoke', danger: true, body: [h('p', `${x.owner || x.church || x.name}: the hymnal closes there when the app next receives an update, after you publish.`), h('p', 'A device that never comes online again cannot be reached. It keeps what it has.'),
      h('label.still', turn, ' Also change the key of the hymnal, so that later versions of it can never be opened with the old password. The other installations go on by themselves.')], go: async () => {
      const s = Hymnal.secret, before = structuredClone(s); // put back whole when something fails
      try {
        s.revoked = [...new Set([...s.revoked, ...(x.serials || [x.serial])])]; x.revoked = true; note(x, 'Revoked');
        if (turn.checked) {
          const active = s.registry.filter(y => stateOf(y) === 'active'), next = await HymnalKeys.rotate(s.keys, active.map(y => ({ id: y.id, expires: y.expires || '' })));
          s.keys = next.keys; s.renewals = next.renewals;
          for (const made of next.issued) { const y = active.find(z => z.id === made.id); y.serials = [...(y.serials || []), made.serial]; y.serial = made.serial; y.password = made.password; note(y, 'New key given inside the locked file'); }
        }
        await Hymnal.lock(); await record('activation revoked', x.name); if (turn.checked) await record('keys changed'); say('Revoked. Publish to make it work.', true); return true;
      } catch (error) { for (const k of Object.keys(s)) delete s[k]; Object.assign(s, before); throw error; }
    } });
  }
  async function remove(x) {
    if (!await sure('Remove it from the list?', 'The password stays revoked. Only the entry and its history go.', 'Remove')) return;
    const s = Hymnal.secret; s.registry = s.registry.filter(y => y !== x); await Hymnal.save();
  }

  pages.activations = async box => {
    const s = await Hymnal.open(), head = h('div.headrow', h('h1', 'Activations')), whole = h('div.page.wide', head); box.replaceChildren(whole);
    if (!s) { whole.append(h('div.viewbox', h('p', 'Set up the Cebuano hymnal first. Then you can give each installation its own password.'), h('p', h('a.btn.main', { href: '#/cebuano' }, 'Set up the hymnal')))); return; }
    head.append(h('button.btn.main', { onclick: () => add(s.registry) }, '+ New activation'));
    const q = h('input', { type: 'search', placeholder: 'Search a name, church, device or ID', 'aria-label': 'Search', oninput: () => draw() }), filter = h('select', { 'aria-label': 'Status', onchange: () => draw() }, h('option', { value: '' }, 'All'), ...Object.entries(NAMES).map(([k, v]) => h('option', { value: k }, v)));
    const rows = h('tbody'), count = h('p.hint', { role: 'status' });
    function draw() {
      const words = q.value.toLowerCase().split(/\s+/).filter(Boolean), found = Hymnal.secret.registry.filter(x => (!filter.value || stateOf(x) === filter.value) && words.every(w => `${x.owner} ${x.church} ${x.device} ${x.name} ${x.id} ${x.remark || ''}`.toLowerCase().includes(w)));
      count.textContent = Hymnal.secret.registry.length ? many(found.length, 'activation') : 'No activation yet.';
      rows.replaceChildren(...found.map(x => h('tr', h('td', h('button.link', { onclick: () => one(x, draw) }, x.owner || x.church || x.name), h('small', x.church)), h('td', x.device), h('td', x.name), h('td', when(x.added).split(',').slice(0, 2).join(',')), h('td', x.expires ? days(x) : 'Permanent'), h('td', h(`span.state.is-${stateOf(x)}`, NAMES[stateOf(x)])),
        h('td', stateOf(x) === 'revoked' ? '' : h('button.btn', { onclick: () => copy(x.password, 'Password') }, 'Copy Password')))));
    }
    whole.append(h('p.hint', 'The user opens Hymnal, then Cebuano, and sends you the Machine ID that stands there. One password works for one browser on one device, and is pasted only once.'),
      h('div.finder', filter, q), count, h('div.scroll', h('table.list', h('thead', h('tr', ...['Owner', 'Device', 'ID name', 'Activation date', 'Valid', 'Status', ''].map(x => h('th', x)))), rows)));
    draw();
  };
})();
