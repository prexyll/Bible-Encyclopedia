"""Schema v29: verse-by-verse lesson studies, plus content corrections made in db/*.txt since v28.

Authoring files: db/studies/*.txt. First run tools/build-data.py, then:

    python tools/fot_studies.py --master v28.sqlite

It checks that every Scripture reference of each studied lesson is explained, writes data/lesson-studies.js,
tools/fot_studies_v29.sql and the review ledger content-review/contextual-audit/LEDGER.csv.
"""
import argparse, csv, json, re, sqlite3
from contextlib import closing
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSET = 'data/lesson-studies.js'
SQL = Path(__file__).with_name('fot_studies_v29.sql')
SOURCES = ROOT / 'db' / 'studies'
ROLES = ('primary', 'support', 'history', 'cross', 'illustration', 'disputed')


def dump(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def need(ok, message):
    if not ok:
        raise SystemExit(message)


def const(path, name):
    text = (ROOT / path).read_text(encoding='utf-8')
    start = text.index(f'const {name}=') + len(f'const {name}=')
    return json.JSONDecoder().raw_decode(text, start)[0]


def lessons():
    return const('data/lessons.js', 'LESSONS') + const('data/curriculum-lessons.js', 'CURRICULUM')


def verses():
    books = const('data/books.js', 'BIBLE_BOOKS')
    names = {b['KJV']: b for b in books}
    names['Psalm'] = names['Psalms']

    def check(ref, where):
        m = re.fullmatch(r'(.+?) (\d+):(\d+)(?:-(\d+))?', ref)
        need(m and m[1] in names, f'{where}: cannot read reference {ref!r}')
        counts, c, a = names[m[1]]['counts'], int(m[2]), int(m[3])
        need(c <= len(counts) and 1 <= a <= int(m[4] or a) <= counts[c - 1], f'{where}: verse does not exist {ref!r}')
    return check


def gospel_pages():
    """key -> (title, [(heading, [refs], table, id)]) for the Gospel Sharing pages, in page order."""
    def value(path, name):
        text = (ROOT / path).read_text(encoding='utf-8')
        return json.JSONDecoder().raw_decode(text, re.search(rf'const {name}\s*=\s*', text).end())[0]

    def refs(text):
        return [r.strip() for r in text.split(';') if r.strip()]

    five = value('data/fot-gospel-five-things.js', 'FOT_GOSPEL_FIVE_THINGS')
    points = [(x['title'], refs(x['refs']), 'part', ('sin-types', x['title'])) for x in five['sinTypes']]
    points += [(x['title'], refs(x['refs']), 'part', ('requirements', x['title'])) for x in five['requirements']]
    points += [(x['title'], refs(x['refs']), 'section', x['title']) for x in five['sections'] if x['title'] != 'Sin']
    pages = {'gospel:five': ('Five Things People Need to Know', points)}
    standards = value('data/fot-gospel-three-standards.js', 'FOT_GOSPEL_STANDARDS')
    pages['gospel:standards'] = (standards['title'], [(x['title'], refs(x['refs']), 'standard', x['title']) for x in standards['sections']])
    for road in value('data/fot-gospel-roads.js', 'FOT_GOSPEL_ROADS'):
        pages['gospel:' + road['id']] = (road['title'], [(x['title'], refs(x['refs']), 'step', (road['id'], x['number'])) for x in road['steps']])
    return pages


def parse():
    """db/studies/*.txt -> {key: study}. Keys are lesson numbers, or t<number> for theology."""
    by_title = {l[1]: (str(l[0]), l[1], [(p[0], p[2], 'lesson', None) for p in l[8]]) for l in lessons()}
    by_title.update({k: (k, title, points) for k, (title, points) in gospel_pages().items()})
    check, studies = verses(), {}
    for path in sorted(SOURCES.glob('*.txt')):
        cur, point = None, None
        for i, raw in enumerate(path.read_text(encoding='utf-8').splitlines(), 1):
            line, where = raw.strip(), f'{path.name} line {i}'
            if not line or line.startswith('# '):
                continue
            if line.startswith('== '):
                title = line[3:].strip()
                need(title in by_title, f'{where}: no lesson titled {title!r}')
                key, name, points = by_title[title]
                need(key not in studies, f'{where}: {title} is studied twice')
                cur, point = {'title': name, 'points': points, 'q': '', 'f': None, 's': '', 'c': '', 'open': [], 'change': [], 'text': {}, 'p': {}}, None
                studies[key] = cur
                continue
            need(cur is not None, f'{where}: text before the first study')
            if line.startswith('@ '):
                heads = [p[0] for p in cur['points']]
                need(line[2:] in heads, f'{where}: no point {line[2:]!r}')
                point = heads.index(line[2:])
                cur['p'][point] = {}
            elif (m := re.match(r'(question|synthesis|conclusion|open|change): (.+)', line)):
                if m[1] in ('open', 'change'):
                    cur[m[1]].append(m[2])
                else:
                    cur[{'question': 'q', 'synthesis': 's', 'conclusion': 'c'}[m[1]]] = m[2]
            elif line.startswith('text: '):
                need(point is not None and cur['points'][point][2] != 'lesson', f'{where}: text: is only for Gospel pages')
                cur['text'][point] = line[6:]
            elif line.startswith('foundation: '):
                ref, text = (x.strip() for x in line[12:].split('|', 1))
                check(ref, where)
                cur['f'] = [ref, text]
            else:
                parts = [x.strip() for x in line.split('|', 2)]
                need(point is not None and len(parts) == 3, f'{where}: expected "Ref | role | explanation" under a point')
                ref, role, text = parts
                need(ref in cur['points'][point][1], f'{where}: {ref} is not a reference of this point')
                need(role in ROLES, f'{where}: unknown role {role!r}')
                need(len(text) >= 80, f'{where}: {ref} needs a fuller explanation')
                need(ref not in cur['p'][point], f'{where}: {ref} is explained twice')
                cur['p'][point][ref] = [role, text]
    for key, s in studies.items():
        title = s['title']
        need(all(len(s[k]) >= 40 for k in 'qsc') and s['f'], f'{title}: needs question, foundation, synthesis and conclusion')
        for n, p in enumerate(s['points']):
            missing = [r for r in p[1] if r not in s['p'].get(n, {})]
            need(not missing, f'{title} / {p[0]}: not explained: {", ".join(missing)}')
    return dict(sorted(studies.items(), key=lambda kv: (0, int(kv[0]), '') if kv[0].isdigit() else (1, 0, kv[0])))


def payload(s):
    notes = [[s['p'][n][r] for r in p[1]] for n, p in enumerate(s['points'])]
    if s['points'][0][2] != 'lesson':
        notes = {p[0]: n for p, n in zip(s['points'], notes) if n}
    return {'q': s['q'], 'f': s['f'], 'p': notes, 's': s['s'], 'c': s['c']}


def render_js(rows):
    """rows: [(key, payload dict)] in export order."""
    body = ','.join(f'{dump(k)}:{dump(v)}' for k, v in rows)
    return ('// Generated from the Foundation of Truth SQLite master (schema v29). Source: db/studies/*.txt. Do not edit.\n'
            '// {lesson: {q: question, f: [foundation ref, context], p: [[[role, explanation] per reference] per point], s: synthesis, c: conclusion}}\n'
            f'const LESSON_STUDIES={{{body}}};\n').encode('utf-8')


def render(db):
    return render_js([(k, json.loads(p)) for k, p in db.execute('SELECT key,payload FROM lesson_study ORDER BY ordinal')])


def validate(db):
    check = verses()
    rows = db.execute('SELECT key,payload FROM lesson_study ORDER BY ordinal').fetchall()
    need(rows, 'No lesson studies in the master')
    for key, text in rows:
        row = json.loads(text)
        check(row['f'][0], f'study {key}')
        notes = row['p'].values() if isinstance(row['p'], dict) else row['p']
        need(all(row[k] for k in 'qsc') and all(n and all(x[0] in ROLES and x[1] for x in n) for n in notes), f'Incomplete study {key}')


def q(s):
    return "'" + s.replace("'", "''") + "'"


def sync_sql(db):
    """UPDATE statements for records that db/*.txt (or the v197 timeline fix) changed since v28."""
    out = []

    def dataset(path, name, value):
        rows = db.execute('SELECT ordinal,record_key,payload FROM dataset_record WHERE asset_path=? AND dataset_name=? ORDER BY ordinal', (path, name)).fetchall()
        values = list(value.values()) if isinstance(value, dict) else value
        need(len(rows) == len(values), f'{path} {name}: record count changed; this step only corrects records')
        for (ordinal, key, old), new in zip(rows, values):
            if json.loads(old) != new:
                out.append(f'UPDATE dataset_record SET payload={q(dump(new))} WHERE asset_path={q(path)} AND dataset_name={q(name)} AND ordinal={ordinal};')

    dataset('data/lessons.js', 'LESSONS', const('data/lessons.js', 'LESSONS'))
    dataset('data/lessons.js', 'BOOKLESSONS', const('data/lessons.js', 'BOOKLESSONS'))
    dataset('data/theology.js', 'THEOLOGY', const('data/theology.js', 'THEOLOGY'))
    for name, in db.execute("SELECT name FROM dataset WHERE asset_path='data/timeline.js' ORDER BY name").fetchall():
        dataset('data/timeline.js', name, const('data/timeline.js', name))
    for row in const('data/curriculum-lessons.js', 'CURRICULUM'):
        old = json.loads(db.execute('SELECT payload FROM curriculum_lesson WHERE id=?', (row[0],)).fetchone()[0])
        if old != row:
            out.append(f'UPDATE curriculum_lesson SET payload={q(dump(row))} WHERE id={row[0]};')
    return out


def gospel_sql(studies):
    """New explanation text for Gospel Sharing rows."""
    out = []
    for s in studies.values():
        for n, text in s['text'].items():
            _, _, kind, ident = s['points'][n]
            if kind == 'section':
                out.append(f'UPDATE fot_gospel_sharing_section SET explanation={q(text)} WHERE title={q(ident)};')
            elif kind == 'part':
                out.append(f'UPDATE fot_gospel_sharing_part SET explanation={q(text)} WHERE part_group={q(ident[0])} AND title={q(ident[1])};')
            elif kind == 'standard':
                out.append(f'UPDATE fot_gospel_standard SET explanation={q(text)} WHERE title={q(ident)};')
            else:
                out.append(f'UPDATE fot_gospel_road_step SET explanation={q(text)} WHERE road_id={q(ident[0])} AND ordinal={ident[1]};')
    return out


def ledger(studies):
    path = ROOT / 'content-review' / 'contextual-audit' / 'LEDGER.csv'
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open('w', encoding='utf-8', newline='') as f:
        w = csv.writer(f, lineterminator='\n')
        w.writerow(['lesson', 'title', 'point', 'reference', 'role', 'why it belongs and what context was added'])
        for key, s in studies.items():
            title = s['title']
            w.writerow([key, title, 'Biblical foundation', s['f'][0], 'primary', s['f'][1]])
            for n, p in enumerate(s['points']):
                for ref in p[1]:
                    w.writerow([key, title, p[0], ref, *s['p'][n][ref]])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--master', type=Path, required=True, help='schema v28 master (read only)')
    args = parser.parse_args()
    studies = parse()
    rows = [(k, payload(s)) for k, s in studies.items()]
    (ROOT / ASSET).write_bytes(render_js(rows))
    with closing(sqlite3.connect(args.master.resolve().as_uri() + '?mode=ro', uri=True)) as db:
        need(db.execute('PRAGMA user_version').fetchone()[0] == 28, 'Expected a schema v28 master')
        sync = sync_sql(db) + gospel_sql(studies)
        # Export the Gospel pages from an in-memory copy that already has the new text.
        from fot_lessons_v14 import render as render_gospel
        with closing(sqlite3.connect(':memory:')) as copy:
            db.backup(copy)
            copy.executescript('\n'.join(gospel_sql(studies)))
            for path, raw in render_gospel(copy).items():
                (ROOT / path).write_bytes(raw)
    out = ['-- Schema v29: verse-by-verse lesson studies and content corrections. Generated by tools/fot_studies.py.',
           'CREATE TABLE lesson_study(key TEXT PRIMARY KEY, ordinal INTEGER NOT NULL UNIQUE, payload TEXT NOT NULL CHECK(json_valid(payload)));']
    out += [f'INSERT INTO lesson_study VALUES({q(k)},{i},{q(dump(v))});' for i, (k, v) in enumerate(rows)]
    SQL.write_text('\n'.join(out + sync) + '\n', encoding='utf-8', newline='\n')
    ledger(studies)
    refs = sum(len(p[1]) for s in studies.values() for p in s['points'])
    print(f'{len(rows)} studies, {refs} references explained, {len(sync)} record corrections')
    opens = [(s['title'], o) for s in studies.values() for o in s['open']]
    changes = [(s['title'], o) for s in studies.values() for o in s['change']]
    for name, items in (('OPEN_QUESTIONS.md', opens), ('CORRECTIONS.md', changes)):
        (ROOT / 'content-review' / 'contextual-audit' / name).write_text(
            f'# {name[:-3].replace("_", " ").title()}\n\nGenerated from db/studies by tools/fot_studies.py.\n\n'
            + ''.join(f'- **{t}**: {o}\n' for t, o in items), encoding='utf-8', newline='\n')


if __name__ == '__main__':
    main()
