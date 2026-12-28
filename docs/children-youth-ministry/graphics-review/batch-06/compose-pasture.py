"""Compose shared storybook layers from SQLite and verify draft-only bindings."""
import csv
import json
from pathlib import Path
import sqlite3
import subprocess
import sys
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
sys.path.insert(0,str(ROOT/'tools'))
import fot_art


def sheep(x,y,scale,flip=False):
    return dict(asset='OBJ-SHEEP-STANDING',x=x,y=y,scale=scale,flip=flip)


def main():
    root=ROOT/'ministry/art'
    tools=ROOT/'tools'
    db=sqlite3.connect(':memory:')
    db.executescript("""CREATE TABLE children_course(id INTEGER PRIMARY KEY,payload TEXT);
    INSERT INTO children_course VALUES(1,'{"keep":true}');""")
    git=['git','-c','safe.directory='+ROOT.as_posix()]
    for file in ['fot_art_v49.sql','fot_static_art_v50.sql','fot_art_v50.sql']:
        db.executescript(subprocess.check_output(
            [*git,'show',f'origin/claude/ministry-graphics:tools/{file}'],cwd=ROOT).decode())
    for step in ['batch02','batch03_svg','batch03_scenes','batch03_vectors','batch04_diagrams',
                 'batch05_classroom','batch06_layers']:
        db.executescript((tools/f'fot_art_{step}.sql').read_text(encoding='utf-8'))
    def payload():
        return json.loads(db.execute('SELECT payload FROM children_course').fetchone()[0])

    before=payload()
    base=[dict(asset='BG-ROLLING-SHEEP-PASTURE',x=0,y=0)]
    flock=[sheep(370,691,.19,True),sheep(502,701,.21),sheep(624,676,.17)]
    specs=[
        ('J07', 'Setting detail for calling the fishermen on Galilee. The empty boat provides context for the lesson.',
         {'en':'A wooden fishing boat rests near the shore of a calm lake.',
          'tl':'Nasa malapit sa pampang ng tahimik na lawa ang isang bangkang kahoy.',
          'ceb':'Adunay kahoy nga sakayan duol sa baybayon sa malinawon nga lanaw.'},
         [dict(asset='BG-GALILEE-LAKESHORE-CALM',x=0,y=0),
          dict(asset='OBJ-GALILEE-FISHING-BOAT',x=965,y=754,scale=.63)]),
        ('T39', 'Pasture detail for Psalm 23:1–2. The image shows the flock in its pasture.',
         {'en':'Sheep gather on a green pasture beneath low hills.',
          'tl':'Nagsasama-sama ang mga tupa sa pastulang nasa paanan ng mga burol.',
          'ceb':'Nagtapok ang mga karnero sa sibsibanan sa tiilan sa mga bungtod.'},
         [*base,*flock,sheep(850,832,.39,True),sheep(1106,819,.35)]),
        ('J15', 'Discussion illustration for Luke 15:3–7. One sheep is separated from the flock.',
         {'en':'One sheep stands apart from a small flock across the pasture.',
          'tl':'Isang tupa ang nakahiwalay sa kawan sa pastulan.',
          'ceb':'Usa ka karnero ang nahimulag sa panon didto sa sibsibanan.'},
         [*base,*flock,sheep(1140,882,.48,True)]),
    ]
    sql=['-- Draft scene bindings for the locally painted layers.']
    bindings={}
    for subject,shows,alt,layers in specs:
        for age in ('LE','BA','RT'):
            ident=f'SCN-{subject}-{age}-01'
            bindings[f'{age}-{subject}']=ident
            key=f'$.art.scenes."{ident}"'
            row=dict(lesson=subject,age=age,status='draft',size=[1536,1024],shows=shows,alt=alt,layers=layers)
            record=json.dumps(row,ensure_ascii=False,separators=(',',':')).replace("'","''")
            sql.append(f"UPDATE children_course SET payload=json_set(payload,'{key}',json('{record}')) "
                       f"WHERE id=1 AND json_type(payload,'{key}') IS NULL;")
    sql='\n'.join(sql)+'\n'
    db.executescript(sql)
    after=payload()
    db.executescript(sql)
    assert after==payload() and after['keep']
    assert fot_art.pictures(before['art'])==fot_art.pictures(after['art'])
    assert set(bindings.values())==set(after['art']['scenes'])-set(before['art']['scenes'])
    assets=after['art']['assets']
    for ident in bindings.values():
        scene=after['art']['scenes'][ident]
        placed=fot_art.compose(ident,scene,assets)
        total=sum((root/file).stat().st_size for file in {item[0] for item in placed})
        assert total<100_000
        if scene['age']!='BA':
            continue
        preview=Image.new('RGBA',(768,512))
        for filename,x,y,w,h,flip in placed:
            with Image.open(root/filename) as file:
                layer=file.convert('RGBA').resize((round(w/2),round(h/2)),Image.Resampling.LANCZOS)
                if flip:
                    layer=layer.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
                preview.alpha_composite(layer,(round(x/2),round(y/2)))
        preview.convert('RGB').save(HERE/f'{ident}.jpg',quality=92)
        print(ident,total,'unique lesson bytes')
    (tools/'fot_art_batch06_scenes.sql').write_text(sql,encoding='utf-8')
    checklist=HERE.parent/'batch-03/coverage.csv'
    with checklist.open(encoding='utf-8',newline='') as stream:
        rows=list(csv.reader(stream))
    for row in rows[1:]:
        if row[1] in bindings:
            row[5]=bindings[row[1]]
    with checklist.open('w',encoding='utf-8',newline='') as stream:
        csv.writer(stream).writerows(rows)


if __name__=='__main__':
    main()
