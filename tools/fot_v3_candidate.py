"""Create a separate FOT schema-v3 candidate from a verified v2 master.

Never overwrites the source or an existing output. v2 export remains the authority
for published Bible assets until a separately reviewed v3 exporter is approved.
"""
from __future__ import annotations
import argparse
from contextlib import closing
from pathlib import Path
import os
import sqlite3
import tempfile

HERE = Path(__file__).resolve().parent
EXTENSION = HERE / "fot_schema_v3_extension.sql"

def verify_v2(db):
    if db.execute("PRAGMA user_version").fetchone()[0] != 2:
        raise ValueError("Input must be a schema-v2 master")
    if db.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
        raise ValueError("Input integrity failed")
    if db.execute("PRAGMA foreign_key_check").fetchall():
        raise ValueError("Input foreign keys failed")
    for table in ("source_asset","verse_text","dataset_record","cross_reference","reading_assignment"):
        db.execute("SELECT count(*) FROM " + table).fetchone()

def migrate(source: Path, output: Path):
    source, output = source.resolve(), output.resolve()
    if not source.is_file() or output.exists() or source == output or output.name == "encyclopedia.sqlite":
        raise ValueError("Source missing or destination unsafe/existing")
    output.parent.mkdir(parents=True, exist_ok=True)
    fd, name = tempfile.mkstemp(prefix=".fot-v3-", suffix=".sqlite", dir=output.parent)
    os.close(fd)
    temporary = Path(name)
    try:
        with closing(sqlite3.connect(f"file:{source.as_posix()}?mode=ro", uri=True)) as src:
            verify_v2(src)
            with closing(sqlite3.connect(temporary)) as dst:
                src.backup(dst)
                dst.execute("PRAGMA foreign_keys=ON")
                dst.executescript(EXTENSION.read_text(encoding="utf-8"))
                dst.execute("PRAGMA user_version=3")
                dst.commit()
                if dst.execute("PRAGMA integrity_check").fetchone()[0] != "ok" or dst.execute("PRAGMA foreign_key_check").fetchall():
                    raise ValueError("v3 integrity failure")
                # Compare all original tables exactly, including BLOBs.
                tables = [r[0] for r in src.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")]
                for table in tables:
                    quoted = '"' + table.replace('"','""') + '"'
                    before = src.execute(f"SELECT * FROM {quoted} ORDER BY rowid" if not src.execute("SELECT sql FROM sqlite_master WHERE name=?", (table,)).fetchone()[0].upper().endswith("WITHOUT ROWID") else f"SELECT * FROM {quoted}").fetchall()
                    after = dst.execute(f"SELECT * FROM {quoted} ORDER BY rowid" if not src.execute("SELECT sql FROM sqlite_master WHERE name=?", (table,)).fetchone()[0].upper().endswith("WITHOUT ROWID") else f"SELECT * FROM {quoted}").fetchall()
                    if before != after:
                        raise ValueError("Original table changed: " + table)
                if dst.execute("SELECT count(*) FROM media_asset").fetchone()[0] or dst.execute("SELECT count(*) FROM hymn").fetchone()[0]:
                    raise ValueError("New tables must start empty")
        os.link(temporary, output)
    finally:
        temporary.unlink(missing_ok=True)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    migrate(args.source, args.output)
    print("Separate v3 candidate created and original tables preserved:", args.output)
