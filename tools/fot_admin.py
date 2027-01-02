"""The Administrator panel of Foundation of Truth. It runs on the administrator's own computer, in the browser.

    python tools/fot_admin.py

It answers only on this computer (127.0.0.1). The lessons are saved in the SQLite master; earlier texts are kept. Publish
sends the changed files to GitHub with the Git sign-in that this computer already has. Nothing of this is part of the public
app, and no password, key or token is ever written into the repository. Its own files are in a private folder, outside the
repository (FOT-Admin in the home folder, or --home). docs/v267/ADMINISTRATOR.md explains the daily work.
"""
import argparse
from contextlib import closing
from datetime import datetime, timezone
import hashlib
import hmac
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
import os
from pathlib import Path
import re
import secrets
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import threading
import time
import traceback
from urllib.parse import unquote, urlsplit
import webbrowser

sys.path.insert(0, str(Path(__file__).resolve().parent))
import fot_lesson_editor as editor  # noqa: E402
import fot_public_asset_guard as guard  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
Problem = editor.Problem
PORT, REVIEW = 8750, 'content-review'
PACK = 'data/fot-cebuano-locked.js'
EDITS = 'db/admin-edits.json'
IDLE, LONGEST = 2 * 3600, 12 * 3600  # seconds without work, and in all, before the panel asks for the password again
# Only these parts of the app are shown in the preview: what the public site has too, and nothing else of the folder.
SHOWN = {'css', 'js', 'data', 'icons', 'ministry', 'index.html', 'fot-live.html', 'sw.js', 'offline-manifest.json', 'manifest.webmanifest', 'icon.svg'}
# A publish may change only these files. Anything else means that something is wrong, and nothing is sent.
PUBLISHED = re.compile(r'data/[\w./-]+\.js|db/admin-edits\.json|index\.html|fot-live\.html|sw\.js|js/(?:main|study)\.js|offline-manifest\.json')
LOCKED_DOWN = "; object-src 'none'; base-uri 'none'; form-action 'self'"
# Styles may stand in the page (the theme colours of js/themes.js, and the browser's own editing commands); scripts never.
PANEL_CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'self'; frame-ancestors 'none'" + LOCKED_DOWN
# The preview is the app itself. Whatever a lesson or a hymn holds, no script inside it can run and nothing leaves this computer.
APP_CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; media-src 'self' blob:; connect-src 'self'; worker-src 'self'; manifest-src 'self'; frame-ancestors 'self'" + LOCKED_DOWN
mimetypes.add_type('text/javascript', '.js')
mimetypes.add_type('application/manifest+json', '.webmanifest')


def now():
    return datetime.now(timezone.utc).isoformat(timespec='seconds')


def write_private(path, text):
    """A whole file or the old one, never half of it; readable by this user only."""
    fd, name = tempfile.mkstemp(prefix='.new-', dir=path.parent)
    with os.fdopen(fd, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)
        f.flush()
        os.fsync(f.fileno())
    os.replace(name, path)


def run(*command, cwd=None, check=True, timeout=600):
    """A program of this computer, without a window and without waiting for typed answers."""
    env = {**os.environ, 'GIT_TERMINAL_PROMPT': '0', 'PYTHONIOENCODING': 'utf-8'}
    try:
        done = subprocess.run([str(c) for c in command], cwd=cwd, env=env, stdin=subprocess.DEVNULL, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=timeout)
    except FileNotFoundError:
        raise Problem(f'{command[0]} is not installed on this computer, or not found. Install it and start the panel again.') from None
    except subprocess.TimeoutExpired:
        raise Problem(f'{command[0]} did not finish in time. Check the connection and try again.') from None
    if check and done.returncode:
        raise Problem(f'{Path(str(command[0])).name}: ' + ((done.stderr or done.stdout).strip()[-600:] or 'it failed'))
    return done


def log_mark(before, at, what):
    return hashlib.sha256(json.dumps([before, at, what]).encode('utf-8')).hexdigest()


class Home:
    """The private folder: settings, drafts, the key vault, backups and the working copy of the app."""
    def __init__(self, folder):
        self.folder = Path(folder).expanduser().resolve()
        if self.folder == ROOT or ROOT in self.folder.parents:
            raise SystemExit('The private folder must be outside the repository. Choose another with --home.')
        self.folder.mkdir(parents=True, exist_ok=True)
        if os.name == 'posix':
            self.folder.chmod(0o700)
        self.settings_file, self.vault, self.pack, self.original = (self.folder / n for n in ('settings.json', 'vault.json', 'locked-hymnal.js', 'original-cebuano-encrypted.json'))
        self.settings = json.loads(self.settings_file.read_text(encoding='utf-8')) if self.settings_file.exists() else {}
        with closing(self.db()) as db:
            db.executescript('''CREATE TABLE IF NOT EXISTS draft(kind TEXT NOT NULL, item TEXT NOT NULL, language TEXT NOT NULL, title TEXT NOT NULL, record TEXT NOT NULL,
                                  base TEXT NOT NULL, saved_at TEXT NOT NULL, PRIMARY KEY(kind,item,language));
                                CREATE TABLE IF NOT EXISTS log(id INTEGER PRIMARY KEY, at TEXT NOT NULL, what TEXT NOT NULL, mark TEXT NOT NULL);
                                CREATE TRIGGER IF NOT EXISTS log_kept BEFORE UPDATE ON log BEGIN SELECT RAISE(ABORT,'the log is never changed'); END;
                                CREATE TRIGGER IF NOT EXISTS log_kept_too BEFORE DELETE ON log BEGIN SELECT RAISE(ABORT,'the log is never changed'); END;''')

    def db(self):
        return sqlite3.connect(self.folder / 'admin.sqlite', isolation_level=None, timeout=10)

    def keep(self, **more):
        self.settings.update(more)
        write_private(self.settings_file, json.dumps(self.settings, ensure_ascii=False, indent=1) + '\n')

    def log(self, what):
        """The private record of what was done. Each line carries a mark made from the line before it, so a line that is
        changed or taken out later is seen (log_whole). Never a password, a key, an activation password or hymn words."""
        at, what = now(), ' '.join(str(what).split())[:400]
        with closing(self.db()) as db:
            db.execute('BEGIN IMMEDIATE')
            last = db.execute('SELECT mark FROM log ORDER BY id DESC LIMIT 1').fetchone()
            db.execute('INSERT INTO log(at,what,mark) VALUES(?,?,?)', (at, what, log_mark(last[0] if last else '', at, what)))
            db.execute('COMMIT')

    def log_whole(self):
        before = ''
        with closing(self.db()) as db:
            for at, what, mark in db.execute('SELECT at,what,mark FROM log ORDER BY id'):
                if mark != log_mark(before, at, what):
                    return False
                before = mark
        return True


