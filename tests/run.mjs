// One command for the test levels. See TESTING.md.
//   node tests/run.mjs quick               routine development
//   node tests/run.mjs targeted            the features your changes touch
//   node tests/run.mjs targeted print      one or more features by name
//   node tests/run.mjs full                before a major release
//   node tests/run.mjs lowend              old computers, little memory, poor or lost internet (before any release)
//   node tests/run.mjs stress              many quick, overlapping moves (before any release)
//   node tests/run.mjs only print-studio-browser ...
// A failed test's log and screenshots are copied to work/test-results/failures/ and stay there.
// Options: --list (say what would run, run nothing), --jobs N (1 to 4), --since REF (targeted: compare with REF, not origin/main).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn, spawnSync} from 'node:child_process';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {AREAS, EVERYTHING, NO_BROWSER, SPEED} from './test-areas.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, 'work', 'test-results');
const MOST = 4, LIMIT = 15 * 60 * 1000;
// Broad and short: the first page, lessons, Bible and projector still open and work.
export const QUICK = ['lesson-renderer-browser', 'reading-browser', 'print-studio-browser'];

const names = dir => fs.readdirSync(path.join(ROOT, dir));
/** Every browser test there is: a new file is picked up without listing it here. */
export const browserTests = () => names('tests')
  .filter(f => f.endsWith('-browser.mjs') || ['browser.mjs', 'mobile-compat.mjs', 'performance.mjs', 'teaching-performance.mjs'].includes(f))
  .map(f => f.replace(/\.mjs$/, '')).sort();

/** The low-end and stress tests have levels of their own, so their slowed-down runs do not hold up the others. */
export const levelTests = level => names('tests').filter(f => f.endsWith(`-${level}.mjs`)).map(f => f.replace(/\.mjs$/, '')).sort();
export const LEVELS = ['lowend', 'stress'];

/** The features and tests that a set of changed files calls for. */
export function select(files) {
  const areas = new Set(), tests = new Set(), why = [];
  let full = false;
  for (const file of files) {
    if (EVERYTHING.some(r => r.test(file))) { full = true; why.push(`${file} can affect every page`); continue; }
    const own = file.match(/^tests\/(.+)\.mjs$/)?.[1];
    if (own && browserTests().includes(own)) { tests.add(own); continue; }
    const hit = Object.entries(AREAS).filter(([, a]) => a.files.some(r => r.test(file)));
    for (const [name, area] of hit) { areas.add(name); area.tests.forEach(t => tests.add(t)); }
    if (!hit.length && !NO_BROWSER.some(r => r.test(file))) { full = true; why.push(`${file} is in no listed feature`); }
  }
  return {full, why, areas: [...areas], tests: [...tests].filter(t => browserTests().includes(t)).sort()};
}

const unversioned = line => line.replace(/\?v=\d+/g, '?v=#').replace(/be-v\d+/g, 'be-v#').replace(/\bv\d{2,4}\b/g, 'v#');
/** True when a file's diff only moves the version number, which every change does. */
export function versionOnly(diff) {
  const side = mark => diff.split('\n').filter(l => l.startsWith(mark) && !l.startsWith(mark.repeat(3))).map(l => unversioned(l.slice(1)));
  const gone = side('-'), added = side('+');
  return gone.length > 0 && gone.length === added.length && gone.every((l, i) => l === added[i]);
}

const git = (...args) => {
  const r = spawnSync('git', args, {cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28});
  if (r.status) throw Error(`git ${args.join(' ')}: ${r.stderr.trim()}`);
  return r.stdout;
};
/** Files changed since this branch left `since`, committed or not. */
export function changedFiles(since) {
  const base = git('merge-base', since, 'HEAD').trim();
  const list = [...git('diff', '--name-only', '--no-renames', base).split('\n'), ...git('ls-files', '--others', '--exclude-standard').split('\n')];
  return [...new Set(list.filter(Boolean))].filter(f => !(/\.(html|js)$/.test(f) && versionOnly(git('diff', '-U0', base, '--', f))));
}

// ---- running ----
const has = (cmd, args = ['--version']) => spawnSync(cmd, args, {stdio: 'ignore'}).status === 0;
function unitJobs() {
  const python = ['python3', 'python', 'py'].find(p => has(p));
  return [
    {name: 'unit (JavaScript)', cmd: [process.execPath, '--test', ...names('tests').filter(f => f.endsWith('.test.mjs')).map(f => `tests/${f}`)]},
    {name: 'database (Python)', cmd: python ? [python, '-m', 'unittest', 'discover', '-s', 'tests', '-p', 'test_*.py'] : null},
  ];
}
// A Linux machine with no screen needs a virtual one; each lane gets its own number so two never collide.
const virtualScreen = process.platform === 'linux' && !process.env.DISPLAY && has('xvfb-run', ['--help']);
const browserJob = name => ({name, browser: true, cmd: [process.execPath, `tests/${name}.mjs`]});

