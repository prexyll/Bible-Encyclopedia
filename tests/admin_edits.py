"""The published files as the SQL steps and older releases made them: corrections published from the Administrator panel
(db/admin-edits.json, written by tools/fot_admin.py) are undone first, the newest first. So an ordinary correction never breaks or
weakens a test that compares a file with its first source. tests/approved-v267.mjs does the same for the JavaScript tests."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LOG = ROOT / 'db/admin-edits.json'
EDITS = json.loads(LOG.read_text(encoding='utf-8')) if LOG.exists() else []


def published(path):
    path = str(path).replace('\\', '/')
    text = (ROOT / path).read_bytes().replace(b'\r\n', b'\n').decode('utf-8')
    for edit in reversed(EDITS):
        if path in edit['files']:
            new, old = edit['files'][path]
            assert text.count(new) == 1, f'{path}: the published correction must stand there once: {new[:80]}'
            text = text.replace(new, old)
    return text.encode('utf-8')
