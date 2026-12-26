"""Schemas v46 and v47: Print Studio. Gospel tracts in three languages, their Scripture references, designs and artwork.

The words are written in content-review/gospel-tracts/. No Bible text is stored: a tract names its verses and the
app reads them from the King James Bible, Ang Dating Biblia or Bugna it already has.

    python tools/fot_print.py generate   # writes the v47 SQL step: what the source files add to the released v46
    python tools/fot_print.py build      # writes data/print-tracts.js from those SQL steps

Step v46 is released and frozen. After v47 is released too, write a new schema step instead of regenerating it.
Apply it with fot_updates.py.
"""
import argparse
from contextlib import closing
from pathlib import Path
import re
import sqlite3

import fot_db as audit
from fot_jesus import book_numbers, coordinates, insert

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SOURCES = ROOT / 'content-review' / 'gospel-tracts'
SQL_46 = HERE / 'fot_print_v46.sql'
SQL_47 = HERE / 'fot_print_v47.sql'
# Every print table with the columns that name a row, parents first.
TABLES = (('print_art', ('key',)), ('print_design', ('id',)), ('print_label', ('key', 'lang')), ('print_tract', ('slug',)),
          ('print_tract_title', ('slug', 'lang')), ('print_block', ('slug', 'ordinal')),
          ('print_block_text', ('slug', 'ordinal', 'lang', 'field')), ('print_block_reference', ('slug', 'ordinal', 'seq')))
ASSET = 'data/print-tracts.js'

LANGS = ('en', 'tl', 'ceb')
CATEGORIES = ('salvation', 'assurance', 'christian-life', 'eternity', 'prophecy')
KINDS = ('cover', 'intro', 'point', 'gospel', 'respond', 'assurance', 'next')
FIELDS = ('head', 'brief', 'text', 'abrief', 'answer')
ROLES = ('main', 'more', 'answer')
# Drawings in js/print-art.js. A test checks that every name here is drawn there, and the other way round.
ART = (
    ('way', 'The cross bridges the gulf between sinful man and the holy God'),
    ('passover', 'The blood on the doorposts at the first Passover'),
    ('road', 'A Roman road with milestones leading to the cross'),
    ('tomb', 'The cross and the empty tomb at sunrise'),
    ('gift', 'The gift of eternal life'),
    ('ways', 'The broad way and the narrow way'),
    ('light', 'A lamp shining in darkness'),
    ('holy', 'Light above the mountain: the holiness of God'),
    ('sin', 'The broken tables of the law'),
    ('death', 'A grave under a bare tree'),
    ('judgment', 'A throne with open books'),
    ('hell', 'Fire in a dark gulf'),
    ('heaven', 'The holy city above the clouds'),
    ('faith', 'Empty hands raised to the cross'),
    ('cross', 'The cross of Christ'),
    ('keep', 'A lamb held safe in the shepherd\'s hand'),
    ('water', 'Baptism by immersion'),
    ('call', 'A kneeling person calling on the Lord'),
    ('door', 'The open door full of light'),
    ('anchor', 'Hope as an anchor of the soul'),
    ('thorns', 'The crown of thorns and the nails'),
    ('publican', 'The Pharisee and the publican in the temple'),
    ('stars', 'Abraham looking up at the stars'),
    ('nicodemus', 'Nicodemus talking with the Lord by night'),
    ('destiny', 'The holy city above and the fire below'),
    ('mercyseat', 'The mercy seat sprinkled with blood'),
    ('fold', 'The shepherd carrying a lamb to the fold'),
    ('scales', 'A balance: our works against the law of God'),
    ('golgotha', 'Three crosses on the hill'),
    ('lazarus', 'The rich man at his table and the beggar at his gate'),
    ('books', 'The books opened before the throne'),
    ('jordan', 'A believer baptized in the water beside a chariot'),
    ('coming', 'The Lord coming in the clouds'),
    ('sunrise', 'An hourglass running at sunrise'),
)
# Looks of a tract. Colours and lettering are in css/print-studio.css.
DESIGNS = (
    ('olive', 'Olive and Parchment', 'Olive ink and antique gold on parchment'),
    ('illustrated', 'Illustrated Gospel', 'Full colour drawings'),
    ('storybook', 'Biblical Storybook', 'Warm colours and framed pictures'),
    ('modern', 'Modern Minimalist', 'Clean type and flat shapes'),
    ('ink', 'Black-and-white Ink Saving', 'Outlines only, for copiers and home printers'),
)

