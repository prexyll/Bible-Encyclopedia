// Extras for lessons in the Why Baptist and Biblical Music groups: a drawing and links to related pages, found by title.
const LESSON_LINKS = (() => {
  const church = ['#/church-history', 'Church History'], compare = ['#/study/comparative', 'Comparative Religion and Doctrinal Studies'],
    baptist = ['lesson', 'What a Bible-Believing Baptist Church Stands For'], why = ['lesson', 'Why Baptist? When Did Baptists Begin?'],
    music = ['lesson', 'Music and Worship'], hymnal = ['#/hymnal', 'Foundation of Truth Hymnal'];
  return {
    'Why Baptist? When Did Baptists Begin?': [['#/study/story/baptist', 'The Trail of Blood: Baptist history'], ['#/study/story/smyth', 'Why John Smyth is not the founder of the Baptists'], church],
    'The BAPTISTS Acronym Explained': [why, baptist, church],
    'Why Biblical Doctrine Matters More Than a Church Name': [church, compare, baptist],
    'Why Does God Want His People to Sing?': [music, hymnal],
    'Why Use Hymns in Church?': [hymnal, music],
    'Biblical Rhythm, Beat and Musical Order': [music, ['lesson', 'Why Some Churches Do Not Use Drums']],
    'Why Some Churches Do Not Use Drums': [music, ['lesson', 'Biblical Rhythm, Beat and Musical Order']],
    'Why Some Churches Reject Contemporary Worship Songs': [music, hymnal],
    'The Difference Between Praise and Worship': [music, ['lesson', 'Outer Court, Holy Place and Most Holy Place']],
    'Should Christians Dance in Worship?': [music, ['lesson', 'The Difference Between Praise and Worship']],
    'Outer Court, Holy Place and Most Holy Place': [['lesson', 'The Difference Between Praise and Worship']],
  };
})();

// Floor plan of the tabernacle. East (the gate) is on the right, so north is at the top.
function tabernacleDiagram() {
  const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="var(--gold)" stroke-width="2"/>`,
    item = (x, y, w, h, n) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="var(--p2)" stroke="var(--ink)"/><text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle" font-weight="bold">${n}</text>`,
    label = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
  const names = ['Altar of burnt offering', 'Laver', 'Table of shewbread (north)', 'Lampstand (south)', 'Altar of incense', 'Ark of the covenant with the mercy seat'];
  return `<figure class="lpt tabernacle"><svg viewBox="0 0 640 340" width="100%" style="max-width:720px" role="img" aria-label="Floor plan of the tabernacle: the outer court, the holy place and the most holy place" fill="var(--ink)" font-size="15">
    ${box(20, 30, 600, 270)}<line x1="620" y1="125" x2="620" y2="205" stroke="var(--bg)" stroke-width="6"/>${label(590, 115, 'Gate')}${label(320, 22, 'North')}${label(320, 322, 'South')}${label(600, 322, 'East →')}
    ${box(50, 100, 290, 130)}<line x1="150" y1="100" x2="150" y2="230" stroke="var(--gold)" stroke-width="5" stroke-dasharray="7 5"/>
    ${label(100, 92, 'Most Holy Place')}${label(245, 92, 'Holy Place')}${label(150, 250, 'The veil')}${label(470, 62, 'Outer Court')}
    ${item(470, 140, 56, 50, 1)}${item(390, 148, 34, 34, 2)}${item(220, 112, 50, 26, 3)}${item(220, 192, 50, 26, 4)}${item(165, 152, 28, 26, 5)}${item(78, 148, 44, 34, 6)}
  </svg><figcaption><ol>${names.map(n => `<li>${n}</li>`).join('')}</ol><p class="hint">A simple plan, not to scale. The court was 100 by 50 cubits (Exodus 27:18).</p></figcaption></figure>`;
}

function lessonExtra(l) {
  const links = (Object.hasOwn(LESSON_LINKS, l[1]) ? LESSON_LINKS[l[1]] : null);
  if (!links) return '';
  const rows = links.map(([to, name]) => {
    if (to !== 'lesson') return { href: to, label: name };
    const found = LESSONS.find(x => x[1] === name);
    return found && { href: '#/study/lesson/' + found[0], label: name };
  }).filter(Boolean);
  return (l[1].startsWith('Outer Court') ? '<h2>The tabernacle plan</h2>' + tabernacleDiagram() : '') +
    `<h2>Related study</h2><p class="row">${rows.map(x => `<a class="chip" href="${x.href}">${esc(x.label)}</a>`).join(' ')}</p>`;
}
