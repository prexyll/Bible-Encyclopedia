"""Schema v45: the Biblical and Theological Glossary, the People and Places profiles, and the drawing connections.

The writing source is content-review/encyclopedia/ (see its README.md). Only new tables are added: the 28 earlier
terms, the timeline names and the drawing records are not changed or copied.

    python fot_encyclopedia.py generate     # writes the v45 SQL step from the authoring files

After the step is released, do not regenerate it: write a new schema step instead.
Apply it with fot_updates.py.
"""
import argparse
import json
from pathlib import Path
import re

import fot_db as audit
from fot_jesus import book_numbers, coordinates, insert
from fot_prayer import split_refs

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SOURCE = ROOT / 'content-review' / 'encyclopedia'
SQL_45 = HERE / 'fot_encyclopedia_v45.sql'
INDEX = 'data/encyclopedia-index.js'
DETAIL = {'term': 'data/encyclopedia-terms.js', 'person': 'data/encyclopedia-people.js', 'place': 'data/encyclopedia-places.js'}
ASSETS = (INDEX, *DETAIL.values())
FOLDERS = {'term': 'terms', 'person': 'people', 'place': 'places'}
CONSTANTS = {'term': 'ENCYCLOPEDIA_TERMS', 'person': 'ENCYCLOPEDIA_PEOPLE', 'place': 'ENCYCLOPEDIA_PLACES'}
BASES = ('scripture', 'interpretation', 'history', 'tradition', 'uncertain')
LINKS = ('term', 'person', 'place', 'theology', 'lesson', 'prophecy', 'event', 'map', 'comparative')
DRAWING_TARGETS = ('term', 'person', 'place', 'prophecy', 'event', 'map')
TERM_CATEGORIES = (
    ('bibliology', 'Bibliology'), ('theology', 'Theology Proper'), ('christology', 'Christology'), ('pneumatology', 'Pneumatology'),
    ('anthropology', 'Anthropology'), ('hamartiology', 'Hamartiology'), ('soteriology', 'Soteriology'), ('ecclesiology', 'Ecclesiology'),
    ('angelology', 'Angelology'), ('satanology', 'Satanology'), ('demonology', 'Demonology'), ('eschatology', 'Eschatology'),
    ('covenants', 'Dispensations and Covenants'), ('living', 'Christian Living'), ('places-customs', 'Biblical places, objects and customs'),
    ('comparative', 'Comparative Religion and Doctrinal Studies'), ('interpretation', 'Interpretation and Rightly Dividing'))
NAME_CATEGORIES = (
    ('ot', 'Old Testament'), ('nt', 'New Testament'), ('jesus', 'Jesus’ Life and Ministry'), ('acts', 'Acts and Paul’s journeys'),
    ('ancient', 'Ancient civilizations and kingdoms'), ('jewish', 'Jewish history'), ('church', 'Church history'),
    ('bible', 'Bible translation and preservation'), ('martyr', 'Martyrs and missionaries'), ('baptist', 'Baptist history'),
    ('compare', 'Comparative Religion and Doctrinal Studies'), ('prophecy', 'Prophecy and Eschatology'))