SCHEMA_46 = """CREATE TABLE print_art (key TEXT PRIMARY KEY CHECK(length(key)>0), description TEXT NOT NULL CHECK(length(description)>0));
CREATE TABLE print_design (id TEXT PRIMARY KEY CHECK(length(id)>0), ordinal INTEGER NOT NULL UNIQUE, name TEXT NOT NULL UNIQUE, note TEXT NOT NULL);
CREATE TABLE print_label (key TEXT NOT NULL, ordinal INTEGER NOT NULL, lang TEXT NOT NULL CHECK(lang IN ('en','tl','ceb')), body TEXT NOT NULL CHECK(length(body)>0), PRIMARY KEY(key,lang));
CREATE TABLE print_tract (slug TEXT PRIMARY KEY CHECK(length(slug)>0), number INTEGER NOT NULL UNIQUE CHECK(number>0), category TEXT NOT NULL CHECK(category IN ('salvation','assurance','christian-life','eternity','prophecy')),
  status TEXT NOT NULL CHECK(status IN ('ready','planned')), cover_art TEXT REFERENCES print_art(key), CHECK((status='ready')=(cover_art IS NOT NULL)));
CREATE TABLE print_tract_title (slug TEXT NOT NULL REFERENCES print_tract(slug), lang TEXT NOT NULL CHECK(lang IN ('en','tl','ceb')), title TEXT NOT NULL CHECK(length(title)>0), PRIMARY KEY(slug,lang));
CREATE TABLE print_block (slug TEXT NOT NULL REFERENCES print_tract(slug), ordinal INTEGER NOT NULL, edition TEXT NOT NULL CHECK(edition IN ('tract','card')), kind TEXT NOT NULL CHECK(kind IN ('cover','intro','point','gospel','respond','assurance','next')),
  art TEXT REFERENCES print_art(key), PRIMARY KEY(slug,ordinal));
CREATE TABLE print_block_text (slug TEXT NOT NULL, ordinal INTEGER NOT NULL, lang TEXT NOT NULL CHECK(lang IN ('en','tl','ceb')), field TEXT NOT NULL CHECK(field IN ('head','brief','text','abrief','answer')),
  body TEXT NOT NULL CHECK(length(body)>0), PRIMARY KEY(slug,ordinal,lang,field), FOREIGN KEY(slug,ordinal) REFERENCES print_block(slug,ordinal));
CREATE TABLE print_block_reference (slug TEXT NOT NULL, ordinal INTEGER NOT NULL, seq INTEGER NOT NULL, role TEXT NOT NULL CHECK(role IN ('main','more','answer')), label TEXT NOT NULL,
  book_id INTEGER NOT NULL, chapter INTEGER NOT NULL, verse INTEGER NOT NULL, end_verse INTEGER NOT NULL, PRIMARY KEY(slug,ordinal,seq),
  FOREIGN KEY(slug,ordinal) REFERENCES print_block(slug,ordinal), FOREIGN KEY(book_id,chapter,verse) REFERENCES canonical_verse(book_id,chapter,verse),
  FOREIGN KEY(book_id,chapter,end_verse) REFERENCES canonical_verse(book_id,chapter,verse));"""


def require(condition, message):
    if not condition:
        raise ValueError(message)


def rows(path, width):
    for line in path.read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if line and not line.startswith('#'):
            cells = [x.strip() for x in line.split('|')]
            require(len(cells) == width and all(cells), f'{path.name}: {line[:50]}')
            yield cells


