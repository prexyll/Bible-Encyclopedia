// Verification only, never merged (issue #17).
//   node .github/verify-takeover.mjs repeat 50       the freeze step of tests/offline-browser.mjs, 50 times
//   node .github/verify-takeover.mjs broken <name>   breaks the app on purpose: the whole offline test must FAIL
import fs from 'node:fs';
import {spawnSync, execFileSync} from 'node:child_process';
const [mode, arg] = process.argv.slice(2);
const say = (kind, title, text) => console.log(`::${kind} title=${title}::${text.replace(/%/g, '%25').replace(/\r?\n/g, '%0A')}`);

if (mode === 'repeat') {
  const lines = fs.readFileSync('tests/offline-browser.mjs', 'utf8').split(/\r?\n/), at = start => {
    const i = lines.findIndex(l => l.startsWith(start));
    if (i < 0) throw new Error('not found: ' + start);
    return i;
  };
  const body = lines.slice(at('  // The tab that installed may be frozen'), at("  step('install steps for each device")).join('\n');
  if (!body.includes("launch('frozen')")) throw new Error('the step changed');
  fs.writeFileSync('tests/zz-takeover.mjs', [
    ...lines.slice(0, at('try {') + 1),
    `  const failed = [], times = []; process.on('unhandledRejection', e => console.log('after a failed round:', e.message.split('\\n')[0]));
  let ctx, page;
  for (let round = 1; round <= ${+arg}; round++) { net.delay = 0; try {`,
    body.replace("launch('frozen')", "launch('frozen' + round)"),
    `    times.push(results.takeoverSeconds); console.log('round', round, 'ok', results.takeoverSeconds);
  } catch (e) { failed.push(round + ': ' + e.message.split('\\n')[0]); console.log('round', failed.at(-1)); await ctx?.close().catch(() => {}); } }
  console.log('RESULT ' + times.length + ' of ${+arg} passed; takeover after ' + Math.min(...times) + ' to ' + Math.max(...times) + ' s; page errors ' + errors.length + '; ' + failed.join(' | '));
  if (failed.length || errors.length) process.exitCode = 1;`,
    ...lines.slice(at('} finally {')),
  ].join('\n') + '\n');
  const run = spawnSync(process.execPath, ['tests/zz-takeover.mjs'], {encoding: 'utf8', maxBuffer: 1 << 26});
  fs.rmSync('tests/zz-takeover.mjs');
  process.stdout.write(run.stdout + run.stderr);
  const result = run.stdout.split('\n').find(l => l.startsWith('RESULT ')) || 'no result: ' + run.stderr.slice(-800);
  say(run.status === 0 ? 'notice' : 'error', 'Freeze step repeated', result);
  process.exit(run.status ?? 1);
}

const BROKEN = {
  'no-takeover': ['navigator.locks.request(WANT, { steal: true }, held)', 'navigator.locks.request(WANT, held)', 'Timed out waiting for the takeover'],
  'too-early': ['Date.now() - heard > 15000', 'Date.now() - heard > 1000', 'Took over a window that was still working'],
};
const [from, to, expected] = BROKEN[arg];
// In the runner's copy only: on Windows the clean-up cannot delete a profile that is still open after a failure, and
// that error took the place of the test's own message.
const test = fs.readFileSync('tests/offline-browser.mjs', 'utf8'), clean = 'fs.rmSync(work, { recursive: true, force: true });';
if (test.split(clean).length !== 2) throw new Error('the clean-up line changed');
fs.writeFileSync('tests/offline-browser.mjs', test.replace(clean, `try { ${clean} } catch (e) { console.log('clean-up:', e.code); }`));
const source = fs.readFileSync('js/offline.js', 'utf8');
if (source.split(from).length !== 2) throw new Error('the line to break is not there once');
let run;
try {
  fs.writeFileSync('js/offline.js', source.replace(from, to));
  execFileSync(process.execPath, ['tools/build-offline.mjs'], {stdio: 'inherit'});
  run = spawnSync(process.execPath, ['tests/run.mjs', 'only', 'offline-browser'], {encoding: 'utf8', maxBuffer: 1 << 26});
} finally {
  execFileSync('git', ['checkout', '--', 'js/offline.js', 'offline-manifest.json', 'tests/offline-browser.mjs']);
}
const folder = 'work/test-results/failures', last = fs.readdirSync(folder).filter(d => d.endsWith('offline-browser')).sort().at(-1);
const log = run.status && last ? fs.readFileSync(`${folder}/${last}/output.log`, 'utf8') : '';
const caught = run.status !== 0 && log.includes(expected);
say(caught ? 'notice' : 'error', `Broken on purpose: ${arg}`, caught ? `the offline test failed as it must: ${expected}` :
  `NOT caught as expected (exit ${run.status}): ${(log.split('\n').find(l => /Error/.test(l)) || 'test passed').slice(0, 300)}`);
fs.rmSync('work', {recursive: true, force: true});
process.exit(caught ? 0 : 1);
