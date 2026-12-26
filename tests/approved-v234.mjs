// v234 (owner request 2026-12-26, waiting for owner approval): the Print Studio. It adds its own files, loaded only
// when opened; these are the only lines it adds to existing app code. The guard tests remove exactly these.
import assert from 'node:assert/strict';

const CHANGES = {
  'js/core.js': [["printStudio: ['data/print-tracts.js', 'js/print-art.js', 'js/print-qr.js', 'js/print-layout.js', 'js/print-studio.js'], ", '']],
  'js/main.js': [
    ["print: (el, p) => viewPrintStudio(el, p), ", ''],
    ["'control', 'print', 'about'];", "'control', 'about'];"],
    ["print: () => ['printStudio'], ", ''],
    ["n === 'print' ? 'Print Studio' : ", ''],
  ],
  'js/study.js': [
    ["['print', 'Gospel tracts to print, in English, Tagalog and Cebuano'], ", ''],
    ["k === 'print' ? 'Print Studio' : ", ''],
  ],
};

export function beforeV234(file, source) {
  for (const [added, original] of CHANGES[file] || []) {
    assert.equal(source.split(added).length, 2, 'Approved v234 change altered: ' + added.slice(0, 60));
    source = source.replace(added, () => original);
  }
  return source;
}