def library():
    out = []
    for number, slug, category, status, *titles in rows(SOURCES / 'library.txt', 7):
        require(category in CATEGORIES and status in ('ready', 'planned'), f'library.txt: {slug}')
        out.append({'number': int(number), 'slug': slug, 'category': category, 'status': status, 'title': dict(zip(LANGS, titles))})
    require([x['number'] for x in out] == list(range(1, len(out) + 1)), 'library.txt: numbers must run from 1')
    return out


def labels():
    return [(key, dict(zip(LANGS, words))) for key, *words in rows(SOURCES / 'labels.txt', 4)]


def tract(slug):
    """One .tract file: ':: key value' heading lines, '== kind | art' blocks, 'field.lang: words' and references.

    The tract's blocks make the Full and Compact formats. Blocks written '== card:kind' make the Pocket Gospel Card.
    """
    path = SOURCES / f'{slug}.tract'
    meta, blocks = {}, []
    for line in path.read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if not line or line.startswith('#'):
            continue
        if line.startswith(':: '):
            key, value = line[3:].split(' ', 1)
            meta[key] = value
        elif line.startswith('== '):
            kind, _, art = [x.strip() for x in line[3:].partition('|')]
            edition = 'card' if kind.startswith('card:') else 'tract'
            kind = kind.removeprefix('card:')
            require(kind in KINDS, f'{path.name}: unknown block {kind}')
            require(edition == 'card' or not blocks or blocks[-1]['edition'] == 'tract', f'{path.name}: card blocks come last')
            blocks.append({'edition': edition, 'kind': kind, 'art': art or None, 'text': {}, 'refs': []})
        elif m := re.match(r'(ref|more|aref): (.+)$', line):
            role = {'ref': 'main', 'more': 'more', 'aref': 'answer'}[m[1]]
            blocks[-1]['refs'] += [(role, label.strip()) for label in m[2].split(';')]
        else:
            m = re.match(r'(head|brief|text|abrief|answer)\.(en|tl|ceb): (.+)$', line)
            require(m and blocks, f'{path.name}: unknown line {line[:50]}')
            require((m[1], m[2]) not in blocks[-1]['text'], f'{path.name}: {m[1]}.{m[2]} twice')
            blocks[-1]['text'][m[1], m[2]] = m[3]
    require(meta.get('slug') == slug and meta.get('cover'), f'{path.name}: missing heading lines')
    require(blocks and blocks[0]['kind'] == 'cover', f'{path.name}: the first block is the cover')
    require({'intro', 'point', 'respond', 'assurance', 'next'} <= {b['kind'] for b in blocks if b['edition'] == 'tract'}, f'{path.name}: a part is missing')
    card = [b for b in blocks if b['edition'] == 'card']
    require(card and card[0]['kind'] == 'cover' and {'respond', 'assurance', 'next'} <= {b['kind'] for b in card}, f'{path.name}: the card needs a cover, a response, assurance and next steps')
    for i, block in enumerate(blocks):
        fields = {f for f, _ in block['text']}
        is_card = block['edition'] == 'card'
        require(({'head'} if is_card else {'head', 'brief', 'text'}) <= fields, f'{path.name} block {i}: words are missing')
        # The same teaching in all three languages: every part is written in each of them.
        require(set(block['text']) == {(f, lang) for f in fields for lang in LANGS}, f'{path.name} block {i}: a language is missing')
        has_answer = bool(fields & {'answer', 'abrief'})
        require(not has_answer or ({'abrief'} if is_card else {'answer', 'abrief'}) <= fields, f'{path.name} block {i}: answer needs abrief')
        require(has_answer == any(r == 'answer' for r, _ in block['refs']), f'{path.name} block {i}: answer needs its reference')
        require(block['refs'] if block['kind'] == 'next' or is_card and block['kind'] != 'cover' else is_card or any(r == 'main' for r, _ in block['refs']),
                f'{path.name} block {i}: a Scripture reference is needed')
    return meta, blocks


