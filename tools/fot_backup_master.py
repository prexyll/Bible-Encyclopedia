"""Check the authoritative Foundation of Truth SQLite master and make a verified backup of it.

The master is only read. Usage:
    python tools/fot_backup_master.py --master path/to/master.sqlite --folder path/to/backups
"""
from __future__ import annotations

import argparse
from contextlib import closing
from datetime import datetime, timezone
import hashlib
from pathlib import Path
import sqlite3

import fot_db as audit
import fot_master


def file_hash(path):
    digest = hashlib.sha256()
    with open(path, "rb") as handle:
        for block in iter(lambda: handle.read(1 << 20), b""):
            digest.update(block)
    return digest.hexdigest()


def contents(db):
    """Row count and content hash of every table, so two copies can be compared exactly."""
    result = {}
    for name, in db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").fetchall():
        digest, rows = hashlib.sha256(), 0
        for row in db.execute(f'SELECT * FROM "{name}"'):
            digest.update(repr(row).encode("utf-8"))
            rows += 1
        result[name] = (rows, digest.hexdigest())
    return result


def backup(master, folder):
    master, folder = Path(master).resolve(), Path(folder).resolve()
    audit.require(master.is_file(), f"Missing master: {master}")
    before = file_hash(master)
    folder.mkdir(parents=True, exist_ok=True)
    with closing(audit.connect_readonly(master)) as source:
        fot_master.validate(source)
        version = source.execute("PRAGMA user_version").fetchone()[0]
        stamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
        out = folder / f"{master.stem}-v{version}-backup-{stamp}.sqlite"
        audit.require(not out.exists(), f"Backup already exists: {out}")
        with closing(sqlite3.connect(out)) as target:
            source.backup(target)
        original = contents(source)
    with closing(audit.connect_readonly(out)) as copy:
        fot_master.validate(copy)
        audit.require(contents(copy) == original, "The backup does not match the master")
    audit.require(file_hash(master) == before, "The master changed while it was being copied")
    record = out.with_suffix(".sha256")
    record.write_text(f"{file_hash(out)}  {out.name}\nmaster {before}  {master.name}\n", encoding="utf-8")
    print(f"Schema v{version}; {len(original)} tables; {sum(n for n, _ in original.values()):,} rows")
    print(f"Verified backup: {out}")
    return out


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--master", type=Path, required=True)
    parser.add_argument("--folder", type=Path, required=True)
    args = parser.parse_args()
    backup(args.master, args.folder)
