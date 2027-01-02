// Hymnal page: the English hymnal, the Cebuano hymnal (locked until this installation is activated, once) and My Songs,
// the songs this person added, in any language. Reading and searching are here; the Presentation Control Center shows the same hymns.
const FOTHymnalMemory = { tab: 'all', all: {}, en: {}, ceb: {}, mine: {} };

// What both pages do with a song of My Songs. go: show it on the projector, or full screen on this device.
const FOTHymnalActions = {
  async schedule(hymn, say) {
    await loadLater(['phoneShow', 'hymnEditor']);
    FOTShow.add(FOTHymnEditor.scheduleItem(hymn));
    say(`“${hymn.title}” is saved and is in the Presentation schedule.`);
  },
  async present(hymn, say) {
    await loadLater(['phoneShow', 'hymnEditor']);
    const { data } = FOTHymnEditor.scheduleItem(hymn), build = async () => (await FOTContent.build({ background: { id: 'classic' }, ...data }, LANG, {})).slides;
    if (FOTShow.connected()) { FOTShow.go(await build(), 0, { title: hymn.title, rebuild: build }); return say(`Live on the projector: ${hymn.title}. Change slides in Presentation.`); }
    await PhoneShow.hymn(data, hymn.title);
  },
};

function viewFOTHymnal(target) {
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const button = (text, action, cls = '') => { const b = el('button', cls, text); b.type = 'button'; b.onclick = action; return b; };
  loadStyle('fot-hymnal');
  const page = el('div', 'page fot-hymnal');
  const top = el('div', 'headrow'), tabs = el('div', 'fot-hymn-tabs'); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Hymn collection');
  const gate = el('div', 'fot-hymn-gate');
  const status = el('p', 'fot-hymn-status'); status.setAttribute('role', 'status');
  const stage = el('div');
  const manual = el('a', '', 'To project hymns in a service, open Presentation → Content Library → Hymnal'); manual.href = '#/control';
  const say = text => { status.textContent = text || ''; };
  top.append(el('h1', '', 'Hymnal'), button('+ Add Song', () => edit(null), 'btn main'));
  page.append(top, el('p', 'hint', 'Hymns and songs are shown in their own language and are never translated.'), tabs, gate, status, stage, manual);
  target.replaceChildren(page);

  const english = FOTHymnal.normalize(typeof FOT_ENGLISH_HYMNS !== 'undefined' ? FOT_ENGLISH_HYMNS : []);
  const vault = FOTHymnVault;
  const cebuano = r => { const parts = FOTContent.privateHymn(r).parts; return { language: 'ceb', number: String(r.number), title: r.title, author: r.author || '', category: r.category || '', parts, lines: parts }; };
  const own = h => ({ ...h, mine: h.id, lines: FOTMySongs.named(h.parts) });
  const collections = { en: () => english, ceb: () => vault.records().map(cebuano), mine: () => FOTMySongs.all().map(own) };
  collections.all = () => [...collections.en(), ...collections.ceb(), ...collections.mine()];
  const LABEL = { all: 'All Hymns', en: 'English', ceb: 'Bisaya (Cebuano)', mine: 'My Songs' };
  let mounted = null, open = true;
  const excel = FOTHymnSheet.mount(page, { say });

  // ---------- My Songs ----------
  const actions = {
    say, schedule: h => FOTHymnalActions.schedule(h, say), present: h => FOTHymnalActions.present(h, say),
    saved(hymn) { if (!open) return; FOTHymnalMemory.tab = 'mine'; FOTHymnalMemory.mine = { open: hymn.id }; render(); },
    deleted() { if (!open) return; FOTHymnalMemory.mine = {}; render(); },
  };
  async function edit(hymn) {
    try { await loadLater(['hymnEditor']); } catch (error) { return say(error.message); }
    if (open) FOTHymnEditor.open({ hymn, language: FOTHymnalMemory.tab === 'ceb' ? 'ceb' : LANG, actions });
  }
  const tools = hymn => {
    const run = action => async () => { try { await loadLater(['hymnEditor']); await action(FOTMySongs.get(hymn.mine)); } catch (error) { say(error.message); } };
    if (hymn.mine) return [button('Present Now', run(actions.present), 'btn main'), button('Add to Presentation Schedule', run(actions.schedule)), button('Edit Song', run(edit)), button('Duplicate Song', run(h => FOTHymnEditor.duplicate(h, actions))), button('Delete Song', run(h => FOTHymnEditor.erase(h, actions)))];
    // A copy of an official English hymn can be changed; the official one stays as it is. The Cebuano words are not copied out.
    return hymn.language !== 'en' ? [] : [button('Copy to My Songs', run(() => FOTHymnEditor.duplicate({ language: 'en', number: '', title: hymn.title, author: hymn.author, composer: hymn.composer, parts: FOTHymnalView.lyrics(hymn).map(p => ({ kind: p.kind, text: p.text })) }, actions)))];
  };

  // ---------- activation, once for each installation ----------
  const COPIED = 'Machine ID copied. Paste it in your message to the administrator.';
  async function gatePanel() {
    const box = el('section', 'viewbox fot-hymn-activate'), code = el('textarea'), id = el('output', 'fot-hymn-id'), copy = button('Copy Machine ID', copyId, 'btn'), name = el('p', 'hint');
    const go = button('Activate the Cebuano Hymnal', activate, 'btn main'), message = el('p', 'fot-hymn-status'), copied = el('p', 'fot-hymn-status'); message.setAttribute('role', 'alert'); copied.setAttribute('role', 'status');
    let ready = true;
    const tell = (text, wrong = true) => { message.textContent = text; message.classList.toggle('is-wrong', wrong); };
    code.rows = 4; code.autocomplete = 'off'; code.spellcheck = false; code.setAttribute('autocapitalize', 'characters'); code.setAttribute('aria-label', 'Activation password'); code.placeholder = 'Paste the activation password here';
    id.textContent = 'Preparing…'; id.setAttribute('aria-label', 'Machine ID'); copy.disabled = true;
    const list = el('ol'), step = (text, ...more) => { const li = el('li', '', text); li.append(...more); list.append(li); };
    const row = el('div', 'fot-hymn-actions'), row2 = el('div', 'fot-hymn-actions'); row.append(copy); row2.append(button('Paste', paste), go);
    code.oninput = () => { if (message.classList.contains('is-wrong')) tell('', false); };
    // Ctrl+C and right-click give the plain letters too, without the look of this box.
    id.addEventListener('copy', e => { if (copy.disabled) return; e.preventDefault(); e.clipboardData.setData('text/plain', id.textContent); copied.textContent = COPIED; });
    step('This is the Machine ID of this installation:', id, row, copied, name);
    step('Send it to the administrator of Foundation of Truth, with your name and your church.');
    step('The administrator sends you a password for this installation only. Paste it here:', code, row2, message);
    box.append(el('h2', '', 'Activate the Cebuano Hymnal'), el('p', '', 'The Cebuano hymnal is already in the app, locked. You enter the password once. After that it stays open on this device, also without internet, after a restart and after updates.'), list);
    gate.append(box);
    if (vault.problem) tell(vault.problem.message);
    try {
      const machine = await FOTActivation.installation();
      id.textContent = machine.id; name.textContent = `Short name of this installation: ${machine.name}`; copy.disabled = false;
    } catch (error) { id.textContent = '—'; tell(error.message); go.disabled = true; }
    if (!await vault.included().catch(() => true)) { box.children[1].textContent = 'The Cebuano hymnal is not in this version of the app yet. You can send your Machine ID already, and enter the password after the next update.'; go.disabled = true; ready = false; }
    async function copyId() {
      try { await navigator.clipboard.writeText(id.textContent); }
      catch { const range = document.createRange(); range.selectNodeContents(id); const chosen = getSelection(); chosen.removeAllRanges(); chosen.addRange(range); if (!document.execCommand('copy')) return void (copied.textContent = 'This browser does not let the button copy. The Machine ID is chosen: press Ctrl+C (Mac: ⌘C). With a finger: hold it, then press Copy.'); }
      copied.textContent = COPIED;
    }
    async function paste() {
      try { const text = await navigator.clipboard.readText(); if (!text.trim()) return tell('Nothing is copied yet. Copy the password first.'); code.value = text.trim(); tell(ready ? 'Pasted. Now press Activate the Cebuano Hymnal.' : 'Pasted. It can be used when the hymnal is in the app, after the next update.', false); }
      catch { code.focus(); code.select(); tell('Press Ctrl+V to paste (Mac: ⌘V). With a finger: hold the box, then press Paste.', false); }
    }
    async function activate() {
      go.disabled = true; tell('Checking the password…', false);
      try { await vault.activate(code.value); } catch (error) { tell(error.message); code.focus(); }
      go.disabled = false;
    }
  }
  async function activated() {
    const box = el('details', 'fot-hymn-source'), machine = await FOTActivation.installation().catch(() => null);
    box.append(el('summary', '', 'This device is activated'), el('p', '', `Machine ID: ${machine?.id || '—'}`), el('p', '', vault.expires ? `The authorization ends on ${vault.expires}.` : 'The authorization has no end date.'),
      el('p', '', 'Clearing the data of this browser, another browser or another device needs a new password.'),
      button('Remove the activation from this device', async () => { if (confirm('Remove the activation? The Cebuano hymnal closes on this device. You need the password again to open it.')) try { await vault.forget(); } catch (error) { say(error.message); } }, 'btn'));
    if (open && FOTHymnalMemory.tab === 'ceb' && vault.unlocked) gate.replaceChildren(box);
  }

  function render() {
    mounted?.dispose(); mounted = null;
    const tab = FOTHymnalMemory.tab;
    for (const b of tabs.children) b.setAttribute('aria-selected', String(b.dataset.tab === tab));
    gate.replaceChildren(); stage.replaceChildren();
    if (tab === 'ceb' && !vault.unlocked) return void gatePanel();
    if (tab === 'ceb') activated();
    if (tab === 'all' && !vault.unlocked) gate.append(el('p', 'hint', 'To open the Cebuano hymns, choose Bisaya (Cebuano). It is done once.'));
    if (tab === 'mine' && !FOTMySongs.all().length) return void stage.append(el('p', '', 'Your own songs and hymns are kept here, in any language, apart from the official hymnals. They are free and need no password. Press Add Song and paste the words of a song.'), excel);
    mounted = FOTHymnalView.mount(stage, collections[tab](), { state: FOTHymnalMemory[tab], extra: excel, tools, noun: tab === 'mine' ? 'song' : 'hymn' });
  }
  for (const [key, label] of Object.entries(LABEL)) {
    const b = button(label, () => { FOTHymnalMemory.tab = key; say(''); render(); });
    b.dataset.tab = key; b.setAttribute('role', 'tab'); tabs.append(b);
  }

  const stopVault = vault.subscribe(reason => {
    if (reason === 'user') { FOTHymnalMemory.ceb = {}; FOTHymnalMemory.all = {}; } // no Cebuano words stay on the screen
    if (reason !== 'problem' || FOTHymnalMemory.tab === 'ceb') render();
    if (reason === 'user') say('The activation was removed from this device.');
  });
  // A change of My Songs keeps the reader where they are.
  const stopMine = FOTMySongs.subscribe(() => { if (/all|mine/.test(FOTHymnalMemory.tab)) render(); });
  render();
  vault.open(); FOTMySongs.load();
  return () => { open = false; stopVault(); stopMine(); mounted?.dispose(); page.remove(); };
}
