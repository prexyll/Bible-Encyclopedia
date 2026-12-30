// Lessons 103 and up. Loaded after the first page: adds data/curriculum-lessons.js to the lesson list,
// then gives lessons related links, the tabernacle plan and the Satan timeline. Lessons are found by title.
Object.assign(LESSON_TOPICS, CURRICULUM_TOPICS);
LESSONS.push(...CURRICULUM);
lessonRefs.push(...CURRICULUM.map(l => ({ l, refs: l[6].map(parseRef).filter(Boolean) })));
for (const l of CURRICULUM) for (const book of l[5]) (BOOKLESSONS[book] ||= []).push([l[0], l[1], l[6].filter(r => r.startsWith(book + ' ')).length]); // the same shape as in data/lessons.js
const LESSON_LINKS = (() => {
  const L = title => ['lesson', title], theo = (n, name) => ['#/study/theo/' + n, 'Theology: ' + name],
    study = (slug, name) => ['#/study/comparative/' + slug, name],
    share = ['#/study/lesson/five-things-to-know-to-be-saved', 'How to Share the Gospel'],
    r1 = L('Why God Commands Us to Rightly Divide His Word'), r2 = L('How to Study the Bible by Rightly Dividing'), r3 = L('How to Teach the Bible by Rightly Dividing'),
    r4 = L('Why Satan Opposes the Right Understanding of Scripture'), r5 = L('False Churches and Doctrinal Confusion'),
    satan = L('Satan: His Origin, Work and Final Judgment'), babies = L('Where Do Babies Go When They Die?'), sleep = L('Refuting Soul Sleep'),
    c1 = L('Augustine, John Calvin and Reformed Theology'), c2 = L('TULIP: The Five Points Examined'), c3 = L('Election, Foreknowledge and Human Responsibility'), c4 = L('Calvinism, Evangelism and the Gospel Invitation'),
    g1 = L('Are Apostolic Sign Miracles for Today?'), g2 = L('Biblical Speaking in Tongues'), sound = L('Biblical Synthesis: How to Recognize Sound Doctrine and False Teaching');
  const church = ['#/church-history', 'Church History'], compare = ['#/study/comparative', 'Comparative Religion and Doctrinal Studies'],
    baptist = ['lesson', 'What a Bible-Believing Baptist Church Stands For'], why = ['lesson', 'Why Baptist? When Did Baptists Begin?'],
    music = ['lesson', 'Music and Worship'], hymnal = ['#/hymnal', 'Foundation of Truth Hymnal'];
  return {
    [r1[1]]: [r2, r3, theo(12, 'Principles of Biblical Interpretation'), sound],
    [r2[1]]: [r1, r3, L('The Seven Dispensations'), theo(226, 'Israel and the Church'), theo(247, 'Reading and Studying the Bible'), ['#/dispensations', 'Dispensations chart']],
    [r3[1]]: [r1, r2, share],
    [r4[1]]: [satan, L('How Satan Attacks'), theo(177, 'Satan as the Deceiver'), r5],
    [r5[1]]: [L('Beware of False Churches'), compare, theo(282, 'Recognizing False Teachers'), sound],
    [satan[1]]: [L('How Satan Attacks'), L('Angels'), theo(170, 'The Origin of Satan'), theo(180, 'The Final Judgment of Satan'), theo(182, 'The Origin of Demons'), ['#/end', 'End Times chart'], r4],
    'Where Did Cain Get His Wife?': [r2, ['#/time', 'Timeline']],
    [babies[1]]: [sleep, L('What Happens at Death'), theo(89, 'Original Sin'), share],
    [sleep[1]]: [L('What Happens at Death'), theo(193, 'The Intermediate State'), study('seventh-day-adventist', 'Comparative study: Seventh-day Adventism'), study('jehovahs-witnesses', 'Comparative study: Jehovah\'s Witnesses'), babies],
    [c1[1]]: [c2, c3, c4, L('Calvinism and the Bible'), compare],
    [c2[1]]: [c1, c3, c4, theo(121, 'Eternal Security of the Believer'), theo(267, 'Christian Perseverance'), compare],
    [c3[1]]: [c1, c2, c4, theo(116, 'Election and Predestination'), theo(22, 'The Sovereignty of God'), compare],
    [c4[1]]: [c1, c2, c3, share, theo(109, 'Atonement'), L('Taking the Gospel to the World'), compare],
    [g1[1]]: [g2, theo(67, 'The Gifts of the Holy Spirit'), study('pentecostal-charismatic', 'Comparative study: Pentecostal and Charismatic teaching')],
    [g2[1]]: [g1, L('The Gift of Tongues in the Bible'), study('pentecostal-charismatic', 'Comparative study: Pentecostal and Charismatic teaching')],
    [sound[1]]: [r1, r5, share, compare, theo(284, 'Testing Every Doctrine by Scripture')],
    'The Seven Dispensations': [r2],
    'How Satan Attacks': [satan, r4],
    Angels: [satan],
    'Beware of False Churches': [r5, sound],
    'What Happens at Death': [sleep, babies],
    'The Gift of Tongues in the Bible': [g2, g1],
    'Calvinism and the Bible': [c1, c2, c3, c4],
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

// The ten steps of the Satan study. No step has a date of its own: the bars it opens on the main timeline already existed.
const SATAN_STEPS = [
  ['past', 'Angels are created', 'Colossians 1:16; Job 38:4-7', 'ev:creation'],
  ['past', 'His original condition', 'Genesis 1:31; Ezekiel 28:15', 'st:Satan falls (undated)'],
  ['past', 'Pride and rebellion', '1 Timothy 3:6; Jude 1:6', 'st:Satan falls (undated)'],
  ['past', 'The serpent in Eden', 'Genesis 3:1-5; Revelation 12:9', 'ev:fall'],
  ['past', 'In Old Testament history', '1 Chronicles 21:1; Job 1:6-12; Zechariah 3:1-2', 'st:Adversary: David · Joshua · temptation of Jesus'],
  ['past', 'Opposition to Christ, and His victory', 'Matthew 4:1-11; Luke 10:18; Colossians 2:15', 'ev:cross'],
  ['present', 'His present work', '1 Peter 5:8-9; 2 Corinthians 4:3-4; Ephesians 6:11-12', 'st:Defeated at Cross · roaring lion · god of this world'],
  ['future', 'Cast down to the earth', 'Revelation 12:7-12', 'st:Dragon cast down → bound 1,000y → lake of fire'],
  ['future', 'Bound during the Millennium', 'Revelation 20:1-3', 'st:Dragon cast down → bound 1,000y → lake of fire'],
  ['future', 'Last rebellion and final judgment', 'Revelation 20:7-10; Matthew 25:41', 'st:Dragon cast down → bound 1,000y → lake of fire'],
];
function satanTimeline() {
  const when = { past: 'Past', present: 'Present', future: 'Future' };
  const target = to => to.startsWith('st:') ? 'st:' + STREAMS.findIndex(s => s[3] === to.slice(3)) : to;
  return `<section class="satan-timeline"><h2>Timeline of the ten steps</h2><p class="hint">Past, present and future in the dispensational premillennial order. Scripture gives no date for most of these, so none is added. Demons and fallen angels are not Satan himself.</p>
    <div class="row" role="group" aria-label="Show">${[['all', 'All'], ...Object.entries(when)].map(([k, n]) => `<button class="chip" data-satan="${k}" aria-pressed="${k === 'all'}">${n}</button>`).join(' ')}</div>
    <ol>${SATAN_STEPS.map(([w, title, refs, to]) => `<li data-when="${w}"><b>${title}</b> <small>${when[w]}</small><br>${refLinks(refs)} <a class="chip" href="#/time" data-tl="${target(to)}">Show on the timeline</a></li>`).join('')}</ol></section>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-satan]'), a = e.target.closest('[data-tl]');
  if (a) TL.goto = a.dataset.tl;
  if (!b) return;
  const box = b.closest('.satan-timeline');
  for (const x of box.querySelectorAll('[data-satan]')) x.setAttribute('aria-pressed', x === b);
  for (const li of box.querySelectorAll('li')) li.hidden = b.dataset.satan !== 'all' && li.dataset.when !== b.dataset.satan;
});

function lessonExtra(l) {
  const links = (Object.hasOwn(LESSON_LINKS, l[1]) ? LESSON_LINKS[l[1]] : null);
  if (!links) return '';
  const rows = links.map(([to, name]) => {
    if (to !== 'lesson') return { href: to, label: name };
    const found = LESSONS.find(x => x[1] === name);
    return found && { href: '#/study/lesson/' + found[0], label: name };
  }).filter(Boolean);
  return (l[1].startsWith('Satan:') ? satanTimeline() : '') + (l[1].startsWith('Outer Court') ? '<h2>The tabernacle plan</h2>' + tabernacleDiagram() : '') +
    `<h2>Related study</h2><div class="row">${rows.map(x => `<a class="chip" href="${x.href}">${esc(x.label)}</a>`).join(' ')}</div>`;
}
