"""Inventory private owner PDFs; never copy originals or page text into public assets.

Requires pypdf. --watch discovers added/changed PDFs; it never approves or imports lessons.
"""
from pathlib import Path
import argparse,hashlib,json,re,sqlite3,time,sys
from contextlib import closing
DEFAULT_ROOT=Path(r'C:\Projects\FOT-Private-Sources\PDF')
# Optional task-local development dependencies; normal installations may use pip.
local=Path(__file__).resolve().parents[1]/'work/pdf-deps'
if local.exists():sys.path.insert(0,str(local))
CATALOG={
 'BibleNotes10-1 No Security.pdf':('Bible Notes',None),
 'Biblical Study Notes on Various Topics for Bible Believers.pdf':('Biblical Study Notes on Various Topics for Bible Believers','Robert Ray Breaker III'),
 'More than just a Fundamintalist.pdf':("Why I’m More Than Just a Fundamentalist!",'Robert Breaker III'),
 'The Importance of the Blood of Jesus Christ.pdf':('The Importance of the Blood of Jesus Christ','Robert Breaker III')}
SCHEMA='''CREATE TABLE IF NOT EXISTS document(sha256 TEXT PRIMARY KEY,filename TEXT NOT NULL,title TEXT NOT NULL,author TEXT,page_count INTEGER NOT NULL,metadata TEXT NOT NULL,active INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS page(document_sha TEXT REFERENCES document(sha256),number INTEGER,text TEXT NOT NULL,reference_candidates TEXT NOT NULL,topic_candidates TEXT NOT NULL,review TEXT NOT NULL DEFAULT 'pending',review_note TEXT NOT NULL DEFAULT '',PRIMARY KEY(document_sha,number));'''
def refs(text):
 # Candidates only. Abbreviations, continuations and OCR need canonical/human review.
 return sorted(set(re.findall(r'\b(?:[1-3I]+\s*)?[A-Z][a-zA-Z]+\.?\s+\d{1,3}\s*[:;]\s*\d{1,3}(?:\s*[-,]\s*\d{1,3})*',text)))
def candidates(text,topics):
 tokens=set(re.findall(r'[a-z]{4,}',text.lower()))
 scores=[(len(tokens & words)/max(1,len(words)),label,ident) for ident,label,words in topics]
 return [{'id':ident,'title':label,'score':round(score,3),'status':'candidate, not approved'} for score,label,ident in sorted(scores,reverse=True)[:5] if score>=.35]
def load_topics(master):
 if not master:return []
 topics=[]
 with closing(sqlite3.connect(master.resolve().as_uri()+'?mode=ro',uri=True)) as db:
  for dataset,key,payload in db.execute("SELECT dataset_name,record_key,payload FROM dataset_record WHERE dataset_name IN ('THEOLOGY','LESSONS','PASSAGE_NOTES')"):
   item=json.loads(payload)
   title=item.get('title',item.get('t','')) if isinstance(item,dict) else (item[1] if len(item)>1 else '')
   if isinstance(title,str):topics.append((dataset+':'+key,title,set(re.findall(r'[a-z]{4,}',title.lower()))))
 return topics

def inventory(root,master=None):
 from pypdf import PdfReader
 root=root.resolve()
 if root.is_relative_to(Path(__file__).resolve().parents[1]):raise ValueError('Keep original PDFs outside the public repository')
 if not root.is_dir():raise ValueError(f'Private source directory unavailable: {root}')
 # The private ledger lives alongside the PDFs, never inside the public checkout.
 review=root/'.fot-review';review.mkdir(exist_ok=True)
 topics=load_topics(master);changed=[]
 with closing(sqlite3.connect(review/'coverage.sqlite')) as db,db:
  db.execute('PRAGMA foreign_keys=ON');db.executescript(SCHEMA);db.execute('UPDATE document SET active=0')
  for path in sorted(root.rglob('*.pdf')):
   if '.fot-review' in path.relative_to(root).parts:continue
   digest=hashlib.sha256(path.read_bytes()).hexdigest()
   if db.execute('SELECT 1 FROM document WHERE sha256=?',(digest,)).fetchone():
    db.execute('UPDATE document SET active=1 WHERE sha256=?',(digest,));continue
   reader=PdfReader(path);metadata={str(k):str(v) for k,v in (reader.metadata or {}).items()}
   title,author=CATALOG.get(path.name,(metadata.get('/Title') or path.stem,metadata.get('/Author')))
   if author in ('Admin','Administrator','Unknown'):author=None
   db.execute('INSERT INTO document VALUES(?,?,?,?,?,?,1)',(digest,path.relative_to(root).as_posix(),title,author,len(reader.pages),json.dumps(metadata,ensure_ascii=False)))
   for number,page in enumerate(reader.pages,1):
    text=page.extract_text() or ''
    db.execute('INSERT INTO page(document_sha,number,text,reference_candidates,topic_candidates) VALUES(?,?,?,?,?)',(digest,number,text,json.dumps(refs(text)),json.dumps(candidates(text,topics),ensure_ascii=False)))
   changed.append(path.name)
  records=[dict(zip(('filename','title','author','pages','reviewed'),row)) for row in db.execute("SELECT d.filename,d.title,d.author,d.page_count,(SELECT count(*) FROM page p WHERE p.document_sha=d.sha256 AND p.review='fully_reviewed') FROM document d WHERE active=1 ORDER BY filename")]
 report={'private_root':str(root),'documents':records,'new_or_changed':changed,'note':'Extraction and topic matches do not constitute doctrinal approval or completed page review.'}
 (review/'inventory.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
 return report

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--root',type=Path,default=DEFAULT_ROOT);p.add_argument('--master',type=Path);p.add_argument('--watch',action='store_true');p.add_argument('--interval',type=int,default=30);a=p.parse_args()
 if not a.watch:print(json.dumps(inventory(a.root,a.master),ensure_ascii=True,indent=2));return
 while not (a.root/'.fot-review/STOP').exists():
  try:inventory(a.root,a.master)
  except Exception as e:
   log=a.root/'.fot-review/watcher-error.txt'
   if log.parent.exists():log.write_text(str(e),encoding='utf-8')
  time.sleep(max(5,a.interval))
if __name__=='__main__':main()