# ---------- the administrator password ----------

COST = {'n': 2 ** 17, 'r': 8, 'p': 1}  # the OWASP advice for scrypt: 128 MB for each try


def scrypt(password, salt, cost):
    return hashlib.scrypt(password.encode('utf-8'), salt=salt, n=cost['n'], r=cost['r'], p=cost['p'], maxmem=256 * 1024 * 1024)


def password_record(password):
    salt = secrets.token_bytes(16)
    return {**COST, 'salt': salt.hex(), 'hash': scrypt(password, salt, COST).hex()}


def right_password(record, password):
    made = scrypt(password, bytes.fromhex(record['salt']), record)
    return hmac.compare_digest(made, bytes.fromhex(record['hash']))


COMMON = ('password', 'qwerty', 'qwertyuiop', 'asdfghjkl', 'letmein', 'welcome', 'iloveyou', 'admin', 'administrator', 'foundationoftruth', 'foundation', 'foundationtruth', 'prexyll',
          'jesus', 'jesuschrist', 'jesusislord', 'godisgood', 'godislove', 'bible', 'church', 'hymnal', 'abcdefghij', 'abcdefgh', 'changeme', 'baptist', 'cebuano')


def good_password(password):
    if not isinstance(password, str) or not 10 <= len(password) <= 200:
        raise Problem('Choose a password of at least 10 letters. Four or five unrelated words are easy to remember and hard to guess.')
    plain = re.sub(r'[\W_\d]', '', password.lower())
    if len(set(password)) < 5 or password.isdigit() or any(plain in (w, w * 2) for w in COMMON):
        raise Problem('This password is too easy to guess. Use four or five unrelated words, not only numbers.')
    return password


# ---------- the lessons, the working copy and GitHub ----------

def same(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True)


