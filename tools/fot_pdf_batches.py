"""Strict proof that a fully reviewed PDF batch has page-level editorial decisions."""
import json,re

def validate(db):
 batches=db.execute('SELECT version,source_id,first_page,last_page FROM pdf_review_batch ORDER BY version').fetchall()
 expected_batches=[(11,1,3,22)]+([(12,1,23,42)] if db.execute('PRAGMA user_version').fetchone()[0]>=12 else [])+([(16,1,43,82)] if db.execute('PRAGMA user_version').fetchone()[0]>=16 else [])+([(17,1,83,162)] if db.execute('PRAGMA user_version').fetchone()[0]>=17 else [])+([(18,1,163,242)] if db.execute('PRAGMA user_version').fetchone()[0]>=18 else [])+([(19,1,243,322)] if db.execute('PRAGMA user_version').fetchone()[0]>=19 else [])+([(20,1,323,789)] if db.execute('PRAGMA user_version').fetchone()[0]>=20 else [])+([(21,1,1,2)] if db.execute('PRAGMA user_version').fetchone()[0]>=21 else [])
 if batches!=expected_batches:raise ValueError('Unexpected approved PDF review batch inventory')
 expected={(sid,p) for _,sid,a,z in batches for p in range(a,z+1)}
 actual=set(db.execute('SELECT source_id,page FROM pdf_page_assessment'))
 marked=set(db.execute('SELECT source_id,page FROM pdf_page_review WHERE fully_reviewed=1'))
 if actual!=expected or marked!=expected:raise ValueError('Missing or unearned full-review page status')
 for sid,page,digest,topics,matches,refs,decision in db.execute('SELECT source_id,page,text_sha256,topics,existing_matches,reference_checks,decision FROM pdf_page_assessment'):
  if not re.fullmatch('[a-f0-9]{64}',digest) or len(decision.strip())<80:raise ValueError('Incomplete editorial page assessment')
  if not json.loads(topics) or not json.loads(matches) or not json.loads(refs):raise ValueError('Missing topic, overlap or reference assessment')
  for match in json.loads(matches):
   dataset,key=match.split(':',1)
   if not db.execute('SELECT 1 FROM dataset_record WHERE dataset_name=? AND record_key=?',(dataset,key)).fetchone():raise ValueError('Unknown existing-topic match')
  for ref in json.loads(refs):
   if ref['status'] not in ('valid','corrected','invalid','context-conflict','not-specified'):raise ValueError('Unresolved source reference')
   if ref['status'] in ('valid','corrected'):
    name,ch,first,last=ref['canonical'];book=db.execute('SELECT id FROM book WHERE name_kjv=?',(name,)).fetchone()
    if not book or db.execute('SELECT count(*) FROM canonical_verse WHERE book_id=? AND chapter=? AND verse BETWEEN ? AND ?',(book[0],ch,first,last)).fetchone()!=(last-first+1,):raise ValueError('Invalid reviewed reference coordinates')
