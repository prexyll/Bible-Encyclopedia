"""A practice copy of the app with its own “GitHub” (a bare repository on this disk), for the tests of the Administrator panel.

Nothing here can reach the real repository: the copy has no other remote. python tests/admin_site.py <new folder>
"""
from pathlib import Path
import os
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
TOPS = ('admin', 'css', 'data', 'fonts', 'icons', 'js', 'tools', 'db', 'index.html', 'fot-live.html', 'sw.js', 'manifest.webmanifest', 'icon.svg', 'offline-manifest.json', '.gitattributes', '.gitignore')


def git(folder, *command):
    env = {**os.environ, 'GIT_CONFIG_GLOBAL': os.devnull, 'GIT_CONFIG_NOSYSTEM': '1'}
    done = subprocess.run(['git', *command], cwd=folder, env=env, capture_output=True, text=True, encoding='utf-8')
    if done.returncode:
        raise RuntimeError(f'git {command[0]}: {done.stderr}')
    return done.stdout


def build(folder, bible=('KJV/43.js', 'KJV/45.js')):
    """bible: which Bible books come along (the whole Bible is large, and most tests need two books)."""
    folder = Path(folder)
    app, remote = folder / 'app', folder / 'github.git'
    app.mkdir(parents=True)
    small = lambda d, names: [n for n in names if n in ('__pycache__', 'encyclopedia.sqlite') or Path(d).is_relative_to(ROOT / 'data/bible') and bible is not None
                              and (Path(d) / n).is_file() and f'{Path(d).name}/{n}' not in bible]
    for top in TOPS:
        source = ROOT / top
        if source.is_dir():
            shutil.copytree(source, app / top, ignore=small)
        elif source.exists():
            shutil.copyfile(source, app / top)
    # As before the first set-up: no practice copy and no test holds the real hymnal of the app.
    (app / 'data/fot-cebuano-locked.js').write_text('const FOT_CEBUANO_LOCKED=null;\n', encoding='utf-8', newline='\n')
    git(folder, 'init', '--quiet', '--bare', '-b', 'main', str(remote))
    git(app, 'init', '--quiet', '-b', 'main')
    for key, value in (('user.name', 'Test Administrator'), ('user.email', 'test@example.invalid'), ('commit.gpgsign', 'false'), ('core.autocrlf', 'false')):
        git(app, 'config', key, value)
    git(app, 'remote', 'add', 'origin', str(remote))
    subprocess.run(['node', 'tools/build-offline.mjs'], cwd=app, check=True, capture_output=True)
    git(app, 'add', '-A')
    git(app, 'commit', '--quiet', '-m', 'The app')
    git(app, 'push', '--quiet', 'origin', 'main')
    return app, remote


if __name__ == '__main__':
    print(*build(sys.argv[1]))
