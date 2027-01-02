"""The Administrator panel's server: who may come in, what it keeps, and what Publish sends (to a practice repository)."""
from contextlib import closing
import http.client
import json
from pathlib import Path
import re
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import threading
import time
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path[:0] = [str(ROOT / 'tools'), str(ROOT / 'tests')]
import admin_master  # noqa: E402
import admin_site  # noqa: E402

PASSWORD = 'green river lamp seven'


class Visitor:
    """A browser: it keeps the cookie and the token of its page."""
    def __init__(self, port):
        self.port, self.cookie, self.token = port, '', ''

    def send(self, method, path, body=None, **headers):
        c = http.client.HTTPConnection('127.0.0.1', self.port, timeout=120)
        own = {'Origin': f'http://127.0.0.1:{self.port}', 'Content-Type': 'application/json'} if method == 'POST' else {}
        if self.cookie:
            own['Cookie'] = self.cookie
        if self.token:
            own['X-FOT-Admin'] = self.token
        raw = None if body is None else json.dumps(body).encode()
        c.request(method, path, raw, {k: v for k, v in {**own, **headers}.items() if v is not None})
        r = c.getresponse()
        data = r.read()
        if r.getheader('Set-Cookie'):
            self.cookie = r.getheader('Set-Cookie').split(';')[0]
        c.close()
        return r, data

    def api(self, name, **body):
        r, data = self.send('POST', f'/api/{name}', body)
        return r.status, json.loads(data)

    def ok(self, name, **body):
        status, out = self.api(name, **body)
        if status != 200:
            raise AssertionError(f'{name}: {status} {out}')
        return out

    def sign_in(self, **body):
        status, out = self.api('setup' if 'setup' in body else 'login', **body)
        self.token = out.get('token', '')
        return status

    def finish(self, name, **body):
        self.ok(name, **body)
        for _ in range(600):
            job = self.ok('job')
            if not job['running']:
                return job
            time.sleep(.1)
        raise AssertionError(f'{name} did not finish')