class Content:
    """The master and the working copy of the app (the folder site/, a Git worktree of this repository)."""
    def __init__(self, home):
        self.home, self.site, self.lock = home, home.folder / 'site', threading.RLock()
        self.problem = ''

    # the master

    def master(self):
        path = self.home.settings.get('master')
        if not path:
            raise Problem('Choose your SQLite master first: open Settings.')
        if not Path(path).is_file():
            raise Problem(f'The database is not at its place: {path}. Connect the drive where it is, or open Settings.')
        return Path(path)

    def db(self):
        return editor.connect(self.master())

    def master_state(self):
        """The connected database. Its place is kept in the settings and opened by itself at every start; it is asked for
        again only when it is missing or cannot be opened, and even then the place is not forgotten."""
        path = self.home.settings.get('master')
        if not path:
            return {'path': '', 'ready': False, 'state': 'none', 'text': 'No database is connected yet. Choose your SQLite master once; the panel then opens it by itself.'}
        try:
            there = Path(path).is_file()
        except OSError:
            there = False
        if not there:
            return {'path': path, 'ready': False, 'state': 'missing', 'text': 'The database is not at its place. If it is on another drive, connect that drive and press Try again. Its place is remembered.'}
        try:
            with closing(editor.audit.connect_readonly(Path(path))) as db:
                version = db.execute('PRAGMA user_version').fetchone()[0]
                revisions, last = db.execute('SELECT count(*), max(saved_at) FROM lesson_revision').fetchone() if version >= 60 else (0, None)
        except (ValueError, sqlite3.Error, OSError) as error:
            return {'path': path, 'ready': False, 'state': 'unreadable', 'text': f'The database is there, but it cannot be opened: {error}'}
        ready = version >= 60
        return {'path': path, 'version': version, 'ready': ready, 'state': 'connected' if ready else 'old', 'revisions': revisions, 'last': last,
                'text': f'Version {version}.' + ('' if ready else ' It must be brought up to date before you can save lessons.')}

    def not_in(self, path):
        """How many saved changes of the connected database are not in another one."""
        query = 'SELECT kind,item,language,saved_at,action FROM lesson_revision'
        found = []
        for file in (self.master(), path):
            with closing(editor.audit.connect_readonly(Path(file))) as db:
                has = db.execute("SELECT 1 FROM sqlite_master WHERE name='lesson_revision'").fetchone()
                found.append(set(db.execute(query)) if has else set())
        return len(found[0] - found[1])

    def choose(self, path, sure=False):
        try:
            path = Path(str(path).strip().strip('"')).expanduser()
            there = path.is_file()
        except (OSError, ValueError, RuntimeError):
            there = False
        if not there:
            raise Problem('There is no file at that place.')
        path = path.resolve()
        try:
            with closing(editor.audit.connect_readonly(path)) as db:
                if not db.execute("SELECT 1 FROM sqlite_master WHERE name='content_release' OR name='lesson_revision'").fetchone() or not db.execute("SELECT 1 FROM sqlite_master WHERE name='dataset_record'").fetchone():
                    raise Problem('This is a SQLite file, but not the master of Foundation of Truth.')
        except (ValueError, sqlite3.Error) as error:
            if isinstance(error, Problem):
                raise
            raise Problem('This file is not a SQLite master of Foundation of Truth.') from None
        # The database in use is never left without being asked, and is copied first. Neither file is written over.
        now_ = self.master_state()
        if now_['ready'] and path != Path(now_['path']).resolve():
            if not sure:
                lost = self.not_in(path)
                raise Problem('Another database is connected, and your saved lessons are in it. To leave it, use Change Database.'
                              + (f' {lost} saved change{"s" if lost != 1 else ""} of the connected database {"are" if lost != 1 else "is"} not in the file you chose.' if lost else ''))
            self.backup('before changing the database')
        kept = self.home.folder / 'backups'
        if kept in path.parents:  # a backup stays a backup: work goes on in a copy of it
            folder = self.home.folder / 'masters' / datetime.now().strftime('%Y%m%d-%H%M%S-%f')
            folder.mkdir(parents=True)
            with closing(editor.audit.connect_readonly(path)) as a, closing(sqlite3.connect(folder / 'fot-master.sqlite')) as b:
                a.backup(b)
            path = folder / 'fot-master.sqlite'
        self.home.keep(master=str(path))
        self.home.log(f'Database connected: {path.name}')
        self.refresh()

    def bring_up_to_date(self, tell):
        folder = self.home.folder / 'masters' / datetime.now().strftime('%Y%m%d-%H%M%S')
        folder.parent.mkdir(exist_ok=True)
        tell('Checking the master and making a backup. This takes a few minutes; the file you gave is not changed.')
        done = run(sys.executable, ROOT / 'tools/fot_sync_master.py', '--master', self.master(), '--folder', folder, '--app', self.app(), check=False, timeout=3600)
        for line in done.stdout.splitlines()[-12:]:
            tell(line)
        made = sorted(folder.glob('master-v*.sqlite'), key=lambda p: int(re.search(r'v(\d+)', p.stem)[1]))
        if done.returncode or not made:
            raise Problem('The master could not be brought up to date: ' + ((done.stderr.strip().splitlines() or [''])[-1] or 'its content differs from the app. Keep the master you had, and ask for help with the lines above.'))
        final = folder / 'fot-master.sqlite'
        made[-1].replace(final)
        for old in made[:-1]:  # the steps in between, made here a moment ago
            old.unlink()
        shutil.rmtree(folder / 'app', ignore_errors=True)
        self.choose(final, sure=True)
        tell('The new master is in use. Your earlier file is unchanged; keep it as a backup.')

    # backups

    def backup(self, kind='by hand'):
        """A copy of the master, the drafts, the key vault and the locked hymnal, checked after writing."""
        while (folder := self.home.folder / 'backups' / f'{datetime.now().strftime("%Y-%m-%d %H-%M-%S")} {kind}').exists():
            time.sleep(.1)  # two in one second: each has its own folder
        folder.mkdir(parents=True)
        for source, name in ((self.home.settings.get('master') and self.master(), 'fot-master.sqlite'), (self.home.folder / 'admin.sqlite', 'admin.sqlite')):
            if source:
                with closing(sqlite3.connect(source)) as a, closing(sqlite3.connect(folder / name)) as b:
                    a.backup(b)
                    if b.execute('PRAGMA quick_check').fetchone() != ('ok',):
                        raise Problem('The backup could not be read back. Check the free space on this disk.')
        for f in (self.home.vault, self.home.pack, self.home.original):
            if f.exists():
                shutil.copyfile(f, folder / f.name)
        # Only copies the panel made by itself are cleared, and only when there are more than seven.
        for old in sorted((self.home.folder / 'backups').glob('* each day'))[:-7]:
            shutil.rmtree(old)
        self.home.log(f'Backup made ({kind})')
        return folder.name

    def daily_backup(self):
        today = datetime.now().strftime('%Y-%m-%d')
        if not any((self.home.folder / 'backups').glob(f'{today} *')):
            self.backup('each day')

    def backups(self):
        folder = self.home.folder / 'backups'
        return [{'name': d.name, 'size': sum(f.stat().st_size for f in d.iterdir()), 'holds': sorted(f.name for f in d.iterdir())} for d in sorted(folder.glob('*'), reverse=True) if d.is_dir()] if folder.exists() else []

    def restore_backup(self, name, parts):
        folder = self.home.folder / 'backups' / name
        if name not in {b['name'] for b in self.backups()}:
            raise Problem('There is no such backup.')
        self.backup('before putting back')
        if 'lessons' in parts:
            source = folder / 'fot-master.sqlite'
            if not source.exists():
                raise Problem('This backup has no master.')
            with closing(sqlite3.connect(source)) as a, closing(sqlite3.connect(self.master())) as b:
                a.backup(b)
        if 'hymnal' in parts:
            for f in (self.home.vault, self.home.pack):
                if (folder / f.name).exists():
                    shutil.copyfile(folder / f.name, f)
        self.home.log(f'Backup put back: {name}')
        self.refresh()

    # the working copy

    def branch(self):
        """Where Publish sends the changes: the review branch in use, or the one for content."""
        if self.home.settings.get('live'):
            return 'main'
        chosen = self.home.settings.get('branch')
        if chosen:
            return chosen
        here = run('git', 'rev-parse', '--abbrev-ref', 'HEAD', cwd=ROOT, check=False).stdout.strip()
        return here if here not in ('', 'HEAD', 'main') else REVIEW

    def git(self, *command, check=True, timeout=600):
        return run('git', *command, cwd=self.site, check=check, timeout=timeout)

    def remote_has(self, branch):
        return self.git('rev-parse', '--verify', '--quiet', f'refs/remotes/origin/{branch}', check=False).returncode == 0

    def app(self):
        return self.site if (self.site / 'index.html').is_file() else ROOT

    def prepare(self, fetch=False):
        """The working copy at the newest state of its branch, without the changes that were not published."""
        if not (self.site / '.git').exists():
            run('git', 'rev-parse', '--git-dir', cwd=ROOT)
            run('git', 'worktree', 'prune', cwd=ROOT)
            run('git', 'worktree', 'add', '--detach', self.site, 'HEAD', cwd=ROOT)
            if not fetch:
                fetch = None
        if fetch is not False:
            for branch in ('main', self.branch()):
                done = self.git('fetch', 'origin', f'+refs/heads/{branch}:refs/remotes/origin/{branch}', check=False, timeout=180)
                if done.returncode and fetch and "couldn't find remote ref" not in done.stderr:
                    raise Problem('GitHub could not be reached: ' + done.stderr.strip()[-300:])
        base = next((f'origin/{b}' for b in (self.branch(), 'main') if self.remote_has(b)), 'HEAD')
        self.git('reset', '--hard', base)
        self.git('clean', '-fd', '--', 'data', 'db')
        if not (self.site / 'admin/lesson-kinds.json').is_file():
            raise Problem(f'The app on the branch “{base}” is older than this panel, so its lessons cannot be shown or published from here yet.')

    def at_head(self, path):
        # Never with the panel's own input: on Windows, Git waits for ever when another part of the program is reading it.
        done = subprocess.run(['git', 'show', f'HEAD:{path}'], cwd=self.site, stdin=subprocess.DEVNULL, capture_output=True)
        return done.stdout.decode('utf-8') if done.returncode == 0 else ''

    def differences(self):
        """What the master has and the published app does not: (to publish, conflicts)."""
        out, clash, made, head = [], [], {}, {}
        with closing(self.db()) as db:
            if db.execute('PRAGMA user_version').fetchone()[0] < 60:
                return [], []
            known = {}
            for ident, kind, item, language, before, after, title in db.execute(
                    '''SELECT id,kind,item,language,before_payload,after_payload,coalesce(after_payload,before_payload) FROM lesson_revision ORDER BY id'''):
                entry = known.setdefault((kind, item, language), {'texts': set(), 'title': '', 'last': 0})
                entry['texts'] |= {same(json.loads(x)) for x in (before, after) if x}
                entry['title'], entry['last'] = json.loads(title)[editor.KINDS[kind]['title']], ident
            words = editor.render_words(db)
            import fot_translations as tr

            def table(text, kind, name):
                if (text, name) not in made:
                    made[text, name] = {editor.key_of(kind, r): same(r) for r in editor.records(kind, editor.spans(text)[name][0])}
                return made[text, name]

            for (kind, item, language), entry in known.items():
                asset, name = editor.place(kind, item)
                if language != 'en':
                    asset = f'data/topic-lessons.{language}.js' if kind == 'topic' else f'data/{editor.WORDS[kind]}.{language}.js'
                    if asset not in head:
                        fresh = tr.file('topic-lessons', language, tr.lessons(db, language)) if kind == 'topic' else words.get(asset, b'')
                        value = lambda text: json.loads(text[text.index(']=') + 2:].rstrip().rstrip(';')) if text else {}
                        head[asset] = value(self.at_head(asset)), value(fresh.decode('utf-8'))
                    was, is_ = ({k: same(v) for k, v in side.items()}.get(item) for side in head[asset])
                else:
                    if asset not in head:
                        head[asset] = self.at_head(asset), editor.render(db, asset).decode('utf-8')
                    was, is_ = (table(text, kind, name).get(item) for text in head[asset])
                    if was != is_ and was is not None and was not in entry['texts']:
                        clash.append({'kind': kind, 'item': item, 'language': language, 'title': entry['title']})
                        continue
                if was != is_:
                    out.append({'kind': kind, 'item': item, 'language': language, 'title': entry['title'], 'last': entry['last'], 'what': 'new' if was is None else 'removed' if is_ is None else 'changed'})
        return sorted(out, key=lambda x: -x['last']), clash

    def apply(self):
        """Puts every unpublished change of the master, and a new locked hymnal, into the working copy."""
        changes, clash = self.differences() if self.home.settings.get('master') else ([], [])
        if changes:
            with closing(self.db()) as db:
                editor.update_files(db, self.site, {(c['kind'], c['item'], c['language']) for c in changes})
        hymnal = self.home.pack.exists() and self.home.pack.read_text(encoding='utf-8') != self.at_head(PACK)
        if hymnal:
            shutil.copyfile(self.home.pack, self.site / PACK)
        return changes, clash, hymnal

    def refresh(self, fetch=False):
        with self.lock:
            self.problem = ''
            try:
                self.prepare(fetch)
                self.apply()
            except Problem as error:
                self.problem = str(error)
            except sqlite3.Error as error:  # the panel opens all the same, and Settings asks for the database again
                self.problem = f'The database cannot be opened: {error}. Open Settings.'

    def pending(self):
        if self.problem or not (self.site / 'index.html').is_file() or not self.home.settings.get('master'):
            return {'changes': [], 'conflicts': [], 'hymnal': False}
        changes, clash = self.differences()
        return {'changes': changes, 'conflicts': clash, 'hymnal': self.home.pack.exists() and self.home.pack.read_text(encoding='utf-8') != self.at_head(PACK)}

    def saved(self, kind, item, language):
        """After a save: the one lesson goes into the working copy, so the preview and the review app show it at once."""
        if not self.problem and (self.site / 'index.html').is_file():
            with closing(self.db()) as db:
                if kind == 'topic' or language != 'en' or editor.exists(db, kind, item):
                    languages = {'en', language}
                else:
                    languages = {'en'}
                editor.update_files(db, self.site, {(kind, item, x) for x in languages})

    # publishing

    def version_of(self, text):
        m = re.search(r"const V = 'be-v(\d+)'", text)
        return int(m[1]) if m else 0

    def raise_version(self, new):
        old = self.version_of((self.site / 'sw.js').read_text(encoding='utf-8'))
        for name, pattern, by in (('index.html', rf'\?v={old}\b', f'?v={new}'), ('fot-live.html', rf'\?v={old}\b', f'?v={new}'), ('sw.js', rf'be-v{old}\b', f'be-v{new}'),
                                  ('js/main.js', rf"'v{old}'", f"'v{new}'"), ('js/study.js', rf'>v{old}<', f'>v{new}<')):
            path = self.site / name
            text, times = re.subn(pattern, by, path.read_text(encoding='utf-8'))
            if not times:
                raise Problem(f'The version number was not found in {name}. Nothing was published.')
            path.write_bytes(text.encode('utf-8'))

    def publish(self, note, tell):
        node = shutil.which('node')
        if not node:
            raise Problem('Publishing needs Node.js, to list the changed files for the phones. Install it from nodejs.org and start the panel again.')
        if run('git', 'config', 'user.email', cwd=ROOT, check=False).stdout.strip() == '':
            raise Problem('Git does not know your name on this computer yet. Set user.name and user.email in Git once, then publish again.')
        for attempt in (1, 2):
            tell('Getting the newest version from GitHub…')
            self.prepare(fetch=True)
            changes, clash, hymnal = self.apply()
            if clash:
                raise Problem('GitHub has a newer text of ' + ', '.join(f'“{c["title"]}”' for c in clash[:5]) + ' that is not in your master. Nothing was published, so that text is not lost. Bring the master up to date first.')
            if not changes and not hymnal:
                return {'nothing': True}
            branch = self.branch()
            main = self.version_of(self.git('show', 'origin/main:sw.js', check=False).stdout)
            here = self.version_of((self.site / 'sw.js').read_text(encoding='utf-8'))
            # Phones notice an update by its number. A review branch that already has the next number keeps it.
            new = here + 1 if branch == 'main' or here <= main else here
            if new != here:
                self.raise_version(new)
            self.remember(changes, hymnal, new, note)
            tell('Checking the changed lessons and making the lists for offline use…')
            files = self.git('-c', 'core.quotepath=off', 'status', '--porcelain', '--untracked-files=all').stdout.splitlines()
            for f in (line[3:] for line in files):
                if f.startswith('data/') and (self.site / f).exists():
                    run(node, '--check', self.site / f)
            run(node, 'tools/build-library.mjs', cwd=self.site)
            run(node, 'tools/build-offline.mjs', cwd=self.site)
            guard.check(self.site)
            self.git('add', '-A')
            others = [f for f in self.git('-c', 'core.quotepath=off', 'diff', '--cached', '--name-only', '--no-renames', 'HEAD').stdout.splitlines() if not PUBLISHED.fullmatch(f)]
            if others:
                self.refresh()
                raise Problem('Nothing was published: files that a correction never changes are different: ' + ', '.join(others[:5]))
            title = f'Content: {len(changes)} change{"s" if len(changes) != 1 else ""} by the administrator' if changes else 'Cebuano hymnal: new locked file'
            lines = [f'- {c["what"]}: {c["title"]} ({editor.KINDS[c["kind"]]["label"]} {c["item"]}, {c["language"]})' for c in changes] + (['- Cebuano hymnal (locked)'] if hymnal else [])
            self.git('commit', '-m', title, '-m', '\n'.join(([note, ''] if note else []) + lines))
            size = sum(int(x.split('\t')[0]) for x in [f'{(self.site / f).stat().st_size}\t{f}' for f in self.git('show', '--name-only', '--format=', 'HEAD').stdout.split('\n') if f and (self.site / f).exists()])
            commit = self.git('rev-parse', 'HEAD').stdout.strip()
            tell(f'Sending to GitHub ({branch})…')
            done = self.git('push', 'origin', f'HEAD:refs/heads/{branch}', check=False, timeout=900)
            if done.returncode == 0:
                break
            if attempt == 2 or not re.search(r'rejected|non-fast-forward|fetch first', done.stderr):
                self.refresh()
                raise Problem('GitHub did not take the changes. They are still safe in your master. ' + done.stderr.strip()[-400:])
        self.git('fetch', 'origin', f'+refs/heads/{branch}:refs/remotes/origin/{branch}', check=False)
        if self.git('merge-base', '--is-ancestor', commit, f'refs/remotes/origin/{branch}', check=False).returncode:
            tell('GitHub took the changes, but they could not be read back yet. Look at the branch on GitHub.')
        self.home.log(f'Published {len(changes)} change(s){" and the locked hymnal" if hymnal else ""} to {branch} as v{new}: {commit[:8]}')
        url = re.sub(r'\.git$', '', self.git('remote', 'get-url', 'origin').stdout.strip())
        return {'branch': branch, 'version': new, 'commit': commit, 'changes': len(changes), 'hymnal': hymnal, 'size': size,
                'compare': f'{url}/compare/main...{branch}' if url.startswith('https://github.com/') and branch != 'main' else ''}

    def remember(self, changes, hymnal, version, note):
        """db/admin-edits.json: each piece of text that changed, with the piece it replaced. The tests that hold approved
        texts of older releases undo exactly these, so an ordinary correction never breaks or weakens a test."""
        path = self.site / EDITS
        log = json.loads(path.read_text(encoding='utf-8')) if path.exists() else []
        files = {}
        for f in self.git('diff', '--name-only', 'HEAD', '--', 'data').stdout.split('\n'):
            if f and f != PACK and (self.site / f).exists():
                old, new = self.at_head(f), (self.site / f).read_text(encoding='utf-8')
                files[f] = piece(new, old)
        log.append({'at': now(), 'version': version, 'note': note, 'changes': [{k: c[k] for k in ('what', 'kind', 'item', 'language', 'title')} for c in changes], 'hymnal': hymnal, 'files': files})
        path.write_bytes((json.dumps(log, ensure_ascii=False, indent=1) + '\n').encode('utf-8'))


