"""Build and verify a *new* Foundation of Truth SQLite migration candidate.

Only trusted, tracked content in the current git checkout is imported. The
published browser files and the previous encyclopedia.sqlite are never written.
Python 3.10+ and Node are development dependencies, not application dependencies.
"""
from __future__ import annotations

import argparse
from contextlib import closing
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import sqlite3
import subprocess
import tempfile
from datetime import datetime, timezone

HERE = Path(__file__).resolve().parent
SCHEMA = HERE / "fot_schema_v1.sql"
CATEGORIES = ("Epistles", "Law", "History", "Psalms", "Poetry", "Prophecy", "Gospels")
EDITIONS = ("KJV", "ADB", "BUGNA", "KJV_PLUS")
CODES = "Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev".split()
CODE_IDS = {code: i for i, code in enumerate(CODES, 1)}
HYMN_ASSET = "data/fot-english-hymns.js"
HYMN_DATASET = "FOT_ENGLISH_HYMNS"
# Fixed published inventory, not a count-only allowance for arbitrary extra files.
BASELINE_ASSETS = frozenset(
    [f"data/{name}.js" for name in ("books", "gospel-harmony", "history", "lessons",
     "passage-notes", "places", "reading-plan", "strongs", "survey", "terms",
     "theology", "timeline", "xrefs")]
    + [f"data/bible/{ed}/{book}.js" for ed in ("KJV", "ADB", "BUGNA") for book in range(1, 67)]
    + [f"data/{group}/{book}.js" for group in ("plus", "tsk") for book in range(1, 67)]
    + [f"data/strongs/{series}{chunk}.js" for series, count in (("H", 18), ("G", 12)) for chunk in range(count)]
    + ["data/strongs/find.js", "data/strongs/NOTICE.txt", "data/webster/index.js"]
    + [f"data/webster/{chunk}.js" for chunk in range(65)]
)
# Data files that a later master schema step writes (fot_master.export). The master holds them in its own
# tables, so this first-stage build does not import them a second time.
MASTER_GENERATED = frozenset(f"data/{name}.js" for name in (
    "atlas", "atlas-hills", "atlas-holy", "bc-ad-lessons", "bible-history-lessons", "calendar-lessons",
    "church-history", "comparative-studies", "curriculum-lessons", "discipleship", "fot-daniel-lesson", "fot-gospel-five-things",
    "fot-gospel-roads", "fot-gospel-three-standards", "historical-studies", "jesus-lessons", "map-study", "map-wild",
    "related-studies", "topic-lessons", "tribes", "tribulation", "visuals",
    "encyclopedia-index", "encyclopedia-terms", "encyclopedia-people", "encyclopedia-places",
    "print-tracts", "print-sets", "timeline-people", "timeline-people.tl", "timeline-people.ceb", "timeline-books", "timeline-books.tl", "timeline-books.ceb", "topic-lessons.tl", "topic-lessons.ceb",
    # v267: lessons the administrator translates (tools/fot_lesson_editor.py); each file is there only when it has a lesson.
    *(f"{name}.{language}" for name in ("lessons", "theology", "discipleship", "jesus-lessons", "related-studies", "bible-history-lessons",
                                        "bc-ad-lessons", "calendar-lessons") for language in ("tl", "ceb"))))
# Built from the published files above, not written by hand and holding no teaching text: the Teaching Library's
# search list (tools/build-library.mjs). The master does not import or export it; tests/fot-library.test.mjs
# fails when it is out of date.
# The locked Cebuano hymnal is made in the Administrator panel from the key vault on the administrator's computer (docs/v267/ACTIVATION.md):
# its words are private and never enter this database or the repository; tools/fot_public_asset_guard.py checks the file.
DERIVED_ASSETS = frozenset({"data/teaching-library.js", "data/fot-cebuano-locked.js"})
# JS-authored data added after the baseline that no master table holds yet. It is imported so nothing is lost.
LEGACY_ADDITIONS = frozenset({"data/gospel-chronology.js"})


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def publish_database(temp, dest):
    # Windows rename is atomic and refuses an existing destination. Hard-link
    # creation is unavailable in some managed Windows workspaces.
    if os.name == "nt":
        os.rename(temp, dest)
    else:
        os.link(temp, dest)


def dump(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), allow_nan=False)


def git(root, *args):
    return subprocess.check_output(["git", "-C", str(root), *args])


