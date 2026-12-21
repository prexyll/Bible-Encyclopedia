"""Pre-deployment guard for FOT public assets.

Blocks common private hymn export paths, plaintext/private source artifacts, and
accidental credential files. Run before publishing static website assets.
"""
from pathlib import Path
import argparse

FORBIDDEN_NAMES = {
    "ceb_hymnal_review.json",
    "fot_cebuano_hymnal_private.sqlite",
    "fot_english_bisaya_hymnal_private.sqlite",
    "fot_hymnal_private.json",
    "private-hymns.json",
    ".env",
    ".env.local",
}
PRIVATE_SUFFIXES = (".sqlite", ".sqlite3", ".db", ".apk")
SAFE_ENCRYPTED = "fot-cebuano-encrypted.json"

def check(root: Path):
    if not root.is_dir():
        raise ValueError("Public asset directory not found")
    problems=[]
    for path in root.rglob("*"):
        if not path.is_file():
            continue
        rel=path.relative_to(root)
        name=path.name.lower()
        parts={p.lower() for p in rel.parts}
        if name in FORBIDDEN_NAMES:
            problems.append(str(rel)+": forbidden private file")
        elif name.endswith(PRIVATE_SUFFIXES) and ("private" in parts or "data" in parts):
            problems.append(str(rel)+": database or APK must not be published")
        elif name.endswith((".pem", ".key", ".p12", ".pfx")):
            problems.append(str(rel)+": secret or certificate file")
        elif "private" in parts and name.endswith((".json", ".txt", ".csv")) and name != SAFE_ENCRYPTED:
            problems.append(str(rel)+": private plaintext asset")
        elif name == SAFE_ENCRYPTED:
            import json
            try:
                envelope=json.loads(path.read_text(encoding="utf-8"))
                if not (isinstance(envelope,dict) and envelope.get("format")=="fot-ceb-hymns" and
                        envelope.get("version")==1 and isinstance(envelope.get("ciphertext"),list) and
                        isinstance(envelope.get("nonce"),list) and isinstance(envelope.get("salt"),list)):
                    problems.append(str(rel)+": invalid encrypted package")
            except (ValueError, UnicodeError):
                problems.append(str(rel)+": invalid encrypted package")
    if problems:
        raise ValueError("Unsafe public deployment:\n" + "\n".join(problems))
    return True

if __name__ == "__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--public-root",type=Path,required=True)
    a=p.parse_args()
    check(a.public_root)
    print("PASS: no known private Hymnal assets or secrets in public tree")
