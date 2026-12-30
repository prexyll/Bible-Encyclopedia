"""Schema v27: teaching drawings and the lessons they belong to.

db/visuals.txt is the authoring source. Run this file to check every Scripture reference and write the v57 SQL (the drawings
that differ from the released v259 words) and data/visuals.js. The v27 and v28 steps are released and are never written again. The SQLite master is the authority afterwards: fot_master.py exports data/visuals.js from it.

A drawing:   == number | slug | layout | Title
             label: what kind of statement it is      note: plain explanation
             lesson: ids      theology: numbers       (also cols, links, width, scene, art, keys, refs, paths, aside)
             - field | field | field                  (a \\n inside a field starts a new line)
"""
import json, re, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'db/visuals.txt'
ASSET = 'data/visuals.js'
SQL_V57 = Path(__file__).with_name('fot_visuals_v57.sql')
BEFORE_V57 = '7fb22bf'  # the released v259
COUNT = 78
V27 = 77  # drawings made by schema v27; later ones are added by v28
LAYOUTS = {'flow', 'cards', 'table', 'line', 'tree', 'scene', 'art'}
REF = re.compile(r'^((?:[1-3] )?[A-Z][a-z]+(?: of Solomon)?) (\d+)(?::(\d+)(?:-(?:(\d+):)?(\d+))?)?(?:-(\d+))?$')
REFLIKE = re.compile(r'^((?:[1-3] )?[A-Z][a-z]+(?: of Solomon)?) \d+(?::\d+)?(?:-\d+(?::\d+)?)?(?:;|$)')


def dump(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def books():
    text = (ROOT / 'data/books.js').read_text(encoding='utf-8')
    rows = json.loads(re.search(r'BIBLE_BOOKS\s*=\s*(\[.*?\]);', text, re.S)[1])
    names = {row['KJV']: row['counts'] for row in rows}
    names['Psalm'] = names.get('Psalms', names.get('Psalm'))
    names['Psalms'] = names['Psalm']
    return names


def check_ref(ref, counts):
    match = REF.match(ref)
    if not match or match[1] not in counts:
        raise ValueError(f'Unreadable reference: {ref}')
    book, chapter, verse, end_chapter, end_verse, last_chapter = match.groups()
    chapters = counts[book]
    first, last = int(chapter), int(end_chapter or last_chapter or chapter)
    if not 1 <= first <= last <= len(chapters):
        raise ValueError(f'No such chapter: {ref}')
    if verse and not 1 <= int(verse) <= chapters[first - 1]:
        raise ValueError(f'No such verse: {ref}')
    if end_verse and not 1 <= int(end_verse) <= chapters[last - 1]:
        raise ValueError(f'No such verse: {ref}')


def parse(path=SOURCE):
    out = []
    for number, line in enumerate(path.read_text(encoding='utf-8').splitlines(), 1):
        if not line.strip() or line.startswith('# '):
            continue
        if line.startswith('== '):
            ident, slug, layout, title = [part.strip() for part in line[3:].split(' | ')]
            out.append({'id': int(ident), 'batch': 1 + sum(int(ident) > end for end in (15, 30, 45, 60)), 'slug': slug,
                        'type': layout, 'title': title, 'items': []})
        elif line.startswith('- '):
            out[-1]['items'].append([part.strip() for part in line[2:].split(' | ')])
        else:
            key, _, value = line.partition(':')
            if key in ('lesson', 'theology'):
                out[-1][key] = value.split()
            elif key == 'cols':
                out[-1][key] = [part.strip() for part in value.split('|')]
            elif key in ('label', 'note', 'links', 'width', 'scene', 'art', 'keys', 'refs', 'paths', 'aside'):
                out[-1][key] = value.strip()
            else:
                raise ValueError(f'{path.name}:{number}: unknown line')
    return out


def check(rows):
    counts = books()
    if len(rows) not in (V27, COUNT) or [v['id'] for v in rows] != list(range(1, len(rows) + 1)):
        raise ValueError(f'Drawings must be numbered 1 to {COUNT} in order')
    if len({v['slug'] for v in rows}) != len(rows):
        raise ValueError('Drawing slugs must be unique')
    total = 0
    for v in rows:
        if v['type'] not in LAYOUTS or not v.get('label') or not v.get('note') or not v['items']:
            raise ValueError(f"Drawing {v['id']} is incomplete")
        if v['type'] == 'table' and any(len(item) != len(v['cols']) for item in v['items']):
            raise ValueError(f"Drawing {v['id']}: every row needs {len(v['cols'])} cells")
        # A field is a reference line when it starts with a Bible book and a number ("Day 1" is not one).
        found = [v.get('refs', '')]
        for item in v['items']:
            found += [f for f in item if (m := REFLIKE.match(f)) and m[1] in counts]
        refs = [r.strip() for field in found for r in field.split(';') if r.strip()]
        v['all'] = list(dict.fromkeys(refs))
        if not refs:
            raise ValueError(f"Drawing {v['id']} has no Scripture reference")
        for ref in refs:
            try:
                check_ref(ref, counts)
            except ValueError as error:
                raise ValueError(f"Drawing {v['id']}: {error}") from None
        total += len(refs)
    return total


def render_js(rows):
    return ('// Generated from the Foundation of Truth SQLite master (schema v57). Source: db/visuals.txt. Do not edit.\n'
            f'const FOT_VISUALS={dump(rows)};\n').encode('utf-8')


def rows_from(db):
    return [json.loads(p) for p, in db.execute('SELECT payload FROM visual ORDER BY id')]


def render(db):
    return render_js(rows_from(db))


def validate(db):
    rows = rows_from(db)
    check(rows)
    links = {(i, k, t) for i, k, t in db.execute('SELECT visual_id,kind,target FROM visual_link')}
    if links != {(v['id'], k, t) for v in rows for k in ('lesson', 'theology') for t in v.get(k, [])}:
        raise ValueError('Drawing links do not match the drawings')


def write():
    rows = parse()
    total = check(rows)
    q = lambda s: "'" + s.replace("'", "''") + "'"
    old = subprocess.run(['git', 'show', f'{BEFORE_V57}:{ASSET}'], cwd=ROOT, capture_output=True, check=True).stdout.decode('utf-8')
    before = {v['id']: v for v in json.JSONDecoder().raw_decode(old, old.index('const FOT_VISUALS=') + 18)[0]}
    out = ['-- Schema v57: the owner-approved corrections of the teaching drawings (2026-12-30). Generated by tools/fot_visuals.py from',
           '-- db/visuals.txt. Only the listed drawings change, and only when they still hold the v259 words.']
    for v in rows:
        was = before[v['id']]
        if v == was:
            continue
        if any(v.get(k) != was.get(k) for k in ('id', 'slug', 'title', 'batch', 'lesson', 'theology')):
            raise ValueError(f"Drawing {v['id']}: this step may not change its number, name or links")
        out.append(f"UPDATE visual SET payload={q(dump(v))} WHERE id={v['id']} AND payload={q(dump(was))};")
    SQL_V57.write_text('\n'.join(out) + '\n', encoding='utf-8', newline='\n')
    (ROOT / ASSET).write_bytes(render_js(rows))
    linked = {(k, t) for v in rows for k in ('lesson', 'theology') for t in v.get(k, [])}
    print(f"{len(out) - 2} drawings changed; {len(rows)} drawings, {total} references checked; {sum(k == 'lesson' for k, _ in linked)} lessons and "
          f"{sum(k == 'theology' for k, _ in linked)} theology lessons linked")


if __name__ == '__main__':
    write()