def piece(new, old):
    """[new text, old text] of the part that differs, long enough to stand only once in the new file."""
    a, b = 0, 0
    while a < min(len(new), len(old)) and new[a] == old[a]:
        a += 1
    while b < min(len(new), len(old)) - a and new[-1 - b] == old[-1 - b]:
        b += 1
    while True:
        part = new[a:len(new) - b]
        if len(part) >= 20 and new.count(part) == 1 or a == 0 and b == 0:
            return [part, old[a:len(old) - b]]
        a, b = max(0, a - 20), max(0, b - 20)


# ---------- the local server ----------

class Panel:
    def __init__(self, home, port):
        self.home, self.content, self.port = home, Content(home), port
        self.sessions, self.failed, self.wait_until = {}, 0, 0
        self.setup = None if home.settings.get('password') else secrets.token_urlsafe(24)
        self.job, self.job_lock = None, threading.Lock()

    def address(self):
        return f'http://127.0.0.1:{self.port}/' + (f'#setup={self.setup}' if self.setup else '')

    def sign_in(self):
        key = secrets.token_urlsafe(32)
        self.sessions = {k: v for k, v in self.sessions.items() if self.alive(v)}
        self.sessions[key] = {'since': time.time(), 'seen': time.time(), 'token': secrets.token_urlsafe(32)}
        return key

    @staticmethod
    def alive(found):
        return found['seen'] > time.time() - IDLE and found['since'] > time.time() - LONGEST

    def try_password(self, password):
        left = self.wait_until - time.time()
        if left > 0:
            raise Problem(f'Too many wrong passwords. Wait {int(left) + 1} seconds.')
        if not isinstance(password, str) or len(password) > 1000 or not right_password(self.home.settings['password'], password):
            self.failed += 1
            if self.failed >= 5:
                self.wait_until = time.time() + min(900, 30 * 2 ** (self.failed - 5))
            self.home.log(f'Wrong administrator password ({self.failed} in a row)')
            raise Problem('This is not the administrator password.')
        self.failed = 0

    def start_job(self, name, work):
        with self.job_lock:
            if self.job and self.job['running']:
                raise Problem('Something is still running. Wait until it is finished.')
            job = self.job = {'name': name, 'running': True, 'lines': [], 'ok': None, 'result': None}

        def go():
            try:
                with self.content.lock:
                    job['result'] = work(job['lines'].append)
                job['ok'] = True
            except Problem as error:
                job.update(ok=False, lines=[*job['lines'], str(error)])
            except Exception as error:  # noqa: BLE001  the panel must say what happened
                traceback.print_exc()
                job.update(ok=False, lines=[*job['lines'], f'It stopped: {error}'])
            job['running'] = False
        threading.Thread(target=go, daemon=True).start()
        return {'started': name}


