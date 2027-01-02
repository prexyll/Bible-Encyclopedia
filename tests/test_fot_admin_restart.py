"""The database of the Administrator panel is chosen once. The program is really stopped and started again here, as a person
does it (on Windows with FOT-Administrator.bat), and everything that was saved must be there without choosing a file again."""
from contextlib import closing
import hashlib
import os
from pathlib import Path
import shutil
import socket
import sqlite3
import subprocess
import sys
import tempfile
import time
import unittest

ROOT = Path(__file__).resolve().parent.parent
sys.path[:0] = [str(ROOT / 'tools'), str(ROOT / 'tests')]
import admin_master  # noqa: E402
import admin_site  # noqa: E402
from test_fot_admin import PASSWORD, Visitor  # noqa: E402


def mark(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


class Restart(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        cls.folder = Path(cls.temp.name).resolve()
        cls.app, _ = admin_site.build(cls.folder / 'practice')
        shutil.copyfile(ROOT / 'FOT-Administrator.bat', cls.app / 'FOT-Administrator.bat')
        cls.master = admin_master.build(cls.folder / 'my database.sqlite')  # a space, as in many folders on Windows
        cls.original = cls.folder / 'original.sqlite'
        shutil.copyfile(cls.master, cls.original)
        cls.running = None

    @classmethod
    def tearDownClass(cls):
        cls.stop()
        cls.temp.cleanup()

    @classmethod
    def start(cls):
        with socket.socket() as s:
            s.bind(('127.0.0.1', 0))
            port = s.getsockname()[1]
        what = ['cmd', '/c', 'FOT-Administrator.bat'] if os.name == 'nt' else [sys.executable, 'tools/fot_admin.py']
        cls.running = subprocess.Popen([*what, '--home', str(cls.folder / 'private'), '--port', str(port), '--no-browser'], cwd=cls.app, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding='utf-8')
        said = ''
        for line in cls.running.stdout:
            said += line
            if line.startswith('Close this window'):
                break
        else:
            raise AssertionError('The panel did not start: ' + said)
        cls.said, me = said, Visitor(port)
        setup = said.split('#setup=')[1].split()[0] if '#setup=' in said else None
        if me.sign_in(**({'setup': setup} if setup else {}), password=PASSWORD) != 200:
            raise AssertionError('no sign-in')
        return me

    @classmethod
    def stop(cls):
        if not cls.running:
            return
        if os.name == 'nt':  # the black window with the program in it
            subprocess.run(['taskkill', '/PID', str(cls.running.pid), '/T', '/F'], capture_output=True)
        else:
            cls.running.kill()
        cls.running.wait(30)
        cls.running.stdout.close()
        cls.running = None
        time.sleep(.2)

    def test_the_database_is_chosen_once_and_opened_again_at_every_start(self):
        me = self.start()
        self.assertEqual(me.ok('status')['master']['state'], 'none', 'the first time it is asked for')
        state = me.ok('master', path=str(self.master))['master']
        self.assertEqual((state['state'], state['revisions']), ('connected', 0))
        kind, item = 'topic', str(me.ok('listing')['lessons']['topic'][0][0])
        lesson = me.ok('open', kind=kind, item=item)
        record = {**lesson['record'], 't': 'Saved before the restart'}
        me.ok('save', kind=kind, item=item, record=record, base=lesson['base'])
        other = str(me.ok('listing')['lessons']['topic'][1][0])
        second = me.ok('open', kind=kind, item=other)
        me.ok('draft', kind=kind, item=other, base=second['base'], record={**second['record'], 't': 'Only typed, not saved'})
        waiting = me.ok('status')['pending']['changes']
        self.assertEqual(len(waiting), 1)
        self.stop()
        saved = mark(self.master)

        # Twice, as on the next days: nothing is chosen, nothing is asked, nothing is lost.
        for _ in range(2):
            me = self.start()
            self.assertIn(str(self.master), self.said)
            self.assertIn('Connected.', self.said)
            now = me.ok('status')
            self.assertEqual((now['master']['state'], now['master']['path'], now['master']['revisions']), ('connected', str(self.master), 1))
            self.assertEqual(me.ok('open', kind=kind, item=item)['record']['t'], 'Saved before the restart')
            self.assertEqual(me.ok('open', kind=kind, item=other)['draft']['record']['t'], 'Only typed, not saved')
            self.assertEqual(len(me.ok('history', kind=kind, item=item)['history']), 1)
            self.assertEqual(now['pending']['changes'], waiting, 'the saved change still waits for Publish')
            self.stop()
            self.assertEqual(mark(self.master), saved, 'starting the panel changes nothing in the database')

        # The file that was imported at first does not take the place of the one with the work in it.
        me = self.start()
        before = mark(self.original)
        status, out = me.api('master', path=str(self.original))
        self.assertEqual(status, 400)
        self.assertIn('1 saved change of the connected database is not in the file you chose', out['error'])
        self.assertEqual(me.ok('status')['master']['path'], str(self.master))
        self.assertEqual(me.ok('master', compare=str(self.original)), {'lost': 1})
        self.assertEqual(me.ok('master', path=str(self.original), change=True)['master']['path'], str(self.original), 'on purpose it can be changed')
        self.assertEqual((mark(self.master), mark(self.original)), (saved, before), 'neither file is written over')
        kept = [b for b in me.ok('backup')['backups'] if b['name'].endswith('before changing the database')]
        self.assertEqual(len(kept), 1)
        copy = self.folder / 'private/backups' / kept[0]['name'] / 'fot-master.sqlite'
        with closing(sqlite3.connect(copy)) as db:
            self.assertEqual(db.execute('SELECT count(*) FROM lesson_revision').fetchone(), (1,))
        # A backup that is chosen stays a backup: the work goes on in a copy of it.
        was = mark(copy)
        used = me.ok('master', path=str(copy), change=True)['master']
        self.assertNotEqual(used['path'], str(copy))
        self.assertEqual(used['revisions'], 1)
        me.ok('master', path=str(self.master), change=True)
        self.assertEqual(mark(copy), was)
        self.stop()

        # Not there (another drive): it says so, keeps the place, and goes on by itself when the file is back.
        away = self.folder / 'away.sqlite'
        self.master.replace(away)
        me = self.start()
        state = me.ok('status')['master']
        self.assertEqual((state['state'], state['ready'], state['path']), ('missing', False, str(self.master)))
        self.assertEqual(me.api('open', kind=kind, item=item)[0], 400)
        self.assertFalse(self.master.exists(), 'no empty database is made in its place')
        away.replace(self.master)
        self.assertEqual(me.ok('status')['master']['state'], 'connected')
        self.assertEqual(me.ok('open', kind=kind, item=item)['record']['t'], 'Saved before the restart')
        self.stop()
        good = self.master.read_bytes()
        self.master.write_bytes(b'this is not a database' * 100)
        me = self.start()
        self.assertEqual(me.ok('status')['master']['state'], 'unreadable')
        self.master.write_bytes(good)
        self.assertEqual(me.ok('status')['master']['state'], 'connected')


if __name__ == '__main__':
    unittest.main()
