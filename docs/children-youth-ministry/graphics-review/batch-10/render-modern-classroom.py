"""Export reusable modern artwork and add a draft R06 lesson composition."""
import csv
from contextlib import closing
from pathlib import Path
from runpy import run_path
import sqlite3
import sys
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
LIB = run_path(str(HERE.parent/'batch-08/render-nile.py'))
TOOLS = LIB['TOOLS']
fot_art = LIB['fot_art']
SCENE = 'SCN-R06-RT-01'


def main(browser):
    insert = LIB['insert']
    statements = ['-- Draft modern teaching artwork. Append after Batch 09.']
    statements.append(insert('assets','CHR-TEACHER-ANA',
                            dict(kind='character',status='planned',name='Ana, modern teacher')))
    with TemporaryDirectory(prefix='fot-classroom-',dir=HERE) as directory:
        temp=Path(directory)
        for ident,kind,folder,width,anchor in [
            ('BG-MODERN-SCHOOL-CLASSROOM','background','backgrounds',768,[0,0]),
            ('POS-TEACHER-ANA-LISTEN','pose','characters/CHR-TEACHER-ANA',432,[366,896]),
        ]:
            image=LIB['rasterize'](browser,HERE/'masters'/f'{ident}.svg',temp/f'{ident}.png',temp/'profile')
            opaque=kind=='background'
            assert image.getchannel('A').getextrema()==((255,255) if opaque else (0,255))
            profiles=LIB['save_webp'](image,ident,folder,width,not opaque)
            record=dict(kind=kind,status='draft',file=profiles['lesson']['src'],
                        size=list(image.size),anchor=anchor,points={},profiles=profiles)
            if kind=='pose':
                record['of']='CHR-TEACHER-ANA'
            statements.append(insert('assets',ident,record))
    layers=[
        dict(asset='BG-MODERN-SCHOOL-CLASSROOM',x=0,y=0),
        dict(asset='POS-MARA-READ',x=607,y=906,scale=.36),
        dict(asset='POS-TEACHER-ANA-LISTEN',x=1040,y=899,scale=.69),
    ]
    statements.append(insert('scenes',SCENE,dict(
        lesson='R06',age='RT',status='draft',size=[1536,1024],layers=layers,
        shows='Schoolwork as an application of Colossians 3:17–25. This is an imagined classroom scene.',
        alt=dict(en='Mara reads in a classroom while her teacher listens.',
                 tl='Nagbabasa si Mara sa silid-aralan habang nakikinig ang kanyang guro.',
                 ceb='Nagbasa si Mara sa lawak-klase samtang naminaw ang iyang magtutudlo.'))))
    sql='\n'.join(statements)+'\n'
    with closing(sqlite3.connect(':memory:')) as db:
        LIB['reference_art'](db)
        for step in ['batch08_nile','batch09_samaria']:
            db.executescript((TOOLS/f'fot_art_{step}.sql').read_text(encoding='utf-8'))
        old=LIB['get_art'](db)
        db.executescript(sql)
        current=LIB['get_art'](db)
        db.executescript(sql)
        assert current==LIB['get_art'](db)
        assert all(current[group][key]==value for group,rows in old.items() for key,value in rows.items())
        assert fot_art.pictures(old)==fot_art.pictures(current)
        total=LIB['compose'](current,SCENE,HERE/f'{SCENE}.jpg')
        assert total<100_000
        print(SCENE,total,'unique lesson bytes')
    (TOOLS/'fot_art_batch10_classroom.sql').write_text(sql,encoding='utf-8')
    checklist=HERE.parent/'batch-03/coverage.csv'
    with checklist.open(encoding='utf-8',newline='') as stream:
        rows=list(csv.reader(stream))
    for row in rows[1:]:
        if row[1]=='RT-R06':
            row[5]=SCENE
    with checklist.open('w',encoding='utf-8',newline='') as stream:
        csv.writer(stream).writerows(rows)


if __name__=='__main__':
    main(sys.argv[1])