def tracked(root):
    # Do not scan arbitrary private/untracked lesson folders or local DB files.
    paths = git(root, "ls-files", "-z", "--", "data", "db").decode("utf-8").split("\0")
    return sorted(p for p in paths if (p.startswith("data/") and p not in MASTER_GENERATED | DERIVED_ASSETS) or
                  (p.startswith("db/") and PurePosixPath(p).suffix in {".txt", ".csv", ".json"}))


def safe_asset(root, path):
    p = PurePosixPath(path)
    require(not p.is_absolute() and ".." not in p.parts and "\\" not in path
            and p.parts[0] in ("data", "db"), f"Unsafe asset path: {path}")
    out = root.joinpath(*p.parts)
    require(out.resolve().is_relative_to(root.resolve()), f"Asset escapes root: {path}")
    require(not out.is_symlink(), f"Symlink asset: {path}")
    return out


def require_clean(root):
    state = git(root, "status", "--porcelain", "--untracked-files=no", "--", "data", "db",
                "js/reading-calendar.js")
    require(not state.strip(), "Tracked content is modified; commit or use a clean review worktree.")


def extract_roots(root, paths):
    files = [p for p in paths if re.fullmatch(r"data/[^/]+\.js", p)]
    proc = subprocess.run(["node", str(HERE / "fot_extract.mjs"), str(root), *files],
                          capture_output=True, encoding="utf-8")
    require(proc.returncode == 0, f"Root data extraction failed:\n{proc.stderr}")
    return json.loads(proc.stdout)


def parse_call(raw, callback):
    match = re.fullmatch(r"\s*" + re.escape(callback) + r"\((.*)\)\s*;?\s*",
                         raw, flags=re.DOTALL)
    require(match is not None, f"Expected {callback} JSON callback")
    return json.loads("[" + match.group(1) + "]")


def dataset_rows(value):
    if isinstance(value, list):
        return "array", [(str(i), v) for i, v in enumerate(value)]
    if isinstance(value, dict):
        return "object", list(value.items())
    return "scalar", [("value", value)]


def put_dataset(db, path, name, value):
    shape, rows = dataset_rows(value)
    db.execute("INSERT INTO dataset VALUES(?,?,?,?)", (path, name, shape, len(rows)))
    db.executemany("INSERT INTO dataset_record VALUES(?,?,?,?,?)",
                   ((path, name, i, key, dump(v)) for i, (key, v) in enumerate(rows)))


def get_dataset(db, path, name):
    header = db.execute("SELECT shape,record_count FROM dataset WHERE asset_path=? AND name=?",
                        (path, name)).fetchone()
    require(header is not None, f"Missing dataset: {path}:{name}")
    rows = db.execute("SELECT record_key,payload FROM dataset_record WHERE asset_path=? AND dataset_name=? ORDER BY ordinal",
                      (path, name)).fetchall()
    require(len(rows) == header[1], f"Missing records: {path}:{name}")
    if header[0] == "object":
        return {k: json.loads(v) for k, v in rows}
    values = [json.loads(v) for _, v in rows]
    return values if header[0] == "array" else values[0]


def validate_generated_hymnal(db, header):
    """The schema-v23 export: complete public-domain English hymns with continuous numbers."""
    require(header[:3] == (HYMN_ASSET, HYMN_DATASET, "array"), "English Hymnal dataset header mismatch")
    rows = db.execute("SELECT ordinal,record_key,payload FROM dataset_record WHERE asset_path=? AND dataset_name=? ORDER BY ordinal",
                      (HYMN_ASSET, HYMN_DATASET)).fetchall()
    require(len(rows) == header[3] and [r[0] for r in rows] == list(range(len(rows))), "English Hymnal records are missing or out of order")
    fields = {"language", "number", "title", "author", "year", "category", "refs", "refsBy",
              "source", "rights", "rightsNote", "textCheck", "parts", "order"}
    titles = [str(json.loads(row[2]).get("title", "")).casefold() for row in rows]
    require(len(set(titles)) == len(titles), "Duplicate English hymn titles")
    for i, (_, _, payload) in enumerate(rows, 1):
        r = json.loads(payload)
        require(isinstance(r, dict) and set(r) == fields, "Unexpected English Hymnal record fields")
        require(isinstance(r, dict) and r.get("language") == "en" and r.get("number") == f"E{i:03}",
                "English Hymnal language or catalog number mismatch")
        require(r.get("rights") == "public-domain" and all(r.get(k) for k in ("title", "author", "source", "rightsNote", "refs", "category", "year")),
                "English Hymnal source/rights metadata mismatch")
        parts, order = r.get("parts"), r.get("order")
        require(parts and order and all(kind in ("v", "c") and text.strip() for kind, text in parts)
                and all(0 <= n < len(parts) for n in order), "Incomplete English hymn lyrics")


