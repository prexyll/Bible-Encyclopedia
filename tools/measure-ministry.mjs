// Measures the ministry packages: what is sent (compressed, as the server sends it) and what stays on the device.
// Run:  node tools/measure-ministry.mjs
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { files } = JSON.parse(fs.readFileSync(path.join(root, 'ministry/pack.json'), 'utf8'));
// WebP is compressed already: the server sends it as it is.
const row = list => list.reduce((n, [url]) => {
  const bytes = fs.readFileSync(path.join(root, url.split('?')[0]));
  return [n[0] + 1, n[1] + bytes.length, n[2] + (/\.webp(\?|$)/.test(url) ? bytes.length : zlib.gzipSync(bytes, { level: 6 }).length)];
}, [0, 0, 0]);
const unique = names => [...new Map(names.flatMap(n => files[n]).map(f => [f[0], f])).values()];
const parts = { 'English lessons': ['en'], 'Tagalog lessons': ['tl'], 'Cebuano lessons': ['ceb'], 'Artwork (all languages)': ['art'], 'Coloring sheets (all languages)': ['coloring'],
  'Complete, English': ['en', 'art', 'coloring'], 'Complete, Tagalog': ['tl', 'art', 'coloring'], 'Complete, Cebuano': ['ceb', 'art', 'coloring'], 'Complete, all three languages': Object.keys(files) };
const mb = n => (n / 1e6).toFixed(2) + ' MB';
console.log('| Package | Files | Download (compressed) | On the device |\n| --- | ---: | ---: | ---: |');
for (const [name, names] of Object.entries(parts)) { const [n, raw, sent] = row(unique(names)); console.log(`| ${name} | ${n} | ${mb(sent)} | ${mb(raw)} |`); }