/** Git for Windows brings openssl (the offline and update tests need it) but leaves it off the search path. */
function addGitTools() {
  if (process.platform !== 'win32' || has('openssl', ['version'])) return;
  const gitDir = spawnSync('git', ['--exec-path'], {encoding: 'utf8'}).stdout?.trim().replace(/[\\/](mingw64|mingw32)[\\/].*$/, '');
  const tools = gitDir && path.join(gitDir, 'usr', 'bin');
  // At the end, so that Windows' own tar is still the one found.
  const key = Object.keys(process.env).find(k => k.toUpperCase() === 'PATH') || 'PATH';
  if (tools && fs.existsSync(tools)) process.env[key] += path.delimiter + tools;
}

const running = new Set();
const stop = child => {
  try { if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f']); else process.kill(-child.pid, 'SIGKILL'); }
  catch { /* already gone */ }
};
function run(job, lane) {
  const log = path.join(OUT, `${job.name.replace(/\W+/g, '-').replace(/-$/, '')}.log`), shots = path.join(OUT, 'shots', job.name), start = Date.now();
  const done = (status, note) => ({name: job.name, status, seconds: Math.round((Date.now() - start) / 100) / 10, log: path.relative(ROOT, log), note});
  if (!job.cmd) return Promise.resolve(done('FAIL', 'Python was not found'));
  const captured = path.join(OUT, 'capture', job.name);
  if (job.browser) { for (const d of [shots, captured]) fs.rmSync(d, {recursive: true, force: true}); fs.mkdirSync(shots, {recursive: true}); }
  const node = job.browser ? [job.cmd[0], '--import', pathToFileURL(path.join(ROOT, 'tests', 'capture-on-failure.mjs')).href, ...job.cmd.slice(1)] : job.cmd;
  const cmd = job.browser && virtualScreen ? ['xvfb-run', '-a', '-n', String(100 + lane * 10), ...node] : node;
  const env = {...process.env, VERIFY_OUTPUT: shots, ...(job.browser && {FAILURE_SHOTS: captured, FAILURE_SHOTS_AT_CLOSE: SPEED.includes(job.name) ? '0' : '1'})};
  const file = fs.openSync(log, 'w');
  return new Promise(resolve => {
    let late = false;
    const child = spawn(cmd[0], cmd.slice(1), {cwd: ROOT, stdio: ['ignore', file, file], detached: process.platform !== 'win32', env});
    running.add(child);
    const timer = setTimeout(() => { late = true; stop(child); }, LIMIT);
    const end = (code, note) => {
      clearTimeout(timer); running.delete(child); fs.closeSync(file);
      stop(child); // anything the test left running, such as its browser
      const result = done(late ? 'TIMEOUT' : code === 0 ? 'PASS' : 'FAIL', note);
      if (result.status !== 'PASS') result.evidence = path.relative(ROOT, keepEvidence(job.name, log, [captured, shots]));
      fs.rmSync(captured, {recursive: true, force: true});
      resolve(result);
    };
    child.on('error', e => end(1, e.message));
    child.on('exit', code => end(code));
  });
}

/** A failure that does not repeat is lost if the next run writes over it, so each one gets a folder of its own. */
function keepEvidence(name, log, folders) {
  const to = path.join(OUT, 'failures', `${new Date().toISOString().replace(/[:.]/g, '-')}-${name.replace(/\W+/g, '-').replace(/-$/, '')}`);
  fs.mkdirSync(to, {recursive: true});
  fs.copyFileSync(log, path.join(to, 'output.log'));
  folders.forEach((from, i) => { if (fs.existsSync(from) && fs.readdirSync(from).length) fs.cpSync(from, path.join(to, i ? 'test-screenshots' : 'at-failure'), {recursive: true}); });
  return to;
}

async function pool(jobs, lanes, report) {
  const queue = [...jobs];
  await Promise.all(Array.from({length: lanes}, async (_, lane) => {
    for (let job; (job = queue.shift());) report(await run(job, lane));
  }));
}

/** Seconds each test took last time, so the long ones start first. */
const lastTimes = () => { try { return JSON.parse(fs.readFileSync(path.join(OUT, 'times.json'), 'utf8')); } catch { return {}; } };
const LONG = ['update-browser', 'timeline-end-wide-browser', 'parallel-events-browser', 'offline-browser', 'timeline-end-narrow-browser', 'projector-text-browser', 'timeline-end-taps-browser'];

async function main(argv) {
  const flag = name => { const i = argv.indexOf(name); if (i < 0) return null; const [, value] = argv.splice(i, 2); return value; };
  const list = argv.includes('--list'); if (list) argv.splice(argv.indexOf('--list'), 1);
  const since = flag('--since') || (spawnSync('git', ['rev-parse', '--verify', '-q', 'origin/main'], {cwd: ROOT}).status === 0 ? 'origin/main' : 'main');
  const jobsWanted = Number(flag('--jobs') || Math.min(MOST, Math.max(1, os.cpus().length)));
  const [level = 'quick', ...words] = argv, every = browserTests();
  // The low-end and stress tests slow the processor on purpose, so they run one at a time.
  const lanes = LEVELS.includes(level) ? 1 : Math.min(MOST, Math.max(1, Math.floor(jobsWanted) || 1));
  let browser = [], units = true, title;

  if (level === 'quick') { browser = QUICK; title = 'Quick Check'; }
  else if (level === 'full') { browser = every; title = 'Full Regression'; }
  else if (level === 'lowend') { browser = levelTests('lowend'); units = false; title = 'Low-End Device and Slow Network Check'; }
  else if (level === 'stress') { browser = levelTests('stress'); units = false; title = 'Stress Test'; }
  else if (level === 'only') {
    const known = [...every, ...LEVELS.flatMap(levelTests)], unknown = words.filter(w => !known.includes(w));
    if (!words.length || unknown.length) throw Error(`no such test: ${unknown.join(', ') || '(none given)'}. Tests: ${known.join(' ')}`);
    browser = words; units = false; title = 'Chosen tests';
  } else if (level === 'targeted') {
    title = 'Targeted Check';
    if (words.length) {
      const unknown = words.filter(w => !AREAS[w]);
      if (unknown.length) throw Error(`no such feature: ${unknown.join(', ')}. Features: ${Object.keys(AREAS).join(', ')}`);
      browser = [...new Set(words.flatMap(w => AREAS[w].tests))].sort();
      console.log(`features: ${words.map(w => AREAS[w].about).join('; ')}`);
    } else {
      const files = changedFiles(since), found = select(files);
      console.log(`${files.length} files changed since ${since}${found.areas.length ? '; features: ' + found.areas.map(a => AREAS[a].about).join('; ') : ''}`);
      if (found.full) { browser = every; console.log(`running everything: ${[...new Set(found.why)].slice(0, 4).join('; ')}`); }
      else browser = found.tests;
    }
  } else throw Error(`unknown level "${level}": use quick, targeted, full, lowend, stress or only`);

  const times = lastTimes(), cost = n => times[n] ?? (LONG.includes(n) ? 1000 - LONG.indexOf(n) : 0);
  const together = browser.filter(n => !SPEED.includes(n)).sort((a, b) => cost(b) - cost(a)), alone = browser.filter(n => SPEED.includes(n));
  console.log(`${title}: ${units ? 'unit and database tests, ' : ''}${together.length} browser tests ${lanes} at a time${alone.length ? `, then ${alone.join(' and ')} alone` : ''}`);
  if (list) { console.log([...together, ...alone].join('\n') || '(no browser tests)'); return 0; }

  fs.mkdirSync(OUT, {recursive: true});
  addGitTools();
  const results = [], started = Date.now();
  const report = r => { results.push(r); console.log(`${r.status.padEnd(7)} ${String(r.seconds).padStart(6)} s  ${r.name}${r.note ? '  (' + r.note + ')' : ''}`); };
  // Unit tests first and by themselves: they take seconds, and a broken build shows at once.
  if (units) await pool(unitJobs(), Math.min(2, lanes), report);
  await pool(together.map(browserJob), lanes, report);
  await pool(alone.map(browserJob), 1, report);

  const failed = results.filter(r => r.status !== 'PASS'), seconds = Math.round((Date.now() - started) / 1000);
  fs.writeFileSync(path.join(OUT, `last-${level}.json`), JSON.stringify({level, lanes, seconds, results}, null, 2));
  for (const r of results) if (r.status === 'PASS') times[r.name] = r.seconds;
  fs.writeFileSync(path.join(OUT, 'times.json'), JSON.stringify(times, null, 2));
  console.log(`\n${results.length - failed.length} of ${results.length} passed in ${Math.floor(seconds / 60)} min ${seconds % 60} s`);
  for (const r of failed) console.log(`${r.status}: ${r.name}  log and screenshots: ${r.evidence || r.log}`);
  const again = failed.filter(r => [...every, ...LEVELS.flatMap(levelTests)].includes(r.name)).map(r => r.name);
  if (again.length) console.log(`To run the failed ones again: node tests/run.mjs only ${again.join(' ')}\nA test that passes alone but fails beside others is still a fault to look into.`);
  return failed.length ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { running.forEach(stop); process.exit(130); });
  main(process.argv.slice(2)).then(code => { process.exitCode = code; }, e => { console.error(e.message); process.exitCode = 2; });
}
