"""Add Phase 10 history lessons to a new schema-v5 SQLite master."""
from contextlib import closing
from datetime import datetime, timezone
import argparse
import hashlib
import json
import os
from pathlib import Path
import sqlite3
import tempfile

SEED = Path(__file__).with_name("fot_phase10_bible_history.sql")
SCHEMA = """
CREATE TABLE bible_history_lesson (
 id INTEGER PRIMARY KEY CHECK(id BETWEEN 1 AND 14),
 title TEXT NOT NULL UNIQUE, summary TEXT NOT NULL, application TEXT NOT NULL
);
CREATE TABLE bible_history_section (
 lesson_id INTEGER NOT NULL REFERENCES bible_history_lesson(id),
 ordinal INTEGER NOT NULL CHECK(ordinal>=1),
 heading TEXT NOT NULL, body TEXT NOT NULL,
 PRIMARY KEY(lesson_id,ordinal)
);
CREATE TABLE bible_history_reference (
 lesson_id INTEGER NOT NULL REFERENCES bible_history_lesson(id),
 ordinal INTEGER NOT NULL CHECK(ordinal>=1),
 book_id INTEGER NOT NULL, chapter INTEGER NOT NULL,
 first_verse INTEGER NOT NULL, last_verse INTEGER NOT NULL CHECK(last_verse>=first_verse),
 PRIMARY KEY(lesson_id,ordinal),
 FOREIGN KEY(book_id,chapter,first_verse) REFERENCES canonical_verse(book_id,chapter,verse),
 FOREIGN KEY(book_id,chapter,last_verse) REFERENCES canonical_verse(book_id,chapter,verse)
);
CREATE TABLE bible_history_source (
 lesson_id INTEGER NOT NULL REFERENCES bible_history_lesson(id),
 ordinal INTEGER NOT NULL CHECK(ordinal>=1),
 title TEXT NOT NULL, url TEXT NOT NULL CHECK(url LIKE 'https://%'),
 PRIMARY KEY(lesson_id,ordinal)
);
CREATE TABLE bible_history_chart (
 lesson_id INTEGER NOT NULL REFERENCES bible_history_lesson(id),
 ordinal INTEGER NOT NULL CHECK(ordinal>=1),
 label TEXT NOT NULL, description TEXT NOT NULL,
 PRIMARY KEY(lesson_id,ordinal)
);
"""
def populate(db):
    db.executescript(SCHEMA)
    db.executescript(SEED.read_text(encoding="utf-8"))
    db.execute("PRAGMA user_version=5")

def validate(db):
    if db.execute("PRAGMA user_version").fetchone()[0] not in (5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39):
        raise ValueError("Expected schema-v5 through v10 master")
    if db.execute("SELECT id FROM bible_history_lesson ORDER BY id").fetchall() != [(i,) for i in range(1,15)]:
        raise ValueError("Expected fourteen Bible history lessons")
    for table, minimum in [('bible_history_section',3),('bible_history_reference',1),('bible_history_source',1),('bible_history_chart',2)]:
        for i in range(1,15):
            rows=db.execute(f"SELECT ordinal FROM {table} WHERE lesson_id=? ORDER BY ordinal",(i,)).fetchall()
            if len(rows)<minimum or rows!=[(n,) for n in range(1,len(rows)+1)]:
                raise ValueError(f"Incomplete or unordered {table} for lesson {i}")
    if db.execute("SELECT 1 FROM bible_history_reference r WHERE (SELECT count(*) FROM canonical_verse v WHERE v.book_id=r.book_id AND v.chapter=r.chapter AND v.verse BETWEEN r.first_verse AND r.last_verse) <> r.last_verse-r.first_verse+1").fetchone():
        raise ValueError("Missing canonical reference")