# what the page may ask for; every one needs a sign-in
def api_status(p, _):
    c, s = p.content, p.home.settings
    with c.lock:
        return {'master': c.master_state(), 'branch': c.branch(), 'live': bool(s.get('live')), 'problem': c.problem, 'git': bool(shutil.which('git')), 'node': bool(shutil.which('node')),
                'site': c.app() != ROOT, 'version': c.version_of((c.app() / 'sw.js').read_text(encoding='utf-8')), 'pending': c.pending() if c.master_state()['ready'] else {'changes': [], 'conflicts': [], 'hymnal': False},
                'drafts': drafts(p), 'vault': p.home.vault.exists(), 'pack': p.home.pack.exists(), 'original': p.home.original.exists(), 'folder': str(p.home.folder)}


def drafts(p):
    with closing(p.home.db()) as db:
        return [dict(zip(('kind', 'item', 'language', 'title', 'at'), r)) for r in db.execute('SELECT kind,item,language,title,saved_at FROM draft ORDER BY saved_at DESC')]


def api_listing(p, _):
    with p.content.lock, closing(p.content.db()) as db:
        editor.ready(db)
        return {'kinds': editor.KINDS, 'lessons': editor.listing(db), 'groups': editor.groups(db)}


def api_open(p, q):
    with p.content.lock, closing(p.content.db()) as db:
        out = editor.open_lesson(db, q['kind'], str(q['item']), q.get('language', 'en')) if str(q['item']) else {'kind': q['kind'], 'item': '', 'language': 'en', 'record': None, 'base': '', 'words': {}}
    with closing(p.home.db()) as db:
        row = db.execute('SELECT record,base,saved_at FROM draft WHERE kind=? AND item=? AND language=?', (q['kind'], str(q['item']), q.get('language', 'en'))).fetchone()
    return {**out, 'draft': row and {'record': json.loads(row[0]), 'base': row[1], 'at': row[2]}}


