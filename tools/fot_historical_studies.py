"""Versioned, additive historical-study migrations; no existing source is overwritten."""
from contextlib import closing
from datetime import datetime,timezone
from pathlib import Path
import argparse,hashlib,json,os,sqlite3,tempfile
HERE=Path(__file__).resolve().parent
ASSET='data/historical-studies.js'
COUNTS={7:{11:22},8:{11:22,12:12},9:{11:22,12:12,13:12},10:{11:22,12:12,13:12},11:{11:22,12:12,13:12},12:{11:22,12:12,13:12},13:{11:22,12:12,13:12},14:{11:22,12:12,13:12},15:{11:22,12:12,13:12},16:{11:22,12:12,13:12},17:{11:22,12:12,13:12},18:{11:22,12:12,13:12},19:{11:22,12:12,13:12},20:{11:22,12:12,13:12},21:{11:22,12:12,13:12},22:{11:22,12:12,13:12},23:{11:22,12:12,13:12}}
COUNTS.update({v:COUNTS[23] for v in range(24,61)})
SCHEMA='''
CREATE TABLE historical_study(id INTEGER PRIMARY KEY,module INTEGER NOT NULL CHECK(module BETWEEN 11 AND 14),title TEXT NOT NULL,year INTEGER NOT NULL CHECK(year<>0),era INTEGER NOT NULL REFERENCES church_era(id),category TEXT NOT NULL,people TEXT NOT NULL,date_note TEXT NOT NULL,application TEXT NOT NULL,illustration TEXT NOT NULL);
CREATE TABLE historical_section(study_id INTEGER REFERENCES historical_study(id),ordinal INTEGER CHECK(ordinal>0),heading TEXT NOT NULL,body TEXT NOT NULL,PRIMARY KEY(study_id,ordinal));
CREATE TABLE historical_source(study_id INTEGER REFERENCES historical_study(id),ordinal INTEGER CHECK(ordinal>0),title TEXT NOT NULL,url TEXT NOT NULL CHECK(url LIKE 'https://%'),kind TEXT NOT NULL CHECK(kind IN ('primary','secondary','institutional')),rights TEXT NOT NULL,PRIMARY KEY(study_id,ordinal));
CREATE TABLE historical_reference(study_id INTEGER REFERENCES historical_study(id),ordinal INTEGER CHECK(ordinal>0),book_id INTEGER,chapter INTEGER,first_verse INTEGER,last_verse INTEGER CHECK(last_verse>=first_verse),PRIMARY KEY(study_id,ordinal),FOREIGN KEY(book_id,chapter,first_verse) REFERENCES canonical_verse(book_id,chapter,verse),FOREIGN KEY(book_id,chapter,last_verse) REFERENCES canonical_verse(book_id,chapter,verse));
CREATE TABLE historical_location(study_id INTEGER REFERENCES historical_study(id),ordinal INTEGER CHECK(ordinal>0),name TEXT NOT NULL,lat REAL CHECK(lat BETWEEN -85 AND 85),lon REAL CHECK(lon BETWEEN -180 AND 180),certainty TEXT NOT NULL CHECK(certainty IN ('sure','region','debated')),PRIMARY KEY(study_id,ordinal));
CREATE TABLE historical_related(study_id INTEGER REFERENCES historical_study(id),target_id INTEGER REFERENCES historical_study(id),PRIMARY KEY(study_id,target_id),CHECK(study_id<>target_id));
'''
def validate(db):
 version=db.execute('PRAGMA user_version').fetchone()[0]
 if version not in COUNTS: raise ValueError('Unsupported historical-study schema')
 if db.execute('PRAGMA integrity_check').fetchall()!=[('ok',)] or db.execute('PRAGMA foreign_key_check').fetchall(): raise ValueError('Historical master integrity failed')
 complete(db)

