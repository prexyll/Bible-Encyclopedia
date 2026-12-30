"""python3 approve.py   records the owner's approval of 2026-12-30 of every picture and coloring sheet of the expansion.

../approvals.csv has the SHA-256 of each file (the same form as graphics-production/approvals.csv); tools/fot_art_v55_approval.sql
approves a record only while its files are those. make_all.py refuses to write other bytes over an approved file.
"""
import csv
import hashlib
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[4]
ART, LIST, SQL = ROOT / 'ministry/art', Path(__file__).resolve().parent.parent / 'approvals.csv', ROOT / 'tools/fot_art_v55_approval.sql'
HEAD = ['Artwork ID', 'Approved on', 'File', 'SHA-256', 'Owner’s note']


def files():
    if not LIST.exists():
        return {}
    with LIST.open(newline='', encoding='utf-8') as f:
        return {r['File']: r['SHA-256'] for r in csv.DictReader(f)}


def main():
    sys.path.insert(0, str(ROOT / 'tools'))
    import fot_children
    steps = [s for s in fot_children.LATER_ART if s != SQL.name]
    with fot_children.memory_database(steps) as db:
        art = json.loads(db.execute('SELECT payload FROM children_course').fetchone()[0])['art']
    known, rows = files(), []
    out = ["-- The owner's approval of 2026-12-30 (\"I approve the completed artwork and coloring sheets\"). Made by artwork-expansion/engine/approve.py.",
           '-- A record is approved only while its files are the approved ones. Tagalog and Cebuano descriptions still wait for a native reader.']
    for key, asset in art['assets'].items():
        if asset.get('status') != 'review':
            continue
        for p in asset['profiles'].values():
            sha = hashlib.sha256((ART / p['src']).read_bytes()).hexdigest()
            if sha != p['sha256'] or known.get(p['src'], sha) != sha:
                raise SystemExit(p['src'] + ' is not the file the owner approved')
            rows.append([key, '2026-12-30', p['src'], sha, 'Approved with the final gallery.'])
        same = ' AND '.join(f"json_extract(payload,'$.art.assets.\"{key}\".profiles.{n}.sha256')='{p['sha256']}'" for n, p in asset['profiles'].items())
        out.append(f"UPDATE children_course SET payload=json_set(payload,'$.art.assets.\"{key}\".status','approved') WHERE id=1 AND {same};")
    for key, scene in art['scenes'].items():
        if scene.get('status') != 'review':
            continue
        same = ' AND '.join(f"json_extract(payload,'$.art.assets.\"{x['asset']}\".status')='approved'" for x in scene['layers'])
        out.append(f"UPDATE children_course SET payload=json_set(payload,'$.art.scenes.\"{key}\".status','approved') WHERE id=1 AND json_extract(payload,'$.art.scenes.\"{key}\".layers[0].asset')='{scene['layers'][0]['asset']}' AND {same};")
    with LIST.open('w', newline='', encoding='utf-8') as f:
        csv.writer(f, lineterminator='\n').writerows([HEAD, *rows])
    SQL.write_text('\n'.join(out) + '\n', encoding='utf-8')
    print(len(rows), 'files', len(out) - 2, 'records')


if __name__ == '__main__':
    main()
