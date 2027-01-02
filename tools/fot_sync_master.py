"""Bring the authoritative SQLite master up to the app, without changing the file you give it.

    python tools/fot_sync_master.py --master path/to/master.sqlite --folder path/to/new-folder

1. Checks the master and makes a verified backup in <folder>/backups.
2. Applies each missing schema step, each into a new file in <folder>.
3. Exports the newest file to <folder>/app and compares it with the app.
It ends with SAFE only when the export holds the same content as the app. Nothing is copied into the app.
"""
from __future__ import annotations

import argparse
from contextlib import closing
from pathlib import Path
import shutil
import subprocess
import sys

import fot_backup_master
import fot_db as audit
import fot_updates

HERE = Path(__file__).resolve().parent


def schema(path):
    with closing(audit.connect_readonly(path)) as db:
        return db.execute("PRAGMA user_version").fetchone()[0]


def run(*command):
    subprocess.run([str(part) for part in command], check=True)


def sync(master, folder, root=HERE.parent):
    master, folder = Path(master).resolve(), Path(folder).resolve()
    audit.require(not folder.exists() or not any(folder.iterdir()), f"Use a new, empty folder: {folder}")
    node = shutil.which("node")
    audit.require(node, "Node.js is needed to compare the export with the app")
    before = fot_backup_master.file_hash(master)
    fot_backup_master.backup(master, folder / "backups")
    current = master
    while schema(current) < fot_updates.LATEST:
        out = folder / f"master-v{schema(current) + 1}.sqlite"
        run(sys.executable, HERE / "fot_updates.py", "--master", current, "--output", out)
        current = out
    run(sys.executable, HERE / "fot_master.py", "export", "--database", current, "--output", folder / "app", "--root", root)
    same = subprocess.run([node, str(HERE / "fot_semantic_parity.mjs"), str(folder / "app"), str(root)]).returncode == 0
    audit.require(fot_backup_master.file_hash(master) == before, "The master you gave changed during the run")
    if not same:
        print("NOT SAFE: the export differs from the app. Do not use it. Keep the master you had.")
        return False
    print(f"SAFE: {current.name} holds the same content as the app. Your original master is unchanged.")
    return True


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--master", type=Path, required=True)
    parser.add_argument("--folder", type=Path, required=True)
    parser.add_argument("--app", type=Path, default=HERE.parent, help="the app folder to compare with (the Administrator panel gives its own)")
    args = parser.parse_args()
    sys.exit(0 if sync(args.master, args.folder, args.app) else 1)
