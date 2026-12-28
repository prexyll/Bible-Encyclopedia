"""Make the app-sized files and the draft registry patch for the approved v5 woman, and test the patch.

    python3 content-review/j09-woman-test/v5/j09/prepare.py

Reads the graphics branches with `git show`. The patch is replayed on a throwaway in-memory registry only.
"""
import io
import json
import sqlite3
import subprocess
import types
from hashlib import sha256
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
CODEX = 'origin/codex/ministry-graphics-style-review'
BASE = 'origin/claude/ministry-graphics'
IDENT = 'POS-SAMARITAN-WOMAN-TALK'
FOLDER = 'characters/CHR-SAMARITAN-WOMAN'
SQL = HERE / 'fot_art_j09_woman_v5.sql'


def show(ref, path):
    return subprocess.check_output(['git', '-C', str(HERE), 'show', f'{ref}:{path}'])


def registry():
    """The art registry as the graphics branch builds it, up to Batch 09 (the batch with J09)."""
    db = sqlite3.connect(':memory:')
    db.executescript("CREATE TABLE children_course(id INTEGER PRIMARY KEY,payload TEXT);"
                     "INSERT INTO children_course VALUES(1,'{\"keep\":true}');")
    for name in ('art_v49', 'static_art_v50', 'art_v50'):
        db.executescript(show(BASE, f'tools/fot_{name}.sql').decode())
    for name in ('batch02', 'batch03_svg', 'batch03_scenes', 'batch03_vectors', 'batch04_diagrams',
                 'batch05_classroom', 'batch06_layers', 'batch06_scenes', 'batch07_reuse', 'batch08_nile',
                 'batch09_samaria'):
        db.executescript(show(CODEX, f'tools/fot_art_{name}.sql').decode())
    return db


def read(db):
    return json.loads(db.execute('SELECT payload FROM children_course').fetchone()[0])


def main():
    fot_art = types.ModuleType('fot_art')
    exec(compile(show(CODEX, 'tools/fot_art.py'), 'fot_art.py', 'exec'), fot_art.__dict__)
    db = registry()
    before = read(db)
    old = before['art']['assets'][IDENT]

    woman = Image.open(HERE.parent / 'woman-v5.png').convert('RGBA')
    record = dict(old, profiles={})
    pictures = {}
    for name, suffix in (('lesson', ''), ('projection', '.projection')):
        size = (old['profiles'][name]['width'], old['profiles'][name]['height'])
        path = f'{FOLDER}/{IDENT}{suffix}.webp'
        target = HERE / 'ministry-art' / path
        target.parent.mkdir(parents=True, exist_ok=True)
        woman.resize(size, Image.LANCZOS).save(target, 'WEBP', quality=80, method=6, exact=True)
        data = target.read_bytes()
        pictures[name] = Image.open(io.BytesIO(data)).convert('RGBA')
        record['profiles'][name] = dict(src=path, width=size[0], height=size[1], bytes=len(data),
                                        sha256=sha256(data).hexdigest())

    value = json.dumps(record, ensure_ascii=False, separators=(',', ':')).replace("'", "''")
    key = f'$.art.assets."{IDENT}"'
    SQL.write_text(
        '-- DRAFT for review: v5 picture for the Samaritan woman. Apply after Batch 09. Status stays "draft".\n'
        '-- Replaces only the Batch 09 picture (matched by its sha256), so a second run changes nothing.\n'
        f"UPDATE children_course SET payload=json_set(payload,'{key}',json('{value}'))\n"
        f"WHERE id=1 AND json_extract(payload,'{key}.profiles.lesson.sha256')="
        f"'{old['profiles']['lesson']['sha256']}';\n", encoding='utf-8', newline='\n')

    db.executescript(SQL.read_text(encoding='utf-8'))
    after = read(db)
    db.executescript(SQL.read_text(encoding='utf-8'))
    assert after == read(db), 'second run changed something'
    assert after['art']['assets'][IDENT] == record, 'patch did not apply'
    expected = json.loads(json.dumps(before))
    expected['art']['assets'][IDENT] = record
    assert after == expected, 'something else changed'
    fot_art.check(after['art'])
    assert fot_art.pictures(before['art']) == fot_art.pictures(after['art']), 'approved output changed'

    # The J09 scene at lesson size, from the registry's own layers.
    canvas = Image.new('RGBA', (768, 512))
    total = 0
    scene = after['art']['scenes']['SCN-J09-BA-01']
    for file, x, y, w, h, flip in fot_art.compose('SCN-J09-BA-01', scene, after['art']['assets']):
        assert not flip
        data = (HERE / 'ministry-art' / file).read_bytes() if IDENT in file else show(CODEX, f'ministry/art/{file}')
        total += len(data)
        part = Image.open(io.BytesIO(data)).convert('RGBA').resize((round(w / 2), round(h / 2)), Image.LANCZOS)
        canvas.alpha_composite(part, (round(x / 2), round(y / 2)))
    canvas.convert('RGB').save(HERE / 'SCN-J09-BA-01.jpg', quality=94)
    for name in record['profiles']:
        print(name, old['profiles'][name]['bytes'], '->', record['profiles'][name]['bytes'])
    print('J09 lesson art, all layers:', total, 'bytes')
    print('registry checks passed: one asset changed, repeatable, approved output unchanged')


if __name__ == '__main__':
    main()
