// Makes offline-manifest.json: every public file the app needs without internet, with its size and SHA-256.
// Run after any change to an app or data file:  node tools/build-offline.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = 'offline-manifest.json';
// The large library folders. sw.js keeps these in their own cache (its CONTENT pattern must match them).
export const LIBRARY_DIRS = ['data/bible', 'data/plus', 'data/strongs', 'data/webster', 'data/tsk', 'js/generated'];

const read = f => {
  const bytes = fs.readFileSync(path.join(root, f));
  // The published site has LF line ends. A Windows checkout may not, and must give the same list.
  return /\.(?:js|css|html|svg|webmanifest|json)$/.test(f) ? Buffer.from(bytes.toString('utf8').replaceAll('\r\n', '\n')) : bytes;
};
const entry = (url, file) => { const b = read(file); return [url, b.length, crypto.createHash('sha256').update(b).digest('hex').slice(0, 16)]; };
const walk = dir => fs.readdirSync(path.join(root, dir), { withFileTypes: true })
  .flatMap(e => e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]);

export function build() {
  const sw = read('sw.js').toString('utf8');
  const { CORE, N } = new Function('self', 'caches', sw + ';return { CORE, N }')({ addEventListener() {} }, {});
  // The app shell, under the same addresses sw.js saves it. The list cannot contain itself.
  const shell = CORE.filter(f => f !== OUTPUT).map(f => entry(/^(js|css|data)\/.*\.(?:css|js)$/.test(f) ? `${f}?v=${N}` : f, f === './' ? 'index.html' : f));
  const library = LIBRARY_DIRS.flatMap(walk).filter(f => f.endsWith('.js')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).map(f => entry(f, f));
  // About how much a reader downloads for the library: the server sends it compressed.
  const download = library.reduce((n, x) => n + zlib.gzipSync(read(x[0])).length, 0);
  const rows = list => list.map(x => '  ' + JSON.stringify(x)).join(',\n');
  return `{"version":${+N},\n"download":${download},\n"shell":[\n${rows(shell)}\n],\n"library":[\n${rows(library)}\n]}\n`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = build(), data = JSON.parse(text);
  fs.writeFileSync(path.join(root, OUTPUT), text);
  const mb = list => (list.reduce((n, x) => n + x[1], 0) / 1e6).toFixed(1);
  console.log(`${OUTPUT}: v${data.version}, ${data.shell.length} app files (${mb(data.shell)} MB), ${data.library.length} library files (${mb(data.library)} MB, about ${(data.download / 1e6).toFixed(1)} MB compressed)`);
}
