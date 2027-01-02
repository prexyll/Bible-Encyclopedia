// Signing in, the menu and the colours.
(() => {
  const { h, $, $$, api, session, setToken, pages, open, say, field } = Panel;
  const MENU = [['lessons', 'Lessons'], ['hymns', 'English hymns'], ['cebuano', 'Cebuano hymnal'], ['activations', 'Activations'], ['publish', 'Publish'], ['history', 'History'], ['backup', 'Backup'], ['settings', 'Settings']];
  // The password is kept in the memory of this page only, to open the key vault without asking twice. A reload forgets it.
  Panel.password = '';

  function door(title, text, fields, ok, go) {
    $('#bar').hidden = true; document.body.dataset.page = 'door';
    const wrong = h('p.wrong', { role: 'alert', hidden: true }), button = h('button.btn.main', { type: 'submit' }, ok);
    const form = h('form.viewbox', { onsubmit: async e => {
      e.preventDefault(); wrong.hidden = true; button.disabled = true;
      try { await go(); } catch (error) { wrong.textContent = error.message; wrong.hidden = false; }
      button.disabled = false;
    } }, h('img', { src: '/fot/icons/icon-192.png', alt: '', width: 64, height: 64 }), h('h1', title), ...text.map(x => h('p', x)), ...fields, wrong, button);
    $('#main').replaceChildren(h('div.door', form)); document.title = title + ' · Foundation of Truth';
    $('input', form).focus();
  }
  const box = (name, more = {}) => h('input', { type: 'password', autocomplete: name, required: true, ...more });
  async function inside(token, password) {
    setToken(token); Panel.password = password;
    $('#bar').hidden = false;
    if (location.hash.startsWith('#setup=')) history.replaceState(null, '', '/');
    await open();
  }

  function signIn() {
    const password = box('current-password');
    door('Administrator', ['This panel works only on this computer.'], [field('Administrator password', password)], 'Sign in', async () => {
      const { token } = await api('login', { password: password.value }); await inside(token, password.value);
    });
  }
  function setUp(key) {
    const one = box('new-password', { minLength: 10 }), two = box('new-password');
    door('Choose your administrator password', ['You will type it each time you open this panel. It also locks the keys of the Cebuano hymnal, so nobody can bring it back when it is lost: write it down and keep it in a safe place.',
      'Do not use the password of the old hymnal file.'], [field('New password', one, 'At least 10 letters. Four or five unrelated words are good.'), field('The same password again', two)], 'Start', async () => {
      if (one.value !== two.value) throw Error('The two passwords are not the same.');
      const { token } = await api('setup', { setup: key, password: one.value }); await inside(token, one.value);
      if ((await api('status')).master.state !== 'none') return say('The new password is in use.'); // the database stays connected
      say('Welcome. Choose your SQLite master in Settings. The panel remembers it.', true); location.hash = '#/settings';
    });
  }
  Panel.signIn = () => { Panel.password = ''; Panel.lockVault?.(); signIn(); };

  $('#menu').append(...MENU.map(([id, name]) => h('a', { href: '#/' + id }, name)));
  $('#theme').append(...Object.entries(THEMES).map(([id, t]) => h('option', { value: id }, t.name)));
  $('#theme').value = savedTheme(); $('#theme').onchange = e => applyTheme(e.target.value, true);
  $('#leave').onclick = async () => { await api('logout').catch(() => {}); setToken(''); location.hash = '#/'; Panel.signIn(); };
  addEventListener('hashchange', () => { if (Panel.signedIn) open(); });

  (async () => {
    const now = await session();
    if (now.setup) return setUp(new URLSearchParams(location.hash.slice(1)).get('setup') || '');
    if (!now.signedIn) return signIn();
    await inside(now.token, '');
  })().catch(error => { $('#main').replaceChildren(h('div.page', h('h1', 'The panel does not answer'), h('p', error.message))); });
})();
