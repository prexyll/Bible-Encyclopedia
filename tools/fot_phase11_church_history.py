"""Phase 11 SQLite v6 schema-only migration; no historical content is fabricated."""
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path
import argparse
import hashlib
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

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--master", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    print("New Phase 11 schema-only candidate:", migrate(args.master, args.output))
