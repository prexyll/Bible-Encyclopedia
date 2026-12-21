"""Export a PRIVATE hymn JSON from a v3 review database for local church use.

Never place this output under the public app or commit it to GitHub.
The public exporter intentionally excludes unreviewed lyrics.
"""
import argparse
import json
from pathlib import Path
import sqlite3
from contextlib import closing

def export_private(database: Path, output: Path):
    if not database.is_file() or output.exists():
        raise ValueError("Missing database or destination already exists")
    with closing(sqlite3.connect(f"file:{database.resolve().as_posix()}?mode=ro",uri=True)) as db:
        if db.execute("PRAGMA user_version").fetchone()[0]!=3:
            raise ValueError("Expected schema-v3 database")
        rows=db.execute("""SELECT h.language,h.number,h.title,h.rights,
            p.english_reference,p.raw_body,p.source_label
            FROM hymn h JOIN hymn_private_source p
            ON h.language=p.language AND h.number=p.number
            ORDER BY CAST(h.number AS INTEGER)""").fetchall()
        if len(rows)!=254 or [int(r[1]) for r in rows]!=list(range(1,255)):
            raise ValueError("Private hymn collection incomplete")
        records=[dict(language=lang,number=number,title=title,rights=rights,
                      english_reference=english,raw_body=body,source=source)
                 for lang,number,title,rights,english,body,source in rows]
    output.parent.mkdir(parents=True,exist_ok=True)
    output.write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding="utf-8")
    return len(records)

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--database",type=Path,required=True)
    p.add_argument("--output",type=Path,required=True)
    a=p.parse_args()
    print("Private hymn records exported:",export_private(a.database,a.output))
