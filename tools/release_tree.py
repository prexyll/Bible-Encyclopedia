"""Builds what may go to main: one commit on top of main that holds the reviewed branch without its review material
and without draft artwork. Nothing is checked out, moved or pushed; the new commit's name is printed.
See docs/children-youth-ministry/INTEGRATION.md.

The commit still holds the draft LESSONS. It is for a main that the public does not see. What goes to the public is made by
tools/public_release.py. So this stops while there are drafts, unless --with-drafts says that main is not public.

    python3 tools/release_tree.py --with-drafts   # from HEAD, on top of origin/main
    python3 tools/release_tree.py --list     # only say what would be left out
"""
import re
import os
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
# Review evidence, the draft picture library and the tests that only look at those.
LEFT_OUT = ('docs/children-youth-ministry/graphics-review/', 'docs/children-youth-ministry/graphics-production/', 'ministry/art/data/', 'ministry/art/static-compositor.js',
            'tests/static-art-browser.mjs', 'tests/static-art.test.mjs', 'tests/art-batch02-browser.mjs',
            'tests/test_fot_static_art.py', 'tests/test_fot_art_batch02.py', 'tests/test_fot_art_production.py', 'tests/test_fot_hands.py')
DROPPED_TESTS = ("'static-art-browser'", "'art-batch02-browser'")


def git(*args, env=None, text=None):
    return subprocess.run(['git', *args], cwd=ROOT, env=env, input=text, check=True, capture_output=True, text=True).stdout


def approved_pictures():
    """The picture files the app itself shows: every name in ministry/data/art.*, cards.* and coloring.*."""
    lists = [f for f in git('ls-tree', '-r', '--name-only', 'HEAD', 'ministry/data').split() if re.search(r'/(art|cards|coloring)\.\w+\.js$', f)]
    return {'ministry/art/' + name for f in lists for name in re.findall(r'"([^" ]+\.(?:webp|svg))"', git('show', 'HEAD:' + f))}


def left_out(files, keep):
    return [f for f in files if f.startswith(LEFT_OUT) or (f.startswith('ministry/art/') and f not in keep)]


def main(base='origin/main'):
    files = [f for f in git('ls-tree', '-r', '-z', '--name-only', 'HEAD').split('\0') if f]
    keep = approved_pictures()
    missing = sorted(keep - set(files))
    if missing:
        raise SystemExit('A picture the app shows is not in the branch: ' + ', '.join(missing))
    drop = left_out(files, keep)
    if '--list' in sys.argv:
        print('\n'.join(drop))
        print(f'{len(drop)} files left out, {len(keep)} pictures kept')
        return
    drafts = subprocess.run(['git', 'grep', '-l', '"status":"draft"', 'HEAD', '--', 'ministry/data'], cwd=ROOT, capture_output=True, text=True).stdout.split()
    if drafts and '--with-drafts' not in sys.argv:
        raise SystemExit(f'{len(drafts)} ministry files are drafts, and GitHub Pages publishes main. For the public use tools/public_release.py.')
    with tempfile.TemporaryDirectory() as folder:
        env = dict(os.environ, GIT_INDEX_FILE=str(Path(folder) / 'index'))
        git('read-tree', 'HEAD', env=env)
        git('update-index', '--force-remove', '-z', '--stdin', env=env, text='\0'.join(drop) + '\0')
        areas = git('show', 'HEAD:tests/test-areas.mjs')
        for name in DROPPED_TESTS:
            areas = areas.replace(', ' + name, '')
        blob = git('hash-object', '-w', '--stdin', text=areas).strip()
        git('update-index', '--cacheinfo', f'100644,{blob},tests/test-areas.mjs', env=env)
        tree = git('write-tree', env=env).strip()
    source = git('rev-parse', '--short', 'HEAD').strip()
    message = f'Children and Youth Ministry, built from {source} without review material and draft artwork\n'
    commit = git('commit-tree', tree, '-p', git('rev-parse', base).strip(), '-m', message).strip()
    print(commit)


if __name__ == '__main__':
    main()