def complete(db):
 version=db.execute('PRAGMA user_version').fetchone()[0]
 if dict(db.execute('SELECT module,count(*) FROM historical_study GROUP BY module'))!=COUNTS[version]: raise ValueError('Historical study inventory mismatch')
 for ident, in db.execute('SELECT id FROM historical_study'):
  for table,minimum in [('historical_section',3),('historical_source',1),('historical_reference',1),('historical_location',1)]:
   rows=db.execute(f'SELECT ordinal FROM {table} WHERE study_id=? ORDER BY ordinal',(ident,)).fetchall()
   if len(rows)<minimum or rows!=[(n,) for n in range(1,len(rows)+1)]: raise ValueError(f'Incomplete {table}: {ident}')
 if db.execute("SELECT 1 FROM historical_section WHERE length(trim(body))<100 LIMIT 1").fetchone(): raise ValueError('Incomplete historical section')
 if db.execute("SELECT 1 FROM historical_source WHERE trim(title)='' OR trim(rights)='' LIMIT 1").fetchone(): raise ValueError('Missing historical source rights')
 if db.execute('SELECT 1 FROM historical_reference r WHERE (SELECT count(*) FROM canonical_verse v WHERE v.book_id=r.book_id AND v.chapter=r.chapter AND v.verse BETWEEN r.first_verse AND r.last_verse)<>r.last_verse-r.first_verse+1 LIMIT 1').fetchone(): raise ValueError('Invalid historical Scripture range')

def render(db,checked=False):
 # checked: the lesson editor reads one study from a master whose whole file was already checked
 if not checked: validate(db)
 db.row_factory=sqlite3.Row
 try:
  studies=[]
  for row in db.execute('SELECT * FROM historical_study ORDER BY year,id'):
   item=dict(row);ident=item['id']
   for key,table in [('sections','historical_section'),('sources','historical_source'),('locations','historical_location')]:
    item[key]=[dict(r) for r in db.execute(f'SELECT * FROM {table} WHERE study_id=? ORDER BY ordinal',(ident,))]
   item['refs']=[f'{name} {ch}:{first}'+(f'-{last}' if first!=last else '') for name,ch,first,last in db.execute('SELECT b.name_kjv,r.chapter,r.first_verse,r.last_verse FROM historical_reference r JOIN book b ON b.id=r.book_id WHERE study_id=? ORDER BY ordinal',(ident,))]
   item['related']=[r[0] for r in db.execute('SELECT target_id FROM historical_related WHERE study_id=? ORDER BY target_id',(ident,))]
   studies.append(item)
  return ('/* Generated from versioned historical-study SQLite migrations. Do not edit. */\nconst FOT_HISTORICAL_STUDIES = '+json.dumps(studies,ensure_ascii=False,indent=2)+';\n').encode('utf-8')
 finally: db.row_factory=None

def migrate(source,destination,version):
 source,destination=source.resolve(),destination.resolve()
 if version not in COUNTS or version>12 or not source.is_file() or destination.exists() or source==destination: raise ValueError('Source must exist and destination must be new')
 destination.parent.mkdir(parents=True,exist_ok=True)
 seed=HERE/f'fot_history_v{version}.sql'
 backup=destination.with_suffix('.source-backup.sqlite')
 with source.open('rb') as src,backup.open('xb') as dst:
  import shutil
  shutil.copyfileobj(src,dst)
 fd,name=tempfile.mkstemp(prefix='.fot-history-',suffix='.sqlite',dir=destination.parent);os.close(fd);temporary=Path(name)
 try:
  with closing(sqlite3.connect(source.as_uri()+'?mode=ro',uri=True)) as original,closing(sqlite3.connect(temporary)) as target:
   if original.execute('PRAGMA user_version').fetchone()!=(version-1,): raise ValueError('Unexpected source schema version')
   from fot_master import validate as validate_master
   validate_master(original)
   original.backup(target);target.execute('PRAGMA foreign_keys=ON')
   with target:
    if version==7: target.executescript(SCHEMA)
    target.executescript(seed.read_text(encoding='utf-8'))
    target.execute(f'PRAGMA user_version={version}')
    target.execute('INSERT INTO schema_migration VALUES(?,?,?)',(version,hashlib.sha256((SCHEMA if version==7 else '').encode()+seed.read_bytes()).hexdigest(),datetime.now(timezone.utc).isoformat()))
    validate_master(target)
  if os.name=='nt': os.rename(temporary,destination)
  else: os.link(temporary,destination)
 finally: temporary.unlink(missing_ok=True)
 return destination
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--master',type=Path,required=True);p.add_argument('--output',type=Path,required=True);p.add_argument('--version',type=int);p.add_argument('--export',action='store_true');args=p.parse_args()
 if args.export:
  with closing(sqlite3.connect(args.master.resolve().as_uri()+'?mode=ro',uri=True)) as db: raw=render(db)
  args.output.parent.mkdir(parents=True,exist_ok=True)
  with args.output.open('xb') as out: out.write(raw)
 else: print(migrate(args.master,args.output,args.version))