def sources_sql():
    """The whole of the print tables as the source files have them now, written as one fresh step."""
    books = book_numbers()
    out = ['-- Schema v46: Print Studio. Gospel tracts in three languages, designs and drawings. New tables only.',
           '-- Generated by tools/fot_print.py from content-review/gospel-tracts/.', SCHEMA_46]
    out += [insert('print_art', key, description) for key, description in ART]
    out += [insert('print_design', key, i, name, note) for i, (key, name, note) in enumerate(DESIGNS)]
    for i, (key, words) in enumerate(labels()):
        out += [insert('print_label', key, i, lang, words[lang]) for lang in LANGS]
    drawn = {key for key, _ in ART}
    for entry in library():
        slug, ready = entry['slug'], entry['status'] == 'ready'
        require(ready == (SOURCES / f'{slug}.tract').is_file(), f'{slug}: a ready tract needs its file, a planned one has none')
        meta, blocks = tract(slug) if ready else ({}, [])
        require(not ready or meta['cover'] in drawn, f'{slug}: unknown cover drawing')
        out.append(insert('print_tract', slug, entry['number'], entry['category'], entry['status'], meta.get('cover')))
        out += [insert('print_tract_title', slug, lang, entry['title'][lang]) for lang in LANGS]
        if ready:
            require(all(blocks[0]['text']['head', lang] == entry['title'][lang] for lang in LANGS), f'{slug}: cover title differs from library.txt')
        for ordinal, block in enumerate(blocks):
            require(block['art'] is None or block['art'] in drawn, f'{slug}: unknown drawing {block["art"]}')
            out.append(insert('print_block', slug, ordinal, block['edition'], block['kind'], block['art']))
            out += [insert('print_block_text', slug, ordinal, lang, field, block['text'][field, lang])
                    for lang in LANGS for field in FIELDS if (field, lang) in block['text']]
            for seq, (role, label) in enumerate(block['refs']):
                book, chapter, verse, end_chapter, end_verse = coordinates(label, books)
                require(chapter == end_chapter, f'{slug}: {label} crosses a chapter')
                out.append(insert('print_block_reference', slug, ordinal, seq, role, label, book, chapter, verse, end_verse))
    return '\n'.join(out) + '\n'


def step_sql():
    """Step v47: only the rows in which the source files differ from the released step v46."""
    with closing(memory_database(SQL_46.read_text(encoding='utf-8'))) as old, closing(memory_database(sources_sql())) as new:
        def table_rows(db, table, keys):
            columns = [r[1] for r in db.execute(f'PRAGMA table_info({table})')]
            found = db.execute(f'SELECT * FROM {table} ORDER BY {",".join(keys)}').fetchall()
            return {tuple(row[columns.index(k)] for k in keys): row for row in found}
        literal = lambda value: old.execute('SELECT quote(?)', (value,)).fetchone()[0]
        drop, add, change = [], [], []
        for table, keys in TABLES:
            columns = [r[1] for r in old.execute(f'PRAGMA table_info({table})')]
            before, after = table_rows(old, table, keys), table_rows(new, table, keys)
            where = lambda key: ' AND '.join(f'{k}={literal(v)}' for k, v in zip(keys, key))
            # Rows that other rows point to are changed in place, never removed and put back.
            drop = [f'DELETE FROM {table} WHERE {where(key)};' for key in before if key not in after] + drop
            add += [insert(table, *row) for key, row in after.items() if key not in before]
            change += [f'UPDATE {table} SET ' + ', '.join(f'{c}={literal(v)}' for c, v, was in zip(columns, row, before[key]) if v != was)
                       + f' WHERE {where(key)};' for key, row in after.items() if key in before and before[key] != row]
    return '\n'.join(['-- Schema v47: Print Studio. Every tract closes by pointing the new believer to a sound local church, with no picture.',
                      '-- Generated by tools/fot_print.py from content-review/gospel-tracts/. Rows of the print tables only.',
                      *drop, *add, *change]) + '\n'


