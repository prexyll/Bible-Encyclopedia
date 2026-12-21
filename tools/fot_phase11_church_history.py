"""Phase 11 SQLite v6 schema-only migration; no historical content is fabricated."""
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path
import argparse
import hashlib
import json
import os
import sqlite3
import tempfile

SCHEMA = Path(__file__).with_suffix(".sql")
SEED = Path(__file__).with_name("fot_phase11_church_history_seed.sql")

def migrate(source: Path, destination: Path):
    source, destination = source.resolve(), destination.resolve()
    if not source.is_file() or destination.exists() or source == destination:
        raise ValueError("Source must exist and destination must be new")
    destination.parent.mkdir(parents=True, exist_ok=True)
    fd, name = tempfile.mkstemp(prefix=".fot-v6-", suffix=".sqlite", dir=destination.parent)
    os.close(fd)
    temporary = Path(name)
    try:
        with closing(sqlite3.connect(source.as_uri() + "?mode=ro", uri=True)) as original:
            if original.execute("PRAGMA user_version").fetchone() != (5,):
                raise ValueError("Expected schema-v5 source")
            with closing(sqlite3.connect(temporary)) as target:
                original.backup(target)
                target.execute("PRAGMA foreign_keys=ON")
                with target:
                    target.executescript(SCHEMA.read_text(encoding="utf-8"))
                    target.executescript(SEED.read_text(encoding="utf-8"))
                    if target.execute("SELECT count(*) FROM church_event").fetchone() != (3,):
                        raise ValueError("Phase 11 seed inventory mismatch")
                    target.execute("PRAGMA user_version=6")
                    target.execute(
                        "INSERT INTO schema_migration VALUES(6,?,?)",
                        (hashlib.sha256(SCHEMA.read_bytes() + SEED.read_bytes()).hexdigest(), datetime.now(timezone.utc).isoformat()))
                    if target.execute("PRAGMA integrity_check").fetchall() != [("ok",)]:
                        raise ValueError("SQLite integrity failure")
                    if target.execute("PRAGMA foreign_key_check").fetchall():
                        raise ValueError("SQLite foreign key failure")
        # Never overwrite the approved source or an existing destination.
        if os.name == "nt":
            os.rename(temporary, destination)
        else:
            os.link(temporary, destination)
    finally:
        temporary.unlink(missing_ok=True)
    return destination

def export_browser(database: Path, output: Path):
    """Deterministic public classic-script asset from validated SQLite v6."""
    if output.exists():
        raise ValueError("Export destination already exists")
    with closing(sqlite3.connect(database.resolve().as_uri() + "?mode=ro", uri=True)) as db:
        db.execute("PRAGMA foreign_keys=ON")
        if db.execute("PRAGMA user_version").fetchone() != (6,):
            raise ValueError("Expected schema-v6 database")
        if db.execute("PRAGMA integrity_check").fetchall() != [("ok",)] or db.execute("PRAGMA foreign_key_check").fetchall():
            raise ValueError("Invalid SQLite master")
        eras = [dict(id=i, slug=s, title=t, start=y, end=e) for i,s,t,y,e in
                db.execute("SELECT id,slug,title,start_year,end_year FROM church_era ORDER BY id")]
        events = []
        for i,era,title,year,end,note,place,body,status,application in db.execute(
                "SELECT id,era_id,title,start_year,end_year,date_note,place_label,narrative,evidence_status,baptist_application FROM church_event ORDER BY start_year,id"):
            sources = [dict(title=t,url=u,type=k,rights=r) for t,u,k,r in db.execute(
                "SELECT title,url,source_type,rights_note FROM church_event_source WHERE event_id=? ORDER BY ordinal",(i,))]
            if not sources:
                raise ValueError(f"Event {i} lacks historical provenance")
            refs = [f"{book} {ch}:{first}" + (f"-{last}" if last!=first else "")
                    for book,ch,first,last in db.execute(
                    "SELECT b.name_kjv,r.chapter,r.first_verse,r.last_verse FROM church_event_reference r JOIN book b ON b.id=r.book_id WHERE event_id=? ORDER BY ordinal",(i,))]
            events.append(dict(id=i,era=era,title=title,year=year,end=end,dateNote=note,place=place,
                               narrative=body,evidence=status,application=application,sources=sources,refs=refs))
    payload = {"eras":eras,"events":events}
    output.parent.mkdir(parents=True,exist_ok=True)
    output.write_bytes(("/* Generated from Phase 11 SQLite v6. Do not edit. */\\nconst FOT_CHURCH_HISTORY = " +
                        json.dumps(payload,ensure_ascii=False,indent=2) + ";\\n").encode("utf-8"))
    return len(events)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--master", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--export", action="store_true", help="Export browser JS from existing v6 master")
    args = parser.parse_args()
    if args.export:
        print("Phase 11 events exported:", export_browser(args.master, args.output))
    else:
        print("New Phase 11 SQLite candidate:", migrate(args.master, args.output))
