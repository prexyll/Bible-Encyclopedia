"""Schema v23: validate the English Hymnal tables and render the generated browser asset."""
import json
import re

ASSET = 'data/fot-english-hymns.js'
STARTERS = 12


def require(ok, message):
    if not ok:
        raise ValueError(message)


def records(db):
    out = []
    rows = db.execute("""SELECT h.number,h.title,h.author,h.source,h.rights,h.permission_note,
        d.original_year,d.category,d.kjv_references,d.references_by,d.text_check
        FROM hymn h JOIN hymn_detail d USING(language,number) WHERE h.language='en' ORDER BY h.number""").fetchall()
    for (number, title, author, source, rights, note, year, category, refs, refs_by, check) in rows:
        parts, order = [], []
        for kind, lyric in db.execute("SELECT part_kind,lyric FROM hymn_part WHERE language='en' AND number=? ORDER BY ordinal", (number,)):
            part = ['c' if kind == 'chorus' else 'v', lyric]
            if part not in parts:
                parts.append(part)
            order.append(parts.index(part))
        out.append({'language': 'en', 'number': number, 'title': title, 'author': author, 'year': year,
                    'category': category, 'refs': refs, 'refsBy': refs_by, 'source': source, 'rights': rights,
                    'rightsNote': note, 'textCheck': check, 'parts': parts, 'order': order})
    return out


def validate(db):
    items = records(db)
    total = db.execute("SELECT count(*) FROM hymn WHERE language='en'").fetchone()[0]
    require(len(items) == total and total >= STARTERS, 'Every English hymn needs its detail record')
    # From v60 the administrator may remove a hymn; the numbers of the others stay (tools/fot_lesson_editor.py).
    edited = db.execute('PRAGMA user_version').fetchone()[0] >= 60
    require([r['number'] for r in items] == [f'E{i:03}' for i in range(1, total + 1)] or edited and len({r['number'] for r in items}) == total, 'English hymn numbers must be continuous')
    for r in items:
        require(r['rights'] == 'public-domain' and r['rightsNote'] and r['source'], 'Unpublishable rights: ' + r['number'])
        require(r['author'] and r['parts'] and r['order'], 'Incomplete hymn: ' + r['number'])
        require(all(text.strip() and not re.search(r'[<>{}\\]', text) for _, text in r['parts']), 'Unclean lyrics: ' + r['number'])
    require(not db.execute("SELECT 1 FROM hymn WHERE language<>'en'").fetchone(), 'Only public-domain English hymns belong in this master')
    return total


def render(db):
    validate(db)
    body = ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in records(db))
    return ('// Generated from Foundation of Truth SQLite master (schema v23). Do not edit by hand.\n'
            '// Public-domain English texts; sources and rights are recorded per hymn.\n'
            'const FOT_ENGLISH_HYMNS=[\n' + body + '\n];\n').encode('utf-8')
