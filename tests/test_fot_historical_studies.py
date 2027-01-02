from contextlib import closing
from pathlib import Path
import json,sqlite3,sys,tempfile,unittest
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'tools'))
sys.path.insert(1, str(ROOT / 'tests'))
from admin_edits import published  # noqa: E402
from approved_labels import relabel
import fot_historical_studies as history
import test_fot_phase11_church_history as fixtures
class HistoricalStudyTests(unittest.TestCase):
 def fixture(self,path):
  fixtures.ChurchHistoryTests().fixture(path)
  with closing(sqlite3.connect(path)) as db:
   db.executescript(history.SCHEMA)
   db.executescript((ROOT/'tools/fot_history_v7.sql').read_text(encoding='utf-8-sig'))
   db.execute('PRAGMA user_version=7');db.commit()
 def test_sourced_complete_lessons_and_determinism(self):
  with tempfile.TemporaryDirectory() as folder:
   with closing(sqlite3.connect(Path(folder)/'test.sqlite')) as unused: pass
   path=Path(folder)/'history.sqlite';self.fixture(path)
   with closing(sqlite3.connect(path)) as db:
    history.validate(db);first=history.render(db);self.assertEqual(first,history.render(db));self.assertNotIn(b'\r\n',first)
    payload=json.loads(first.decode().split(' = ',1)[1].strip().removesuffix(';'))
    self.assertEqual(len(payload),22)
    self.assertTrue(all(len(x['sections'])>=3 and x['refs'] and x['sources'] and x['locations'] for x in payload))
    self.assertEqual(db.execute('SELECT count(*) FROM church_event').fetchone(),(12,))
 def test_corrupt_studies_fail_closed(self):
  for sql in ["DELETE FROM historical_source WHERE study_id=1","DELETE FROM historical_reference WHERE study_id=1","DELETE FROM historical_location WHERE study_id=1","UPDATE historical_section SET body='placeholder' WHERE study_id=1","UPDATE historical_source SET rights='' WHERE study_id=1"]:
   with self.subTest(sql=sql),tempfile.TemporaryDirectory() as folder:
    path=Path(folder)/'history.sqlite';self.fixture(path)
    with closing(sqlite3.connect(path)) as db:
     db.execute(sql)
     with self.assertRaises(ValueError):history.render(db)

 def test_all_additive_curricula_and_preserved_legacy(self):
  with tempfile.TemporaryDirectory() as folder:
   path=Path(folder)/'history.sqlite';self.fixture(path)
   with closing(sqlite3.connect(path)) as db:
    original=db.execute('SELECT * FROM church_event ORDER BY id').fetchall()
    for version in (8,9):
     seed=ROOT/f'tools/fot_history_v{version}.sql'
     if not seed.exists():break
     db.executescript(seed.read_text(encoding='utf-8-sig'));db.execute(f'PRAGMA user_version={version}')
     history.validate(db);self.assertEqual(original,db.execute('SELECT * FROM church_event ORDER BY id').fetchall())
    self.assertEqual(relabel(history.render(db)),published(history.ASSET))
    self.assertEqual(db.execute('SELECT count(*) FROM historical_related WHERE study_id=105 AND target_id=102').fetchone(),(1,))