def validate_inventory(db):
    """Accept the original inventory or its one reviewed metadata-only extension."""
    paths = [p for p, in db.execute("SELECT path FROM source_asset WHERE scope='browser'")]
    expected = BASELINE_ASSETS | ({HYMN_ASSET} if HYMN_ASSET in paths else set()) | (LEGACY_ADDITIONS & set(paths))
    require(len(BASELINE_ASSETS) == 441, "Internal baseline inventory error")
    require(len(paths) == len(expected) and set(paths) == expected,
            f"Published asset inventory mismatch: missing={sorted(expected-set(paths))}, extra={sorted(set(paths)-expected)}")
    headers = db.execute("SELECT asset_path,name,shape,record_count FROM dataset WHERE asset_path=? OR name=?",
                         (HYMN_ASSET, HYMN_DATASET)).fetchall()
    if HYMN_ASSET not in paths:
        require(not headers, "Hymnal dataset exists without its published asset")
        return len(paths)
    if len(headers) == 1 and headers[0][3] > 12:
        validate_generated_hymnal(db, headers[0])
        return len(paths)
    require(headers == [(HYMN_ASSET, HYMN_DATASET, "array", 12)],
            "English Hymnal must contain exactly one 12-record title dataset")
    rows = db.execute("SELECT ordinal,record_key,payload FROM dataset_record WHERE asset_path=? AND dataset_name=? ORDER BY ordinal",
                      (HYMN_ASSET, HYMN_DATASET)).fetchall()
    require([(r[0], r[1]) for r in rows] == [(i, str(i)) for i in range(12)],
            "English Hymnal title records are missing or out of order")
    titles = []
    for i, (_, _, payload) in enumerate(rows, 1):
        record = json.loads(payload)
        require(isinstance(record, dict) and set(record) == {"language", "number", "title", "rights", "source"},
                "English Hymnal record must contain title metadata only")
        require(record["language"] == "en" and record["number"] == f"E{i:03}",
                "English Hymnal language or catalog number mismatch")
        require(record["rights"] == "unreviewed" and isinstance(record["source"], str) and record["source"].strip(),
                "English Hymnal source/rights metadata mismatch")
        require(isinstance(record["title"], str) and record["title"].strip(), "Missing English hymn title")
        titles.append(record["title"])
    require(len(set(titles)) == 12, "Duplicate English hymn titles")
    return len(paths)


def init_scripture(db, books):
    require([b["id"] for b in books] == list(range(1, 67)), "Must contain all 66 books in order")
    db.executemany("INSERT INTO edition VALUES(?,?,?,?)", [
        ("KJV", "en", "King James Version", 0),
        ("ADB", "tl", "Ang Dating Biblia", 0),
        ("BUGNA", "ceb", "Ang Biblia, Bugna", 0),
        ("KJV_PLUS", "en", "KJV with Strong's annotations (distinct witness)", 1),
    ])
    for b in books:
        bid = b["id"]
        db.execute("INSERT INTO book VALUES(?,?,?,?)", (bid, b["KJV"], b["ADB"], b["BUGNA"]))
        for c, n in enumerate(b["counts"], 1):
            db.execute("INSERT INTO chapter VALUES(?,?,?)", (bid, c, n))
            db.executemany("INSERT INTO canonical_verse VALUES(?,?,?)",
                           ((bid, c, v) for v in range(1, n + 1)))


def verse_rows(path, ed, bid, chapters, books):
    require(ed in EDITIONS and 1 <= bid <= 66, f"Invalid edition/book: {path}")
    require([len(c) for c in chapters] == books[bid-1]["counts"], f"Chapter/verse mismatch: {path}")
    return [(ed, bid, c, v, text, path) for c, chapter in enumerate(chapters, 1)
            for v, text in enumerate(chapter, 1)]


