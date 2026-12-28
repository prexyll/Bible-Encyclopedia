"""Read an existing SQLite candidate; export a separate, portable graphics review pack.

Uses the existing FOT art exporter. Never authors or alters SQLite, lessons or app loaders.
"""
import argparse
from contextlib import closing
import json
from pathlib import Path
import sqlite3
import sys
import zipfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
sys.path.insert(0, str(ROOT / 'tools'))
import fot_static_art

def export(database, bundle):
    with closing(sqlite3.connect(Path(database).resolve().as_uri()+'?mode=ro', uri=True)) as db:
        generated = fot_static_art.render(db)
        source = fot_static_art.source_registry(db)
        wanted = {key: value for key, value in source['scenes'].items()
                  if key in ('SCN-F12-BA-02', 'SCN-F12-LE-02')}
        if len(wanted) != 2:
            raise ValueError('Apply the reviewed SQL batch to a candidate first')
        # File inventory comes from SQLite, including optional projection and activity variants.
        assets = {layer['asset'] for scene in wanted.values() for layer in scene['layers']}
        assets.update(('OBJ-BARLEY-LOAF-ICON', 'OBJ-FOUNDATION-STONES'))
        paths = set()
        for ident in assets:
            for file in source['assets'][ident]['profiles'].values():
                path = 'ministry/art/' + file['src']
                raw = (ROOT/path).read_bytes()
                import hashlib
                if len(raw) != file['bytes'] or hashlib.sha256(raw).hexdigest() != file['sha256']:
                    raise ValueError('Artwork differs from SQLite: '+path)
                paths.add(path)
        evidence = {'source': 'SQLite children_course.payload.art.assets/scenes',
                    'sceneCount': len(wanted), 'paintedComponents': 4, 'svgComponents': 3,
                    'newCharacterIdentities': 1, 'newPaintedPoses': 2,
                    'lessonFileBytes': sum((ROOT/p).stat().st_size for p in paths if '.projection.' not in p),
                    'projectionFileBytes': sum((ROOT/p).stat().st_size for p in paths if '.projection.' in p),
                    'sceneBytes': {key: sum((ROOT/'ministry/art'/source['assets'][ident]['file']).stat().st_size
                                           for ident in {layer['asset'] for layer in scene['layers']})
                                   for key, scene in wanted.items()},
                    'files': sorted(paths), 'startupBytesAdded': 0,
                    'languageCopies': 1, 'status': 'draft; optional review pack, not activated in app'}
    for path, raw in generated.items():
        if path.endswith('library.js') or any(path.endswith(key+'.js') for key in wanted):
            target = HERE/'generated'/Path(path).name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(raw)
    (HERE/'evidence/inventory.json').write_text(json.dumps(evidence, indent=2)+'\n')
    with zipfile.ZipFile(bundle, 'w', zipfile.ZIP_DEFLATED) as archive:
        archive.writestr('index.html', (HERE/'index.html').read_text().replace('../../../../ministry/art/', 'ministry/art/'))
        archive.write(ROOT/'ministry/art/static-compositor.js', 'ministry/art/static-compositor.js')
        for path in sorted(paths):
            archive.write(ROOT/path, path)
        for path in (HERE/'generated').glob('*.js'):
            archive.write(path, 'generated/'+path.name)
        for path in HERE.glob('*.md'):
            archive.write(path, path.name)
        for path in (HERE/'evidence/compression').glob('POS-JESUS-TEACH-RIGHT.q*.webp'):
            archive.write(path, 'evidence/compression/'+path.name)
        for name in ('inventory.json', 'compression-measurements.json'):
            archive.write(HERE/'evidence'/name, 'evidence/'+name)
        archive.writestr('READ-ME.txt', 'Separate optional offline graphics REVIEW pack. Extract and open index.html where file URLs are permitted, or serve locally. No network sources, language copies, PNG masters, startup code or installation changes. Drafts are not activated in FOT.\n')
    print(json.dumps(evidence, indent=2))

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--database', required=True)
    parser.add_argument('--bundle', required=True)
    args = parser.parse_args()
    export(args.database, args.bundle)
