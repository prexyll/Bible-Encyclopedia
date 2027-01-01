// The PROPOSED master chart (not part of the app). Layout after the owner's reference drawing; the 21 pictures are the
// app's own prophecy drawings. Run:  node docs/revelation-chronology/build.mjs
import fs from 'node:fs';
import { chromium, launchOptions, root, fileURL } from '../../tests/browser-support.mjs';
const here = root + '/docs/revelation-chronology';

const SEALS = [
  ['White horse', 'A rider with a bow and a crown goes out conquering.', 'Revelation 6:1-2'],
  ['Red horse: war', 'Peace is taken from the earth.', 'Revelation 6:3-4'],
  ['Black horse: famine', 'A measure of wheat for a penny.', 'Revelation 6:5-6'],
  ['Pale horse: death', 'Power over a fourth part of the earth, to kill.', 'Revelation 6:7-8'],
  ['Souls under the altar', 'Those slain for the word of God cry, How long?', 'Revelation 6:9-11'],
  ['Great earthquake', 'Sun black, moon as blood, stars fall. The great day of His wrath is come.', 'Revelation 6:12-17'],
  ['Silence in heaven', 'About half an hour. Seven trumpets are given to seven angels.', 'Revelation 8:1-2'],
];
const TRUMPETS = [
  ['Hail and fire', 'Mingled with blood. A third of the trees and all green grass burn.', 'Revelation 8:7'],
  ['A burning mountain', '"As it were a great mountain burning" falls into the sea. A third becomes blood; a third of sea life dies and of ships is destroyed.', 'Revelation 8:8-9'],
  ['Wormwood', 'A burning star makes a third of the rivers and springs bitter. Many die.', 'Revelation 8:10-11'],
  ['Lights darkened', 'A third of the sun, moon and stars. No light for a third of day and night.', 'Revelation 8:12'],
  ['Woe 1: locusts', 'From the bottomless pit. They torment those without God’s seal for five months. They may not kill.', 'Revelation 9:1-12'],
  ['Woe 2: horsemen', 'Four angels are loosed at the Euphrates. A third part of men is killed.', 'Revelation 9:13-19'],
  ['Woe 3: the kingdom', '"The kingdoms of this world are become the kingdoms of our Lord, and of his Christ."', 'Revelation 11:15-19'],
];
const VIALS = [
  ['Grievous sore', 'On those who have the mark of the beast and worship his image.', 'Revelation 16:2'],
  ['The sea', 'As the blood of a dead man. Every living soul in the sea dies.', 'Revelation 16:3'],
  ['Rivers and springs', 'They become blood, for the blood of saints and prophets was shed.', 'Revelation 16:4-7'],
  ['Scorching sun', 'Men are burned with great heat, and do not repent.', 'Revelation 16:8-9'],
  ['Darkness', 'Upon the seat of the beast and his kingdom.', 'Revelation 16:10-11'],
  ['Euphrates dried up', 'The way of the kings of the east. The gathering to Armageddon.', 'Revelation 16:12-16'],
  ['"It is done"', 'The greatest earthquake, and great hail.', 'Revelation 16:17-21'],
];