SCHEMA_45 = """CREATE TABLE encyclopedia_category (code TEXT PRIMARY KEY, scope TEXT NOT NULL CHECK(scope IN ('term','name')), ordinal INTEGER NOT NULL, title TEXT NOT NULL CHECK(length(title)>0));
CREATE TABLE encyclopedia_assignment (kind TEXT NOT NULL CHECK(kind IN ('term','person','place')), name TEXT NOT NULL CHECK(length(name)>0), ordinal INTEGER NOT NULL,
  category TEXT NOT NULL REFERENCES encyclopedia_category(code), PRIMARY KEY(kind,name,category));
CREATE TABLE encyclopedia_entry (kind TEXT NOT NULL CHECK(kind IN ('term','person','place')), slug TEXT NOT NULL CHECK(length(slug)>0), ordinal INTEGER NOT NULL,
  title TEXT NOT NULL CHECK(length(title)>0), name TEXT NOT NULL CHECK(length(name)>0), main_refs TEXT NOT NULL, summary TEXT NOT NULL CHECK(length(summary)>0),
  PRIMARY KEY(kind,slug), UNIQUE(kind,name));
CREATE TABLE encyclopedia_fact (kind TEXT NOT NULL, slug TEXT NOT NULL, ordinal INTEGER NOT NULL, label TEXT NOT NULL, value TEXT NOT NULL,
  basis TEXT NOT NULL CHECK(basis IN ('scripture','interpretation','history','tradition','uncertain')), PRIMARY KEY(kind,slug,ordinal), FOREIGN KEY(kind,slug) REFERENCES encyclopedia_entry(kind,slug));
CREATE TABLE encyclopedia_section (kind TEXT NOT NULL, slug TEXT NOT NULL, ordinal INTEGER NOT NULL, field TEXT NOT NULL, heading TEXT NOT NULL CHECK(length(heading)>0),
  basis TEXT NOT NULL CHECK(basis IN ('scripture','interpretation','history','tradition','uncertain')), PRIMARY KEY(kind,slug,ordinal), FOREIGN KEY(kind,slug) REFERENCES encyclopedia_entry(kind,slug));
CREATE TABLE encyclopedia_block (kind TEXT NOT NULL, slug TEXT NOT NULL, section_ordinal INTEGER NOT NULL, ordinal INTEGER NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('p','ul','ol','table','refs','words')), body TEXT NOT NULL CHECK(json_valid(body)),
  PRIMARY KEY(kind,slug,section_ordinal,ordinal), FOREIGN KEY(kind,slug,section_ordinal) REFERENCES encyclopedia_section(kind,slug,ordinal));
CREATE TABLE encyclopedia_reference (kind TEXT NOT NULL, slug TEXT NOT NULL, section_ordinal INTEGER NOT NULL, block_ordinal INTEGER NOT NULL, ordinal INTEGER NOT NULL, label TEXT NOT NULL,
  book_id INTEGER NOT NULL, chapter INTEGER NOT NULL, verse INTEGER NOT NULL, end_chapter INTEGER NOT NULL, end_verse INTEGER NOT NULL,
  PRIMARY KEY(kind,slug,section_ordinal,block_ordinal,ordinal), FOREIGN KEY(kind,slug) REFERENCES encyclopedia_entry(kind,slug),
  FOREIGN KEY(book_id,chapter,verse) REFERENCES canonical_verse(book_id,chapter,verse), FOREIGN KEY(book_id,end_chapter,end_verse) REFERENCES canonical_verse(book_id,chapter,verse));
CREATE TABLE encyclopedia_word (kind TEXT NOT NULL, slug TEXT NOT NULL, ordinal INTEGER NOT NULL, strong_id TEXT NOT NULL, ref TEXT NOT NULL, english TEXT NOT NULL, meaning TEXT NOT NULL CHECK(length(meaning)>0),
  PRIMARY KEY(kind,slug,ordinal), FOREIGN KEY(kind,slug) REFERENCES encyclopedia_entry(kind,slug));
CREATE TABLE encyclopedia_link (kind TEXT NOT NULL, slug TEXT NOT NULL, ordinal INTEGER NOT NULL,
  target_type TEXT NOT NULL CHECK(target_type IN ('term','person','place','theology','lesson','prophecy','event','map','comparative')), target TEXT NOT NULL CHECK(length(target)>0),
  PRIMARY KEY(kind,slug,ordinal), FOREIGN KEY(kind,slug) REFERENCES encyclopedia_entry(kind,slug));
CREATE TABLE encyclopedia_drawing_link (visual_id INTEGER NOT NULL REFERENCES visual(id), ordinal INTEGER NOT NULL,
  target_type TEXT NOT NULL CHECK(target_type IN ('term','person','place','prophecy','event','map')), target TEXT NOT NULL CHECK(length(target)>0), PRIMARY KEY(visual_id,target_type,target));"""


def require(condition, message):
    if not condition:
        raise ValueError(message)


def categories_file():
    """kind | name | codes -> [(kind, name, [codes])]."""
    out = []
    known = {'term': {c for c, _ in TERM_CATEGORIES}, 'person': {c for c, _ in NAME_CATEGORIES}}
    known['place'] = known['person']
    for line in (SOURCE / 'categories.txt').read_text(encoding='utf-8').splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        kind, name, codes = [x.strip() for x in line.split('|')]
        codes = codes.split()
        require(kind in known and codes and set(codes) <= known[kind], f'categories.txt: bad line {line}')
        out.append((kind, name, codes))
    require(len({(k, n) for k, n, _ in out}) == len(out), 'categories.txt: a name is listed twice')
    return out


