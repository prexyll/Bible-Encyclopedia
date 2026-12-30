// node docs/children-youth-ministry/artwork-expansion/tools/inventory.mjs   (from the repository folder)
// Reads the app's own files (nothing is changed in them) and writes INVENTORY.csv and INVENTORY.md: one row for every lesson.
// The audit of 2026-12-30, before the production, is in commit 8d5d10a0.
import fs from 'node:fs';
import path from 'node:path';
const OUT = 'docs/children-youth-ministry/artwork-expansion/', D = 'ministry/data/', S = {};
globalThis.FOTChildren = { add: (k, v) => { S[k] = v; } };
for (const f of ['course', 'art.en', 'coloring.en']) (0, eval)(fs.readFileSync(path.join(D, f + '.js'), 'utf8'));
const sql = fs.readFileSync('tools/fot_art_v55.sql', 'utf8');
const isNew = file => sql.includes(`"file":"${file}"`), mark = file => path.basename(file) + (isNew(file) ? ' (new, for review)' : ' (approved)');
const art = Object.values(S['art.en']).filter(a => a.lesson), rows = [], levels = ['LE', 'BA', 'RT'];
const n = { lessons: 0, picture: 0, 'two or more pictures': 0, sheet: 0, 'simple sheet': 0 }, files = { pictures: new Set(), sheets: new Set() };
for (const l of S.course.lessons) for (const g of levels) {
  if (!S.course.ready[`${g}-${l.id}`]) continue;
  const pictures = art.filter(a => a.lesson === l.id && a.ages.includes(g)).map(a => a.layers[0][0]), sheets = (S['coloring.en'][l.id] || []).filter(x => !x.ages || x.ages.includes(g)).map(x => x.file);
  n.lessons++; n.picture += !!pictures.length; n['two or more pictures'] += pictures.length > 1; n.sheet += !!sheets.length; n['simple sheet'] += sheets.some(f => f.includes('EASY'));
  pictures.forEach(f => files.pictures.add(f)); sheets.forEach(f => files.sheets.add(f));
  rows.push([`${g}-${l.id}`, l.title.en, pictures.map(mark).join('; ') || 'None', sheets.map(mark).join('; ') || 'None', l.id === 'R02' ? 'Left without artwork (owner’s decision)' : pictures.length && sheets.length ? 'Nothing' : 'MISSING']);
}
if (rows.length !== Object.keys(S.course.ready).length) throw new Error('some lessons were not listed');
const HEAD = ['Lesson ID', 'Title', 'Pictures', 'Coloring sheets', 'Still missing'], q = s => /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
fs.writeFileSync(OUT + 'INVENTORY.csv', '\ufeff' + [HEAD, ...rows].map(r => r.map(q).join(',')).join('\r\n') + '\r\n');
const count = set => `${set.size} (${[...set].filter(isNew).length} new, for review)`;
let md = `# Final artwork inventory: all ${rows.length} lessons\n\nMade by \`tools/inventory.mjs\` from the app's own files. LE = ages 3-6, BA = 7-12, RT = 13-18. The same table opens in Excel: INVENTORY.csv.\n\n| | |\n|---|---|\n${Object.entries(n).map(([k, v]) => `| ${k === 'lessons' ? 'Lessons' : 'Lessons with ' + (k.startsWith('two') ? k : 'a ' + k)} | ${v} |`).join('\n')}\n| Different picture files | ${count(files.pictures)} |\n| Different coloring sheets | ${count(files.sheets)} |\n\n`;
for (const g of levels) { const r = rows.filter(x => x[0].startsWith(g + '-')); md += `## ${g}: ${r.length} lessons\n\n| ${HEAD.join(' | ')} |\n|${'---|'.repeat(HEAD.length)}\n` + r.map(x => '| ' + x.join(' | ') + ' |').join('\n') + '\n\n'; }
fs.writeFileSync(OUT + 'INVENTORY.md', md);
console.log(JSON.stringify(n), 'pictures', count(files.pictures), 'sheets', count(files.sheets));