def api_draft(p, q):
    key = (q['kind'], str(q['item']), q.get('language', 'en'))
    if key[0] not in editor.KINDS or key[2] not in editor.LANGUAGES:
        raise Problem('This kind of lesson is not known.')
    with closing(p.home.db()) as db:
        if q.get('record') is None:
            db.execute('DELETE FROM draft WHERE kind=? AND item=? AND language=?', key)
        else:
            title = str(q['record'][editor.KINDS[key[0]]['title']] if not isinstance(q['record'], dict) else q['record'].get(editor.KINDS[key[0]]['title'], ''))
            db.execute('INSERT OR REPLACE INTO draft VALUES(?,?,?,?,?,?,?)', (*key, title, editor.dump(q['record']), q.get('base') or '', now()))
    return {'at': now()}


def api_check(p, q):
    """Checks a lesson as it is typed, without saving."""
    with p.content.lock, closing(p.content.db()) as db:
        try:
            record = editor.normal(db, q['kind'], q['record'])
            editor.check(db, q['kind'], record, q.get('language', 'en'))
            return {'problems': []}
        except Problem as error:
            return {'problems': error.problems}


def api_save(p, q):
    with p.content.lock:
        p.content.daily_backup()
        with closing(p.content.db()) as db:
            out = editor.save(db, q['kind'], str(q['item']), q['record'], q.get('base'), q.get('language', 'en'), str(q.get('note') or ''),
                              words_still_right=bool(q.get('wordsStillRight')), status=q.get('status', 'draft'))
        api_draft(p, {'kind': q['kind'], 'item': q['item'], 'language': q.get('language', 'en'), 'record': None})
        p.content.saved(q['kind'], out['item'], q.get('language', 'en'))
        p.home.log(f'Saved {editor.KINDS[q["kind"]]["one"]} {out["item"]} ({q.get("language", "en")})')
        return out


def api_delete(p, q):
    with p.content.lock:
        p.content.daily_backup()
        with closing(p.content.db()) as db:
            out = editor.delete(db, q['kind'], str(q['item']), q['base'])
        p.content.saved(q['kind'], str(q['item']), 'en')
        p.home.log(f'Removed {editor.KINDS[q["kind"]]["one"]} {q["item"]}')
        return out


def api_history(p, q):
    with p.content.lock, closing(p.content.db()) as db:
        editor.ready(db)
        return {'history': editor.history(db, q.get('kind'), q.get('item') and str(q['item']))}


def api_revision(p, q):
    with p.content.lock, closing(p.content.db()) as db:
        kind, item, language, record = editor.revision(db, int(q['id']), 'after' if q.get('side') == 'after' else 'before')
        return {'kind': kind, 'item': item, 'language': language, 'record': record}


def api_restore(p, q):
    with p.content.lock:
        p.content.daily_backup()
        with closing(p.content.db()) as db:
            kind, item, language, _ = editor.revision(db, int(q['id']), 'after' if q.get('side') == 'after' else 'before')
            out = editor.restore(db, int(q['id']), 'after' if q.get('side') == 'after' else 'before', q.get('base'))
        p.content.saved(kind, item, language)
        p.home.log(f'Put back an earlier {editor.KINDS[kind]["one"]} {item} ({language})')
        return {**out, 'kind': kind, 'language': language}


def api_settings(p, q):
    c, changed = p.content, {}
    if 'branch' in q:
        name = str(q['branch']).strip()
        if name and (not re.fullmatch(r'[A-Za-z0-9][\w./-]{0,80}', name) or '..' in name or name == 'main'):
            raise Problem('Write the name of a review branch, for example content-review.')
        changed['branch'] = name
    if 'live' in q:
        if q['live']:
            p.try_password(q.get('password'))  # the live app is for everyone: ask who is asking
        changed['live'] = bool(q['live'])
    p.home.keep(**changed)
    p.home.log('Settings: ' + ', '.join(f'{k} = {v}' for k, v in changed.items()))
    c.refresh(fetch=None)
    return api_status(p, q)


def api_master(p, q):
    with p.content.lock:
        if 'compare' in q:  # what would be left behind, asked before Change Database does anything
            try:
                path = Path(str(q['compare']).strip().strip('"')).expanduser()
                return {'lost': p.content.not_in(path) if path.is_file() and p.content.master_state()['ready'] else 0}
            except (ValueError, sqlite3.Error, OSError, RuntimeError):
                return {'lost': 0}  # choose() says what is wrong with the file
        p.content.choose(q.get('path', ''), sure=q.get('change') is True)
    return api_status(p, q)


def api_pick(p, q):
    """The computer's own window for choosing a file."""
    code = ("import tkinter,tkinter.filedialog as f;r=tkinter.Tk();r.withdraw();r.attributes('-topmost',True);"
            "print(f.askopenfilename(title='Choose the Foundation of Truth master',filetypes=[('SQLite','*.sqlite *.sqlite3 *.db'),('All files','*.*')]))")
    done = run(sys.executable, '-c', code, check=False)
    if done.returncode:
        raise Problem('The window for choosing a file could not open here. Copy the full path of the file into the box.')
    return {'path': done.stdout.strip()}


