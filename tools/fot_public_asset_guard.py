"""Pre-deployment guard for FOT public assets.

Blocks common private hymn export paths, plaintext/private source artifacts, and
accidental credential files. Run before publishing static website assets; the Administrator
panel runs it before every Publish.
"""
from pathlib import Path
import argparse
import base64
import json
import re

FORBIDDEN_NAMES = {
    "ceb_hymnal_review.json",
    "fot_cebuano_hymnal_private.sqlite",
    "fot_english_bisaya_hymnal_private.sqlite",
    "fot_hymnal_private.json",
    "private-hymns.json",
    # The older hymnal file, locked with one password for everybody. Its words could be opened by anyone who knows it.
    "fot-cebuano-encrypted.json",
    # The administrator's own files (tools/fot_admin.py). They belong in the folder outside the repository.
    "vault.json",
    "admin.sqlite",
    ".env",
    ".env.local",
}
PRIVATE_SUFFIXES = (".sqlite", ".sqlite3", ".db", ".apk")
LOCKED = "fot-cebuano-locked.js"
LOCKED_KEYS = {"format", "version", "count", "size", "keyId", "signer", "agree", "revoked", "renewals", "nonce", "data"}
# A private key written as JSON: its "d" value stands beside the curve. No public file has one.
PRIVATE_KEY = re.compile(r'"crv"\s*:\s*"P-256"[^{}]*"d"\s*:|"d"\s*:\s*"[\w-]{43}"[^{}]*"crv"\s*:|BEGIN (?:EC |RSA )?PRIVATE KEY')


def valid_locked(text):
    """The locked Cebuano hymnal: nothing (not made yet), or exactly the known fields with unreadable contents."""
    found = re.fullmatch(r"(?://[^\n]*\n)*const FOT_CEBUANO_LOCKED=(.*);\n?", text)
    if not found:
        return False
    pack = json.loads(found[1])
    if pack is None:
        return True
    if not isinstance(pack, dict) or set(pack) != LOCKED_KEYS or pack["format"] != "fot-ceb-hymns" or pack["version"] != 2:
        return False
    if len(base64.b64decode(pack["nonce"], validate=True)) != 12 or any(len(base64.b64decode(pack[k], validate=True)) != 65 for k in ("signer", "agree")):
        return False
    body = base64.b64decode(pack["data"], validate=True)
    # Encrypted bytes are spread evenly. Readable words, even packed ones, are not.
    even = len(body) / 256
    return len(body) >= 17 and (len(body) < 2000 or sum((body.count(n) - even) ** 2 / even for n in range(256)) < 450)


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
        elif "private" in parts and name.endswith((".json", ".txt", ".csv")):
            problems.append(str(rel)+": private plaintext asset")
        elif name == LOCKED:
            try:
                good = valid_locked(path.read_text(encoding="utf-8"))
            except (ValueError, UnicodeError):
                good = False
            if not good:
                problems.append(str(rel)+": invalid encrypted package")
        elif name.endswith((".json", ".js", ".html", ".txt")) and PRIVATE_KEY.search(path.read_text(encoding="utf-8", errors="ignore")):
            problems.append(str(rel)+": private key")
    if problems:
        raise ValueError("Unsafe public deployment:\n" + "\n".join(problems))
    return True

if __name__ == "__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--public-root",type=Path,required=True)
    a=p.parse_args()
    check(a.public_root)
    print("PASS: no known private Hymnal assets or secrets in public tree")