def reading_rows(plan, aliases, books):
    require(len(plan) == 52 and all(len(w) == 7 for w in plan), "Reading plan must be 52 × 7")
    rows = []
    for week, readings in enumerate(plan, 1):
        for day, label in enumerate(readings):
            m = re.fullmatch(r"(.*?)\s+(\d+)(?:-(\d+))?", label)
            bid = aliases[m[1] if m else label]
            total = len(books[bid-1]["counts"])
            start, end = (int(m[2]), int(m[3] or m[2])) if m else (1, total)
            require(1 <= start <= end <= total, f"Invalid reading {label}")
            rows.append(("public-52", week, day, CATEGORIES[day], label, bid, start, end))
    return rows


def mysword_coord(key):
    code, c, v = key.split(".")
    return CODE_IDS[code], int(c), int(v)


def tsk_coord(key):
    m = re.fullmatch(r"(\d+)\.(\d+)\.(\d+)(?:-(\d+)\.(\d+))?", key)
    require(m is not None, f"Invalid Treasury key {key}")
    b,c,v = map(int, m.groups()[:3])
    return b,c,v,int(m[4] or c),int(m[5] or v)


def cross_rows(path, kind, data, bid=None):
    ordinal = 0
    for key, values in data.items():
        if kind == "mysword":
            source = mysword_coord(key)
            groups = [("", values)]
        else:
            source = (bid, *map(int, key.split(":")))
            groups = [(word, refs.split()) for word, refs in values]
        for word, targets in groups:
            for target in targets:
                if kind == "mysword":
                    b,c,v = mysword_coord(target)
                    dest = (b,c,v,c,v)
                else:
                    dest = tsk_coord(target)
                yield (path, ordinal, kind, word, *source, *dest)
                ordinal += 1


def project(db, path, text, roots, books, *, verify=False):
    """Store or compare the full decoded content of each published JS asset."""
    def collection(name, value):
        if verify:
            require(get_dataset(db, path, name) == value, f"Dataset parity failure: {path}:{name}")
        else:
            put_dataset(db, path, name, value)

    def scripture(ed, bid, chapters):
        rows = verse_rows(path, ed, bid, chapters, books)
        if verify:
            actual = db.execute("SELECT edition_id,book_id,chapter,verse,text,asset_path FROM verse_text WHERE asset_path=? ORDER BY chapter,verse",
                                (path,)).fetchall()
            require(actual == rows, f"Scripture parity failure: {path}")
        else:
            db.executemany("INSERT INTO verse_text VALUES(?,?,?,?,?,?)", rows)

    def references(kind, data, bid=None):
        rows = list(cross_rows(path, kind, data, bid))
        if verify:
            actual = db.execute("SELECT * FROM cross_reference WHERE asset_path=? ORDER BY ordinal", (path,)).fetchall()
            require(actual == rows, f"Cross-reference parity failure: {path}")
        else:
            db.executemany("INSERT INTO cross_reference VALUES(?,?,?,?,?,?,?,?,?,?,?,?)", rows)

    if path in roots:
        for name, value in roots[path].items():
            collection(name, value)
            if name == "MYSWORD_XREFS":
                references("mysword", value)
        return
    if m := re.fullmatch(r"data/bible/(KJV|ADB|BUGNA)/(\d+)\.js", path):
        ed, bid, chapters = parse_call(text, "BE_BOOK")
        require((ed, bid) == (m[1], int(m[2])), f"Bible asset ID mismatch: {path}")
        scripture(ed, bid, chapters)
    elif m := re.fullmatch(r"data/plus/(\d+)\.js", path):
        bid, chapters = parse_call(text, "BE_PLUS")
        require(bid == int(m[1]), f"Annotated Bible asset ID mismatch: {path}")
        scripture("KJV_PLUS", bid, chapters)
    elif m := re.fullmatch(r"data/tsk/(\d+)\.js", path):
        bid, forward, reverse = parse_call(text, "TSK_BOOK")
        require(bid == int(m[1]), f"Treasury asset ID mismatch: {path}")
        collection("tsk:forward", forward)
        collection("tsk:reverse", reverse)
        references("tsk", forward, bid)
    elif m := re.fullmatch(r"data/strongs/([GH]\d+|find)\.js", path):
        key, value = parse_call(text, "BE_STRONG")
        require(key == m[1], f"Strong's asset ID mismatch: {path}")
        collection("strong:" + key, value)
    elif m := re.fullmatch(r"data/webster/(\d+|index)\.js", path):
        key, value = parse_call(text, "BE_WEB")
        require(str(key) == m[1], f"Webster asset ID mismatch: {path}")
        collection("webster:" + str(key), value)
    else:
        raise ValueError(f"Unmapped published JavaScript asset: {path}")