def api_vault(p, q):
    """The key vault. The page encrypts it with the administrator password before it comes here, so this never sees a key."""
    if 'box' in q:
        box = q['box']
        if not isinstance(box, dict) or box.get('format') != 'fot-admin-vault' or set(box) != {'format', 'version', 'kdf', 'iterations', 'salt', 'nonce', 'data'}:
            raise Problem('This is not a key vault. Nothing was saved.')
        if p.home.vault.exists():
            old = p.home.folder / 'vault-before.json'
            shutil.copyfile(p.home.vault, old)
        write_private(p.home.vault, json.dumps(box))
        return {'saved': True}
    return {'box': json.loads(p.home.vault.read_text(encoding='utf-8')) if p.home.vault.exists() else None}


def api_pack(p, q):
    """The locked Cebuano hymnal, made by the page. Only this goes into the app."""
    text = q['text']
    if not guard.valid_locked(text) or text.rstrip().endswith('=null;'):
        raise Problem('This is not a locked hymnal. Nothing was saved.')
    with p.content.lock:
        write_private(p.home.pack, text)
        if p.content.app() != ROOT and not p.content.problem:
            shutil.copyfile(p.home.pack, p.content.site / PACK)
    p.home.log('New locked Cebuano hymnal made')
    return {'bytes': len(text.encode('utf-8'))}


def api_original(p, q):
    """The supplied encrypted file is kept as it was, in the private folder."""
    if 'text' in q and not p.home.original.exists():
        if json.loads(q['text']).get('format') != 'fot-ceb-hymns':
            raise Problem('This is not the encrypted Cebuano hymnal.')
        write_private(p.home.original, q['text'])
        p.home.log('The original encrypted hymnal was kept')
    return {'kept': p.home.original.exists()}


def api_password(p, q):
    p.try_password(q.get('old'))
    good_password(q.get('new'))
    if p.home.vault.exists():
        api_vault(p, {'box': q.get('box')})  # encrypted again by the page, with the new password
    p.home.keep(password=password_record(q['new']))
    p.sessions.clear()  # every other window must sign in again; this one gets a new sign-in (do_POST)
    p.home.log('Administrator password changed')
    return {'changed': True}


def api_log(p, _):
    with closing(p.home.db()) as db:
        return {'log': [{'at': a, 'what': w} for a, w in db.execute('SELECT at,what FROM log ORDER BY id DESC LIMIT 300')], 'whole': p.home.log_whole()}


EVENTS = {'activation made': 'Activation password made for', 'activation reissued': 'Activation reissued for', 'activation revoked': 'Activation revoked for',
          'keys changed': 'Hymnal keys changed', 'vault opened': 'Key vault opened', 'hymnal set up': 'Cebuano hymnal set up'}


def api_event(p, q):
    """What the page did with the key vault, which this program cannot see. Only known words and the short name of a machine."""
    about = str(q.get('about') or '')
    if q.get('what') not in EVENTS or not re.fullmatch(r'[0-9A-Z]{4}-[0-9A-Z]{4}|', about):
        raise Problem('The request cannot be read.')
    p.home.log(f'{EVENTS[q["what"]]} {about}'.strip())
    return {}


def api_backup(p, q):
    with p.content.lock:
        if q.get('restore'):
            p.content.restore_backup(str(q['restore']), q.get('parts') or ['lessons'])
        elif q.get('make'):
            p.content.backup()
        return {'backups': p.content.backups(), 'folder': str(p.home.folder / 'backups')}


API = {'status': api_status, 'listing': api_listing, 'open': api_open, 'draft': api_draft, 'check': api_check, 'save': api_save, 'delete': api_delete, 'history': api_history,
       'revision': api_revision, 'restore': api_restore, 'settings': api_settings, 'master': api_master, 'pick': api_pick, 'vault': api_vault, 'pack': api_pack, 'original': api_original,
       'password': api_password, 'log': api_log, 'event': api_event, 'backup': api_backup,
       'job': lambda p, q: p.job or {'running': False, 'lines': [], 'ok': None},
       'refresh': lambda p, q: p.start_job('refresh', lambda tell: p.content.refresh(fetch=True)),
       'update': lambda p, q: p.start_job('update', p.content.bring_up_to_date),
       'publish': lambda p, q: p.start_job('publish', lambda tell: p.content.publish(str(q.get('note') or '')[:300], tell))}


