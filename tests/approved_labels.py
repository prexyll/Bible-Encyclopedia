"""Owner request 2026-12-22: schema v24 labels the app's own view "Biblical Truth — Rightly Divided".
Older-schema renders are compared with the published files after exactly these approved replacements."""
import json
from pathlib import Path

PAIRS = json.loads((Path(__file__).with_name('approved-labels.json')).read_text(encoding='utf-8'))


def relabel(raw: bytes) -> bytes:
    text = raw.decode('utf-8')
    for old, new in PAIRS:
        text = text.replace(old, new)
    return text.encode('utf-8')
