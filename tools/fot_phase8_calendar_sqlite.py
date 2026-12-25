"""Phase 8: create a new SQLite content candidate and derive the browser lesson asset.

Never modify the existing schema-v2 master or audit database. This is an additive
candidate migration; integration with the general master exporter is a later gate.
"""
from __future__ import annotations
import argparse
from contextlib import closing
import json
from pathlib import Path
import sqlite3

SCHEMA = """
CREATE TABLE calendar_lesson (
 id INTEGER PRIMARY KEY CHECK(id BETWEEN 1 AND 19),
 title TEXT NOT NULL UNIQUE,
 historical_background TEXT NOT NULL,
 biblical_interpretation TEXT NOT NULL
);
CREATE TABLE calendar_lesson_reference (
 lesson_id INTEGER NOT NULL REFERENCES calendar_lesson(id),
 ordinal INTEGER NOT NULL CHECK(ordinal >= 0),
 reference TEXT NOT NULL,
 PRIMARY KEY(lesson_id, ordinal)
);
"""
def load_source(path):
    raw=path.read_text(encoding="utf-8")
    prefix="const FOT_CALENDAR_LESSONS = "
    start=raw.find(prefix)
    if start<0: raise ValueError("Missing Phase 8 lesson data")
    rows=json.loads(raw[start+len(prefix):].strip().removesuffix(";"))
    if len(rows)!=19 or [x["id"] for x in rows]!=list(range(1,20)):
        raise ValueError("Expected numbered lessons 1â€“19")
    return rows

def migrate(source, destination, data):
    source=source.resolve(); destination=destination.resolve()
    if not source.is_file() or destination.exists() or source==destination:
        raise ValueError("Source must exist; destination must be a new path")
    rows=load_source(data)
    destination.parent.mkdir(parents=True,exist_ok=True)
    # SQLite backup gives a consistent copy without mutating the original.
    try:
        with closing(sqlite3.connect(f"file:{source.as_posix()}?mode=ro",uri=True)) as src, closing(sqlite3.connect(destination)) as db:
            src.backup(db)
            with db:
                if db.execute("PRAGMA user_version").fetchone()[0]!=2:
                    raise ValueError("Expected a schema-v2 master")
                db.execute("PRAGMA foreign_keys=ON")
                db.executescript(SCHEMA)
                for x in rows:
                    db.execute("INSERT INTO calendar_lesson VALUES(?,?,?,?)",(x["id"],x["title"],x["history"],x["bible"]))
                    for n,ref in enumerate(x["refs"].split(";")):
                        db.execute("INSERT INTO calendar_lesson_reference VALUES(?,?,?)",(x["id"],n,ref.strip()))
                db.execute("PRAGMA user_version=3")
                if db.execute("PRAGMA integrity_check").fetchone()!=("ok",):
                    raise ValueError("Candidate integrity check failed")
                if db.execute("PRAGMA foreign_key_check").fetchall():
                    raise ValueError("Candidate foreign key check failed")
    except Exception:
        destination.unlink(missing_ok=True)
        raise
    print("New Phase 8 SQLite candidate created:",destination)

def render(db):
    """Deterministic browser asset derived only from normalized SQLite rows."""
    if db.execute("PRAGMA user_version").fetchone()[0] not in (3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39):
        raise ValueError("Expected Phase 8 schema-v3 through v10 candidate")
    rows=[]
    for ident,title,hist,bible in db.execute("SELECT * FROM calendar_lesson ORDER BY id"):
        refs=[r for r, in db.execute("SELECT reference FROM calendar_lesson_reference WHERE lesson_id=? ORDER BY ordinal",(ident,))]
        rows.append(dict(id=ident,title=title,history=hist,bible=bible,refs="; ".join(refs)))
    if [x["id"] for x in rows]!=list(range(1,20)):
        raise ValueError("Incomplete Phase 8 candidate")
    return ("/* Generated from Foundation of Truth Phase 8 SQLite candidate. */\nconst FOT_CALENDAR_LESSONS = "
            +json.dumps(rows,ensure_ascii=False,indent=2)+";\n").encode("utf-8")

def export(db_path,destination):
    with closing(sqlite3.connect(f"file:{db_path.resolve().as_posix()}?mode=ro",uri=True)) as db:
        output=render(db)
    destination.parent.mkdir(parents=True,exist_ok=True)
    destination.write_bytes(output)
    print("Generated:",destination)

if __name__=="__main__":
    p=argparse.ArgumentParser()
    sub=p.add_subparsers(dest="command",required=True)
    m=sub.add_parser("migrate");m.add_argument("--master",type=Path,required=True);m.add_argument("--output",type=Path,required=True);m.add_argument("--lessons",type=Path,default=Path("data/calendar-lessons.js"))
    e=sub.add_parser("export");e.add_argument("--database",type=Path,required=True);e.add_argument("--output",type=Path,required=True)
    a=p.parse_args()
    if a.command=="migrate":migrate(a.master,a.output,a.lessons)
    else:export(a.database,a.output)

