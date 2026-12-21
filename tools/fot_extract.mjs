// Development-only: read trusted, tracked classic-script data from this checkout.
// The browser does not need Node or this importer. Do not use for uploaded JS.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const [root, ...files] = process.argv.slice(2);
const output = {};
for (const file of files) {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  const names = [...source.matchAll(/^const\s+([A-Za-z_$][\w$]*)\s*=/gm)].map(m => m[1]);
  if (!names.length || new Set(names).size !== names.length) throw Error('Unexpected root dataset: ' + file);
  const sandbox = vm.createContext(Object.create(null), {codeGeneration:{strings:false,wasm:false}});
  const values = vm.runInContext(source + '\n;({' + names.join(',') + '})', sandbox, {timeout:5000});
  // COAST has optional "big" properties whose actual value is undefined.
  // Preserve that distinction from null or an absent key in the SQL projection.
  // The original script bytes are also kept separately for the exact export.
  output[file] = JSON.parse(JSON.stringify(values, (key,value) => {
    if (value === undefined && file === 'data/places.js' && key === 'big')
      return {$fot_type:'js.undefined'};
    if (value === undefined || typeof value === 'function' || typeof value === 'symbol' ||
        (typeof value === 'number' && !Number.isFinite(value))) throw Error('Non-JSON value in ' + file + ': ' + key);
    return value;
  }));
}
const aliases = vm.runInNewContext(
  fs.readFileSync(path.join(root,'js/reading-calendar-view.js'),'utf8') + '\n;READING_ALIASES',
  Object.create(null), {timeout:5000,codeGeneration:{strings:false,wasm:false}}
);
// Reject anything that JSON would silently lose or change.
process.stdout.write(JSON.stringify({datasets:output, aliases}, (_k,value) => {
  if (value === undefined || typeof value === 'function' || typeof value === 'symbol' ||
      (typeof value === 'number' && !Number.isFinite(value))) throw Error('Non-JSON dataset value');
  return value;
}));
