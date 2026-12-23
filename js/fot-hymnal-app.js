// Hymnal page: English and Cebuano collections. Cebuano words are decrypted only in memory,
// after the owner unlocks them (FOTHymnVault). Nothing is uploaded or stored.
// This page is for reading and searching; hymns are presented from the Presentation Control Center.
const FOTHymnalMemory = { tab: 'all', all: {}, en: {}, ceb: {} };

function viewFOTHymnal(target) {
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const button = (text, action, cls) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = action; return b; };
  loadStyle('fot-hymnal');
  const page = el('div', 'page fot-hymnal');
  const tabs = el('div', 'fot-hymn-tabs'); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Hymn collection');
  const lockBar = el('div', 'fot-hymn-lock');
  const status = el('p', 'fot-hymn-status'); status.setAttribute('role', 'status');
  const stage = el('div');
  const manual = el('a', '', 'To project a hymn, or create one by hand, open Presentation → Content Library → Hymnal'); manual.href = '#/control';
  page.append(el('h1', '', 'Hymnal'), el('p', 'hint', 'Hymns are shown in their original language and are never translated.'), tabs, lockBar, status, stage, manual);
  target.replaceChildren(page);

  const english = FOTHymnal.normalize(typeof FOT_ENGLISH_HYMNS !== 'undefined' ? FOT_ENGLISH_HYMNS : []);
  const vault = FOTHymnVault;
  const listed = (language, r) => ({
    language, number: String(r.number), title: r.title, author: r.author || '', category: r.category || '',
    lines: FOTContent.privateHymn(r).parts.map(p => ({ label: p.label, kind: p.kind, text: p.text })),
  });
  const collections = {
    en: () => [...english, ...vault.added('en').map(r => listed('en', r))],
    ceb: () => vault.records().map(r => listed('ceb', r)),
  };
  collections.all = () => [...collections.en(), ...collections.ceb()];
  let mounted = null;
  const say = text => { status.textContent = text || ''; };
  const excel = FOTHymnSheet.mount(page, { say });

  function unlockPanel() {
    const file = el('input'); file.type = 'file'; file.accept = '.json,application/json'; file.setAttribute('aria-label', 'Choose encrypted Cebuano hymnal');
    const password = el('input'); password.type = 'password'; password.autocomplete = 'off'; password.placeholder = 'Hymnal password'; password.setAttribute('aria-label', 'Cebuano hymnal password');
    const unlock = button('Unlock Cebuano', async () => {
      const secret = password.value; password.value = '';
      unlock.disabled = true; say('Unlocking…');
      try { await vault.unlock(file.files[0], secret); }
      catch (error) { say('Unlock failed: ' + error.message); }
      unlock.disabled = false;
    }, 'btn');
    password.onkeydown = e => { if (e.key === 'Enter') unlock.click(); };
    lockBar.append(el('p', '', 'The Cebuano hymn words are private. Enter your password to open them until you close or reload the app. You can use the published encrypted package or choose your own encrypted file. No password is uploaded.'), file, password, unlock);
  }

  function render() {
    mounted?.dispose(); mounted = null;
    const tab = FOTHymnalMemory.tab;
    for (const b of tabs.children) b.setAttribute('aria-selected', String(b.dataset.tab === tab));
    lockBar.replaceChildren();
    if (tab === 'ceb' && !vault.unlocked) unlockPanel();
    else if (tab === 'all' && !vault.records().length) lockBar.append(el('p', '', 'Only English is listed. Choose Cebuano / Bisaya to unlock the Cebuano hymns.'));
    if (vault.holding) lockBar.append(button('Lock / Clear Imported Hymns', () => vault.lock('user'), 'btn'));
    lockBar.hidden = !lockBar.childNodes.length;
    if (tab !== 'ceb' || vault.records().length) mounted = FOTHymnalView.mount(stage, collections[tab](), { state: FOTHymnalMemory[tab], extra: excel });
    else { lockBar.append(excel); lockBar.hidden = false; } // still reachable while Cebuano is locked
  }
  for (const [key, label] of [['all', 'All Hymns'], ['en', 'English'], ['ceb', 'Cebuano / Bisaya']]) {
    const b = button(label, () => { FOTHymnalMemory.tab = key; say(''); render(); });
    b.dataset.tab = key; b.setAttribute('role', 'tab'); tabs.append(b);
  }

  const stop = vault.subscribe(reason => {
    const locked = reason === 'user' || reason === 'leave';
    // Locking removes private words from the screen.
    if (locked) { FOTHymnalMemory.ceb = {}; FOTHymnalMemory.all = {}; }
    render();
    say(locked ? 'Imported hymns locked and cleared.' : reason === 'unlock' ? '254 Cebuano hymns unlocked. Presentation can use them now.' : 'Hymns imported. Presentation can use them now.');
  });
  render();
  return () => { stop(); mounted?.dispose(); page.remove(); };
}
