// The Baptist trail chart: the groups that Baptist successionist writers trace from the first churches to today.
// Our own drawing from this app's events. The groups and their order follow J. M. Carroll (1931) and
// John T. Christian, A History of the Baptists (1922, public domain). Not a copy of Carroll's chart.
const CHRISTIAN_URL = n => `https://www.reformedreader.org/history/christian/ahob1/ahobc${String(n).padStart(2, '0')}.htm`;
const CHRISTIAN_CH = ['The New Testament Churches', 'The Ancient Churches', 'The Struggle Against Corruption', 'The Paulician and Bogomil Churches', 'The Albigensian, the Petrobrusian, the Henrician, the Arnoldist, and the Berengarian Churches', 'The Waldensian Churches', 'The Origin of the Anabaptist Churches', 'The Character of the Anabaptists', 'The Reformers Bear Witness of the Baptists', 'The Baptists in the Practice of Dipping', 'Other Baptist Churches in the Practice of Dipping', 'The Practice of Dipping in the Netherlands, Poland, Lithuania, and Transylvania', 'The Peasant Wars and the Kingdom of Münster', 'The British Baptist Churches', 'The Baptists in the Reformation Period in England', 'The Episode of John Smyth', 'Origin of the Particular Baptist Churches', 'A Great Debate on Baptism', 'The Rise and Progress of Baptist Institutions and Customs', 'The Achievements of the English Baptists', 'The Origin of the American Baptist Churches'];
// [name, about from, about to, where, what they stood for (our words), Christian chapters, events in db/history.csv, colour]
const TRAIL = [
  ['The first churches', 30, 313, 'Jerusalem, Antioch, Rome, Asia', 'Churches of saved and baptized believers, started by Christ and taught by the apostles. Rome hunted them for three hundred years.', [1, 2], ['pentecost', 'stephen', 'james', 'nero', 'polycarp', 'lyons', 'decius', 'diocletian'], '#f4dd94'],
  ['Montanists', 156, 600, 'Phrygia, North Africa', 'They called the churches back to holy living. Carroll and Christian count them as a witness; others point to their claims of new prophecy.', [3], ['montanus'], '#c9a4dc'],
  ['Novatians', 251, 600, 'Rome, Asia Minor, North Africa', 'They kept church membership pure after the persecutions and baptized again those who joined them from other churches.', [3], ['novatian'], '#b6cf86'],
  ['Donatists', 311, 700, 'North Africa', 'They would not accept leaders who gave up the Scriptures in the persecution, and they would not be ruled by the emperor.', [3], ['donatists'], '#7fb3d0'],
  ['Paulicians', 650, 1100, 'Armenia, Asia Minor', 'Bible readers who refused images and a state church. The empire killed many thousands of them.', [4], ['paulicians'], '#e88a35'],
  ['Bogomils', 950, 1450, 'Bulgaria, the Balkans', 'A dissenting movement in the Balkans, hunted by church and state. Their beliefs are debated.', [4], [], '#d9b24c'],
  ['Petrobrusians and Henricians', 1104, 1150, 'Southern France', 'Peter of Bruys and Henry of Lausanne preached against infant baptism and the mass. Peter was burned.', [5], ['petrobrus'], '#e08a7c'],
  ['Albigenses', 1150, 1250, 'Southern France', 'A large dissenting movement in Languedoc. A crusade and the Inquisition destroyed them. Some of their teaching is debated.', [5], ['albigenses', 'lateran4', 'montsegur'], '#c97a6a'],
  ['Waldenses', 1173, 1700, 'France, Italy, the Alps', 'Followers of Peter Waldo who preached the Bible in the common tongue. Hunted for five hundred years in the valleys of the Alps.', [6], ['waldo', 'verona1184', 'merindol', 'piedmont1655'], '#8fa79a'],
  ['Anabaptists', 1525, 1650, 'Switzerland, Germany, the Netherlands', 'They baptized believers only and separated church from state. Catholics and Protestants both put them to death.', [7, 8, 9, 10, 11, 12, 13], ['anabaptist', 'schleitheim', 'manz', 'hubmaier', 'speyer1529', 'willems'], '#a3c9e0'],
  ['English Baptists', 1609, 2026, 'Holland, England, Wales', 'General and Particular Baptists. They asked for freedom of conscience for all, and from them came the missionary movement.', [14, 15, 16, 17, 18, 19, 20], ['baptists', 'smyth1610', 'helwys', 'spilsbury', 'london1644', 'collins1691', 'carey', 'spurgeon1861'], '#f2a65a'],
  ['American Baptists', 1639, 2026, 'Rhode Island, New England, Virginia', 'Baptists who were fined, whipped and jailed for their faith, and who helped win religious liberty in America.', [21], ['providence', 'holmes'], '#e0bd58'],
];
const TRAIL_SEEN = ['martyr']; // events in these layers are drawn as a red drop

