"""Extract the owner's Cebuano hymnal APK to a private local review JSON.

Usage: python tools/fot_import_hymnal_apk.py source.apk private-output.json
Do not commit the output: translations may have separate copyright.
"""
import argparse
import json
import re
import zipfile
from pathlib import Path

def extract(apk):
    with zipfile.ZipFile(apk) as archive:
        html = archive.read("assets/index.html").decode("utf-8-sig")
    match = re.search(r"var\s+SONGS\s*=\s*(\[.*?\])\s*;", html, re.S)
    if not match:
        raise ValueError("SONGS catalog not found in APK")
    songs = json.loads(match.group(1))
    if len(songs) != 254 or [song.get("number") for song in songs] != list(range(1, 255)):
        raise ValueError("Unexpected hymn count or numbering")
    records = []
    for song in songs:
        if not all(isinstance(song.get(key), str) for key in ("title", "english", "body")):
            raise ValueError("Malformed hymn entry")
        records.append({
            "language": "ceb", "number": str(song["number"]),
            "title": song["title"], "english_reference": song["english"],
            "raw_body": song["body"], "rights": "unreviewed",
            "source": "Mga Alawiton Sa Pagsimba APK",
        })
    return records

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("apk", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    if args.output.exists():
        parser.error("Output already exists; refusing overwrite")
    records = extract(args.apk)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Extracted {len(records)} private review records to {args.output}")
