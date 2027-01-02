import base64
import json
import os
import tempfile
import unittest
from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
from fot_public_asset_guard import check

def locked(**change):
    b=lambda n:base64.b64encode(os.urandom(n)).decode()
    pack={"format":"fot-ceb-hymns","version":2,"count":254,"size":9000,"keyId":"0a0b0c0d","signer":b(65),"agree":b(65),"revoked":[],"renewals":{},"nonce":b(12),"data":b(8000),**change}
    return "// The Cebuano hymnal, locked.\nconst FOT_CEBUANO_LOCKED="+json.dumps(pack,separators=(",",":"))+";\n"

class PublicAssetGuardTests(unittest.TestCase):
    def put(self,d,name,data):
        path=Path(d)/name; path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(data if isinstance(data,bytes) else data.encode("utf-8"))
        return Path(d)
    def refused(self,name,data,why):
        with tempfile.TemporaryDirectory() as d:
            with self.assertRaisesRegex(ValueError,why):
                check(self.put(d,name,data))
    def test_allows_the_locked_hymnal_and_its_empty_place(self):
        for text in (locked(),"// Not made yet.\nconst FOT_CEBUANO_LOCKED=null;\n"):
            with tempfile.TemporaryDirectory() as d:
                self.assertTrue(check(self.put(d,"data/fot-cebuano-locked.js",text)))
    def test_rejects_plaintext_and_private_database(self):
        self.refused("data/private/hymns.json","lyrics","private plaintext")
        self.refused("data/private/hymns.sqlite",b"SQLite","database or APK")
    def test_rejects_the_older_file_that_one_password_opens(self):
        self.refused("data/private/fot-cebuano-encrypted.json","{}","forbidden private file")
        self.refused("fot-cebuano-encrypted.json","{}","forbidden private file")
    def test_rejects_a_false_locked_hymnal(self):
        words=base64.b64encode(("Made up hymn words, again and again. "*300).encode()).decode()
        for text in (locked(lyrics="readable"),locked(version=1),locked(data=words),"const FOT_CEBUANO_LOCKED=[{\"title\":\"x\"}];\n"):
            self.refused("data/fot-cebuano-locked.js",text,"invalid encrypted package")
    def test_rejects_private_keys_and_the_administrator_files(self):
        self.refused("data/keys.js",'x={"kty":"EC","crv":"P-256","x":"a","y":"b","d":"c"}',"private key")
        self.refused("vault.json","{}","forbidden private file")
    def test_this_repository_is_safe_to_publish(self):
        for folder in ("data","js","css","admin"):
            self.assertTrue(check(ROOT/folder))
if __name__=="__main__":
    unittest.main()
