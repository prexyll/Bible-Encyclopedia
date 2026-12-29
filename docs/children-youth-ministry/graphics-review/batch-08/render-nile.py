"""Render the local Nile artwork masters and verify the draft composition."""
import csv
from hashlib import sha256
import json
from pathlib import Path
import sqlite3
import subprocess
import sys
from tempfile import TemporaryDirectory
from xml.etree import ElementTree

from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
TOOLS = ROOT / 'tools'
ART = ROOT / 'ministry/art'
sys.path.insert(0, str(TOOLS))
import fot_art

LAYERS = [
    ('BG-NILE-QUIET-BANK', 'background', 'backgrounds', 768, [0, 0]),
    ('OBJ-NILE-BASKET-INFANT', 'object', 'objects', 384, [480, 478]),
    ('FG-NILE-BASKET-WATERLINE', 'foreground', 'foregrounds', 384, [480, 104]),
    ('FG-NILE-REEDS', 'foreground', 'foregrounds', 320, [180, 710]),
    ('POS-MIRIAM-WATCH-RIVER', 'pose', 'characters/CHR-MIRIAM', 432, [319, 897]),
]


def rasterize(browser, master, destination, profile):
    root = ElementTree.parse(master).getroot()
    width, height = int(root.get('width')), int(root.get('height'))
    subprocess.run([
        browser, '--headless', '--disable-gpu', '--no-first-run', '--disable-background-networking',
        '--default-background-color=00000000', f'--window-size={width},{height}',
        f'--user-data-dir={profile}', f'--screenshot={destination}', master.as_uri(),
    ], check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=55)
    with Image.open(destination) as rendered:
        assert rendered.size == (width, height), master.name
        return rendered.convert('RGBA')


sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'graphics-production'))
from lock import guard  # noqa: E402


def save_webp(image, ident, folder, width, alpha):
    profiles = {}
    for name, dimensions, suffix, quality in [
        ('lesson', (width, round(image.height * width / image.width)), '', 80),
        ('projection', image.size, '.projection', 80),
    ]:
        dest = guard(ART / folder / f'{ident}{suffix}.webp')
        dest.parent.mkdir(parents=True, exist_ok=True)
        scaled = image.resize(dimensions, Image.Resampling.LANCZOS)
        if not alpha:
            scaled = scaled.convert('RGB')
        scaled.save(dest, 'WEBP', quality=quality, method=6, exact=True)
        with Image.open(dest) as check:
            assert check.size == dimensions
            if alpha:
                assert check.getchannel('A').tobytes() == scaled.getchannel('A').tobytes()
        data = dest.read_bytes()
        profiles[name] = dict(src=dest.relative_to(ART).as_posix(), width=dimensions[0],
                              height=dimensions[1], bytes=len(data), sha256=sha256(data).hexdigest())
    return profiles


def insert(group, ident, record):
    key = f'$.art.{group}."{ident}"'
    value = json.dumps(record, ensure_ascii=False, separators=(',', ':')).replace("'", "''")
    return (f"UPDATE children_course SET payload=json_set(payload,'{key}',json('{value}')) "
            f"WHERE id=1 AND json_type(payload,'{key}') IS NULL;")


def reference_art(db):
    db.executescript("""CREATE TABLE children_course(id INTEGER PRIMARY KEY,payload TEXT);
    INSERT INTO children_course VALUES(1,'{"keep":true}');""")
    git = ['git', '-c', 'safe.directory=' + ROOT.as_posix()]
    for filename in ['fot_art_v49.sql','fot_static_art_v50.sql','fot_art_v50.sql']:
        db.executescript(subprocess.check_output(
            [*git,'show',f'origin/claude/ministry-graphics:tools/{filename}'],cwd=ROOT).decode())
    for filename in ['batch02','batch03_svg','batch03_scenes','batch03_vectors','batch04_diagrams',
                     'batch05_classroom','batch06_layers','batch06_scenes','batch07_reuse']:
        db.executescript((TOOLS/f'fot_art_{filename}.sql').read_text(encoding='utf-8'))


def get_art(db):
    payload = json.loads(db.execute('SELECT payload FROM children_course').fetchone()[0])
    assert payload['keep']
    return payload['art']


