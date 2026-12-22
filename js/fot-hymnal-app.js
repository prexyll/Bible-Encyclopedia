// Hymnal page: English and Cebuano collections. Cebuano words are decrypted only in memory,
// after the owner unlocks them (FOTHymnVault). Nothing is uploaded or stored.
const FOTHymnalMemory = { tab: 'en', en: {}, ceb: {} };

function viewFOTHymnal(target) {
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const button = (text, action, cls) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = action; return b; };
  loadStyle('fot-hymnal');
  const page = el('div', 'page fot-hymnal');
  const tabs = el('div', 'fot-hymn-tabs'); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Hymn collection');
  const lockBar = el('div', 'fot-hymn-lock');
  const status = el('p', 'fot-hymn-status'); status.setAttribute('role', 'status');
  const stage = el('div');
  const manual = el('a', '', 'Create a hymn or import hymn JSON in the Presentation Control Center'); manual.href = '#/control';
  page.append(el('h1', '', 'Hymnal'), el('p', 'hint', 'Hymns are shown in their original language and are never translated.'), tabs, lockBar, status, stage, manual);
  target.replaceChildren(page);

  const english = FOTHymnal.normalize(typeof FOT_ENGLISH_HYMNS !== 'undefined' ? FOT_ENGLISH_HYMNS : []);
  const vault = FOTHymnVault;
  const privateRecords = () => vault.records().map(r => ({
    language: 'ceb', number: String(r.number), title: r.title,
    lines: FOTContent.privateHymn(r).parts.map(p => ({ label: p.label, kind: p.kind, text: p.text })),
  }));
  let mounted = null, privatePresentation = false, disposed = false, launchRevision = 0;
  const say = text => { status.textContent = text || ''; };

  function launch(deck, isPrivate) {
    if (typeof Presentation === 'undefined') return say('Presentation is unavailable.');
    const attempt = ++launchRevision;
    privatePresentation = isPrivate;
    Promise.resolve(Presentation.presentDeck(deck)).then(ok => {
      if (attempt !== launchRevision || disposed) { if (ok) Presentation.close(); return; }
      if (!ok) { privatePresentation = false; say('Full-screen presenting needs a desktop browser. On a phone, use the Presentation Control Center.'); }
    }).catch(() => { if (attempt === launchRevision) { privatePresentation = false; say('Could not start the presentation.'); } });
  }
  function present(hymn) {
    if (hymn.language !== 'ceb') {
      const deck = FOTHymnSlides.build(hymn);
      return deck ? launch(deck, false) : say('This hymn has no presentable words.');
    }
    const deck = FOTPrivateHymnSlides.build(vault.find(hymn.number));
    if (!deck) return say('No unlocked hymn text available.');
    deck.onLock = () => vault.lock('user');
    say(deck.performanceNotes?.length ? 'Performance instruction(s) in this hymn: ' + deck.performanceNotes.map(n => n.instruction).join('; ') + '. Review before presenting.' : '');
    launch(deck, true);
  }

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
    lockBar.append(el('p', '', 'The Cebuano hymn words are private. Enter your password to open them for this session. You can use the published encrypted package or choose your own encrypted file. No password is uploaded.'), file, password, unlock);
  }

  function render() {
    mounted?.dispose(); mounted = null;
    const tab = FOTHymnalMemory.tab;
    for (const b of tabs.children) b.setAttribute('aria-selected', String(b.dataset.tab === tab));
    lockBar.replaceChildren(); lockBar.hidden = tab !== 'ceb';
    if (tab === 'ceb' && !vault.unlocked) return unlockPanel();
    if (tab === 'ceb') lockBar.append(button('Lock Cebuano', () => vault.lock('user'), 'btn'));
    mounted = FOTHymnalView.mount(stage, tab === 'en' ? english : privateRecords(), { state: FOTHymnalMemory[tab], present });
  }
  for (const [key, label] of [['en', 'English'], ['ceb', 'Cebuano / Bisaya']]) {
    const b = button(label, () => { FOTHymnalMemory.tab = key; say(''); render(); });
    b.dataset.tab = key; b.setAttribute('role', 'tab'); tabs.append(b);
  }

  const stop = vault.subscribe(reason => {
    if (reason !== 'unlock') {
      // Locking removes private words from the screen and from any running presentation.
      ++launchRevision;
      if (privatePresentation && typeof Presentation !== 'undefined') Presentation.close();
      privatePresentation = false;
      FOTHymnalMemory.ceb = {};
    }
    render();
    say(reason === 'unlock' ? '254 Cebuano hymns unlocked for this session.' : reason === 'hidden' ? 'Cebuano hymns locked when this tab was hidden.' : 'Cebuano hymns locked.');
  });
  render();
  return () => { vault.lock('leave'); disposed = true; ++launchRevision; stop(); mounted?.dispose(); page.remove(); };
}
