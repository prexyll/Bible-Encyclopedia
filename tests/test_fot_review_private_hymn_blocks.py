import unittest
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"tools"))
from fot_review_private_hymn_blocks import analyze

class HymnBlockReviewTests(unittest.TestCase):
    def test_counts_only_markers_and_numbers(self):
        records=[{"language":"ceb","number":str(i),"raw_body":"1. Stanza\nSecond line\n\nCoro:\nRepeat\n\nUnknown text"} for i in range(1,255)]
        report=analyze(records)
        self.assertEqual(report["hymns"],254)
        self.assertEqual(report["stanzas"],254)
        self.assertEqual(report["choruses"],254)
        self.assertEqual(report["unclassified"],254)
        self.assertEqual(report["review_hymns"][0],{"number":1,"unclassified_parts":1})
        self.assertNotIn("Repeat",str(report))
    def test_rejects_missing_hymn(self):
        records=[{"language":"ceb","number":"1","raw_body":"1. Text"}]*254
        with self.assertRaises(ValueError):analyze(records)
if __name__=="__main__":
    unittest.main()