function viewTrail(el) {
  const ev = id => HISTORY.find(h => h.id === id), S = 1.38, L = 70, X = y => L + (y - 30) * S, W = X(2030) + 60, MID = 300;
  // lanes above and below the trail line, so that no two groups cover each other
  const lanes = [], put = TRAIL.map((g, i) => {
    const w = Math.max(X(g[2]) - X(g[1]), (g[0].length + 14) * 7.2), a = X(g[1]);
    let k = 0; while (lanes[k] != null && lanes[k] > a - 14) k++; lanes[k] = a + w; return { g, i, a, w, k };
  });
  const yOf = k => k % 2 ? MID + 60 + Math.floor(k / 2) * 52 : MID - 74 - Math.floor(k / 2) * 52, H = Math.max(...put.map(p => yOf(p.k))) + 120;
  const top = Math.min(...put.map(p => yOf(p.k))), sh = 24 - top; // no empty space above the top group
  const o = [`<defs><linearGradient id="riv" x1="0" x2="1"><stop offset="0" stop-color="#f4dd94"/><stop offset=".5" stop-color="#e88a35"/><stop offset="1" stop-color="#c43c2a"/></linearGradient></defs>`];
  // centuries
  for (let c = 100; c <= 2000; c += 100) o.push(`<line class="tcen" x1="${X(c)}" x2="${X(c)}" y1="0" y2="${H + sh - 30}"/><text class="tcent" x="${X(c) + 4}" y="${H + sh - 12}">AD ${c}</text>`);
  // the trail itself: one line of witness through the centuries (as these writers saw it)
  const pts = []; for (let y = 30; y <= 2026; y += 20) pts.push(`${X(y)},${MID + sh + Math.sin(y / 90) * 9}`);
  o.push(`<polyline class="river" points="${pts.join(' ')}"/><text class="rivt" x="${X(40)}" y="${MID + sh + 30}">${ceb('The trail of witnesses')} →</text>`);
  for (const { g, i, a, w, k } of put) {
    const y = yOf(k) + sh, b = X(g[2]), up = y < MID + sh, ry = MID + sh + Math.sin(g[1] / 90) * 9;
    o.push(`<path class="branch" d="M${a + 8},${ry} C${a + 8},${(ry + y + 15) / 2} ${a + 8},${(ry + y + 15) / 2} ${a + 8},${up ? y + 30 : y}" style="stroke:${g[7]}"/>`);
    o.push(`<g class="tgrp${b - a < w - 4 ? ' out' : ''}" data-g="${i}" tabindex="0" role="button" aria-label="${esc(g[0])}, about AD ${g[1]} to ${g[2] >= 2026 ? 'today' : 'AD ' + g[2]}"><rect class="tbar" x="${a}" y="${y}" width="${b - a}" height="30" rx="6" style="fill:${g[7]}"/><rect class="thit" x="${a}" y="${y}" width="${w}" height="30"/><text x="${a + 10}" y="${y + 20}"><tspan class="tn">${esc(g[0])}</tspan> <tspan class="ty">${g[1]}–${g[2] >= 2026 ? ceb('today') : g[2]}</tspan></text>`);
    for (const id of g[6]) { const e = ev(id); if (!e) continue; const x = X(e.year), red = TRAIL_SEEN.includes(e.layer) || /persecut|burned|drowned|whipped|death law|destroyed|killed|stoned/i.test(e.title);
      o.push(red ? `<path class="drop" d="M${x},${y + 31} c-5,7 -6,10 -6,13 a6,6 0 0 0 12,0 c0,-3 -1,-6 -6,-13z"><title>${esc(e.title)}, ${fy(e.year)}</title></path>` : `<circle class="tdot" cx="${x}" cy="${y + 36}" r="4"><title>${esc(e.title)}, ${fy(e.year)}</title></circle>`); }
    o.push('</g>');
  }
  el.innerHTML = `<div class="page wide trailp"><p class="crumbs"><a href="#/study/story/baptist">${ceb('The Trail of Blood: Baptist history')}</a> <span>›</span></p>
    <h1>${ceb('The Baptist trail chart')}</h1>
    <p class="lead">${ceb('The groups that Baptist history writers follow from the first churches to today. Tap a group to read about it.')}</p>
    <p class="hint"><b>${ceb('A view of history.')}</b> ${ceb('This is the Baptist succession view of J. M. Carroll (1931) and John T. Christian (1922). Most historians, and many Baptists, say that no record shows one unbroken chain of churches; some of these groups also held beliefs Baptists reject. The promise of Christ to keep His church (Matthew 16:18) does not depend on this chart.')}</p>
    <div class="tleg"><span><i class="lg drop"></i>${ceb('Persecuted or killed')}</span><span><i class="lg dot"></i>${ceb('Other event')}</span><span>${ceb('Drawn for this app from its own events; not a copy of any printed chart.')}</span></div>
    <div class="tscroll"><svg class="trailsvg" width="${W}" height="${H + sh}" viewBox="0 0 ${W} ${H + sh}">${o.join('')}</svg></div>
    <h2>${ceb('Read the history')}</h2><p>John T. Christian, <i>A History of the Baptists</i>, vol. 1 (1922). ${ceb('Public domain.')}</p>
    <ol class="tchs">${CHRISTIAN_CH.map((t, i) => `<li><a href="${CHRISTIAN_URL(i + 1)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ol></div>`;
  const open = i => {
    const g = TRAIL[i];
    $$('.tgrp', el).forEach((n, j) => n.classList.toggle('on', i === j));
    openPanel(`<h2>${esc(g[0])}</h2><p class="meta">${ceb('About')} AD ${g[1]} ${ceb('to')} ${g[2] >= 2026 ? ceb('today') : 'AD ' + g[2]} · ${esc(g[3])}</p><p>${esc(g[4])}</p>
      ${g[6].length ? `<h3>${ceb('On the timeline')}</h3>${g[6].map(ev).filter(Boolean).map(e => `<a class="rowb stack" href="#/study/story/baptist/${e.id}"><b>${esc(e.title)}</b><span>${fy(e.year)} · ${esc(e.text)}</span></a>`).join('')}` : ''}
      <h3>John T. Christian, <i>A History of the Baptists</i></h3>${g[5].map(n => `<a class="btn" href="${CHRISTIAN_URL(n)}" target="_blank" rel="noopener">${ceb('Chapter')} ${n}: ${esc(CHRISTIAN_CH[n - 1])}</a>`).join(' ')}
      <p class="hint">${ceb('A view of history: historians differ on how these groups are linked.')}</p>`);
  };
  el.onclick = e => { const g = e.target.closest('.tgrp'); if (g) open(+g.dataset.g); };
  el.onkeydown = e => { const g = e.target.closest('.tgrp'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(+g.dataset.g); } };
}
