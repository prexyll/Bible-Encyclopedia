"""Import the owner's 254 Cebuano hymn records into a PRIVATE FOT v3 candidate.

The private staging table is never included in the public browser export.
Run only on a separately copied v3 database, never on production/master.
"""
import argparse
import json
from pathlib import Path
import sqlite3
from contextlib import closing

STAGING_SQL = """
CREATE TABLE IF NOT EXISTS hymn_private_source (
 language TEXT NOT NULL, number TEXT NOT NULL, english_reference TEXT NOT NULL DEFAULT '',
 raw_body TEXT NOT NULL, source_label TEXT NOT NULL,
 PRIMARY KEY(language,number),
 FOREIGN KEY(language,number) REFERENCES hymn(language,number) ON DELETE CASCADE
) WITHOUT ROWID;
"""

def import_private(dbfile:Path, jsonfile:Path):
    if not dbfile.is_file() or dbfile.name == "encyclopedia.sqlite" or not jsonfile.is_file():
        raise ValueError("Separate v3 database and private source JSON are required")
    records=json.loads(jsonfile.read_text(encoding="utf-8-sig"))
    if not isinstance(records,list) or len(records)!=254:
        raise ValueError("Expected exactly 254 hymn records")
    numbers=[]
    for record in records:
        if not isinstance(record,dict) or record.get("language")!="ceb":
            raise ValueError("Expected Cebuano hymn records")
        number=str(record.get("number",""))
        if not number.isdecimal() or not 1<=int(number)<=254:
            raise ValueError("Invalid hymn number")
        if not all(isinstance(record.get(key),str) and record[key].strip() for key in ("title","raw_body")):
            raise ValueError("Missing title or full original text")
        numbers.append(int(number))
    if sorted(numbers)!=list(range(1,255)):
        raise ValueError("Missing or duplicate hymn number")
    with closing(sqlite3.connect(f"file:{dbfile.resolve().as_posix()}?mode=rw",uri=True)) as db:
        db.execute("PRAGMA foreign_keys=ON")
        if db.execute("PRAGMA user_version").fetchone()[0]!=3:
            raise ValueError("Expected v3 review candidate")
        with db:
            db.executescript(STAGING_SQL)
            for r in records:
                number=str(r["number"])
                current=db.execute("SELECT title,rights FROM hymn WHERE language='ceb' AND number=?",(number,)).fetchone()
                if current is None:
                    db.execute("INSERT INTO hymn(language,number,title,source,rights) VALUES('ceb',?,?,?,'unreviewed')",
                               (number,r["title"],r.get("source","Owner-encoded Cebuano hymnal")))
                elif current!=(r["title"],"unreviewed"):
                    raise ValueError("Existing hymn differs: "+number)
                payload=(r.get("english_reference") or "",r["raw_body"],r.get("source","Owner-encoded Cebuano hymnal"))
                current=db.execute("SELECT english_reference,raw_body,source_label FROM hymn_private_source WHERE language='ceb' AND number=?",(number,)).fetchone()
                if current is None:
                    db.execute("INSERT INTO hymn_private_source VALUES('ceb',?,?,?,?)",(number,*payload))
                elif current!=payload:
                    raise ValueError("Existing private text differs: "+number)
        if db.execute("PRAGMA integrity_check").fetchone()[0]!="ok" or db.execute("PRAGMA foreign_key_check").fetchall():
            raise ValueError("SQLite integrity failed")
        return db.execute("SELECT count(*) FROM hymn_private_source WHERE language='ceb'").fetchone()[0]

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--database",type=Path,required=True)
    parser.add_argument("--private-json",type=Path,required=True)
    args=parser.parse_args()
    print("Private Cebuano hymns staged:",import_private(args.database,args.private_json))
