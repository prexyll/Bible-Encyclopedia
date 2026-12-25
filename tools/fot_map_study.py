"""Build the map study layer: data/map-study.js, data/map-wild.js and the schema v28 script.

    python tools/fot_map_study.py

The records are kept in the SQLite table map_study; render() turns its rows back into the two files.
v28 is released: later changes are their own schema steps (v39, tools/fot_wise_men.py). Running this script
would drop them, and tests/test_fot_wise_men.py fails if that happens.
"""
import json
from pathlib import Path

import fot_map_study_data as data

HERE = Path(__file__).resolve().parent
FILES = {'data/map-study.js': ('MAP_STUDY', ('place', 'patch', 'event')), 'data/map-wild.js': ('MAP_WILD', ('camp', 'stage'))}
PLURAL = {'place': 'places', 'patch': 'patch', 'event': 'events', 'camp': 'camps', 'stage': 'stages'}
KEYED = ('place', 'patch')
FIELDS = ('n', 'now', 'near', 'land', 'lat', 'lon', 'sure')


def rows():
    """(kind, id, ordinal, payload) for every record."""
    found = [('place', k, dict(zip(FIELDS, v), id=k)) for k, v in data.PLACES.items()]
    found += [('patch', k, v) for k, v in data.PATCH.items()]
    found += [('event', e['id'], e) for e in data.EVENTS]
    found += [('camp', str(c[0]), dict(zip(('n', 'name', 'v', 'place', 'note'), c))) for c in data.CAMPS]
    found += [('stage', s[0], dict(zip(('id', 't', 'c', 'y', 'r', 'from', 'to', 'x'), s))) for s in data.STAGES]
    return [(kind, key, i, json.dumps(value, ensure_ascii=False, separators=(',', ':'))) for i, (kind, key, value) in enumerate(found)]


def render(records):
    """The two browser files, from (kind, id, ordinal, payload) rows."""
    records = sorted(records, key=lambda r: r[2])
    out = {}
    for path, (name, kinds) in FILES.items():
        parts = []
        for kind in kinds:
            mine = [(key, payload) for k, key, _, payload in records if k == kind]
            body = '{' + ',\n'.join(json.dumps(key) + ':' + p for key, p in mine) + '}' if kind in KEYED else '[' + ',\n'.join(p for _, p in mine) + ']'
            parts.append(f'"{PLURAL[kind]}":{body}')
        text = '// Made by tools/fot_map_study.py. Places checked against OpenBible.info (CC-BY). Do not edit.\n'
        out[path] = (text + f'const {name}={{' + ',\n'.join(parts) + '};\n').encode('utf-8')
    return out


def main():
    records = rows()
    for path, raw in render(records).items():
        HERE.parent.joinpath(path).write_bytes(raw)
        print(path, len(raw) // 1024, 'KB')
    quote = lambda s: "'" + str(s).replace("'", "''") + "'"
    sql = ['-- Schema v28: the map study layer. Made by tools/fot_map_study.py. Do not edit.',
           'CREATE TABLE map_study(kind TEXT NOT NULL, id TEXT NOT NULL, ordinal INTEGER NOT NULL UNIQUE, payload TEXT NOT NULL CHECK(json_valid(payload)), PRIMARY KEY(kind,id)) WITHOUT ROWID;']
    sql += [f'INSERT INTO map_study VALUES({quote(k)},{quote(i)},{o},{quote(p)});' for k, i, o, p in records]
    HERE.joinpath('fot_map_v28.sql').write_text('\n'.join(sql) + '\n', encoding='utf-8', newline='\n')


if __name__ == '__main__':
    main()