def connect_readonly(path):
    db = sqlite3.connect(Path(path).resolve().as_uri() + "?mode=ro", uri=True)
    db.execute("PRAGMA foreign_keys=ON")
    db.execute("PRAGMA query_only=ON")
    return db


def validate(db):
    require(db.execute("PRAGMA user_version").fetchone()[0] == 1, "Unexpected schema version")
    require(db.execute("PRAGMA integrity_check").fetchall() == [("ok",)], "Database integrity check failed")
    require(not db.execute("PRAGMA foreign_key_check").fetchall(), "Foreign key check failed")
    expected = {"book": 66, "chapter": 1189, "canonical_verse": 31102, "verse_text": 124408,
                "reading_assignment": 364, "lexeme": 14197, "dictionary_entry": 61200}
    for table, n in expected.items():
        actual = db.execute(f"SELECT count(*) FROM {table}").fetchone()[0]
        require(actual == n, f"{table}: expected {n}, got {actual}")
        print(f"{table}: {actual}")
    require(db.execute("SELECT edition_id,count(*) FROM verse_text GROUP BY edition_id ORDER BY edition_id").fetchall()
            == [(ed, 31102) for ed in sorted(EDITIONS)], "Edition completeness failure")
    for kind, n in [("mysword", 19671), ("tsk", 376389)]:
        actual = db.execute("SELECT count(*) FROM cross_reference WHERE kind=?", (kind,)).fetchone()[0]
        require(actual == n, f"{kind}: expected {n}, got {actual}")
        print(f"{kind} links: {actual}")
    for name, n in {"HISTORY":199, "PROPHECIES":50, "LESSONS":102, "THEOLOGY":285,
                    "PASSAGE_NOTES":228, "GOSPEL_HARMONY":320, "SURVEY":66}.items():
        found = db.execute("SELECT record_count FROM dataset WHERE name=?", (name,)).fetchall()
        # v174 added four owner-approved notes; older audit databases still hold 228.
        allowed = [[(n,)], [(232,)]] if name == "PASSAGE_NOTES" else [[(n,)]]
        require(found in allowed, f"{name}: expected {n} records, got {found}")
        print(f"{name}: {found[0][0]}")
    count = validate_inventory(db)
    print(f"Published assets: {count}; integrity_check=ok; foreign_key_check=ok")


def build(root, dest):
    root, dest = root.resolve(), dest.resolve()
    require(dest.name != "encyclopedia.sqlite", "Never replace the legacy encyclopedia.sqlite")
    require(not dest.exists(), f"Candidate already exists: {dest}; choose a new filename")
    require(not dest.is_relative_to(root / "data"), "Database may not be placed in browser data/")
    require_clean(root)
    paths = tracked(root)
    extracted = extract_roots(root, paths)
    roots = extracted["datasets"]
    books = roots["data/books.js"]["BIBLE_BOOKS"]
    plan = roots["data/reading-plan.js"]["READING_PLAN_52"]
    baseline = git(root, "rev-parse", "HEAD").decode().strip()
    dest.parent.mkdir(parents=True, exist_ok=True)
    fd, name = tempfile.mkstemp(prefix=".fot-building-", suffix=".sqlite", dir=dest.parent)
    os.close(fd)
    temp = Path(name)
    try:
        with closing(sqlite3.connect(temp)) as db, db:
            db.execute("PRAGMA foreign_keys=ON")
            db.executescript(SCHEMA.read_text(encoding="utf-8"))
            db.execute("INSERT INTO schema_migration VALUES(1,?,?)",
                       (digest(SCHEMA.read_bytes()), datetime.now(timezone.utc).isoformat()))
            db.execute("INSERT INTO content_release VALUES(1,?,1,'approved browser snapshot; candidate only')", (baseline,))
            for path in paths:
                content = safe_asset(root, path).read_bytes()
                db.execute("INSERT INTO source_asset(path,scope,sha256,byte_count,content) VALUES(?,?,?,?,?)",
                           (path, "browser" if path.startswith("data/") else "authoring",
                            digest(content), len(content), content))
            init_scripture(db, books)
            for path in paths:
                if path.startswith("data/") and path.endswith(".js"):
                    text = safe_asset(root, path).read_text(encoding="utf-8-sig")
                    project(db, path, text, roots, books)
            db.execute("INSERT INTO reading_plan VALUES(?,?,?,?,?)", (
                "public-52", "52 Week Bible Reading Plan", "Michael Coley (1995–2009); used with permission per owner record",
                "Jan 1; first occurrence of weekday starts week 1; 53rd occurrences repeat week 52",
                "data/reading-plan.js"))
            db.executemany("INSERT INTO reading_assignment VALUES(?,?,?,?,?,?,?,?)",
                           reading_rows(plan, extracted["aliases"], books))
            validate(db)
        # Atomic no-overwrite publication on the same filesystem (including NTFS).
        publish_database(temp, dest)
    finally:
        temp.unlink(missing_ok=True)
    print(f"Candidate: {dest} ({dest.stat().st_size:,} bytes), baseline {baseline}")