class Handler(BaseHTTPRequestHandler):
    server_version, sys_version, protocol_version = 'FOT', '', 'HTTP/1.1'
    panel, timeout = None, 60  # a line on which nothing comes is closed

    def log_message(self, *args):  # addresses are not written anywhere
        pass

    def reply(self, status, body, kind='application/json', cookie=None, csp=PANEL_CSP):
        raw = body if isinstance(body, bytes) else json.dumps(body, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', kind + ('; charset=utf-8' if kind.startswith(('text/', 'application/json')) else ''))
        self.send_header('Content-Length', str(len(raw)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('X-Frame-Options', 'SAMEORIGIN' if csp == APP_CSP else 'DENY')
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
        self.send_header('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()')
        self.send_header('Content-Security-Policy', csp)
        if cookie is not None:
            self.send_header('Set-Cookie', cookie)
        self.end_headers()
        if self.command != 'HEAD':
            try:
                self.wfile.write(raw)
            except ConnectionError:  # the page was left while it loaded
                self.close_connection = True

    def here(self):
        """Only this computer's own browser, and only pages that came from this panel."""
        names = {f'127.0.0.1:{self.panel.port}', f'localhost:{self.panel.port}'}
        origin = self.headers.get('Origin')
        return self.headers.get('Host') in names and (origin is None or origin in {f'http://{n}' for n in names}) and self.headers.get('Sec-Fetch-Site', 'same-origin') in ('same-origin', 'none')

    def cookie(self):
        return f'fot_admin_{self.panel.port}'

    def session(self):
        m = re.search(rf'(?:^|;\s*){self.cookie()}=([\w-]+)', self.headers.get('Cookie', ''))
        found = m and self.panel.sessions.get(m[1])
        if found and self.panel.alive(found):
            found['seen'] = time.time()
            return m[1], found
        return None, None

    def do_GET(self):
        if not self.here():
            return self.reply(403, {'error': 'This panel answers only on this computer.'})
        path = unquote(urlsplit(self.path).path)
        if path == '/api/session':
            key, found = self.session()
            return self.reply(200, {'setup': bool(self.panel.setup), 'signedIn': bool(found), 'token': found and found['token']})
        if path == '/':
            return self.file(ROOT / 'admin', 'index.html')
        if path == '/favicon.ico':
            return self.file(ROOT, 'icons/icon-192.png')
        for start, folder, tops in (('/admin/', ROOT / 'admin', None), ('/fot/', ROOT, ('css', 'js', 'data', 'icons')), ('/app/', self.panel.content.app(), SHOWN)):
            if path.startswith(start):
                # The preview holds lessons that are not published yet, so it is only for the one who signed in.
                if start == '/app/' and not self.session()[1]:
                    return self.reply(401, {'error': 'Sign in first.'})
                return self.file(folder, path[len(start):] or 'index.html', tops, APP_CSP if start == '/app/' else PANEL_CSP)
        self.reply(404, {'error': 'Not found'})

    do_HEAD = do_GET

    def file(self, folder, name, tops=None, csp=PANEL_CSP):
        folder = folder.resolve()
        # Judged by where the file really is, after links, "..", and the short names of Windows are worked out.
        try:
            path = (folder / name).resolve()
            parts = path.relative_to(folder).parts
            found = path.is_file() and not re.search(r'[\x00-\x1f:\\]', name) and not any(x.startswith('.') for x in parts) and (not tops or parts[0] in tops)
        except (ValueError, OSError):
            found = False
        if not found:
            return self.reply(404, {'error': 'Not found'}, csp=csp)
        self.reply(200, path.read_bytes(), mimetypes.guess_type(path.name)[0] or 'application/octet-stream', csp=csp)

    def do_POST(self):
        size = self.headers.get('Content-Length') or ''
        size = int(size) if re.fullmatch(r'\d{1,8}', size) else -1
        if not self.here() or self.headers.get('Origin') is None or not 0 <= size <= 20_000_000:
            self.close_connection = True
            return self.reply(403, {'error': 'This panel answers only on this computer.'})
        if self.headers.get_content_type() != 'application/json':  # a form on another page cannot send this kind
            self.close_connection = True
            return self.reply(415, {'error': 'The request cannot be read.'})
        raw, p = self.rfile.read(size), self.panel
        name = urlsplit(self.path).path.removeprefix('/api/')
        try:
            q = json.loads(raw or b'{}')
            if not isinstance(q, dict):
                raise Problem('The request cannot be read.')
            attributes = '; Path=/; HttpOnly; SameSite=Strict'
            if name == 'setup':
                if not p.setup or not hmac.compare_digest(str(q.get('setup')), p.setup):
                    raise Problem('Open the address that the program showed when it started. The first password can be set only from there.')
                p.home.keep(password=password_record(good_password(q.get('password'))))
                p.setup = None
                p.home.log('Administrator password set')
            elif name == 'login':
                if p.setup:
                    raise Problem('The first password is not set yet.')
                p.try_password(q.get('password'))
                p.home.log('Signed in')
            if name in ('setup', 'login'):
                key = p.sign_in()
                return self.reply(200, {'token': p.sessions[key]['token']}, cookie=f'{self.cookie()}={key}{attributes}')
            key, found = self.session()
            if not found:
                return self.reply(401, {'error': 'Sign in first.'})
            if not hmac.compare_digest(self.headers.get('X-FOT-Admin', ''), found['token']):
                return self.reply(403, {'error': 'Open the panel again and sign in.'})
            if name == 'logout':
                p.sessions.pop(key, None)
                p.home.log('Signed out')
                return self.reply(200, {}, cookie=f'{self.cookie()}=; Max-Age=0{attributes}')
            if name not in API:
                return self.reply(404, {'error': 'Not found'})
            out = API[name](p, q)
            if name == 'password':
                key = p.sign_in()
                return self.reply(200, {**out, 'token': p.sessions[key]['token']}, cookie=f'{self.cookie()}={key}{attributes}')
            self.reply(200, out)
        except Problem as error:
            self.reply(409 if isinstance(error, editor.Conflict) else 400, {'error': str(error), 'problems': error.problems})
        except (KeyError, TypeError, IndexError, AttributeError, ValueError, RecursionError):
            traceback.print_exc()
            self.reply(400, {'error': 'The request cannot be read. Nothing was saved.'})
        except Exception as error:  # noqa: BLE001
            traceback.print_exc()
            p.home.log(f'Fault in “{name[:20]}”: {type(error).__name__}')
            self.reply(500, {'error': 'It did not work, and nothing was saved. The window “FOT Administrator” shows what happened.'})


class Server(ThreadingHTTPServer):
    daemon_threads = True
    # A page asks for some twenty files at once. With Python's usual five places in the line, Windows refuses the others, and the
    # page opens with a part missing.
    request_queue_size = 128

    def handle_error(self, request, client_address):
        """A page that is left while it loads closes the line: that is no fault."""
        if not isinstance(sys.exc_info()[1], ConnectionError):
            super().handle_error(request, client_address)


def serve(home, port):
    panel = Panel(home, port)
    handler = type('PanelHandler', (Handler,), {'panel': panel})
    server = Server(('127.0.0.1', port), handler)
    server.daemon_threads = True
    panel.port = server.server_address[1]
    return server, panel


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--home', type=Path, default=Path.home() / 'FOT-Admin', help='the private folder (default: FOT-Admin in your home folder)')
    parser.add_argument('--port', type=int, default=PORT)
    parser.add_argument('--no-browser', action='store_true', help='do not open the browser')
    parser.add_argument('--new-password', action='store_true', help='forget the password of the panel; the key vault still opens only with the old one')
    args = parser.parse_args()
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding='utf-8', errors='replace')
    home = Home(args.home)
    if args.new_password and home.settings.pop('password', None):
        home.keep()
        home.log('The password of the panel was cleared on this computer')
    try:
        server, panel = serve(home, args.port)
    except OSError:
        raise SystemExit(f'Port {args.port} is in use. Is the panel already open? Otherwise choose another with --port.') from None
    panel.content.refresh(fetch=None)
    print('Foundation of Truth — Administrator\n')
    print('Open this address in the browser of this computer' + (' to choose your administrator password:' if panel.setup else ':'))
    print('  ' + panel.address() + '\n')
    print(f'Private folder: {home.folder}')
    state = panel.content.master_state()
    if state['path']:
        print(f'Database: {state["path"]}\n  ' + ('Connected. ' if state['ready'] else '') + state['text'])
    if panel.content.problem:
        print('Note: ' + panel.content.problem)
    print('Close this window, or press Ctrl+C, to stop.', flush=True)
    if not args.no_browser:
        webbrowser.open(panel.address())
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('Stopped.')


if __name__ == '__main__':
    main()