def drawing_file():
    """number | type:target; type:target -> [(number, [(type, target)])]."""
    out = []
    for line in (SOURCE / 'drawing-links.txt').read_text(encoding='utf-8').splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        number, links = line.split('|', 1)
        pairs = [tuple(x.strip().split(':', 1)) for x in links.split(';') if x.strip()]
        require(all(len(p) == 2 and p[0] in DRAWING_TARGETS and p[1] for p in pairs) and len(set(pairs)) == len(pairs),
                f'drawing-links.txt: bad line {line}')
        out.append((int(number), pairs))
    require(len({n for n, _ in out}) == len(out), 'drawing-links.txt: a drawing is listed twice')
    return out


def cells(line):
    return [x.strip() for x in line.strip().strip('|').split('|')]


def parse(path):
    """One authoring file -> {meta, facts, links, summary, sections:[{field, basis, heading, blocks}]}."""
    meta, facts, links, summary, sections = {}, [], [], [], []
    open_block = None  # the list, table or word group that the next line may continue

    def block(kind, item):
        nonlocal open_block
        require(sections, f'{path.name}: text before the first heading must be plain')
        if open_block is None or open_block[0] != kind:
            open_block = [kind, []]
            sections[-1]['blocks'].append(open_block)
        open_block[1].append(item)

    for raw in path.read_text(encoding='utf-8').splitlines():
        line = raw.strip()
        if not line:
            open_block = None
            continue
        if line.startswith(':: '):
            key, value = line[3:].split(' ', 1)
            if key == 'fact':
                fact = cells(value)
                require(len(fact) == 3 and fact[2] in BASES, f'{path.name}: bad fact {value}')
                facts.append(fact)
            elif key == 'link':
                kind, target = value.split(':', 1)
                require(kind in LINKS, f'{path.name}: unknown link {value}')
                links.append((kind, target.strip()))
            else:
                meta[key] = value
        elif line.startswith('## '):
            field, basis, heading = cells(line[3:])
            require(basis in BASES, f'{path.name}: unknown basis {basis}')
            sections.append({'field': field, 'basis': basis, 'heading': heading, 'blocks': []})
            open_block = None
        elif not sections:
            require(not line.startswith(('@', '-', '|', '=', '#')), f'{path.name}: unexpected line {line[:40]}')
            summary.append(line)
        elif line.startswith('@ '):
            open_block = None
            sections[-1]['blocks'].append(['refs', split_refs(line[2:])])
        elif line.startswith('- '):
            block('ul', line[2:])
        elif m := re.match(r'\d+\. (.+)$', line):
            block('ol', m[1])
        elif line.startswith('|'):
            block('table', cells(line))
        elif line.startswith('= '):
            word = [x.strip() for x in line[2:].split('|')]
            require(len(word) == 4 and re.fullmatch(r'[GH][1-9]\d*', word[0]), f'{path.name}: bad word {line}')
            block('words', word)
        else:
            require(not line.startswith('#'), f'{path.name}: unknown line {line[:40]}')
            open_block = None
            sections[-1]['blocks'].append(['p', line])
    require({'kind', 'slug', 'title', 'categories', 'main'} <= set(meta), f'{path.name}: missing heading lines')
    require(meta['slug'] == path.stem and FOLDERS.get(meta['kind']) == path.parent.name, f'{path.name}: kind or slug differs from its file')
    require(summary and sections and all(s['blocks'] for s in sections), f'{path.name}: missing definition or section text')
    for section in sections:
        for kind, body in section['blocks']:
            if kind == 'table':
                require(len(body) > 1 and len({len(r) for r in body}) == 1, f'{path.name}: uneven table')
    return {'meta': meta, 'facts': facts, 'links': links, 'summary': ' '.join(summary), 'sections': sections}


def entries():
    for kind, folder in FOLDERS.items():
        for ordinal, path in enumerate(sorted((SOURCE / folder).glob('*.md'))):
            yield kind, ordinal, parse(path)