def validate(db):
    """Checks for a master at v46 or later."""
    require(db.execute('SELECT count(*) FROM print_tract').fetchone()[0] >= 20, 'The tract library is incomplete')
    require(not db.execute('SELECT 1 FROM print_tract t WHERE (SELECT count(*) FROM print_tract_title x WHERE x.slug=t.slug)<>3').fetchone(),
            'A tract title is missing in a language')
    require(not db.execute('SELECT 1 FROM print_block_text GROUP BY slug,ordinal,field HAVING count(*)<>3').fetchone(),
            'A tract part is missing in a language')
    require(not db.execute('''SELECT 1 FROM print_block b WHERE edition='tract' AND (
        (SELECT count(*) FROM print_block_text x WHERE x.slug=b.slug AND x.ordinal=b.ordinal AND field IN ('head','brief','text'))<>9
        OR NOT EXISTS (SELECT 1 FROM print_block_reference r WHERE r.slug=b.slug AND r.ordinal=b.ordinal AND (r.role='main' OR b.kind='next')))''').fetchone(),
            'A tract part has no words or no Scripture reference')
    require(not db.execute('''SELECT 1 FROM print_block b WHERE edition='card' AND (
        (SELECT count(*) FROM print_block_text x WHERE x.slug=b.slug AND x.ordinal=b.ordinal AND field='head')<>3
        OR (kind<>'cover' AND NOT EXISTS (SELECT 1 FROM print_block_reference r WHERE r.slug=b.slug AND r.ordinal=b.ordinal)))''').fetchone(),
            'A card part has no words or no Scripture reference')
    require(not db.execute('''SELECT 1 FROM print_tract t CROSS JOIN (SELECT 'tract' AS edition UNION ALL SELECT 'card') e WHERE status='ready'
        AND NOT EXISTS (SELECT 1 FROM print_block b WHERE b.slug=t.slug AND b.edition=e.edition AND kind='cover')''').fetchone(),
            'A ready tract has no cover')


def render(db):
    """data/print-tracts.js, generated from the print tables only."""
    def all_rows(sql, *values):
        return db.execute(sql, values).fetchall()
    words = {lang: dict(all_rows('SELECT key,body FROM print_label WHERE lang=? ORDER BY ordinal', lang)) for lang in LANGS}
    catalog, tracts = [], {}
    for slug, number, category, status, cover in all_rows('SELECT slug,number,category,status,cover_art FROM print_tract ORDER BY number'):
        catalog.append({'slug': slug, 'n': number, 'cat': category, 'ready': status == 'ready',
                        'title': dict(all_rows('SELECT lang,title FROM print_tract_title WHERE slug=? ORDER BY lang', slug))})
        if status != 'ready':
            continue
        parts = {'tract': [], 'card': []}
        for ordinal, edition, kind, art in all_rows('SELECT ordinal,edition,kind,art FROM print_block WHERE slug=? ORDER BY ordinal', slug):
            block = {'kind': kind, 'art': art}
            for lang in LANGS:
                block[lang] = dict(all_rows('SELECT field,body FROM print_block_text WHERE slug=? AND ordinal=? AND lang=? ORDER BY field', slug, ordinal, lang))
            block['refs'] = [list(r) for r in all_rows('SELECT role,book_id,chapter,verse,end_verse FROM print_block_reference WHERE slug=? AND ordinal=? ORDER BY seq', slug, ordinal)]
            parts[edition].append(block)
        tracts[slug] = {'cover': cover, 'blocks': parts['tract'], 'card': parts['card']}
    data = {'designs': [list(r) for r in all_rows('SELECT id,name,note FROM print_design ORDER BY ordinal')],
            'labels': words, 'library': catalog, 'tracts': tracts}
    return ('/* Generated from the Foundation of Truth SQLite master (schema v47). Do not edit. */\n'
            'const PRINT_TRACTS=' + audit.dump(data) + ';\n').encode('utf-8')


