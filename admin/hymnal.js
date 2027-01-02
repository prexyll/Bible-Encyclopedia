// The Cebuano hymnal: the key vault, the first setup from the supplied encrypted file, and corrections of its hymns.
// The vault holds the hymnal keys, the hymns and the activation list. It is opened and closed here, in this page, with the
// administrator password; the server keeps only the encrypted box and never sees what is in it.
const Hymnal = (() => {
  const { h, api, say, ask, sure, when, many, field, pages, record } = Panel;
  let vault = null, secret = null;
  Panel.lockVault = () => { vault = secret = null; };
  const save = async () => { await api('vault', { box: await HymnalKeys.seal(vault, secret) }); };

  // Gives the opened vault, or null when there is none yet. Asks for the password only after the page was loaded again.
  async function open() {
    if (secret) return secret;
    const { box } = await api('vault'); if (!box) return null;
    const take = async password => { const got = await HymnalKeys.unseal(password, box); vault = { salt: got.salt, key: got.key }; secret = got.secret; Panel.password = password; await record('vault opened'); return secret; };
    if (Panel.password) try { return await take(Panel.password); } catch { /* another password: ask */ }
    const typed = h('input', { type: 'password', autocomplete: 'current-password', required: true });
    const got = await ask({ title: 'Open the key vault', body: [h('p', 'The keys of the Cebuano hymnal and the list of activations are locked.'), field('Administrator password', typed)], ok: 'Open', go: () => take(typed.value) });
    if (!got) throw Error('The key vault stays closed.');
    return secret;
  }
  // The locked file for the app, made again from the hymns and the list of revoked passwords.
  async function lock() {
    const pack = await HymnalKeys.lock(secret.keys, secret.hymns, { revoked: secret.revoked, renewals: secret.renewals });
    const out = await api('pack', { text: HymnalKeys.file(pack) });
    secret.locked = { at: new Date().toISOString(), count: pack.count, bytes: out.bytes };
    await save();
  }

  // ---------- once: from the supplied file to keys of its own ----------
  function setup(box) {
    const file = h('input', { type: 'file', accept: '.json,application/json', required: true }), master = h('input', { type: 'password', autocomplete: 'off', required: true });
    const own = Panel.password ? null : h('input', { type: 'password', autocomplete: 'current-password', required: true });
    const wrong = h('p.wrong', { role: 'alert', hidden: true }), go = h('button.btn.main', { type: 'submit' }, 'Set up the hymnal'), state = h('p.hint', { role: 'status' });
    const form = h('form.viewbox', { onsubmit: async e => {
      e.preventDefault(); wrong.hidden = true; go.disabled = true;
      try {
        const text = await file.files[0].text(); let envelope; try { envelope = JSON.parse(text); } catch { throw Error('This is not the encrypted hymnal file.'); }
        if (envelope.format !== 'fot-ceb-hymns') throw Error('This is not the encrypted hymnal file.');
        state.textContent = 'Opening the file. This takes a few seconds…';
        const hymns = await FOTHymnCrypto.decrypt(envelope, master.value);
        master.value = '';
        const password = Panel.password || own.value;
        if (own) await api('password', { old: password, new: password }); // the vault must open with the password of the panel
        state.textContent = 'Making new keys…';
        vault = await HymnalKeys.newVault(password); Panel.password = password;
        secret = { version: 1, keys: await HymnalKeys.create(), hymns: hymns.map(x => ({ language: 'ceb', number: String(x.number), title: x.title, raw_body: x.raw_body })), revoked: [], renewals: {}, registry: [], made: new Date().toISOString() };
        await save(); await api('original', { text }); await lock(); await record('hymnal set up');
        say('The Cebuano hymnal is ready. Publish it, then give each church its own password.', true); Panel.open();
      } catch (error) { wrong.textContent = error.message; wrong.hidden = false; state.textContent = ''; if (!secret?.locked) Panel.lockVault(); }
      go.disabled = false;
    } }, h('h2', 'Set up once'), h('p', 'Choose your file fot-cebuano-encrypted.json and type its master password. Both stay on this computer: the file is kept as it is in the private folder, and the password is used one time and is not stored.'),
      h('p', 'The panel then makes new keys and a new locked file for the app. The old master password cannot open that file, so nobody who knows it can read the hymnal in the app.'),
      field('The encrypted hymnal file', file), field('Its master password', master), own ? field('Administrator password', own) : null, wrong, state, go);
    box.append(form);
  }

  // ---------- the hymns ----------
  const byNumber = (a, b) => String(a.number).localeCompare(String(b.number), 'en', { numeric: true });
  async function page(box, [number]) {
    const open_ = await open(), head = h('div.headrow', h('h1', 'Cebuano hymnal'));
    if (number && open_) return edit(box, number === 'new' ? '' : number);
    const whole = h('div.page', head); box.replaceChildren(whole);
    if (!open_) return setup(whole);
    head.append(h('a.btn.main', { href: '#/cebuano/new' }, '+ Add a hymn'));
    const waiting = (await api('status')).pending.hymnal, rows = h('ul.rows'), q = h('input', { type: 'search', placeholder: 'Search a title or number', 'aria-label': 'Search', oninput: () => draw() }), count = h('p.hint', { role: 'status' });
    const draw = () => { const words = q.value.toLowerCase().split(/\s+/).filter(Boolean), found = secret.hymns.filter(x => words.every(w => `${x.number} ${x.title}`.toLowerCase().includes(w))); count.textContent = many(found.length, 'hymn'); rows.replaceChildren(...found.map(x => h('li', h('a.row', { href: '#/cebuano/' + encodeURIComponent(x.number) }, h('b.no', x.number), h('span', h('b', x.title)))))); };
    whole.append(h('p.hint', 'The words stay on this computer. The app gets only the locked file; it opens with an activation password.'),
      h('div.viewbox', h('p', h('b', `Locked file: ${many(secret.locked.count, 'hymn')}, ${Math.round(secret.locked.bytes / 1024)} KB, made ${when(secret.locked.at)}.`)), h('p', waiting ? 'It is not published yet.' : 'It is the same as the published file.'),
        h('div.tools', waiting ? h('a.btn.main', { href: '#/publish' }, 'Publish…') : null, h('a.btn', { href: '#/activations' }, 'Activation passwords'))), h('div.finder', q), count, rows);
    draw();
  }
  function edit(box, number) {
    const found = secret.hymns.find(x => String(x.number) === number);
    if (number && !found) throw Error('There is no such hymn.');
    const record = found ? { ...found } : { language: 'ceb', number: String(1 + Math.max(0, ...secret.hymns.map(x => parseInt(x.number) || 0))), title: '', raw_body: '' };
    const no = h('input', { value: record.number, maxLength: 12, required: true }), title = h('input', { value: record.title, maxLength: 240, required: true, lang: 'ceb' }), words = h('textarea', { rows: 22, value: record.raw_body, lang: 'ceb', required: true });
    const view = h('div.le-view'), save_ = h('button.btn.main', { type: 'submit' }, 'Save'), wrong = h('p.wrong', { role: 'alert', hidden: true });
    const read = () => Object.assign(record, { number: no.value.trim(), title: title.value.trim(), raw_body: words.value.replace(/\r\n?/g, '\n').split('\n').map(x => x.trimEnd()).join('\n').trim() });
    const changed = () => { read(); preview.soon(); };
    no.oninput = title.oninput = words.oninput = changed;
    const keep = async text => { secret.hymns.sort(byNumber); secret.changed = [...(secret.changed || []), { at: new Date().toISOString(), what: text }].slice(-500); await lock(); };
    const form = h('form.le-form', { onsubmit: async e => {
      e.preventDefault(); wrong.hidden = true; read(); save_.disabled = true;
      try {
        if (!record.number || !record.title || !record.raw_body) throw Error('A hymn needs a number, a title and its words.');
        if (/[<>{}\\]/.test(record.raw_body + record.title)) throw Error('These signs do not belong in a song: < > { } \\');
        if (secret.hymns.some(x => x !== found && String(x.number) === record.number)) throw Error(`Number ${record.number} is already another hymn.`);
        const before = secret.hymns; secret.hymns = [...before.filter(x => x !== found), { ...record }];
        try { await keep(`${found ? 'Changed' : 'Added'} ${record.number}`); } catch (error) { secret.hymns = before; throw error; }
        say('Saved and locked again. Publish to send it to the activated installations.'); location.hash = '#/cebuano';
      } catch (error) { wrong.textContent = error.message; wrong.hidden = false; } save_.disabled = false;
    } }, field('Hymn number', no), field('Title', title), field('Words', words, 'An empty line begins the next part. Write “Coro:” before the chorus, and “1.” before a verse that has a number.'), wrong,
      h('div.tools', save_, h('a.btn', { href: '#/cebuano' }, 'Cancel'), found ? h('button.btn', { type: 'button', onclick: async () => { if (!await sure(`Delete “${found.title}”?`, 'A backup of today still has it.', 'Delete')) return; const before = secret.hymns; secret.hymns = before.filter(x => x !== found); try { await keep(`Deleted ${found.number}`); say('Deleted.'); location.hash = '#/cebuano'; } catch (error) { secret.hymns = before; say(error.message, true); } } }, 'Delete') : null));
    box.replaceChildren(h('div.le', h('div.le-top', h('div.le-name', h('a', { href: '#/cebuano' }, '← All'), h('h1', found ? record.title : 'New hymn'))), h('div.le-body', h('div.le-left', form), view)));
    const preview = Preview.mount(view, { spec: () => ({ kind: 'cebuano', item: record.number, language: 'en', record }), views: ['reading', 'slides', 'mobile'] });
    return () => preview.end();
  }
  pages.cebuano = page;
  return { open, save, lock, get secret() { return secret; }, get vault() { return vault; }, async newPassword(password) { await open(); const next = await HymnalKeys.newVault(password); return { box: secret ? await HymnalKeys.seal(next, secret) : undefined, use() { vault = next; } }; } };
})();
