// Compares the decoded content of every published data file with a fresh export of the SQLite master.
// Usage: node tools/fot_semantic_parity.mjs <export-folder> [app-folder]
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
const [exported, app = '.'] = process.argv.slice(2);
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
// Built from the other data files by tools/build-library.mjs, so the master does not export it. The locked Cebuano hymnal is
// made by the Administrator panel and is never in the master.
const DERIVED = ['data/teaching-library.js', 'data/fot-cebuano-locked.js'];
const list = root => walk(path.join(root, 'data')).map(f => path.relative(root, f).split(path.sep).join('/')).filter(f => !DERIVED.includes(f)).sort();
// Object key order is not content; array order is.
const sorted = v => Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sorted(v[k])])) : v === undefined ? '~undefined' : v;
function decode(root, file) {
  const raw = fs.readFileSync(path.join(root, file), 'utf8'), calls = [];
  if (!file.endsWith('.js')) return raw;
  const names = [...raw.matchAll(/^const ([A-Za-z_$][\w$]*)\s*=/gm)].map(m => m[1]);
  const call = new Proxy({}, { has: (t, k) => typeof k === 'string' && !(k in globalThis), get: (t, k) => k === Symbol.unscopables ? undefined : (...a) => calls.push([k, a]) });
  const out = new Function('scope', `with(scope){${raw}\n;return {${names.join(',')}}}`)(call);
  return JSON.stringify(sorted({ out, calls }));
}
const a = list(exported), b = list(app), only = (x, y) => x.filter(f => !y.includes(f)); let bad = 0;
for (const f of only(a, b)) { console.log('Missing from app:', f); bad++; }
for (const f of only(b, a)) { console.log('Not in the master:', f); bad++; }
for (const f of a.filter(f => b.includes(f))) if (decode(exported, f) !== decode(app, f)) { console.log('Different content:', f); bad++; }
console.log(`${a.length} exported files, ${b.length} app files, ${bad} differences`); process.exitCode = bad ? 1 : 0;
