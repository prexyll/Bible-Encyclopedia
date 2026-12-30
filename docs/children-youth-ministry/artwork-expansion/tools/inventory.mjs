// node docs/children-youth-ministry/artwork-expansion/tools/inventory.mjs   (from the repository folder)
// Reads the app's own files (nothing is changed in them) and writes INVENTORY.csv and INVENTORY.md: one row for every lesson.
import fs from 'node:fs';
import path from 'node:path';
const OUT = 'docs/children-youth-ministry/artwork-expansion/', D = 'ministry/data/', S = {};
globalThis.FOTChildren = { add: (k, v) => { S[k] = v; } };
for (const f of ['course', 'art.en', 'coloring.en']) (0, eval)(fs.readFileSync(path.join(D, f + '.js'), 'utf8'));
const art = Object.entries(S['art.en']).filter(([, a]) => a.lesson), coloring = S['coloring.en'];

// What each lesson without a picture needs. [kind, text]; kind: reuse = approved art exists; new = new or unapproved art.
const NEED = {
  'BA-F08': ['reuse', 'Show the approved F08 gift picture'], 'RT-F08': ['reuse', 'Show the approved F08 gift picture'],
  'LE-F10': ['reuse', 'Show the approved Philip picture; sample S04 (baptism today) can be added'], 'BA-F10': ['reuse', 'Show the approved Philip picture; sample S04 (baptism today) can be added'],
  'LE-F12': ['reuse', 'Show the approved F12 picture; sample S06 (bedtime prayer) can be added'], 'RT-F12': ['reuse', 'Show the approved F12 picture'],
  L01: ['reuse', 'Show the F08 gift picture (same teaching: Ephesians 2; this second use still needs the owner’s approval)'],
  J32: ['reuse', 'Sample S03 (the chariot), or show the Philip picture of F10 (this second use still needs the owner’s approval)'],
  F01: ['new', 'Sample S05: grandmother reads the Bible'], T12: ['new', 'Sample S01: the burning bush'],
  J09: ['new', 'Sample S02: the woman at the well'], 'RT-R15': ['new', 'Sample S09: young people compare passages'],
  'RT-R02': ['none', 'Keep without a picture (earlier decision for the Purity lesson); owner may change it'],
};
// Faults seen when every approved picture was looked at. Approved art is not changed without the owner's word.
const FIX = {
  T09: 'Genesis 28:11 says stones for his pillow: the picture looks like a cloth pillow, and the ladder seems to stand on Jacob',
  J02: 'Matthew 2:11 "young child": Jesus looks older than that',
  T21: 'Joshua 6:4 seven priests and the ark: only 3 priests, no ark',
  T11: 'Exodus 2:3 "in the flags by the river’s brink": the basket is out in the water; the coloring sheet has no reeds',
  F05: 'Uses the F07 picture (crosses and tomb): weak match for the lesson (1 Peter 1:15-16; Hebrews 9:22; 11:6); give it its own picture',
};
const SHARE = { F02: 'J05', L10: 'J28', F05: 'F07', R20: 'F13', L08: 'F15', R16: 'F15', R17: 'R11' };
// Stories with more than one main part, where a second or third scene would help the teacher.
const MORE = {
  F10: 'baptism of a believer today (sample S04)', F12: 'a family prays at bedtime (sample S06)',
  T03: 'God promises a Saviour and clothes Adam and Eve', T05: 'altar and rainbow (sample S07)', T07: 'Abram looks at the stars (Genesis 15:5)',
  T08: 'Abraham and Isaac walk up with the wood', T10: 'Joseph is sold by his brothers (background, Genesis 37)', T11: 'Pharaoh’s daughter finds the baby',
  T14: 'Israel sings on the far shore', T18: 'Joshua and Caleb speak to the people', T20: 'the priests stand in the dry Jordan', T21: 'the walls fall; the priests carry the ark',
  T22: 'Gideon’s men drink at the water', T23: 'Ruth goes with Naomi on the road', T24: 'Samuel runs to Eli', T26: 'David tells Saul he trusts the LORD',
  T30: 'the widow with meal and oil', T31: 'Elijah repairs the altar of twelve stones', T32: 'Naaman comes up healed from the Jordan', T33: 'Jonah sits under the gourd (Jonah 4)',
  T35: 'Daniel prays at his open window', T36: 'Esther speaks to the king at the banquet', T37: 'Ezra reads the law to the people', T38: 'God blesses Job at the end',
  J01: 'the angel and the shepherds (sample S10)', J02: 'the wise men follow the star', J09: 'the woman tells the people of the city', J12: 'Jesus asleep in the ship',
  J13: 'twelve baskets are gathered', J14: 'the Samaritan brings him to the inn', J15: 'the shepherd searches', J16: 'the son among the pigs (sample S08)',
  J18: 'Jesus weeps with Mary and Martha', J19: 'Zacchaeus gives back at his house', J23: 'Jesus is arrested', J25: 'Jesus shows His hands and feet to the disciples',
  J26: 'Peter weeps after the cock crows', J29: 'the wind and the tongues like as of fire', J32: 'the officer is baptized', J33: 'Ananias comes to Saul',
  J36: 'the jailer’s house hears and believes',
};
const q = s => /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
const rows = [], levelOrder = ['LE', 'BA', 'RT'], n = { pic: 0, reuse: 0, new: 0, none: 0, sheet: 0, nosheet: 0, fix: 0, share: 0, more: 0 };
const ids = [];
for (const l of S.course.lessons) for (const g of levelOrder) if (S.course.ready[g + '-' + l.id]) ids.push([g, l]);
if (ids.length !== Object.keys(S.course.ready).length) throw new Error('some lessons were not listed');
for (const [g, l] of ids) {
  const id = g + '-' + l.id, mine = art.filter(([, a]) => a.lesson === l.id && a.ages.includes(g));
  const need = mine.length ? null : NEED[id] || NEED[l.id];
  if (!mine.length && !need) throw new Error('no proposal for ' + id);
  const missing = [], todo = [];
  if (need) { n[need[0]]++; missing.push(need[0] === 'none' ? 'Lesson picture (left out on purpose)' : 'Lesson picture'); todo.push(need[1]); } else n.pic++;
  if (coloring[l.id]) n.sheet++;
  else { n.nosheet++; missing.push('Coloring sheet'); if (l.id === 'R02') todo.push('No coloring sheet either'); else todo.push('Coloring sheet from the same drawing' + (SHARE[l.id] ? ' as ' + SHARE[l.id] : '')); }
  if (mine.length && FIX[l.id]) { n.fix++; todo.push('CHECK: ' + FIX[l.id]); }
  if (mine.length && SHARE[l.id]) { n.share++; if (!FIX[l.id]) todo.push('Shares the picture of ' + SHARE[l.id] + '; its own picture is optional'); }
  if (MORE[l.id]) { n.more++; missing.push('Extra scene'); todo.push('Extra scene: ' + MORE[l.id]); }
  if (!todo.length) todo.push('None needed');
  rows.push([id, l.title.en, mine.map(([k, a]) => `${k}: ${a.alt}`).join(' | ') || 'None', coloring[l.id] ? 'Yes' : 'No', missing.join('; ') || 'Nothing', todo.join('. ')]);
}
const HEAD = ['Lesson ID', 'Title', 'Existing artwork', 'Coloring sheet', 'Missing artwork', 'Proposed improvements'];
fs.writeFileSync(OUT + 'INVENTORY.csv', '\ufeff' + [HEAD, ...rows].map(r => r.map(q).join(',')).join('\r\n') + '\r\n');
const cell = s => s.replace(/\|/g, '/');
let md = `# Artwork inventory: all ${rows.length} lessons\n\nMade by \`tools/inventory.mjs\` from the app's own files (v256). LE = ages 3-6, BA = 7-12, RT = 13-18.\nThe same table opens in Excel: INVENTORY.csv.\n\n`;
for (const g of levelOrder) { const r = rows.filter(x => x[0].startsWith(g + '-')); md += `## ${g}: ${r.length} lessons\n\n| ${HEAD.join(' | ')} |\n|${'---|'.repeat(HEAD.length)}\n` + r.map(x => '| ' + x.map(cell).join(' | ') + ' |').join('\n') + '\n\n'; }
fs.writeFileSync(OUT + 'INVENTORY.md', md);
console.log(rows.length, 'lessons', JSON.stringify(n));
console.log('subjects with an extra scene proposed:', Object.keys(MORE).length, '; accuracy checks:', Object.keys(FIX).length);
