// Owner request 2026-12-22: the app's own view is labelled "Biblical Truth — Rightly Divided".
// Preservation tests apply exactly these approved replacements to the older baseline; any other change still fails.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const PAIRS = JSON.parse(fs.readFileSync(new URL('./approved-labels.json', import.meta.url), 'utf8'));
export const relabel = s => PAIRS.reduce((t, [from, to]) => t.replaceAll(from, () => to), s);
const lf = s => s.replaceAll('\r\n', '\n');
export const onlyRelabelled = (commit, file) => {
  try {
    const old = execFileSync('git', ['show', commit + ':' + file], {encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore']});
    return lf(fs.readFileSync(file, 'utf8')) === relabel(lf(old));
  } catch { return false; }
};
// Owner request 2026-12-22: two lesson groups were added after the 102 earlier lessons, which stay as they were.
export const onlyAppended = (commit, file) => {
  const old = execFileSync('git', ['show', commit + ':' + file], {encoding: 'utf8', maxBuffer: 1e8});
  const before = relabel(lf(old)).trimEnd(), now = lf(fs.readFileSync(file, 'utf8'));
  return now.startsWith(before) && now.slice(before.length).trimStart().startsWith('== why-baptist |');
};