def step_sql():
    books = book_numbers()
    out = ['-- Schema v45: glossary, people and place profiles, categories and drawing connections. New tables only.',
           '-- Generated by tools/fot_encyclopedia.py from content-review/encyclopedia/.', SCHEMA_45]
    for scope, listed in (('term', TERM_CATEGORIES), ('name', NAME_CATEGORIES)):
        out += [insert('encyclopedia_category', code, scope, i, title) for i, (code, title) in enumerate(listed)]
    assigned = {}
    for i, (kind, name, codes) in enumerate(categories_file()):
        assigned[(kind, name)] = codes
        out += [insert('encyclopedia_assignment', kind, name, i, code) for code in codes]
    for kind, ordinal, entry in entries():
        meta = entry['meta']
        slug, name = meta['slug'], meta.get('name', meta['title'])
        codes = meta['categories'].split()
        if (kind, name) in assigned:
            require(assigned[(kind, name)] == codes, f'{slug}: categories differ from categories.txt')
        else:
            out += [insert('encyclopedia_assignment', kind, name, len(assigned), code) for code in codes]
        main = split_refs(meta['main'])
        out.append(insert('encyclopedia_entry', kind, slug, ordinal, meta['title'], name, '|'.join(main), entry['summary']))
        out += [insert('encyclopedia_reference', kind, slug, -1, 0, i, ref, *coordinates(ref, books)) for i, ref in enumerate(main)]
        out += [insert('encyclopedia_fact', kind, slug, i, *fact) for i, fact in enumerate(entry['facts'])]
        words = 0
        for s, section in enumerate(entry['sections']):
            out.append(insert('encyclopedia_section', kind, slug, s, section['field'], section['heading'], section['basis']))
            for b, (type_, body) in enumerate(section['blocks']):
                out.append(insert('encyclopedia_block', kind, slug, s, b, type_, audit.dump(body)))
                if type_ == 'refs':
                    out += [insert('encyclopedia_reference', kind, slug, s, b, i, ref, *coordinates(ref, books)) for i, ref in enumerate(body)]
                elif type_ == 'words':
                    for strong, ref, english, meaning in body:
                        coordinates(ref, books)
                        out.append(insert('encyclopedia_word', kind, slug, words, strong, ref, english, meaning))
                        words += 1
        out += [insert('encyclopedia_link', kind, slug, i, *link) for i, link in enumerate(entry['links'])]
    for number, pairs in drawing_file():
        out += [insert('encyclopedia_drawing_link', number, i, *pair) for i, pair in enumerate(pairs)]
    return '\n'.join(out) + '\n'


def verse_positions(db):
    """(book, chapter, verse) -> its place in the whole Bible, counted from 0, as the Strong's dictionary counts."""
    rows = db.execute('SELECT book_id,chapter,verse FROM canonical_verse ORDER BY book_id,chapter,verse').fetchall()
    return {row: i for i, row in enumerate(rows)}


def used_at(payload):
    at, out = 0, set()
    for step in str(json.loads(payload)[7] or '').split():
        at += int(step, 36)
        out.add(at)
    return out


def validate(db):
    """Checks for a master at v45 or later."""
    books = book_numbers()
    positions = verse_positions(db)
    for kind, slug, title in db.execute('SELECT kind,slug,title FROM encyclopedia_entry'):
        require(db.execute('SELECT 1 FROM encyclopedia_section WHERE kind=? AND slug=?', (kind, slug)).fetchone(), f'{title}: no sections')
        require(db.execute('SELECT 1 FROM encyclopedia_assignment WHERE kind=? AND name=(SELECT name FROM encyclopedia_entry WHERE kind=? AND slug=?)',
                           (kind, kind, slug)).fetchone(), f'{title}: no category')
    words = db.execute('SELECT strong_id,ref,english FROM encyclopedia_word').fetchall()
    lexemes = {}
    for strong, ref, english in words:
        if strong not in lexemes:
            row = db.execute('SELECT payload FROM dataset_record WHERE dataset_name=? AND record_key=?', (f'strong:{strong[0]}{int(strong[1:]) // 500}', strong[1:])).fetchone()
            require(row, f'Unknown Strong\'s number {strong}')
            lexemes[strong] = used_at(row[0])
        book, chapter, verse, _, _ = coordinates(ref, books)
        require(positions[(book, chapter, verse)] in lexemes[strong], f'{strong} is not used in {ref}')
        text = db.execute("SELECT text FROM verse_text WHERE edition_id='KJV' AND book_id=? AND chapter=? AND verse=?", (book, chapter, verse)).fetchone()
        require(text and english.lower() in text[0].lower(), f'"{english}" is not in the King James text of {ref}')
    for kind, slug, s, b, body in db.execute("SELECT kind,slug,section_ordinal,ordinal,body FROM encyclopedia_block WHERE type='refs'").fetchall():
        labels = [r[0] for r in db.execute('SELECT label FROM encyclopedia_reference WHERE kind=? AND slug=? AND section_ordinal=? AND block_ordinal=? ORDER BY ordinal',
                                           (kind, slug, s, b))]
        require(labels == json.loads(body), f'{slug}: references differ from the passage')