def render(db):
    validate(db)
    result=[]
    for ident,title,summary,application in db.execute("SELECT * FROM bible_history_lesson ORDER BY id"):
        def children(table, cols):
            return db.execute(f"SELECT {cols} FROM {table} WHERE lesson_id=? ORDER BY ordinal",(ident,)).fetchall()
        refs=[]
        for name,chapter,first,last in db.execute("SELECT b.name_kjv,r.chapter,r.first_verse,r.last_verse FROM bible_history_reference r JOIN book b ON b.id=r.book_id WHERE lesson_id=? ORDER BY ordinal",(ident,)):
            refs.append(f"{name} {chapter}:{first}"+(f"-{last}" if last!=first else ""))
        result.append(dict(id=ident,title=title,summary=summary,application=application,
            sections=children("bible_history_section","heading,body"),refs=refs,
            sources=children("bible_history_source","title,url"),chart=children("bible_history_chart","label,description")))
    return ("/* Generated from Foundation of Truth Phase 10 SQLite. Do not edit. */\nconst FOT_BIBLE_HISTORY_LESSONS = "+json.dumps(result,ensure_ascii=False,indent=2)+";\n").encode("utf-8")

def migrate(source,destination):
    source,destination=source.resolve(),destination.resolve()
    if not source.is_file() or destination.exists() or source==destination:
        raise ValueError("Source must exist and destination must be new")
    destination.parent.mkdir(parents=True,exist_ok=True)
    fd,name=tempfile.mkstemp(prefix=".fot-v5-",suffix=".sqlite",dir=destination.parent)
    os.close(fd)
    temp=Path(name)
    try:
        with closing(sqlite3.connect(source.as_uri()+"?mode=ro",uri=True)) as src, closing(sqlite3.connect(temp)) as db:
            if src.execute("PRAGMA user_version").fetchone()!=(4,):
                raise ValueError("Expected schema-v4 source")
            from fot_phase9_bc_ad_sqlite import validate as validate_previous
            validate_previous(src)
            src.backup(db)
            db.execute("PRAGMA foreign_keys=ON")
            with db:
                populate(db)
                validate(db)
                db.execute("INSERT INTO schema_migration VALUES(5,?,?)",(hashlib.sha256(SCHEMA.encode()+SEED.read_bytes()).hexdigest(),datetime.now(timezone.utc).isoformat()))
                if db.execute("PRAGMA integrity_check").fetchall()!=[("ok",)] or db.execute("PRAGMA foreign_key_check").fetchall():
                    raise ValueError("Candidate integrity failed")
        # Hard-link publishes atomically and refuses to replace an existing file.
        os.link(temp,destination)
    finally:
        temp.unlink(missing_ok=True)
    print("New Phase 10 SQLite candidate:",destination)

def preview(destination):
    """Generate the checked-in browser asset from the SQL seed, using reference coordinates."""
    with closing(sqlite3.connect(":memory:")) as db:
        # Use the existing canonical book catalog for actual chapter/verse bounds.
        catalog = Path(__file__).resolve().parents[1]/"data/books.js"
        raw = catalog.read_text(encoding="utf-8-sig")
        books = json.loads(raw.split("=",1)[1].strip().removesuffix(";"))
        db.executescript("CREATE TABLE book(id INTEGER PRIMARY KEY,name_kjv TEXT); CREATE TABLE canonical_verse(book_id INTEGER,chapter INTEGER,verse INTEGER,PRIMARY KEY(book_id,chapter,verse));")
        db.executemany("INSERT INTO book VALUES(?,?)",[(b["id"],b["KJV"]) for b in books])
        db.executemany("INSERT INTO canonical_verse VALUES(?,?,?)",[(b["id"],c,v) for b in books for c,n in enumerate(b["counts"],1) for v in range(1,n+1)])
        db.execute("PRAGMA foreign_keys=ON")
        populate(db)
        destination.write_bytes(render(db))

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    sub=p.add_subparsers(dest="command",required=True)
    m=sub.add_parser("migrate"); m.add_argument("--master",type=Path,required=True); m.add_argument("--output",type=Path,required=True)
    e=sub.add_parser("export"); e.add_argument("--database",type=Path,required=True); e.add_argument("--output",type=Path,required=True)
    c=sub.add_parser("preview"); c.add_argument("--output",type=Path,required=True)
    a=p.parse_args()
    if a.command=="migrate": migrate(a.master,a.output)
    elif a.command=="preview": preview(a.output)
    else:
        with closing(sqlite3.connect(a.database.resolve().as_uri()+"?mode=ro",uri=True)) as db:
            a.output.write_bytes(render(db))
