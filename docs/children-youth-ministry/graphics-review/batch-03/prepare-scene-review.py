from pathlib import Path
import json, hashlib, sqlite3, sys
from PIL import Image

sys.path.insert(0, 'tools')
import fot_art
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'graphics-production'))
from lock import guard  # noqa: E402
root = Path('ministry/art')
review = Path('docs/children-youth-ministry/graphics-review/batch-03')
assets, scenes = {}, {}
for ident, name in [('CHR-MOSES','Moses'),('CHR-MARA','Mara'),('CHR-JO','Jo')]:
    assets[ident] = dict(kind='character', status='planned', name=name)

for ident, kind, folder, width, point, character in [
    ('BG-HOREB-WILDERNESS','background','backgrounds',768,(0,0),None),
    ('BG-MODERN-HOME-STUDY','background','backgrounds',768,(0,0),None),
    ('OBJ-HOREB-BURNING-BUSH','object','objects',320,(.44,.96),None),
    ('POS-MOSES-WALK-STAFF','pose','characters/CHR-MOSES',480,(.54,.98),'CHR-MOSES'),
    ('POS-MARA-READ','pose','characters/CHR-MARA',480,(.47,.98),'CHR-MARA'),
    ('POS-JO-OFFER-HELP','pose','characters/CHR-JO',480,(.51,.97),'CHR-JO'),
]:
    master = Image.open(review / 'masters' / (ident+'.png'))
    file = root / folder / (ident+'.webp')
    file.parent.mkdir(parents=True,exist_ok=True)
    profiles = {}
    for profile, size, destination in [
        ('lesson',(width, round(master.height*width/master.width)),file),
        ('projection',master.size,file.with_suffix('.projection.webp')),
    ]:
        source = master.resize(size, Image.Resampling.LANCZOS)
        source.save(guard(destination), 'WEBP', quality=80, method=6, exact=True)
        data = destination.read_bytes()
        with Image.open(destination) as decoded:
            assert decoded.size == size
            if 'A' in source.getbands() and source.getchannel('A').getextrema()[0] == 0:
                assert decoded.getchannel('A').tobytes() == source.getchannel('A').tobytes()
        profiles[profile] = dict(src=destination.relative_to(root).as_posix(),
            width=size[0], height=size[1], bytes=len(data), sha256=hashlib.sha256(data).hexdigest())
    record = dict(kind=kind,status='draft',file=profiles['lesson']['src'],size=list(master.size),
                  anchor=[round(value*ratio) for value,ratio in zip(master.size,point)],points={},profiles=profiles)
    if character:
        record['of']=character
    if character:
        record['bakedContact'] = {'CHR-MOSES':'staff','CHR-MARA':'book','CHR-JO':'notebook'}[character]
    assets[ident]=record

def layer(asset,x,y,scale=1):
    return dict(asset=asset,x=x,y=y,scale=scale)

for age in ['LE','BA','RT']:
    scenes[f'SCN-T12-{age}-01'] = dict(lesson='T12',age=age,status='draft',size=[1536,1024],
        shows='Moses notices the bush before approaching and removing his sandals. Exodus 3:1–5.',
        alt=dict(en='Moses holds a staff and looks toward a bush with flames among its branches.',
                 tl='May hawak na tungkod si Moises at tumitingin sa palumpong na may apoy sa mga sanga.',
                 ceb='Nagkupot si Moises og sungkod ug nagtan-aw sa sapinit nga adunay kalayo sa mga sanga.'),
        layers=[layer('BG-HOREB-WILDERNESS',0,0),layer('POS-MOSES-WALK-STAFF',535,900,.45),
                layer('OBJ-HOREB-BURNING-BUSH',1060,863,.31)])
for age in ['LE','BA','RT']:
    scenes[f'SCN-F01-{age}-01'] = dict(lesson='F01',age=age,status='draft',size=[1536,1024],
        shows='Mara reads at home. Illustrative application for the lesson on Scripture.',
        alt=dict(en='Mara reads from an open book in a sunlit room.',
                 tl='Nagbabasa si Mara ng bukas na aklat sa silid na nasisinagan ng araw.',
                 ceb='Nagbasa si Mara sa usa ka bukas nga libro sulod sa lawak nga gisidlakan sa adlaw.'),
        layers=[layer('BG-MODERN-HOME-STUDY',0,0),layer('POS-MARA-READ',806,900,.43)])

sql = ['-- Add these draft artwork rows after the coordinated Batch 02 and Batch 03 SVG steps.']
for group, rows in [('assets',assets),('scenes',scenes)]:
    for ident, row in rows.items():
        key=f'$.art.{group}."{ident}"'
        data=json.dumps(row,ensure_ascii=False,separators=(',',':')).replace("'","''")
        sql.append(f"UPDATE children_course SET payload=json_set(payload,'{key}',json('{data}')) WHERE id=1 AND json_type(payload,'{key}') IS NULL;")
sql = '\n'.join(sql)+'\n'
db=sqlite3.connect(':memory:')
db.executescript("""CREATE TABLE children_course(id INTEGER PRIMARY KEY,payload TEXT);
INSERT INTO children_course VALUES(1,'{"art":{"assets":{},"scenes":{}},"preserve":true}');""")
db.executescript(sql)
payload=db.execute('SELECT payload FROM children_course').fetchone()[0]
db.executescript(sql)
assert db.execute('SELECT payload FROM children_course').fetchone()[0] == payload
data=json.loads(payload)
assert data['preserve']
art=data['art']
fot_art.check(art)
for ident,scene in art['scenes'].items():
    composed=fot_art.compose(ident,scene,art['assets'])
    canvas=Image.new('RGBA',scene['size'],'white')
    total=0
    for file,x,y,w,h,flip in composed:
        total+=(root/file).stat().st_size
        with Image.open(root/file) as source:
            resized=source.convert('RGBA').resize((round(w),round(h)),Image.Resampling.LANCZOS)
            if flip:
                resized=resized.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            canvas.alpha_composite(resized,(round(x),round(y)))
    if scene['age']=='BA':
        canvas.resize((768,512),Image.Resampling.LANCZOS).convert('RGB').save(review/(ident+'.jpg'),quality=91)
    print(ident,total)
Path('tools/fot_art_batch03_scenes.sql').write_text(sql,encoding='utf-8')