def header(name):
    return f'/* Generated from the Foundation of Truth SQLite master (schema v45). Do not edit. */\nconst {name}='


def render(db):
    """The four app files, generated from the encyclopedia tables only."""
    def rows(sql, *args):
        return db.execute(sql, args).fetchall()

    index = {'categories': {scope: [list(r) for r in rows('SELECT code,title FROM encyclopedia_category WHERE scope=? ORDER BY ordinal', scope)]
                            for scope in ('term', 'name')},
             'assign': {kind: {} for kind in FOLDERS}, 'entries': {kind: [] for kind in FOLDERS}, 'drawings': {}}
    for kind, name, code in rows('SELECT a.kind,a.name,a.category FROM encyclopedia_assignment a JOIN encyclopedia_category c ON c.code=a.category ORDER BY a.ordinal,c.ordinal'):
        index['assign'][kind].setdefault(name, []).append(code)
    for number, target_type, target in rows('SELECT visual_id,target_type,target FROM encyclopedia_drawing_link ORDER BY visual_id,ordinal'):
        index['drawings'].setdefault(str(number), []).append([target_type, target])
    details = {kind: {} for kind in FOLDERS}
    for kind, slug, title, name, main, summary in rows('SELECT kind,slug,title,name,main_refs,summary FROM encyclopedia_entry ORDER BY kind,ordinal'):
        index['entries'][kind].append({'slug': slug, 't': title, 'n': name, 'd': summary, 'refs': main.split('|')})
        sections = []
        for ordinal, field, heading, basis in rows('SELECT ordinal,field,heading,basis FROM encyclopedia_section WHERE kind=? AND slug=? ORDER BY ordinal', kind, slug):
            blocks = []
            for type_, body in rows('SELECT type,body FROM encyclopedia_block WHERE kind=? AND slug=? AND section_ordinal=? ORDER BY ordinal', kind, slug, ordinal):
                value = json.loads(body)
                if type_ == 'words':
                    value = []
                    for strong, ref, english, meaning in json.loads(body):
                        lemma = rows('SELECT original,transliteration FROM lexeme WHERE strong_id=?', strong)[0]
                        value.append([strong, lemma[0], lemma[1], ref, english, meaning])
                blocks.append([type_, value])
            sections.append({'f': field, 'h': heading, 'basis': basis, 'blocks': blocks})
        details[kind][slug] = {
            'facts': [list(r) for r in rows('SELECT label,value,basis FROM encyclopedia_fact WHERE kind=? AND slug=? ORDER BY ordinal', kind, slug)],
            'sections': sections,
            'links': [list(r) for r in rows('SELECT target_type,target FROM encyclopedia_link WHERE kind=? AND slug=? ORDER BY ordinal', kind, slug)]}
    out = {INDEX: header('ENCYCLOPEDIA') + audit.dump(index) + ';\n'}
    for kind, path in DETAIL.items():
        out[path] = header(CONSTANTS[kind]) + audit.dump(details[kind]) + ';\n'
    return {path: text.encode('utf-8') for path, text in out.items()}


def generate():
    text = step_sql()
    SQL_45.write_text(text, encoding='utf-8', newline='\n')
    print(f'{SQL_45.name}: {len(text):,} characters')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['generate'])
    parser.parse_args()
    generate()
