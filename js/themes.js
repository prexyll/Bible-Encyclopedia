// Colour settings only. Classic Dark is the default; Olive & Parchment remains selectable.
const THEMES = {
  classic: { name: 'Classic Dark', scheme: 'dark', primary: '#1e2417', bg: '#1e2417', accent: '#d9b85c', panel: '#2a3120', p2: '#353e29', ink: '#f6efdb', mut: '#c9c2a8', gold: '#d9b85c', olive: '#8a9a5b', red: '#e08a7c', line: '#55603f' },
  olive: { name: 'Olive & Parchment', scheme: 'light', primary: '#344536', bg: '#F8F5ED', accent: '#B49A62', panel: '#efebdf', p2: '#e5dfcd', ink: '#263328', mut: '#53604e', gold: '#705b2c', olive: '#4d603d', red: '#9b3b30', line: '#a6ac98' },
  navy: { name: 'Navy & Antique Gold', scheme: 'light', primary: '#182B49', bg: '#F7F5EF', accent: '#BFA15D', panel: '#eeece3', p2: '#e1e4e8', ink: '#182B49', mut: '#49576a', gold: '#725a22', olive: '#4a6239', red: '#983c38', line: '#a4acb7' },
  burgundy: { name: 'Burgundy & Ivory', scheme: 'light', primary: '#632D36', bg: '#FBF7EE', accent: '#B99A64', panel: '#f1e8df', p2: '#e9dbd8', ink: '#632D36', mut: '#72535a', gold: '#70572a', olive: '#4b623c', red: '#9b303c', line: '#b49c9e' },
  white: { name: 'Clean White', scheme: 'light', primary: '#FFFFFF', bg: '#F5F6F7', accent: '#64748B', panel: '#f8fafc', p2: '#e2e8f0', ink: '#1e293b', mut: '#475569', gold: '#475569', olive: '#456335', red: '#a33333', line: '#94a3b8' }
};
// Prophecy lines: the same six categories in every theme. Dark themes keep the original colours; light themes use a
// deeper shade of the same hue, so each line, dot, arrow and name stays clear (tests/prophecy-lines.test.mjs checks the contrast).
const PROPHECY_LINES = {
  dark: { 'pr-messiah': '#f4dd94', 'pr-nations': '#e88a35', 'pr-daniel': '#7fb3d0', 'pr-church': '#b6cf86', 'pr-revelation': '#e08a7c', 'pr-end': '#c9a4dc', 'pr-given': '#f6efdb', 'pr-lesson': '#8c9672', 'pr-hole': '#232a1a', 'pr-read': '#ffffff', 'pr-heaven': '#f4dd94', 'pr-river': '#7fb3d0', 'pr-trib': '#e08a7c', 'pr-line': .65, 'pr-tail': .38, 'pr-dim': .28 },
  light: { 'pr-messiah': '#7a5900', 'pr-nations': '#a84400', 'pr-daniel': '#1c628c', 'pr-church': '#446b1a', 'pr-revelation': '#b02f2f', 'pr-end': '#75409a', 'pr-given': '#263328', 'pr-lesson': '#5c6644', 'pr-hole': '#fffdf6', 'pr-read': '#263328', 'pr-heaven': '#5a4000', 'pr-river': '#14496a', 'pr-trib': '#8a1f1f', 'pr-line': .9, 'pr-tail': .7, 'pr-dim': .45 }
};
for (const theme of Object.values(THEMES)) Object.assign(theme, PROPHECY_LINES[theme.scheme]);
// Install the five token sets once. A theme change then updates one root attribute,
// avoiding repeated inline-style writes and preserving unrelated root styles.
const THEME_RULES = Object.entries(THEMES).map(([id,theme]) =>
  ':root[data-theme="'+id+'"]{' + Object.entries(theme).filter(([key])=>key!=='name'&&key!=='scheme').map(([key,value])=>'--'+key+':'+value).join(';')+';color-scheme:'+theme.scheme+'}'
).join('\n');
let themeSheetReady = false;
if(document.head && document.createElement) {
  const sheet=document.createElement('style');sheet.id='be-theme-tokens';sheet.textContent=THEME_RULES;
  document.head.append(sheet);themeSheetReady=true;
}
function savedTheme() {
  try { const id = localStorage.getItem('be-theme'); return Object.hasOwn(THEMES, id) ? id : 'classic'; } catch { return 'classic'; }
}
function applyTheme(id, save = false) {
  if (!Object.hasOwn(THEMES, id)) id = 'classic';
  const theme = THEMES[id], root = document.documentElement;
  root.dataset.theme = id;
  if (!themeSheetReady) {
    for (const [key, value] of Object.entries(theme)) if (key !== 'name' && key !== 'scheme') root.style.setProperty('--' + key, value);
    root.style.colorScheme = theme.scheme;
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.bg);
  if (save) { try { localStorage.setItem('be-theme', id); } catch {} }
  document.querySelectorAll('[data-theme-choice]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.themeChoice === id)));
}
if (document.documentElement) applyTheme(savedTheme());
document.addEventListener('DOMContentLoaded', () => {
  const picker = document.getElementById('theme-picker'), toggle = document.getElementById('theme-toggle'), menu = document.getElementById('theme-menu');
  if (!menu) return; // the Administrator panel has a list of its own
  menu.innerHTML = Object.entries(THEMES).map(([id, theme]) => '<button type="button" class="rowb" data-theme-choice="' + id + '" aria-pressed="' + (id === savedTheme()) + '"><span aria-hidden="true" class="theme-swatch" style="background:' + theme.bg + ';border-color:' + theme.accent + ';color:' + (id === 'white' ? theme.ink : theme.primary) + '">●</span>' + theme.name + '</button>').join('');
  const close = () => { menu.hidden = true; toggle.setAttribute('aria-expanded', 'false'); };
  toggle.onclick = () => { menu.hidden = !menu.hidden; toggle.setAttribute('aria-expanded', String(!menu.hidden)); };
  menu.onclick = e => { const b = e.target.closest('[data-theme-choice]'); if (b) { applyTheme(b.dataset.themeChoice, true); close(); toggle.focus(); } };
  document.addEventListener('click', e => { if (!picker.contains(e.target)) close(); });
  picker.onkeydown = e => { if (e.key === 'Escape') { close(); toggle.focus(); } };
});