def compose(art, scene_id, destination=None):
    scene = art['scenes'][scene_id]
    placed = fot_art.compose(scene_id, scene, art['assets'])
    total = sum((ART / path).stat().st_size for path in {item[0] for item in placed})
    canvas = Image.new('RGBA', (768, 512))
    for file, x, y, w, h, flip in placed:
        with Image.open(ART / file) as source:
            layer = source.convert('RGBA').resize((round(w/2), round(h/2)), Image.Resampling.LANCZOS)
            if flip:
                layer = layer.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            canvas.alpha_composite(layer, (round(x/2), round(y/2)))
    canvas.convert('RGB').save(destination or HERE / f'{scene_id}.jpg', quality=94)
    return total


def existing_webps(ident, folder):
    profiles = {}
    for name, suffix in [('lesson', ''), ('projection', '.projection')]:
        file=ART/folder/f'{ident}{suffix}.webp'
        data=file.read_bytes()
        with Image.open(file) as image:
            width,height=image.size
        profiles[name] = dict(src=file.relative_to(ART).as_posix(),width=width,height=height,
                              bytes=len(data),sha256=sha256(data).hexdigest())
    native=profiles['projection']
    return profiles, [native['width'],native['height']]


def main(browser=None):
    statements = ['-- Draft layered Nile setting and T11 compositions. Append after Batch 07.']
    statements.append(insert('assets', 'CHR-MIRIAM', dict(kind='character', status='planned', name='Miriam')))
    with TemporaryDirectory(prefix='fot-nile-', dir=HERE) as directory:
        temp = Path(directory)
        for ident, kind, folder, width, anchor in LAYERS:
            if browser:
                image = rasterize(browser, HERE/'masters'/f'{ident}.svg', temp/f'{ident}.png', temp/'profile')
                has_alpha = kind != 'background'
                assert (image.getchannel('A').getextrema()[0] == 0) == has_alpha, ident
                profiles = save_webp(image,ident,folder,width,has_alpha)
                size = list(image.size)
            else:
                profiles,size = existing_webps(ident,folder)
            print(ident, profiles['lesson']['bytes'], profiles['projection']['bytes'])
            record = dict(kind=kind,status='draft',file=profiles['lesson']['src'],
                          size=size,anchor=anchor,points={},profiles=profiles)
            if kind == 'pose':
                record['of'] = 'CHR-MIRIAM'
            statements.append(insert('assets',ident,record))
    scenes = {}
    layers = [dict(asset='BG-NILE-QUIET-BANK',x=0,y=0),
              dict(asset='FG-NILE-BASKET-WATERLINE',x=650,y=785,scale=.46),
              dict(asset='OBJ-NILE-BASKET-INFANT',x=650,y=780,scale=.42),
              dict(asset='POS-MIRIAM-WATCH-RIVER',x=177,y=943,scale=.47),
              dict(asset='FG-NILE-REEDS',x=318,y=947,scale=.63),
              dict(asset='FG-NILE-REEDS',x=398,y=1038,scale=.59)]
    for age in ('LE','BA','RT'):
        scene_id=f'SCN-T11-{age}-01'
        scenes[f'{age}-T11']=scene_id
        statements.append(insert('scenes',scene_id,dict(lesson='T11',age=age,status='draft',size=[1536,1024],
            shows='Moses rests in a basket as his sister watches from a distance, Exodus 2:3–4.',
            alt=dict(en='A girl on the riverbank watches an infant in a woven basket among the reeds.',
                     tl='Minamasdan ng isang batang babae sa pampang ang sanggol na nasa hinabing basket sa tabi ng mga tambo.',
                     ceb='Nagtan-aw ang usa ka batang babaye sa daplin sa suba sa masuso diha sa hinabol nga bukag taliwala sa mga tangbo.'),
            layers=layers)))
    sql = '\n'.join(statements)+'\n'
    with sqlite3.connect(':memory:') as db:
        reference_art(db)
        baseline=get_art(db)
        db.executescript(sql)
        proposed=get_art(db)
        db.executescript(sql)
        assert proposed==get_art(db)
        assert fot_art.pictures(baseline)==fot_art.pictures(proposed)
        assert all(proposed[group][key]==value for group, data in baseline.items() for key,value in data.items())
        total=compose(proposed,'SCN-T11-BA-01')
        print('T11 cold lesson art:',total,'bytes')
    (TOOLS/'fot_art_batch08_nile.sql').write_text(sql,encoding='utf-8')
    checklist = HERE.parent/'batch-03/coverage.csv'
    with checklist.open(encoding='utf-8',newline='') as stream:
        rows=list(csv.reader(stream))
    for row in rows[1:]:
        if row[1] in scenes:
            row[5]=scenes[row[1]]
    with checklist.open('w',encoding='utf-8',newline='') as stream:
        csv.writer(stream).writerows(rows)


if __name__=='__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else None)