def memory_database(sql=None):
    """The print tables alone, with the Bible coordinates, so the app file can be built and checked without a master."""
    db = sqlite3.connect(':memory:')
    db.execute('PRAGMA foreign_keys=ON')
    db.execute('CREATE TABLE canonical_verse (book_id INTEGER, chapter INTEGER, verse INTEGER, PRIMARY KEY(book_id,chapter,verse))')
    for book, counts in {v[0]: v[1] for v in book_numbers().values()}.items():
        db.executemany('INSERT INTO canonical_verse VALUES(?,?,?)',
                       ((book, c + 1, v + 1) for c, count in enumerate(counts) for v in range(count)))
    db.executescript(sql if sql is not None else ''.join(f.read_text(encoding='utf-8') for f in (SQL_46, SQL_47)))
    return db


def review():
    """The words of every ready tract, the three languages under each other, for a person to proofread."""
    names = {'en': 'English', 'tl': 'Tagalog', 'ceb': 'Cebuano'}
    fields = {'head': 'Heading', 'brief': 'Short line (Compact and Card)', 'text': 'Full text', 'abrief': 'God provides (short)', 'answer': 'God provides'}
    out = ['# Gospel tracts: review copy', '',
           'Generated by `python tools/fot_print.py review` from the `.tract` files. Do not edit this file; edit the `.tract` files.',
           'The Tagalog and Cebuano words still need a native speaker to proofread them.',
           'Bible verses are printed from the app\'s own KJV, Ang Dating Biblia and Bugna, so only their references are listed here.']
    for entry in library():
        if entry['status'] != 'ready':
            continue
        _, blocks = tract(entry['slug'])
        out += ['', f"## {entry['number']}. {entry['title']['en']}"]
        for i, block in enumerate(blocks):
            if block['edition'] == 'card' and blocks[i - 1]['edition'] == 'tract':
                out += ['', f"## {entry['number']}. {entry['title']['en']}: Pocket Gospel Card"]
            out += ['', f"### {block['text']['head', 'en']}"]
            for field, title in fields.items():
                if (field, 'en') in block['text']:
                    out += ['', f'**{title}**', ''] + [f"- {names[lang]}: {block['text'][field, lang]}" for lang in LANGS]
            refs = lambda role: '; '.join(label for r, label in block['refs'] if r == role)
            named = [('Printed', refs('main')), ('God provides', refs('answer')), ('Supporting (printed only in Full)' if block['edition'] == 'tract' else 'Named only', refs('more'))]
            if block['refs']:
                out += ['', 'Scripture. ' + '. '.join(f'{label}: {value}' for label, value in named if value)]
    out += ['', '## Printed labels', '', '| Label | English | Tagalog | Cebuano |', '|---|---|---|---|']
    out += [f"| {key} | {words['en']} | {words['tl']} | {words['ceb']} |" for key, words in labels()]
    out += ['', '## Titles of all 20 tracts', '', '| No. | Status | English | Tagalog | Cebuano |', '|---|---|---|---|---|']
    out += [f"| {e['number']} | {e['status']} | {e['title']['en']} | {e['title']['tl']} | {e['title']['ceb']} |" for e in library()]
    return '\n'.join(out) + '\n'


def build():
    with closing(memory_database()) as db:
        validate(db)
        return render(db)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('command', choices=['generate', 'build', 'review'])
    command = parser.parse_args().command
    if command == 'review':
        (SOURCES / 'REVIEW.md').write_text(review(), encoding='utf-8', newline='\n')
        print('REVIEW.md written')
    elif command == 'generate':
        text = step_sql()
        SQL_47.write_text(text, encoding='utf-8', newline='\n')
        print(f'{SQL_47.name}: {len(text):,} characters')
    else:
        raw = build()
        (ROOT / ASSET).write_bytes(raw)
        print(f'{ASSET}: {len(raw):,} bytes')
