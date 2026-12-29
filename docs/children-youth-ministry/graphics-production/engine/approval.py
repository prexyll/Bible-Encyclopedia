"""What the owner approved, tied to the exact files.

../approvals.csv has one row for each approved picture with the SHA-256 of its files. `put` refuses to write other bytes
over an approved file: a changed picture needs the owner's approval again. Remove its row only when the owner has asked
for the change; it is then a draft. tools/fot_art_production_approval.sql is made from the same list; it approves a record
only when its files are still the approved ones.
"""
import csv
import hashlib
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
ROOT = HERE.parents[2]
ART = ROOT / 'ministry/art'
LIST = HERE / 'approvals.csv'
SQL = ROOT / 'tools/fot_art_production_approval.sql'
HEAD = ['Artwork ID', 'Approved on', 'File', 'SHA-256', 'Owner’s note']


def rows():
    if not LIST.exists():
        return []
    with LIST.open(newline='', encoding='utf-8') as f:
        return list(csv.DictReader(f))


def approved():
    return {r['Artwork ID']: r['Approved on'] for r in rows()}


FILES = {r['File']: r['SHA-256'] for r in rows()}


def put(path, data):
    name = path.relative_to(ART).as_posix()
    if FILES.get(name, hashlib.sha256(data).hexdigest()) != hashlib.sha256(data).hexdigest():
        raise SystemExit(f'{name} is approved by the owner and would change. Ask the owner first (engine/approval.py).')
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


def patch(assets, scenes):
    """Approve the listed assets, and the scenes made only of them."""
    ok = approved()
    places, light = (sum(k.startswith(p) for k in ok) for p in ('BG-', 'OBJ-LIGHT-'))
    out = [f'-- The owner\'s approval of 2026-12-29: {len(ok) - places - light} pictures, {places} backgrounds and {light} light layers. Made by graphics-production/engine/produce.py from approvals.csv.',
           '-- Part of schema step v53, after fot_art_production.sql (the owner allowed the integration on a review branch, 2026-12-29).',
           '-- A record is approved only while its files are the approved ones. Tagalog and Cebuano descriptions still wait for a native reader (review).']
    for key, asset in assets.items():
        if key in ok:
            same = ' AND '.join(f"json_extract(payload,'$.art.assets.\"{key}\".profiles.{p}.sha256')='{v['sha256']}'" for p, v in asset['profiles'].items())
            out.append(f"UPDATE children_course SET payload=json_set(payload,'$.art.assets.\"{key}\".status','approved') WHERE id=1 AND {same};")
    for key, scene in scenes.items():
        parts = [layer['asset'] for layer in scene['layers']]
        if all(p in ok for p in parts):
            same = ' AND '.join([f"json_extract(payload,'$.art.assets.\"{p}\".status')='approved'" for p in parts] + [f"json_extract(payload,'$.art.scenes.\"{key}\".layers[0].asset')='{parts[0]}'"])
            out.append(f"UPDATE children_course SET payload=json_set(payload,'$.art.scenes.\"{key}\".status','approved') WHERE id=1 AND {same};")
    SQL.write_text('\n'.join(out) + '\n', encoding='utf-8')