class Admin(unittest.TestCase):
    """The tests run in the order of their names: one administrator, from the first start to a publish."""
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        folder = Path(cls.temp.name)
        cls.app, cls.remote = admin_site.build(folder / 'practice')
        cls.master = admin_master.build(folder / 'master.sqlite')
        # The server of the practice copy, so that nothing can touch this repository.
        code = (cls.app / 'tools/fot_admin.py').read_text(encoding='utf-8')
        spec = {'__file__': str(cls.app / 'tools/fot_admin.py'), '__name__': 'practice_admin'}
        exec(compile(code, spec['__file__'], 'exec'), spec)
        cls.code, cls.home = spec, spec['Home'](folder / 'private')
        cls.server, cls.panel = spec['serve'](cls.home, 0)
        cls.panel.content.refresh(fetch=None)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.me = Visitor(cls.panel.port)

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.temp.cleanup()

    def published(self, branch, path):
        return subprocess.run(['git', 'show', f'{branch}:{path}'], cwd=self.remote, capture_output=True, check=True).stdout.decode('utf-8')

    def test_01_nothing_opens_before_the_first_password(self):
        stranger = Visitor(self.panel.port)
        self.assertEqual(stranger.api('login', password=PASSWORD)[0], 400)
        self.assertEqual(stranger.sign_in(setup='guess', password=PASSWORD), 400)
        self.assertEqual(stranger.sign_in(setup=self.panel.setup, password='short'), 400)
        self.assertEqual(stranger.sign_in(setup=self.panel.setup, password='123456789012'), 400)
        link = self.panel.setup
        self.assertIn(link, self.panel.address())
        self.assertEqual(self.me.sign_in(setup=link, password=PASSWORD), 200)
        self.assertEqual(stranger.sign_in(setup=link, password=PASSWORD), 400, 'the first link works once')

    def test_02_every_request_needs_a_sign_in_a_token_and_this_computer(self):
        for name in self.code['API']:
            self.assertEqual(Visitor(self.panel.port).api(name)[0], 401, name)
        other = Visitor(self.panel.port)
        other.cookie = self.me.cookie  # another page that could send the cookie still has no token
        self.assertEqual(other.api('status')[0], 403)
        for header in ({'Origin': 'https://evil.example'}, {'Origin': None}, {'Host': 'evil.example'}, {'Sec-Fetch-Site': 'cross-site'}):
            self.assertEqual(self.me.send('POST', '/api/status', {}, **header)[0].status, 403, header)
        self.assertEqual(self.me.send('GET', '/', Host='evil.example')[0].status, 403)
        r, _ = self.me.send('POST', '/api/status', {})
        self.assertEqual((r.status, r.getheader('X-Frame-Options'), r.getheader('Cache-Control')), (200, 'DENY', 'no-store'))

    def test_03_the_password_is_kept_only_as_a_hash_and_the_cookie_is_protected(self):
        text = self.home.settings_file.read_text(encoding='utf-8')
        self.assertNotIn(PASSWORD, text)
        self.assertEqual(set(json.loads(text)['password']), {'n', 'r', 'p', 'salt', 'hash'})
        r, _ = Visitor(self.panel.port).send('POST', '/api/login', {'password': PASSWORD})
        self.assertIn('HttpOnly', r.getheader('Set-Cookie'))
        self.assertIn('SameSite=Strict', r.getheader('Set-Cookie'))
        self.assertNotIn(str(self.app), str(self.home.folder))
        with self.assertRaises(SystemExit):
            self.code['Home'](self.app / 'private')

    def test_04_many_wrong_passwords_must_wait(self):
        for _ in range(5):
            self.assertEqual(Visitor(self.panel.port).sign_in(password='wrong'), 400)
        status, out = Visitor(self.panel.port).api('login', password=PASSWORD)
        self.assertEqual(status, 400)
        self.assertIn('Wait', out['error'])
        self.panel.wait_until, self.panel.failed = 0, 0
        self.assertEqual(Visitor(self.panel.port).sign_in(password=PASSWORD), 200)

    def test_05_only_the_files_of_the_panel_and_the_app_are_served(self):
        for path, status in (('/', 200), ('/admin/lesson-kinds.json', 200), ('/fot/css/app.css', 200), ('/app/', 200), ('/app/data/lessons.js', 200), ('/fot/tools/fot_admin.py', 404),
                             ('/app/.git', 404), ('/app/../../private/settings.json', 404), ('/app/%2e%2e/%2e%2e/private/settings.json', 404), ('/admin/../tools/fot_admin.py', 404), ('/fot/css/%2e%2e/%2e%2e/CLAUDE.md', 404)):
            self.assertEqual(self.me.send('GET', path)[0].status, status, path)

    def test_06_choosing_the_master(self):
        self.assertFalse(self.me.ok('status')['master']['ready'])
        self.assertEqual(self.me.api('listing')[0], 400)
        self.assertEqual(self.me.api('master', path=str(self.app / 'index.html'))[0], 400)
        self.assertEqual(self.me.api('master', path=str(self.home.folder / 'admin.sqlite'))[0], 400)
        state = self.me.ok('master', path=f'"{self.master}"')
        self.assertTrue(state['master']['ready'])
        self.assertEqual((state['problem'], state['branch'], state['pending']['changes']), ('', 'content-review', []))
        listing = self.me.ok('listing')
        self.assertGreaterEqual(len(listing['lessons']['lesson']), 129)  # lessons can be added in the panel

    def test_07_a_draft_is_kept_and_the_master_waits(self):
        opened = self.me.ok('open', kind='lesson', item='5')
        record = opened['record']
        record[7] = 'A draft opening.'
        self.me.ok('draft', kind='lesson', item='5', language='en', record=record, base=opened['base'])
        again = self.me.ok('open', kind='lesson', item='5')
        self.assertEqual(again['draft']['record'][7], 'A draft opening.')
        self.assertNotEqual(again['record'][7], 'A draft opening.')
        self.assertEqual([(d['kind'], d['item']) for d in self.me.ok('status')['drafts']], [('lesson', '5')])

    def test_08_save_once_and_the_app_copy_shows_it(self):
        opened = self.me.ok('open', kind='lesson', item='5')
        record = opened['draft']['record']
        record[8].append(['A new point', 'God is **faithful**.', ['1 Corinthians 1:9'], []])
        self.assertEqual(self.me.ok('check', kind='lesson', record=record)['problems'], [])
        bad = json.loads(json.dumps(record))
        bad[8][-1][2] = ['John 99:1']
        self.assertEqual(self.me.ok('check', kind='lesson', record=bad)['problems'][0][0], f'8.{len(bad[8]) - 1}.2')
        status, out = self.me.api('save', kind='lesson', item='5', record=bad, base=opened['base'])
        self.assertEqual((status, out['problems'][0][0]), (400, f'8.{len(bad[8]) - 1}.2'))
        saved = self.me.ok('save', kind='lesson', item='5', record=record, base=opened['base'], note='A new point')
        self.assertTrue(saved['changed'])
        self.assertEqual(self.me.api('save', kind='lesson', item='5', record=record, base=opened['base'])[0], 409, 'an old copy may not overwrite a newer save')
        self.assertIn('God is **faithful**.', self.me.send('GET', '/app/data/lessons.js')[1].decode())
        self.assertEqual(self.me.ok('status')['drafts'], [])
        self.assertEqual([c['title'] for c in self.me.ok('status')['pending']['changes']], [record[1]])
        self.assertTrue(any('each day' in b['name'] for b in self.me.ok('backup')['backups']), 'the first save of a day makes a backup')

    def test_09_save_does_not_publish(self):
        self.assertNotIn('God is **faithful**.', self.published('main', 'data/lessons.js'))
        self.assertEqual(admin_site.git(self.remote, 'branch', '--list').split(), ['*', 'main'])
        self.assertEqual(admin_site.git(self.app, 'status', '--porcelain'), '', 'the repository of the administrator itself stays clean')

    def test_10_publish_sends_only_what_changed(self):
        before = {f: self.published('main', f) for f in ('data/lessons.js', 'data/theology.js', 'data/curriculum-lessons.js')}
        job = self.me.finish('publish', note='First correction')
        self.assertTrue(job['ok'], job)
        result = job['result']
        version = int(re.search(r'be-v(\d+)', self.published('main', 'sw.js'))[1])
        self.assertEqual((result['branch'], result['version'], result['changes']), ('content-review', version + 1, 1))
        self.assertEqual({f: self.published('main', f) for f in before}, before, 'main changed')
        review = self.published('content-review', 'data/lessons.js')
        self.assertIn('God is **faithful**.', review)
        new = {f: self.published('content-review', f) for f in ('index.html', 'fot-live.html', 'sw.js', 'js/main.js', 'js/study.js')}
        for f, text in new.items():
            self.assertNotRegex(text, rf'(\?v=|be-v|\'v|>v){version}\b', f)
        files = set(admin_site.git(self.remote, 'diff', '--name-only', 'main', 'content-review').split())
        self.assertLessEqual(files, {'data/lessons.js', 'data/teaching-library.js', 'offline-manifest.json', 'db/admin-edits.json', *new})
        manifest = json.loads(self.published('content-review', 'offline-manifest.json'))
        self.assertEqual(manifest['version'], version + 1)
        # The log lets the tests of the approved texts undo the edit exactly.
        log = json.loads(self.published('content-review', 'db/admin-edits.json'))[-1]
        text = review
        new_part, old_part = log['files']['data/lessons.js']
        self.assertEqual(text.count(new_part), 1)
        self.assertEqual(text.replace(new_part, old_part), before['data/lessons.js'])
        self.assertEqual(self.me.ok('status')['pending']['changes'], [])
        self.assertTrue(self.me.finish('publish')['result']['nothing'])

    def test_11_a_second_publish_builds_on_the_first(self):
        hymn = self.me.ok('open', kind='hymn', item='E001')
        hymn['record']['textCheck'] = 'Checked again.'
        self.me.ok('save', kind='hymn', item='E001', record=hymn['record'], base=hymn['base'])
        words = self.me.ok('open', kind='lesson', item='7', language='tl')
        words['record'][1] = 'Pamagat sa Tagalog'
        self.me.ok('save', kind='lesson', item='7', language='tl', record=words['record'], base=words['base'])
        job = self.me.finish('publish')
        self.assertTrue(job['ok'], job)
        self.assertEqual(job['result']['changes'], 2)
        self.assertIn('God is **faithful**.', self.published('content-review', 'data/lessons.js'))
        self.assertIn('Checked again.', self.published('content-review', 'data/fot-english-hymns.js'))
        self.assertIn('Pamagat sa Tagalog', self.published('content-review', 'data/lessons.tl.js'))
        self.assertIn('data/lessons.tl.js?v=', self.published('content-review', 'offline-manifest.json'))
        self.assertEqual(admin_site.git(self.remote, 'rev-list', '--count', 'main..content-review').strip(), '2')

    def test_12_a_newer_text_on_github_is_never_overwritten(self):
        other = Path(self.temp.name) / 'other'
        admin_site.git(Path(self.temp.name), 'clone', '--quiet', '-b', 'content-review', str(self.remote), str(other))
        text = (other / 'data/lessons.js').read_text(encoding='utf-8')
        (other / 'data/lessons.js').write_bytes(text.replace('A draft opening.', 'An opening written somewhere else.').encode())
        for c in (('config', 'user.name', 'Other'), ('config', 'user.email', 'o@example.invalid'), ('commit', '--quiet', '-am', 'Other'), ('push', '--quiet', 'origin', 'content-review')):
            admin_site.git(other, *c)
        lesson = self.me.ok('open', kind='lesson', item='5')
        lesson['record'][1] += ' (new)'
        self.me.ok('save', kind='lesson', item='5', record=lesson['record'], base=lesson['base'])
        job = self.me.finish('publish')
        self.assertFalse(job['ok'])
        self.assertIn('newer text', job['lines'][-1])
        self.assertIn('An opening written somewhere else.', self.published('content-review', 'data/lessons.js'))
        past = self.me.ok('history', kind='lesson', item='5')['history']
        self.me.ok('restore', id=past[0]['id'])
        for c in (('reset', '--quiet', '--hard', 'HEAD~1'), ('push', '--quiet', '--force', 'origin', 'content-review')):
            admin_site.git(other, *c)

    def test_13_history_and_restore(self):
        past = self.me.ok('history', kind='lesson', item='5')['history']
        first = past[-1]
        self.assertEqual(first['note'], 'A new point')
        self.assertNotEqual(self.me.ok('revision', id=first['id'])['record'], self.me.ok('revision', id=first['id'], side='after')['record'])
        self.me.ok('restore', id=first['id'])
        self.assertNotIn('God is **faithful**.', self.me.send('GET', '/app/data/lessons.js')[1].decode())
        self.assertEqual(self.me.ok('history', kind='lesson', item='5')['history'][0]['action'], 'restore')

    def test_14_backup_and_restore(self):
        made = self.me.ok('backup', make=True)['backups'][0]
        self.assertIn('fot-master.sqlite', made['holds'])
        opened = self.me.ok('open', kind='lesson', item='9')
        opened['record'][1] = 'Changed after the backup'
        self.me.ok('save', kind='lesson', item='9', record=opened['record'], base=opened['base'])
        self.assertEqual(self.me.api('backup', restore='../private')[0], 400)
        self.me.ok('backup', restore=made['name'], parts=['lessons'])
        self.assertNotEqual(self.me.ok('open', kind='lesson', item='9')['record'][1], 'Changed after the backup')
        self.assertTrue(any('before putting back' in b['name'] for b in self.me.ok('backup')['backups']))

    def test_15_the_vault_and_the_locked_hymnal_take_only_what_they_should(self):
        self.assertEqual(self.me.api('vault', box={'keys': 'plain'})[0], 400)
        self.assertEqual(self.me.api('pack', text='const FOT_CEBUANO_LOCKED=[{"title":"Plain"}];')[0], 400)
        self.assertEqual(self.me.api('pack', text='const FOT_CEBUANO_LOCKED=null;\n')[0], 400)
        self.assertFalse(self.home.vault.exists() or self.home.pack.exists())

    def test_16_the_live_app_needs_the_password_again(self):
        self.assertEqual(self.me.api('settings', live=True)[0], 400)
        self.assertEqual(self.me.api('settings', branch='main')[0], 400)
        self.assertEqual(self.me.api('settings', branch='--force')[0], 400)
        self.assertTrue(self.me.ok('settings', live=True, password=PASSWORD)['live'])
        self.assertFalse(self.me.ok('settings', live=False)['live'])

    def test_17_sign_out(self):
        self.assertEqual(self.me.api('logout')[0], 200)
        self.assertEqual(self.me.api('status')[0], 401)

    def test_18_no_secret_in_the_practice_repository(self):
        for branch in ('main', 'content-review'):
            found = subprocess.run(['git', 'grep', '-lF', '-e', PASSWORD, '-e', json.loads(self.home.settings_file.read_text(encoding='utf-8'))['password']['hash'], branch], cwd=self.remote, capture_output=True, text=True)
            self.assertEqual(found.stdout, '')


if __name__ == '__main__':
    unittest.main()
