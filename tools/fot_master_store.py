"""Keep the SQLite masters outside every Git checkout, where worktree cleanup cannot reach them.

    python tools/fot_master_store.py save work/v28.sqlite --name v28-2027-01-05.sqlite
    python tools/fot_master_store.py verify
    python tools/fot_master_store.py copy v26-recovered-2026-12-23.sqlite work/v26.sqlite

The store is the folder Bible-Encyclopedia-Backups beside the main checkout, or FOT_MASTER_DIR.
Nothing here overwrites or deletes a database.
"""
import argparse, hashlib, os, shutil, sqlite3, stat, subprocess, sys
from contextlib import closing
from pathlib import Path

SUMS = 'SHA256SUMS.txt'


def require(condition, message):
    if not condition:
        raise ValueError(message)


def store_dir():
    if os.environ.get('FOT_MASTER_DIR'):
        folder = Path(os.environ['FOT_MASTER_DIR']).resolve()
    else:
        common = subprocess.check_output(['git', '-C', str(Path(__file__).resolve().parent), 'rev-parse', '--path-format=absolute', '--git-common-dir'], text=True).strip()
        folder = Path(common).parent.parent / 'Bible-Encyclopedia-Backups'
    require(not any((p / '.git').exists() for p in (folder, *folder.parents)), f'The master store must be outside every Git checkout: {folder}')
    return folder


def digest(path):
    value = hashlib.sha256()
    with path.open('rb') as handle:
        for block in iter(lambda: handle.read(1 << 20), b''):
            value.update(block)
    return value.hexdigest()


def check(path):
    with closing(sqlite3.connect(path.resolve().as_uri() + '?mode=ro', uri=True)) as db:
        require(db.execute('PRAGMA integrity_check').fetchone()[0] == 'ok', f'Integrity check failed: {path}')
        require(not db.execute('PRAGMA foreign_key_check').fetchone(), f'Foreign key check failed: {path}')
        return db.execute('PRAGMA user_version').fetchone()[0]


def sums(folder):
    listing = folder / SUMS
    if not listing.is_file():
        return {}
    return {name: value for value, name in (line.split('  ', 1) for line in listing.read_text(encoding='utf-8').splitlines() if line)}


def save(source, name=None):
    source, folder = Path(source).resolve(), store_dir()
    require(source.is_file(), f'No such database: {source}')
    target = folder / (name or source.name)
    require(target.parent == folder and target.suffix == '.sqlite', 'The name must be a plain .sqlite file name')
    version = check(source)
    known = sums(folder)
    folder.mkdir(parents=True, exist_ok=True)
    if target != source:
        with source.open('rb') as src, target.open('xb') as dst:  # 'x' refuses to overwrite
            shutil.copyfileobj(src, dst)
        require(digest(target) == digest(source), f'The copy differs from the source: {target}')
    if target.name in known:
        require(digest(target) == known[target.name], f'{target.name} no longer matches its recorded checksum')
    else:
        with (folder / SUMS).open('a', encoding='utf-8', newline='\n') as listing:
            listing.write(f'{digest(target)}  {target.name}\n')
    target.chmod(stat.S_IREAD)
    print(f'Saved schema v{version}: {target}')
    return target


def verify():
    folder = store_dir()
    known = sums(folder)
    require(known, f'No master is recorded in {folder}')
    for name, value in known.items():
        path = folder / name
        require(path.is_file(), f'MISSING: {path}')
        require(digest(path) == value, f'CHANGED: {path}')
        print(f'OK schema v{check(path)}  {name}')
    for path in sorted(folder.glob('*.sqlite')):
        if path.name not in known:
            print(f'NOT RECORDED (run save): {path.name}')


def copy(name, destination):
    folder, destination = store_dir(), Path(destination)
    source = folder / name
    require(name in sums(folder) and source.is_file() and digest(source) == sums(folder)[name], f'Not a verified master: {name}')
    destination.parent.mkdir(parents=True, exist_ok=True)
    with source.open('rb') as src, destination.open('xb') as dst:
        shutil.copyfileobj(src, dst)
    print(f'Working copy: {destination}')


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = parser.add_subparsers(dest='command', required=True)
    s = commands.add_parser('save'); s.add_argument('source'); s.add_argument('--name')
    commands.add_parser('verify')
    c = commands.add_parser('copy'); c.add_argument('name'); c.add_argument('destination')
    args = parser.parse_args(argv)
    try:
        if args.command == 'save':
            save(args.source, args.name)
        elif args.command == 'verify':
            verify()
        else:
            copy(args.name, args.destination)
    except (ValueError, OSError, sqlite3.Error) as error:
        sys.exit(f'Error: {error}')


if __name__ == '__main__':
    main()
