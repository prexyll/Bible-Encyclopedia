"""SQLite-owned static art export. Reuses children_course.payload.art; no tables or JSON database.

Author changes through versioned SQL master migrations. This module reads ONLY
the supplied SQLite connection/database. WebP/SVG bytes remain separate files.
"""
import argparse
from contextlib import closing
import copy
import hashlib
import json
import math
from pathlib import Path
import re
import sqlite3

# The draft picture library is for review only. A production tree (tools/release_tree.py) holds neither it nor its
# compositor, and then nothing of it is written out or expected; the records in SQLite are still checked.
REVIEW = (Path(__file__).resolve().parents[1] / 'ministry/art/static-compositor.js').is_file()

def require(ok, message):
    if not ok:
        raise ValueError('Static art: '+message)

def dump(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))

def source_registry(db):
    row=db.execute('SELECT payload FROM children_course WHERE id=1').fetchone()
    require(row is not None, 'missing ministry course')
    return json.loads(row[0]).get('art', {})

def registry(db):
    """Generate the review runtime view from Claude's authoritative assets/scenes schema."""
    import fot_art
    source=source_registry(db)
    if not ('assets' in source or 'scenes' in source):
        return source  # historical pre-layered masters; no new authoring here
    fot_art.check(source)
    assets=source.get('assets',{});out={}
    for ident,asset in assets.items():
        if not asset.get('profiles'):
            continue
        missing=[k for k in ('size','lighting','expression','profiles','attachments') if k not in asset]
        require(not missing,ident+': incomplete art record, missing '+', '.join(missing))
        owner=asset.get('of',ident);key=asset.get('poseKey','default');size=asset['size']
        pose={k:copy.deepcopy(asset[k]) for k in ('size','lighting','expression','profiles','attachments')}
        pose['anchor']=[a/b for a,b in zip(asset.get('anchor',[0,0]),size)]
        out.setdefault(owner,{'category':'character' if asset['kind']=='pose' else asset['kind'],'status':asset['status'],'poses':{}})['poses'][key]=pose
    for ident,scene in source.get('scenes',{}).items():
        if not scene.get('reviewExport'):
            continue
        frame=scene['size'];layers=[]
        for n,layer in enumerate(scene['layers']):
            asset=assets[layer['asset']]
            require(not layer.get('attach') and not layer.get('flip'),ident+': review adapter needs baked static contact')
            layers.append({'id':layer['id'],'assetId':asset.get('of',layer['asset']),'pose':asset.get('poseKey','default'),
                           'x':layer.get('x',0)/frame[0],'y':layer.get('y',0)/frame[1],'scale':layer.get('scale',1),'z':layer.get('z',n)})
        out[ident]={'status':scene['status'],'lesson':scene['lesson'],'age':scene['age'],'alt':scene['alt'],
                    'composition':{'format':'fot-static-scene','version':1,'id':ident,'frame':frame,'lighting':scene['lighting'],'layers':layers}}
    return out

def public_course(course):
    """Keep the old bitmap binding contract; optional component data loads apart."""
    course=copy.deepcopy(course)
    if 'art' in course and ('assets' in course['art'] or 'scenes' in course['art']):
        course.pop('art')
    if 'art' in course:
        old={k:{f:v for f,v in a.items() if f in ('file','alt','lesson','age')} for k,a in course['art'].items() if isinstance(a,dict) and a.get('file')}
        if old:
            course['art']=old
        else:
            course.pop('art')
    return course

def finite(x, low, high):
    return isinstance(x,(int,float)) and not isinstance(x,bool) and math.isfinite(x) and low<=x<=high

def pair(v,low,high):
    return isinstance(v,list) and len(v)==2 and all(finite(n,low,high) for n in v)