def verify(root, database, exported=None):
    root = root.resolve()
    require_clean(root)
    paths = tracked(root)
    extracted = extract_roots(root, paths)
    roots = extracted["datasets"]
    books = roots["data/books.js"]["BIBLE_BOOKS"]
    with closing(connect_readonly(database)) as db:
        validate(db)
        db_paths = [p for p, in db.execute("SELECT path FROM source_asset ORDER BY path")]
        require(db_paths == paths, "Asset inventory differs from tracked checkout")
        for path, sha, size, raw in db.execute("SELECT path,sha256,byte_count,content FROM source_asset ORDER BY path"):
            source = safe_asset(root, path).read_bytes()
            require(len(raw) == size and digest(raw) == sha and raw == source, f"Byte parity failed: {path}")
            if path.startswith("data/") and path.endswith(".js"):
                project(db, path, source.decode("utf-8-sig"), roots, books, verify=True)
            if exported and path.startswith("data/"):
                require(safe_asset(exported, path).read_bytes() == source, f"Export parity failure: {path}")
        plan = roots["data/reading-plan.js"]["READING_PLAN_52"]
        require(db.execute("SELECT * FROM reading_assignment ORDER BY week,weekday").fetchall()
                == reading_rows(plan, extracted["aliases"], books), "Reading assignment parity failed")
        if exported:
            actual = sorted(p.relative_to(exported).as_posix() for p in (exported / "data").rglob("*") if p.is_file())
            require(actual == [p for p in paths if p.startswith("data/")], "Export contains missing or extra data files")
    print("Exact asset bytes, decoded datasets, Scripture, references and reading plan verified.")


def export(database, dest):
    dest = dest.resolve()
    require(not dest.exists(), f"Export destination already exists: {dest}")
    dest.parent.mkdir(parents=True, exist_ok=True)
    stage = Path(tempfile.mkdtemp(prefix=".fot-export-", dir=dest.parent))
    try:
        with closing(connect_readonly(database)) as db:
            validate(db)
            baseline, version = db.execute("SELECT baseline_commit,schema_version FROM content_release").fetchone()
            manifest = {"baseline_commit": baseline, "schema_version": version,
                        "mode": "exact audit-snapshot export (not yet relational authoring export)", "assets": []}
            for path, sha, size, raw in db.execute("SELECT path,sha256,byte_count,content FROM source_asset WHERE scope='browser' ORDER BY path"):
                require(digest(raw) == sha and len(raw) == size, f"Stored asset corrupt: {path}")
                out = safe_asset(stage, path)
                out.parent.mkdir(parents=True, exist_ok=True)
                out.write_bytes(raw)
                manifest["assets"].append({"path": path, "sha256": sha, "bytes": size})
            (stage / "manifest.json").write_text(dump(manifest) + "\n", encoding="utf-8")
        require(not dest.exists(), f"Export destination appeared: {dest}")
        stage.rename(dest)
    finally:
        if stage.exists():
            shutil.rmtree(stage)
    print(f"Exported {dest}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    b = sub.add_parser("build")
    b.add_argument("--root", type=Path, default=HERE.parent)
    b.add_argument("--output", type=Path, required=True)
    v = sub.add_parser("verify")
    v.add_argument("--root", type=Path, default=HERE.parent)
    v.add_argument("--database", type=Path, required=True)
    v.add_argument("--export-dir", type=Path)
    e = sub.add_parser("export")
    e.add_argument("--database", type=Path, required=True)
    e.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    if args.command == "build":
        build(args.root, args.output)
    elif args.command == "verify":
        verify(args.root, args.database, args.export_dir)
    else:
        export(args.database, args.output)


if __name__ == "__main__":
    main()
