"""Validate approved PDF-derived enrichments without exposing private source text."""
import json,re

OWNER_NOTES=[('divorce-remarriage',228),('capital-punishment',229),('three-days-three-nights',230),('kingdom-heaven-kingdom-god',231)]

def check_references(db,note):
 """Every primary and supporting reference must be a real KJV range."""
 for ref in [note['primary'],*note['related']]:
  match=re.fullmatch(r'(.+) (\d+):(\d+)(?:-(\d+))?',ref)
  if not match:raise ValueError('Unsupported enriched-note reference')
  name,ch,a,z=match.groups();name='Psalms' if name=='Psalm' else name;a=int(a);z=int(z or a);book=db.execute('SELECT id FROM book WHERE name_kjv=?',(name,)).fetchone()
  if not book or db.execute('SELECT count(*) FROM canonical_verse WHERE book_id=? AND chapter=? AND verse BETWEEN ? AND ?',(book[0],int(ch),a,z)).fetchone()!=(z-a+1,):raise ValueError('Invalid enriched-note Scripture coordinates')

def validate(db):
 version=db.execute('PRAGMA user_version').fetchone()[0]
 sources=db.execute('SELECT id,page_count FROM pdf_source ORDER BY id').fetchall()
 if sources!=[(1,789),(2,13),(3,22),(4,28)]:raise ValueError('PDF source inventory differs from reviewed edition')
 if db.execute('SELECT count(*) FROM pdf_page_review').fetchone()!=(852,):raise ValueError('Incomplete PDF coverage ledger')
 if db.execute("SELECT count(*) FROM pdf_page_review WHERE status='pending'").fetchone()!=(787,):raise ValueError('PDF coverage status differs from actual review')
 for sid,total in sources:
  if db.execute('SELECT page FROM pdf_page_review WHERE source_id=? ORDER BY page',(sid,)).fetchall()!=[(n,) for n in range(1,total+1)]:raise ValueError('PDF page ledger gaps')
 if version>=11:
  from fot_pdf_batches import validate as validate_batches
  validate_batches(db)
 expected_enrichments=66 if version>=21 else 66 if version>=20 else 39 if version>=19 else 34 if version>=18 else 28 if version>=17 else 24 if version>=16 else 14 if version>=12 else 13 if version>=11 else 10
 if db.execute('SELECT count(*) FROM pdf_note_enrichment').fetchone()!=(expected_enrichments,):raise ValueError('PDF enrichment inventory mismatch')
 page_approved='p.status="screened"' if version<11 else '(p.status="screened" OR p.fully_reviewed=1)'
 if db.execute('SELECT 1 FROM pdf_enrichment_source c JOIN pdf_source s ON s.id=c.source_id WHERE c.last_page>s.page_count OR (SELECT count(*) FROM pdf_page_review p WHERE p.source_id=c.source_id AND p.page BETWEEN c.first_page AND c.last_page AND '+page_approved+')<>c.last_page-c.first_page+1').fetchone():raise ValueError('Unreviewed PDF source pages')
 for note_id,ordinal,old,addition in db.execute('SELECT note_id,target_ordinal,original_payload,approved_addition FROM pdf_note_enrichment'):
  previous=json.loads(old)
  row=db.execute("SELECT payload FROM dataset_record WHERE asset_path='data/passage-notes.js' AND dataset_name='PASSAGE_NOTES' AND ordinal=?",(ordinal,)).fetchone()
  if not row:raise ValueError('Missing original passage note')
  current=json.loads(row[0]);cites=current.pop('sources',[])
  if current.get('id')!=note_id or current.get('explanation')!=previous['explanation']+' '+addition:raise ValueError('Unapproved PDF-derived explanation')
  current['explanation']=previous['explanation']
  if current!=previous:raise ValueError('Unapproved alteration of original note fields')
  evidence=db.execute('SELECT s.title,s.author,c.first_page,c.last_page FROM pdf_enrichment_source c JOIN pdf_source s ON s.id=c.source_id WHERE note_id=? ORDER BY s.id,c.first_page',(note_id,)).fetchall()
  expected=[{'title':t,'author':a,'pages':str(f) if f==l else f'{f}-{l}'} for t,a,f,l in evidence]
  if not expected or cites!=expected:raise ValueError('PDF enrichment source/page mismatch')
  check_references(db,current)
 if version>=22:
  # Four subjects that waited for the owner's decision; each new note must match its approval record and source pages.
  approved=db.execute('SELECT note_id,ordinal FROM owner_approved_note ORDER BY ordinal').fetchall()
  if approved!=OWNER_NOTES:raise ValueError('Owner-approved note inventory mismatch')
  if db.execute("SELECT count(*) FROM dataset_record WHERE dataset_name='PASSAGE_NOTES'").fetchone()!=(228+len(OWNER_NOTES),):raise ValueError('Unapproved passage note')
  for note_id,ordinal in approved:
   current=json.loads(db.execute("SELECT payload FROM dataset_record WHERE asset_path='data/passage-notes.js' AND dataset_name='PASSAGE_NOTES' AND ordinal=?",(ordinal,)).fetchone()[0])
   evidence=db.execute('SELECT s.title,s.author,c.first_page,c.last_page FROM owner_note_source c JOIN pdf_source s ON s.id=c.source_id WHERE note_id=? ORDER BY s.id,c.first_page',(note_id,)).fetchall()
   if current['id']!=note_id or not evidence or current['sources']!=[{'title':t,'author':a,'pages':str(f) if f==l else f'{f}-{l}'} for t,a,f,l in evidence]:raise ValueError('Owner-approved note source mismatch')
   check_references(db,current)
