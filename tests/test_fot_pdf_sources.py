from pathlib import Path
from contextlib import closing
import json,sqlite3,sys,tempfile,unittest
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'tools'))
import fot_pdf_sources as sources
import fot_pdf_review as review
import test_fot_historical_studies as fixtures
from pypdf import PdfWriter
class PrivatePdfTests(unittest.TestCase):
 def test_discovery_idempotence_and_changed_source_review_reset(self):
  with tempfile.TemporaryDirectory() as folder:
   root=Path(folder)
   def write(name,pages):
    writer=PdfWriter()
    for _ in range(pages):writer.add_blank_page(width=200,height=200)
    with (root/name).open('wb') as out:writer.write(out)
   write('first.pdf',2);result=sources.inventory(root)
   self.assertEqual(len(result['documents']),1);self.assertEqual(result['documents'][0]['pages'],2)
   self.assertEqual(sources.inventory(root)['new_or_changed'],[])
   with closing(sqlite3.connect(root/'.fot-review/coverage.sqlite')) as db,db:db.execute("UPDATE page SET review='screened'")
   self.assertEqual(sources.inventory(root)['documents'][0]['reviewed'],2)
   write('second.pdf',1);self.assertEqual(len(sources.inventory(root)['documents']),2)
   write('first.pdf',3);r=sources.inventory(root);self.assertEqual(r['documents'][0]['reviewed'],0)
   with closing(sqlite3.connect(root/'.fot-review/coverage.sqlite')) as db:self.assertEqual(db.execute('SELECT count(*) FROM document').fetchone(),(3,))
 def test_enrichment_provenance_and_unreviewed_pages_fail_closed(self):
  with tempfile.TemporaryDirectory() as folder:
   path=Path(folder)/'review.sqlite';fixtures.HistoricalStudyTests().fixture(path)
   with closing(sqlite3.connect(path)) as db:
    db.execute('CREATE TABLE dataset_record(asset_path TEXT,dataset_name TEXT,ordinal INTEGER,payload TEXT)')
    sql=(ROOT/'tools/fot_history_v10.sql').read_text(encoding='utf-8-sig');db.executescript(sql)
    for ordinal,raw in db.execute('SELECT target_ordinal,original_payload FROM pdf_note_enrichment').fetchall():db.execute("INSERT INTO dataset_record VALUES('data/passage-notes.js','PASSAGE_NOTES',?,?)",(ordinal,raw))
    for line in sql.splitlines():
     if line.startswith('UPDATE dataset_record'):db.execute(line)
    review.validate(db)
    db.execute('UPDATE pdf_enrichment_source SET last_page=788 WHERE note_id=\'cornelius-faith\'')
    with self.assertRaises(ValueError):review.validate(db)