const browser = await chromium.launch(launchOptions), page = await browser.newPage({ viewport: { width: 1900, height: 1000 } });
await page.goto(fileURL(root) + '#/prophecy/seals'); await page.waitForFunction(() => document.querySelector('#draw svg'));
const svg = await page.evaluate(({ SEALS, TRUMPETS, VIALS }) => {
  const box = document.createElement('div'); box.style.cssText = 'position:absolute;left:0;top:0;width:800px'; document.body.append(box);
  const art = id => { box.innerHTML = Art.svg(SCENES[id]()); const s = box.querySelector('svg'), defs = s.querySelector('defs')?.outerHTML || '';
    return [...s.querySelectorAll('g.part')].map((g, i) => { const c = g.cloneNode(true); c.querySelectorAll('text').forEach(t => t.remove()); c.removeAttribute('class'); c.removeAttribute('style');
      let view = `${(9.6 + 112.6 * i).toFixed(1)} 232 106 208`; if (id === 'seals') { g.querySelectorAll('text').forEach(t => t.style.display = 'none'); const b = g.getBBox(); view = `${b.x - 6} ${b.y - 6} ${b.width + 12} ${b.height + 12}`; }
      return { view, body: defs + c.outerHTML }; }); };
  const pics = { seals: art('seals'), trumpets: art('trumpets'), vials: art('vials') }; box.remove();
  const o = [], W = 1900, ink = '#1c2436', soft = '#5a6478', SEAL = '#8a2f22', TRUMP = '#8a6410', VIAL = '#5b2a72';
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const t = (x, y, s, size = 16, fill = ink, extra = '') => o.push(`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${esc(s)}</text>`), mid = 'text-anchor="middle"', bold = 'font-weight="700"';
  const wrap = (x, y, s, chars, size, fill, extra, lh = size * 1.3) => { let line = '', n = 0; for (const w of s.split(' ')) { if ((line + ' ' + w).trim().length > chars) { t(x, y + n++ * lh, line, size, fill, extra); line = w; } else line = (line + ' ' + w).trim(); } t(x, y + n * lh, line, size, fill, extra); return y + (n + 1) * lh; };
  const x0 = 170, x1 = 1730, half = (x0 + x1) / 2, sw = (x1 - x0) / 7, tw = (x1 - half) / 7, base = 372;
  t(W / 2, 46, 'The Seven Years of Tribulation — Seals, Trumpets and Vials', 34, ink, `${mid} ${bold}`);
  t(W / 2, 76, 'PROPOSED for approval. The order inside each series is the Bible’s; where each series sits in the seven years is interpretation. No dates are set.', 17, soft, mid);
  // the Rapture, before the seven years
  o.push(`<path d="M${x0 - 74} ${base} V170 H${x0 - 92} L${x0 - 55} 108 L${x0 - 18} 170 H${x0 - 36} V${base} Z" fill="#fff4cf" stroke="${ink}" stroke-width="3"/>`);
  [...'RAPTURE'].forEach((c, i) => t(x0 - 55, 190 + i * 26, c, 22, ink, `${mid} ${bold}`));
  // the two halves
  for (const [a, b, s, fill] of [[x0, half, 'FIRST 3½ YEARS', '#eef2f8'], [half, x1, 'FINAL 3½ YEARS — the Great Tribulation (Matthew 24:21)', '#fbeeea']]) { o.push(`<rect x="${a}" y="106" width="${b - a}" height="36" fill="${fill}"/>`); t((a + b) / 2, 130, s, 19, ink, `${mid} ${bold}`); }
  o.push(`<line x1="${half}" x2="${half}" y1="142" y2="${base}" stroke="${ink}" stroke-width="2" stroke-dasharray="7 6"/>`);
  // seals: across the whole seven years
  SEALS.forEach(([name], i) => { const a = x0 + sw * i, c = a + sw / 2; o.push(`<path d="M${a} ${base} C${a + 22} ${base - 172} ${a + sw - 22} ${base - 172} ${a + sw} ${base}" fill="#fdf3ef" stroke="${SEAL}" stroke-width="3" stroke-dasharray="10 5"/>`); t(c, base - 66, String(i + 1), 44, SEAL, `${mid} ${bold}`); wrap(c, base - 38, name, 20, 14, ink, mid); });
  t(x1 + 14, base - 56, '← 7 SEALS', 22, SEAL, bold);
  o.push(`<line x1="${x0}" x2="${x1}" y1="${base}" y2="${base}" stroke="${ink}" stroke-width="4"/>`);
  // trumpets: the latter half, ending with the seventh seal
  TRUMPETS.forEach((_, i) => { const a = half + tw * i; o.push(`<path d="M${a} ${base} C${a + 10} ${base + 82} ${a + tw - 10} ${base + 82} ${a + tw} ${base}" fill="#fdf7e6" stroke="${TRUMP}" stroke-width="3" stroke-dasharray="10 5"/>`); t(a + tw / 2, base + 44, String(i + 1), 28, TRUMP, `${mid} ${bold}`); });
  o.push(`<line x1="${x0}" x2="${x1}" y1="${base}" y2="${base}" stroke="${ink}" stroke-width="4"/>`);
  t(x1 + 14, base + 34, '← 7 TRUMPETS', 19, TRUMP, bold);
  // vials: at the end, inside the seventh trumpet; shown enlarged
  const va = x1 - tw, vy = base + 128, vw = 74, vx = x1 - vw * 7;
  o.push(`<path d="M${va} ${base + 66} L${vx} ${vy - 14} H${x1} L${x1} ${base + 66}" fill="#f6effa" stroke="${VIAL}" stroke-width="2" stroke-dasharray="3 5"/>`);
  VIALS.forEach((_, i) => { const a = vx + vw * i; o.push(`<path d="M${a} ${vy} C${a + 6} ${vy + 50} ${a + vw - 6} ${vy + 50} ${a + vw} ${vy}" fill="#f1e6f7" stroke="${VIAL}" stroke-width="3" stroke-dasharray="7 4"/>`); t(a + vw / 2, vy + 27, String(i + 1), 21, VIAL, `${mid} ${bold}`); });
  o.push(`<line x1="${vx}" x2="${x1}" y1="${vy}" y2="${vy}" stroke="${VIAL}" stroke-width="3"/>`);
  t(x1 + 14, vy + 22, '← 7 VIALS', 22, VIAL, bold); t(x1 + 14, vy + 42, '(enlarged)', 14, soft);
  // fixed points
  const mark = (x, y, lines, anchor = mid) => { o.push(`<circle cx="${x}" cy="${base}" r="7" fill="#fff" stroke="${ink}" stroke-width="3"/><line x1="${x}" x2="${x}" y1="${base + 8}" y2="${y - 18}" stroke="${ink}" stroke-width="1.5"/>`); lines.forEach((l, i) => t(x, y + i * 19, l, i ? 13.5 : 15, i ? soft : ink, `${anchor} ${i ? '' : bold}`)); };
  mark(x0, 430, ['The covenant for one week', 'Daniel 9:27'], 'text-anchor="start"');
  mark(half - 250, 452, ['144,000 sealed', 'before sea and trees are hurt', 'Revelation 7:1-8']);
  mark(half, 522, ['The middle: abomination of desolation', 'Daniel 9:27; Matthew 24:15']);
  o.push(`<circle cx="${x1}" cy="${base}" r="9" fill="${ink}"/>`); t(x1 + 14, base + 5, 'Christ returns', 17, ink, bold); t(x1 + 14, base - 22, 'Revelation 19:11-16', 13, soft);
  // the seven-year brace
  o.push(`<path d="M${x0} 556 q0 30 40 30 H${half - 40} q40 0 40 24 q0 -24 40 -24 H${x1 - 40} q40 0 40 -30" fill="none" stroke="${ink}" stroke-width="3"/>`); t(half, 642, '7 YEARS', 28, ink, `${mid} ${bold}`);
  // 21 cards
  const cw = 260, cx = i => 30 + i * (cw + 3.5);
  let top = 668;
  for (const [title, where, list, key, col] of [['The Seven Seals', 'Revelation 6 – 8:1. Across the seven years (interpretation).', SEALS, 'seals', SEAL], ['The Seven Trumpets', 'Revelation 8:6 – 11:19. The final half, ending with the seventh seal (interpretation).', TRUMPETS, 'trumpets', TRUMP], ['The Seven Vials (Bowls)', 'Revelation 15 – 16. The “last plagues” (15:1), at the end, within the seventh trumpet (interpretation).', VIALS, 'vials', VIAL]]) {
    t(30, top + 26, title, 25, col, bold); t(400, top + 25, where, 16, soft);
    list.forEach(([name, what, ref], i) => { const x = cx(i), y = top + 40, p = pics[key][i];
      o.push(`<rect x="${x}" y="${y}" width="${cw}" height="330" rx="12" fill="#fff" stroke="${col}" stroke-width="2"/><circle cx="${x + 24}" cy="${y + 24}" r="17" fill="${col}"/>`); t(x + 24, y + 31, String(i + 1), 20, '#fff', `${mid} ${bold}`);
      o.push(`<rect x="${x + 50}" y="${y + 8}" width="${cw - 62}" height="150" rx="8" fill="#c9d3e4"/>`);
      o.push(`<svg x="${x + 50}" y="${y + 8}" width="${cw - 62}" height="150" viewBox="${p.view}" preserveAspectRatio="xMidYMid meet">${p.body}</svg>`);
      t(x + cw / 2, y + 185, name, 18, ink, `${mid} ${bold}`); wrap(x + cw / 2, y + 210, what, 31, 15, ink, mid); t(x + cw / 2, y + 316, ref, 15, col, `${mid} ${bold}`); });
    top += 392;
  }
  // what is stated and what is read into it
  const note = (x, title, lines) => { t(x, top + 30, title, 20, ink, bold); let y = top + 58; for (const l of lines) y = wrap(x, y, '• ' + l, 66, 15.5, ink, '') + 5; return y; };
  const a = note(30, 'What the Bible states', ['Each series is numbered and comes in its own order.', 'One week with a break in the middle (Daniel 9:27); 1,260 days and 42 months (Revelation 11:2-3; 13:5).', 'The seventh seal is opened, then seven angels are given trumpets (Revelation 8:1-2), and they sound (8:6).', 'Nothing may hurt sea or trees until God’s servants are sealed (7:3).', 'The vials are the seven last plagues (15:1). Locusts torment five months (9:5).']);
  const b = note(660, 'What this chart interprets', ['The Rapture before the seven years (1 Thessalonians 5:9; Revelation 3:10).', 'The seals spread over all seven years.', 'The trumpets begin at the middle and end with the seventh seal.', 'The vials come at the end, within the seventh trumpet (compare 10:7).', 'Equal spacing is for drawing only. No verse dates any seal, trumpet or vial.']);
  const c = note(1290, 'Revelation 8:1-6 — please weigh this', ['The text shows the seventh seal opened BEFORE the trumpets sound.', 'This chart draws trumpets 1–6 before Seal 7 begins. That reads chapter 8 as the order John SAW, not the order of events: interpretation.', 'Many teachers instead say the seventh seal contains the seven trumpets, which would start them after Seal 6.']);
  const H = Math.max(a, b, c) + 20;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Math.round(H)}" viewBox="0 0 ${W} ${Math.round(H)}" font-family="'Source Sans 3','Segoe UI',Arial,sans-serif"><rect width="${W}" height="${Math.round(H)}" fill="#fbfaf6"/>${o.join('')}</svg>`;
}, { SEALS, TRUMPETS, VIALS });
fs.writeFileSync(here + '/master-chart.svg', svg);
await page.setContent('<body style="margin:0">' + svg); const h = await page.evaluate(() => document.querySelector('svg').height.baseVal.value);
await page.setViewportSize({ width: 1900, height: h }); await page.screenshot({ path: here + '/master-chart.png' });
await browser.close(); console.log('height', h, 'svg KB', Math.round(svg.length / 1024));
