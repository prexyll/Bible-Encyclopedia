import json
import tempfile
import unittest
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"tools"))
from fot_public_asset_guard import check

class PublicAssetGuardTests(unittest.TestCase):
    def test_allows_encrypted_only_package(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d); (root/"data"/"private").mkdir(parents=True)
            (root/"data"/"private"/"fot-cebuano-encrypted.json").write_text(
                json.dumps({"format":"fot-ceb-hymns","version":1,"kdf":"PBKDF2-SHA256","iterations":600000,"salt":[0]*16,"nonce":[0]*12,"ciphertext":[1]*40}))
            self.assertTrue(check(root))
    def test_rejects_plaintext_and_private_database(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);(root/"data"/"private").mkdir(parents=True)
            (root/"data"/"private"/"hymns.json").write_text("lyrics")
            with self.assertRaisesRegex(ValueError,"private plaintext"):
                check(root)
            (root/"data"/"private"/"hymns.json").unlink()
            (root/"data"/"private"/"hymns.sqlite").write_bytes(b"SQLite")
            with self.assertRaisesRegex(ValueError,"database or APK"):
                check(root)
    def test_rejects_fake_ciphertext_envelope(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d); (root/"data"/"private").mkdir(parents=True)
            payload={"format":"fot-ceb-hymns","version":1,"kdf":"PBKDF2-SHA256",
                     "iterations":600000,"salt":[0]*16,"nonce":[0]*12,"ciphertext":[1]*40,
                     "lyrics":"This must never appear in an encrypted package"}
            (root/"data"/"private"/"fot-cebuano-encrypted.json").write_text(json.dumps(payload))
            with self.assertRaisesRegex(ValueError,"invalid encrypted package"):
                check(root)
    def test_rejects_invalid_encrypted_file(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);(root/"data"/"private").mkdir(parents=True)
            (root/"data"/"private"/"fot-cebuano-encrypted.json").write_text('{"lyrics":"plaintext"}')
            with self.assertRaisesRegex(ValueError,"invalid encrypted package"):
                check(root)
if __name__=="__main__":
    unittest.main()