def validate(db):
    art=registry(db)
    for ident,entry in art.items():
        if not isinstance(entry,dict) or not (entry.get('poses') or entry.get('composition')):
            continue
        require(entry.get('status') in ('draft','review','approved'),ident+': missing review status')
        for pose in entry.get('poses',{}).values():
            require(pair(pose.get('size'),1,4096) and pair(pose.get('anchor'),0,1),ident+': bad geometry')
            require(isinstance(pose.get('lighting'),str),ident+': missing lighting')
            for key,attachment in pose.get('attachments',{}).items():
                require(attachment.get('objectId') in art and pair(attachment.get('point'),0,1),ident+': invalid attachment '+key)
                require(attachment.get('baked') is True,ident+': v1 uses painted attachments, not rigs')
            require('lesson' in pose.get('profiles',{}),ident+': missing default profile')
            for file in pose['profiles'].values():
                path=file.get('src','')
                require(re.fullmatch(r'[A-Za-z0-9_./-]+\.(webp|svg)',path) and not path.startswith('/') and not any(x in ('.','..') for x in path.split('/')),ident+': invalid asset path')
                require(pair([file.get('width'),file.get('height')],1,8192),ident+': bad image dimensions')
                require(abs((file['width']/file['height'])/(pose['size'][0]/pose['size'][1])-1)<.01,ident+': image would stretch')
                require(isinstance(file.get('bytes'),int) and file['bytes']>0 and re.fullmatch('[0-9a-f]{64}',file.get('sha256','')),ident+': missing measured file identity')
        if entry.get('composition'):
            s=entry['composition']
            require(set(s)<=set(('format','version','id','frame','lighting','layers')),ident+': unsupported composition instructions')
            require(s.get('format')=='fot-static-scene' and s.get('version')==1 and s.get('id')==ident and pair(s.get('frame'),1,4096),ident+': bad scene format')
            require(entry.get('alt') and all(entry['alt'].get(l) for l in ('en','tl','ceb')),ident+': missing locale alt')
            layers=s.get('layers',[]);require(1<=len(layers)<=12,ident+': invalid layer count')
            ids=set();orders=set()
            for layer in layers:
                require(set(layer)<=set(('id','assetId','pose','expression','x','y','scale','z')),ident+': animation/unknown layer field')
                key=layer.get('id');z=layer.get('z');require(isinstance(key,str) and re.fullmatch('[A-Za-z0-9_-]{1,64}',key) and key not in ids and isinstance(z,int) and z not in orders,ident+': duplicate/invalid layer order')
                ids.add(key);orders.add(z)
                require(finite(layer.get('x'),0,1) and finite(layer.get('y'),0,1) and finite(layer.get('scale'),.05,3),ident+': bad placement')
                pose=art.get(layer.get('assetId'),{}).get('poses',{}).get(layer.get('pose'))
                require(pose is not None,ident+': unknown asset/pose')
                require(pose['lighting'] in ('neutral',s.get('lighting')),ident+': inconsistent lighting')
                require('expression' not in layer or layer['expression']==pose.get('expression'),ident+': expression not in painted pose')
    return art

def render(db):
    art=validate(db)
    assets={k:{f:v for f,v in a.items() if f in ('category','status','poses')} for k,a in art.items() if isinstance(a,dict) and a.get('poses')}
    scenes={k:dict(a['composition'],alt=a['alt']) for k,a in art.items() if isinstance(a,dict) and a.get('composition')}
    if not scenes or not REVIEW:
        return {}
    catalog={'format':'fot-static-library','version':1,'assets':assets}
    note='// Generated solely from FOT SQLite children_course.payload.art. Do not edit.\n'
    prefix='globalThis.FOT_STATIC_ART_DATA=globalThis.FOT_STATIC_ART_DATA||{scenes:{}};'
    out={'ministry/art/data/library.js':(note+prefix+'FOT_STATIC_ART_DATA.catalog='+dump(catalog)+';\n').encode()}
    for ident,scene in sorted(scenes.items()):
        require(re.fullmatch(r'SCN-[A-Z0-9-]+',ident),'invalid scene export path')
        out[f'ministry/art/data/{ident}.js']=(note+prefix+'FOT_STATIC_ART_DATA.scenes['+dump(ident)+']='+dump(scene)+';\n').encode()
    return out

def file_records(db):
    """One record per reusable file, irrespective of languages/lesson uses."""
    records={}
    for entry in validate(db).values() if REVIEW else []:
        if isinstance(entry,dict):
            for pose in entry.get('poses',{}).values():
                for file in pose['profiles'].values():
                    path='ministry/art/'+file['src']
                    require(path not in records or records[path]==file,'conflicting file registry '+path)
                    records[path]=file
    return records

def copy_art(db, root, output):
    """Export only SQLite-referenced binaries; never copy masters or BDS art."""
    root,output=Path(root).resolve(),Path(output)
    for path,file in file_records(db).items():
        source=(root/path).resolve()
        require(source.is_relative_to(root) and not (root/path).is_symlink(),'unsafe source '+path)
        raw=source.read_bytes()
        require(len(raw)==file['bytes'] and hashlib.sha256(raw).hexdigest()==file['sha256'],'art bytes differ from SQLite '+path)
        dest=output/path;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(raw)
    if file_records(db):
        path='ministry/art/static-compositor.js'
        dest=output/path;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes((root/path).read_bytes())

def verify_art(db, generated):
    generated=Path(generated).resolve()
    for path,file in file_records(db).items():
        target=generated/path
        require(target.resolve().is_relative_to(generated) and not target.is_symlink(),'unsafe generated art '+path)
        raw=target.read_bytes()
        require(len(raw)==file['bytes'] and hashlib.sha256(raw).hexdigest()==file['sha256'],'generated art differs from SQLite '+path)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--database',type=Path,required=True)
    p.add_argument('--output',type=Path,required=True)
    args=p.parse_args()
    with closing(sqlite3.connect(args.database.resolve().as_uri()+'?mode=ro',uri=True)) as db:
        files=render(db)
    for path,raw in files.items():
        target=args.output/path;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(raw)
    print(f'{len(files)} optional browser art files exported from SQLite')
