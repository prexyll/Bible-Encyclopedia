"""Security of the Administrator panel: what a stranger, another page, a damaged request or a changed file can do. It runs on a
practice copy. The list of requirements, with the results, is docs/v267/SECURITY.md."""
from contextlib import closing
import json
import os
from pathlib import Path
import socket
import sqlite3
import subprocess
import sys
import tempfile
import threading
import time
import unittest
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
import admin_master  # noqa: E402
import admin_site  # noqa: E402
from test_fot_admin import PASSWORD, Visitor  # noqa: E402

HOSTILE = ["' OR '1'='1", "5'; DROP TABLE dataset_record;--", '"><img src=x onerror=alert(1)>', '../../../etc/passwd', '..\\..\\settings.json', '\x00', '5\n6', '𝕏' * 50, '-1', '1e9', '{{7*7}}', '%00', 'A' * 5000]


class Security(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        folder = Path(cls.temp.name)
        cls.app, cls.remote = admin_site.build(folder / 'practice')
        cls.master = admin_master.build(folder / 'master.sqlite')
        code = (cls.app / 'tools/fot_admin.py').read_text(encoding='utf-8')
        cls.code = {'__file__': str(cls.app / 'tools/fot_admin.py'), '__name__': 'practice_admin_security'}
        exec(compile(code, cls.code['__file__'], 'exec'), cls.code)
        cls.home = cls.code['Home'](folder / 'private')
        cls.server, cls.panel = cls.code['serve'](cls.home, 0)
        cls.panel.content.refresh(fetch=None)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.me = Visitor(cls.panel.port)
        assert cls.me.sign_in(setup=cls.panel.setup, password=PASSWORD) == 200
        cls.me.ok('master', path=str(cls.master))

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.temp.cleanup()

    def setUp(self):
        self.panel.failed, self.panel.wait_until = 0, 0

    def test_a_page_that_asks_for_everything_at_once_is_not_refused(self):
        # On Windows the sixth file at one moment was refused, and the page opened without a part of its program (2027-01-02).
        home = self.code['Home'](Path(self.temp.name) / 'busy')
        server, panel = self.code['serve'](home, 0)  # nobody answers yet: all of them wait in the line
        waiting = []
        try:
            for n in range(40):
                try:
                    waiting.append(socket.create_connection(('127.0.0.1', panel.port), timeout=3))
                except OSError as error:
                    self.fail(f'only {n} connections found a place: {error}')
        finally:
            for s in waiting:
                s.close()
            server.server_close()

    def test_programs_never_get_the_input_of_the_panel(self):
        # On Windows `git show` waited for ever while another part of the program read that input, and with it every page (2027-01-02).
        with mock.patch('subprocess.run', wraps=subprocess.run) as run:
            self.assertIn('const LESSONS', self.panel.content.at_head('data/lessons.js'))
            self.panel.content.git('status', '--short')
        self.assertEqual([c.kwargs.get('stdin') for c in run.call_args_list], [subprocess.DEVNULL] * 2)

    def raw(self, text):
        with socket.create_connection(('127.0.0.1', self.panel.port), timeout=10) as s:
            s.sendall(text.encode('latin-1'))
            s.settimeout(5)
            got = b''
            try:
                while b'\r\n' not in got:
                    more = s.recv(4096)
                    if not more:
                        break
                    got += more
            except TimeoutError:
                return 'no answer'
        return got.split(b'\r\n')[0].decode('latin-1')

    def contents(self):
        with closing(sqlite3.connect(self.master)) as db:
            return list(db.iterdump())

    def test_it_listens_only_on_this_computer(self):
        self.assertEqual(self.server.server_address[0], '127.0.0.1')

    def test_headers_of_every_kind_of_answer(self):
        for path in ('/', '/admin/panel.js', '/fot/js/core.js', '/app/index.html', '/nothing', '/api/session'):
            r, _ = self.me.send('GET', path)
            csp = r.getheader('Content-Security-Policy')
            self.assertEqual((r.getheader('X-Content-Type-Options'), r.getheader('Cache-Control'), r.getheader('Referrer-Policy'), r.getheader('Cross-Origin-Resource-Policy'), r.getheader('Cross-Origin-Opener-Policy')),
                             ('nosniff', 'no-store', 'no-referrer', 'same-origin', 'same-origin'), path)
            self.assertIn("default-src 'none'", csp)
            self.assertIn("script-src 'self';", csp)
            self.assertIn("frame-ancestors 'self'" if path.startswith('/app/') else "frame-ancestors 'none'", csp, path)
            self.assertNotIn('Python', r.getheader('Server') or '')
        self.assertNotIn('unsafe', self.code['APP_CSP'].split('script-src')[1].split(';')[0])

    def test_unpublished_lessons_are_shown_only_after_signing_in(self):
        for path in ('/app/', '/app/data/lessons.js', '/app/sw.js'):
            self.assertEqual(Visitor(self.panel.port).send('GET', path)[0].status, 401, path)
            self.assertEqual(self.me.send('GET', path)[0].status, 200, path)

    def test_no_path_leaves_the_app(self):
        (self.panel.content.site / 'work').mkdir(exist_ok=True)
        (self.panel.content.site / 'work/master.sqlite').write_text('secret', encoding='utf-8')
        if os.name == 'posix':
            (self.panel.content.site / 'data/link.js').symlink_to(self.home.settings_file)
        for path in ('/app/work/master.sqlite', '/app/work%5Cmaster.sqlite', '/app/.git', '/app/%2egit/config', '/app/data/../.git', '/app/data/link.js', '/app/tools/fot_admin.py', '/app/CLAUDE.md', '/app/db/admin-edits.json',
                     '/app/data/%2e%2e/%2e%2e/settings.json', '/app/..%2f..%2fsettings.json', '/app/..%5c..%5csettings.json', '/app//etc/passwd', '/app/C:/Windows/win.ini', '/app/data/lessons.js%00.html', '/app/data/lessons.js::$DATA',
                     '/fot/db/x', '/fot/js/../../private/vault.json', '/admin/..%2f.git%2fconfig', '/admin//etc/passwd', '/app/data/' + 'a' * 5000):
            self.assertEqual(self.me.send('GET', path)[0].status, 404, path[:80])
        if os.name == 'posix':
            (self.panel.content.site / 'data/link.js').unlink()

    def test_only_json_from_this_panel_is_read(self):
        for kind in ('text/plain', 'application/x-www-form-urlencoded', 'multipart/form-data', None):
            self.assertEqual(self.me.send('POST', '/api/status', {}, **{'Content-Type': kind})[0].status, 415, kind)
        head = f'Host: 127.0.0.1:{self.panel.port}\r\nOrigin: http://127.0.0.1:{self.panel.port}\r\nContent-Type: application/json\r\n'
        for size in ('-1', 'abc', '99999999999', '30000000', '1e3', '٣'.encode().decode('latin-1')):
            self.assertIn('403', self.raw(f'POST /api/status HTTP/1.1\r\n{head}Content-Length: {size}\r\n\r\n'), size)
        for method in ('PUT', 'DELETE', 'TRACE', 'OPTIONS', 'CONNECT'):
            self.assertIn('501', self.raw(f'{method} /api/status HTTP/1.1\r\n{head}\r\n'), method)
        self.assertEqual(self.me.ok('status')['problem'], '')

    def test_hostile_values_change_nothing_and_give_no_fault(self):
        before = self.contents()
        for name in ('open', 'draft', 'check', 'save', 'delete', 'history', 'revision', 'restore', 'event', 'pack', 'vault', 'master', 'backup', 'settings', 'original'):
            for bad in HOSTILE:
                for body in ({'kind': bad, 'item': bad, 'language': bad, 'record': bad, 'base': bad, 'id': bad, 'side': bad}, {'kind': 'lesson', 'item': bad, 'language': 'en', 'base': bad, 'id': bad, 'record': {'x': bad}},
                             {'kind': 'lesson', 'item': '5', 'language': bad, 'record': [bad], 'base': ''}, {'box': {'format': bad}, 'text': bad, 'path': bad, 'restore': bad, 'branch': '-' + bad, 'what': bad, 'about': bad}):
                    status, out = self.me.api(name, **body)
                    self.assertLess(status, 500, (name, bad[:40], out))
                    self.assertNotIn('Traceback', json.dumps(out))
        for raw in (b'[]', b'{', b'null', b'"x"', b'{"kind":' + b'[' * 100000 + b']' * 100000 + b'}', b'\xff\xfe'):
            status = self.send_raw('/api/open', raw)
            self.assertEqual(status, 400, raw[:20])
        self.assertEqual([x for x in self.contents() if 'sqlite_sequence' not in x], [x for x in before if 'sqlite_sequence' not in x])
        self.assertEqual(self.me.ok('status')['branch'], 'content-review')

    def test_words_that_look_like_sql_are_kept_as_words(self):
        # ZAP's active scan called this place "SQL injection", because each answer holds another time of day. It is not: the two
        # opposite conditions are kept letter for letter, and the same number of drafts is there afterwards.
        for words in ('x AND 1=1 -- ', 'x AND 1=2 -- ', "x'); DELETE FROM draft; --", "' UNION SELECT at FROM log --"):
            count = len(self.me.ok('status')['drafts'])
            self.me.ok('draft', kind='lesson', item='7', language='tl', record=[0, words], base=words)
            self.assertEqual(self.me.ok('open', kind='lesson', item='7', language='tl')['draft']['record'], [0, words])
            self.assertEqual(len(self.me.ok('status')['drafts']), count + 1)
            self.me.ok('draft', kind='lesson', item='7', language='tl', record=None)
            self.assertEqual(len(self.me.ok('status')['drafts']), count)
        # And the one called "Spring4Shell": a name of a Java program in the address. This is no Java program, and nothing
        # after the question mark is read: the answer is the ordinary one.
        status, out = self.me.api('open?class.module.classLoader.DefaultAssertionStatus=nonsense', kind='lesson', item='5')
        self.assertEqual((status, out), (200, self.me.ok('open', kind='lesson', item='5')))

    def send_raw(self, path, body):
        import http.client
        c = http.client.HTTPConnection('127.0.0.1', self.panel.port, timeout=30)
        c.request('POST', path, body, {'Origin': f'http://127.0.0.1:{self.panel.port}', 'Content-Type': 'application/json', 'Cookie': self.me.cookie, 'X-FOT-Admin': self.me.token})
        status = c.getresponse().status
        c.close()
        return status

    def test_a_sign_in_ends(self):
        for field, past in (('seen', self.code['IDLE']), ('since', self.code['LONGEST'])):
            other = Visitor(self.panel.port)
            self.assertEqual(other.sign_in(password=PASSWORD), 200)
            self.assertEqual(other.api('status')[0], 200)
            self.panel.sessions[other.cookie.split('=')[1]][field] = time.time() - past - 1
            self.assertEqual(other.api('status')[0], 401, field)
        other = Visitor(self.panel.port)
        other.sign_in(password=PASSWORD)
        cookie = other.cookie
        other.ok('logout')
        other.cookie = cookie  # a copied cookie is worth nothing after signing out
        self.assertEqual(other.api('status')[0], 401)

    def test_a_new_password_ends_every_other_sign_in(self):
        other = Visitor(self.panel.port)
        other.sign_in(password=PASSWORD)
        for new in ('password1234', 'FoundationOfTruth!', 'jesus-is-lord-7', 'aaaaaaaaaaaa', 'x' * 201):
            self.assertEqual(self.me.api('password', old=PASSWORD, new=new)[0], 400, new)
        self.me.token = self.me.ok('password', old=PASSWORD, new='blue window seed eleven')['token']
        self.assertEqual(other.api('status')[0], 401)
        self.assertEqual(self.me.api('status')[0], 200)
        self.me.token = self.me.ok('password', old='blue window seed eleven', new=PASSWORD)['token']
        kept = json.loads(self.home.settings_file.read_text(encoding='utf-8'))['password']
        self.assertEqual((kept['n'], kept['r'], kept['p']), (2 ** 17, 8, 1))

    def test_the_record_is_private_complete_and_shows_a_change(self):
        Visitor(self.panel.port).sign_in(password='a wrong one')
        self.me.ok('event', what='activation made', about='4392-620B')
        self.assertEqual(self.me.api('event', what='activation made', about='<script>')[0], 400)
        log = self.me.ok('log')
        words = [x['what'] for x in log['log']]
        self.assertTrue(log['whole'])
        self.assertIn('Activation password made for 4392-620B', words)
        self.assertTrue(any(x.startswith('Wrong administrator password') for x in words))
        self.assertFalse([x for x in words if PASSWORD in x or 'a wrong one' in x])
        file = self.home.folder / 'admin.sqlite'
        with closing(sqlite3.connect(file, isolation_level=None)) as db:
            for sql in ('DELETE FROM log', "UPDATE log SET what='nothing'"):
                with self.assertRaises(sqlite3.IntegrityError):
                    db.execute(sql)
            kept = db.execute('SELECT what FROM log WHERE id=1').fetchone()[0]
            guard = db.execute("SELECT sql FROM sqlite_master WHERE name='log_kept'").fetchone()[0]
            db.execute('DROP TRIGGER log_kept')  # someone who opens the file with another program
            db.execute("UPDATE log SET what='nothing' WHERE id=1")
            self.assertFalse(self.me.ok('log')['whole'])
            db.execute('UPDATE log SET what=? WHERE id=1', (kept,))
            db.execute(guard)
        self.assertTrue(self.me.ok('log')['whole'])
        if os.name == 'posix':
            self.assertEqual(self.home.folder.stat().st_mode & 0o077, 0)

    def test_only_a_backup_from_the_list_can_be_put_back(self):
        for name in ('..', '.', '../backups', '', '/', '..\\x'):
            status, _ = self.me.api('backup', restore=name or ' ')
            self.assertEqual(status, 400, name)

    def test_publish_refuses_a_file_that_a_correction_never_changes(self):
        opened = self.me.ok('open', kind='lesson', item='5')
        record = opened['record']
        record[7] = '<script>alert(1)</script> & <img src=x onerror=alert(1)> stay words.'
        self.me.ok('save', kind='lesson', item='5', record=record, base=opened['base'])
        site, real = self.panel.content.site, self.panel.content.apply
        main = subprocess.run(['git', 'rev-parse', 'main'], cwd=self.remote, capture_output=True, text=True, check=True).stdout

        def changed():
            out = real()
            (site / 'js/core.js').write_text((site / 'js/core.js').read_text(encoding='utf-8') + '\n// not a correction\n', encoding='utf-8')
            return out
        self.panel.content.apply = changed
        try:
            job = self.me.finish('publish')
        finally:
            self.panel.content.apply = real
        self.assertFalse(job['ok'])
        self.assertIn('js/core.js', job['lines'][-1])
        branches = subprocess.run(['git', 'branch', '--list', 'content-review'], cwd=self.remote, capture_output=True, text=True, check=True).stdout
        self.assertEqual(branches.strip(), '', 'nothing was sent')
        self.panel.content.refresh()
        job = self.me.finish('publish')
        self.assertTrue(job['ok'], job['lines'])
        self.assertEqual(subprocess.run(['git', 'rev-parse', 'main'], cwd=self.remote, capture_output=True, text=True, check=True).stdout, main, 'the live app is not touched')


if __name__ == '__main__':
    unittest.main()
