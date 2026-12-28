"""Export the local Samaria masters and validate their SQLite asset rows."""
from contextlib import closing
import csv
from pathlib import Path
from runpy import run_path
import sqlite3
import sys
from tempfile import TemporaryDirectory
from PIL import Image

HERE = Path(__file__).resolve().parent
HELPERS = run_path(str(HERE.parent/'batch-08/render-nile.py'))
TOOLS, ART = HELPERS['TOOLS'], HELPERS['ART']
fot_art = HELPERS['fot_art']

MASTERS = [
    ('OBJ-STONE-WELL-SAMARIA', 'object', 'objects', 480, [442, 605]),
    ('OBJ-WATER-JAR-SAMARIA', 'object', 'objects', 320, [282, 650]),
    ('POS-SAMARITAN-WOMAN-TALK', 'pose', 'characters/CHR-SAMARITAN-WOMAN', 432, [395, 907]),
    ('BG-SAMARIA-WELL-PATH', 'background', 'backgrounds', 768, [0, 0]),
]


def main(browser):
    sql = ['-- Draft reusable assets and scene for Samaria. Append after Batch 08.']
    proof = Image.new('RGB', (1200, 720), '#fff8e9')
    sql.append(HELPERS['insert']('assets','CHR-SAMARITAN-WOMAN',
                               dict(kind='character',status='planned',name='Samaritan woman')))
    with TemporaryDirectory(prefix='fot-samaria-', dir=HERE) as directory:
        temp = Path(directory)
        for index, (ident, kind, folder, width, anchor) in enumerate(MASTERS):
            master = HERE/'masters'/f'{ident}.svg'
            image = HELPERS['rasterize'](browser,master,temp/f'{ident}.png',temp/'profile')
            alpha = kind != 'background'
            assert image.getchannel('A').getextrema() == ((0,255) if alpha else (255,255))
            profiles = HELPERS['save_webp'](image,ident,folder,width,alpha)
            with Image.open(ART/profiles['lesson']['src']) as preview:
                if alpha:
                    preview.thumbnail((400,380),Image.Resampling.LANCZOS)
                    proof.paste(preview,(400*index+(400-preview.width)//2,10),preview)
                else:
                    preview.thumbnail((800,310),Image.Resampling.LANCZOS)
                    proof.paste(preview,((1200-preview.width)//2,399))
            record = dict(kind=kind,status='draft',file=profiles['lesson']['src'],
                          size=list(image.size),anchor=anchor,points={},profiles=profiles)
            if kind == 'pose':
                record['of'] = 'CHR-SAMARITAN-WOMAN'
            sql.append(HELPERS['insert']('assets',ident,record))
            print(ident, profiles['lesson']['bytes'], profiles['projection']['bytes'])
    bindings = {}
    layers = [
        dict(asset='BG-SAMARIA-WELL-PATH',x=0,y=0),
        dict(asset='OBJ-STONE-WELL-SAMARIA',x=610,y=843,scale=.68),
        dict(asset='POS-SAMARITAN-WOMAN-TALK',x=1046,y=910,scale=.66),
        dict(asset='OBJ-WATER-JAR-SAMARIA',x=811,y=886,scale=.25),
    ]
    for age in ('LE','BA','RT'):
        ident=f'SCN-J09-{age}-01'
        bindings[f'{age}-J09']=ident
        sql.append(HELPERS['insert']('scenes',ident,dict(
            lesson='J09',age=age,status='draft',size=[1536,1024],layers=layers,
            shows='The Samaritan woman comes to Jacob’s well to draw water. John 4:5–7.',
            alt=dict(en='A Samaritan woman stands beside a stone well and a clay water jar.',
                     tl='Nakatayo ang isang babaeng Samaritana sa tabi ng balong bato at bangang luwad.',
                     ceb='Nagtindog ang usa ka Samarianhong babaye tupad sa atabay nga bato ug banga nga kulon.'))))
    sql = '\n'.join(sql)+'\n'
    with closing(sqlite3.connect(':memory:')) as db:
        HELPERS['reference_art'](db)
        db.executescript((TOOLS/'fot_art_batch08_nile.sql').read_text(encoding='utf-8'))
        baseline=HELPERS['get_art'](db)
        db.executescript(sql)
        proposed=HELPERS['get_art'](db)
        db.executescript(sql)
        assert proposed==HELPERS['get_art'](db)
        assert all(proposed['scenes'][key]==value for key,value in baseline['scenes'].items())
        assert set(proposed['scenes'])-set(baseline['scenes'])==set(bindings.values())
        placed=fot_art.compose('SCN-J09-BA-01',proposed['scenes']['SCN-J09-BA-01'],proposed['assets'])
        scene=Image.new('RGBA',(768,512))
        for filename,x,y,w,h,flipped in placed:
            assert not flipped
            with Image.open(ART/filename) as file:
                layer=file.convert('RGBA').resize((round(w/2),round(h/2)),Image.Resampling.LANCZOS)
                scene.alpha_composite(layer,(round(x/2),round(y/2)))
        scene.convert('RGB').save(HERE/'SCN-J09-BA-01.jpg',quality=94)
        print('J09 cold lesson art:',sum((ART/file).stat().st_size for file in {p[0] for p in placed}))
        assert all(proposed['assets'][key]==value for key,value in baseline['assets'].items())
        assert fot_art.pictures(baseline)==fot_art.pictures(proposed)
    proof.save(HERE/'object-proof.jpg',quality=93)
    (TOOLS/'fot_art_batch09_samaria.sql').write_text(sql,encoding='utf-8')
    checklist = HERE.parent/'batch-03/coverage.csv'
    with checklist.open(encoding='utf-8',newline='') as stream:
        rows=list(csv.reader(stream))
    for row in rows[1:]:
        if row[1] in bindings:
            row[5]=bindings[row[1]]
    with checklist.open('w',encoding='utf-8',newline='') as stream:
        csv.writer(stream).writerows(rows)


if __name__=='__main__':
    main(sys.argv[1])
