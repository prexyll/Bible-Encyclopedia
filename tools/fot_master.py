"""Create a compact schema-v2 FOT master and generate a separate review app.

The v1 audit database stays read-only. Unlike the audit exporter, this exporter
reconstructs the data scripts from SQL rows and does not need original JS bytes.
"""
from __future__ import annotations

import argparse
from collections import defaultdict
from contextlib import closing
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import re
import shutil
import sqlite3
import tempfile

import fot_db as audit
import fot_dictionary as dictionary

HERE = Path(__file__).resolve().parent
SCHEMA = HERE / "fot_schema_v2.sql"
SKIP_DATASETS = ("BIBLE_BOOKS", "READING_PLAN_52", "MYSWORD_XREFS",
                 "tsk:forward", "tsk:reverse", "strong:find", "webster:index")
UNDEFINED = {"$fot_type": "js.undefined"}


def comments(raw):
    """Retain all original full-line provenance comments, including inline sections."""
    return "\n".join(line.lstrip() for line in raw.decode("utf-8-sig").splitlines()
                     if line.lstrip().startswith("//"))


def js_value(value):
    """Serialize trusted structured rows; preserve the known optional JS value."""
    if value == UNDEFINED:
        return "void 0"
    if isinstance(value, list):
        return "[" + ",".join(js_value(v) for v in value) + "]"
    if isinstance(value, dict):
        return "{" + ",".join((("[" + audit.dump(k) + "]") if k == "__proto__" else audit.dump(k))
                              + ":" + js_value(v) for k, v in value.items()) + "}"
    return audit.dump(value)


def group_numbers(kind, data):
    """One group number for each original ordered edge, across the asset."""
    number = 0
    for value in data.values():
        if kind == "mysword":
            for _ in value:
                yield number
            number += 1
        else:
            for _, target_string in value:
                for _ in target_string.split():
                    yield number
                number += 1


def source_paths(db):
    return [p for p, in db.execute("SELECT path FROM source_asset WHERE scope='browser' ORDER BY path")]


def export_paths(db, version):
    """The files rendered from the master's own inventory, and from v23 the English Hymnal.

    A master built before the hymn file existed does not list it, but step v23 gives it the hymn tables,
    so the export still has to write the file: without it the app would lose its hymns."""
    paths = source_paths(db)
    if version >= 23 and audit.HYMN_ASSET not in paths:
        paths = sorted([*paths, audit.HYMN_ASSET])
    return paths


def validate_writers(db):
    """v35: every Bible Survey book names its human writer, or says that the book does not."""
    from fot_lessons_v14 import check_reference
    rows = db.execute("SELECT payload FROM dataset_record WHERE asset_path='data/survey.js' AND dataset_name='SURVEY' ORDER BY ordinal").fetchall()
    writers = [json.loads(payload).get("writer") for payload, in rows]
    audit.require(len(writers) == 66 and all(w and w.get("name") and w.get("basis") and w.get("kind") in ("named", "traditional", "unidentified")
                                             for w in writers), "Every Bible Survey book needs a Writer entry")
    for writer in writers:
        for ref in filter(None, (r.strip() for r in writer["refs"].split(";"))):
            check_reference(db, ref)


def validate(db, baseline=False):
    version = db.execute("PRAGMA user_version").fetchone()[0]
    audit.require(version in range(2, 61), "Expected FOT schema-v2 through v60 master")
    if version >= 58:
        from fot_tribes import validate as validate_tribes
        validate_tribes(db)
    if version >= 59:
        from fot_tribulation import validate as validate_tribulation
        validate_tribulation(db)
    if version >= 3:
        audit.require(db.execute("SELECT count(*) FROM calendar_lesson").fetchone()[0] == 19, "Incomplete Phase 8 calendar lessons")
        audit.require(db.execute("SELECT count(*) FROM calendar_lesson_reference").fetchone()[0] >= 19, "Incomplete Phase 8 references")
    if version >= 4:
        from fot_phase9_bc_ad_sqlite import validate as validate_bc_ad
        validate_bc_ad(db)
    if version >= 5:
        from fot_phase10_bible_history_sqlite import validate as validate_bible_history
        validate_bible_history(db)
    if version >= 6:
        from fot_phase11_church_history import validate as validate_church_history
        validate_church_history(db)
    if version >= 7:
        from fot_historical_studies import validate as validate_history
        validate_history(db)
    if version >= 10:
        from fot_pdf_review import validate as validate_pdf_review
        validate_pdf_review(db)
    if version >= 13:
        from fot_comparative_studies import validate as validate_comparative
        validate_comparative(db)
    if version >= 14:
        from fot_lessons_v14 import validate as validate_lessons
        validate_lessons(db)
    if version >= 26:
        from fot_curriculum import validate as validate_curriculum
        validate_curriculum(db)
    if version >= 27:
        from fot_visuals import validate as validate_visuals
        validate_visuals(db)
    if version >= 30:
        from fot_discipleship import validate as validate_discipleship
        validate_discipleship(db)
    if version >= 23:
        from fot_english_hymnal import validate as validate_hymnal
        validate_hymnal(db)
    if version >= 31:
        from fot_jesus import validate as validate_jesus
        validate_jesus(db)
    if version >= 33:
        from fot_study import validate as validate_study
        validate_study(db)
    if version >= 38:
        from fot_prayer import validate as validate_topic_lessons
        validate_topic_lessons(db)
    if version >= 45:
        from fot_encyclopedia import validate as validate_encyclopedia
        validate_encyclopedia(db)
    if version >= 46:
        from fot_print import validate as validate_print
        validate_print(db)
    if version >= 49:
        from fot_children import validate as validate_children
        validate_children(db)
    if version >= 50:
        from fot_static_art import validate as validate_static_art
        validate_static_art(db)
    if version >= 54:
        from fot_timeline_people import validate as validate_timeline_people
        validate_timeline_people(db)
        from fot_translations import validate as validate_translations
        validate_translations(db)
    if version >= 56:
        from fot_timeline_books import validate as validate_timeline_books
        validate_timeline_books(db)
        from fot_timeline_v56 import validate as validate_timeline
        validate_timeline(db)
    if version >= 35:
        validate_writers(db)
    audit.require(db.execute("PRAGMA integrity_check").fetchall() == [("ok",)], "Master integrity failed")
    audit.require(not db.execute("PRAGMA foreign_key_check").fetchall(), "Master foreign keys failed")
    audit.require(not db.execute("""SELECT 1 FROM dataset d WHERE record_count <>
        (SELECT count(*) FROM dataset_record r WHERE r.asset_path=d.asset_path AND r.dataset_name=d.name)
        LIMIT 1""").fetchone(), "Dataset record count metadata is stale")
    for table, n in {"book":66, "chapter":1189, "canonical_verse":31102,
                     "verse_text":124408, "reading_assignment":364}.items():
        audit.require(db.execute(f"SELECT count(*) FROM {table}").fetchone() == (n,), f"Incomplete {table}")
    audit.require(db.execute("SELECT edition_id,count(*) FROM verse_text GROUP BY edition_id ORDER BY edition_id").fetchall()
                  == [(ed,31102) for ed in sorted(audit.EDITIONS)], "Edition completeness failure")
    audit.require(not db.execute("SELECT 1 FROM dataset WHERE name IN (" +
                  ",".join("?" for _ in SKIP_DATASETS) + ") LIMIT 1", SKIP_DATASETS).fetchone(),
                  "Duplicate derived datasets were retained in the master")
    ids = [r[0] for r in db.execute("SELECT strong_id FROM lexeme")]
    order = [r[0] for r in db.execute("SELECT strong_id FROM strong_find_order ORDER BY ordinal")]
    audit.require(len(ids) == len(set(ids)) and set(ids) == set(order), "Strong's order/entry mismatch")
    audit.validate_inventory(db)
    if baseline:
        expected = {"lexeme":14197, "dictionary_entry":61200}
        for table, n in expected.items():
            audit.require(db.execute(f"SELECT count(*) FROM {table}").fetchone() == (n,), f"Incomplete {table}")
        for kind, n in [("mysword",19671),("tsk",376389)]:
            audit.require(db.execute("SELECT count(*) FROM cross_reference WHERE kind=?", (kind,)).fetchone() == (n,),
                          f"Incomplete {kind} links")
    print("Master SQLite integrity and foreign keys: OK")


def copy_table(src, dst, table):
    # Fixed internal table names only, never supplied by the CLI.
    cur = src.execute(f"SELECT * FROM {table}")
    columns = ",".join(x[0] for x in cur.description)
    dst.executemany(f"INSERT INTO {table}({columns}) VALUES(" +
                    ",".join("?" for _ in cur.description) + ")", cur)


def migrate(candidate, dest):
    candidate, dest = candidate.resolve(), dest.resolve()
    audit.require(candidate.is_file(), f"Missing audit candidate: {candidate}")
    audit.require(dest.name != "encyclopedia.sqlite" and not dest.exists(),
                  f"Refusing to overwrite a database: {dest}")
    dest.parent.mkdir(parents=True, exist_ok=True)
    fd, name = tempfile.mkstemp(prefix=".fot-master-building-", suffix=".sqlite", dir=dest.parent)
    os.close(fd)
    temp = Path(name)
    try:
        with closing(audit.connect_readonly(candidate)) as src, closing(sqlite3.connect(temp)) as dst, dst:
            audit.validate(src)
            dst.executescript(SCHEMA.read_text(encoding="utf-8"))
            copy_table(src, dst, "schema_migration")
            dst.execute("INSERT INTO schema_migration VALUES(2,?,?)",
                        (audit.digest(SCHEMA.read_bytes()), datetime.now(timezone.utc).isoformat()))
            baseline = src.execute("SELECT baseline_commit FROM content_release").fetchone()[0]
            dst.execute("INSERT INTO content_release VALUES(1,?,2,'structured browser export master candidate')",
                        (baseline,))
            asset_ids = {}
            for aid, (path, scope, sha, size, raw, rights) in enumerate(src.execute(
                    "SELECT path,scope,sha256,byte_count,content,rights_review FROM source_asset ORDER BY path"), 1):
                audit.require(len(raw) == size and audit.digest(raw) == sha, f"Audit asset corrupt: {path}")
                header = comments(raw) if scope == "browser" and path.endswith(".js") else ""
                dst.execute("INSERT INTO source_asset VALUES(?,?,?,?,?,?,?)",
                            (aid,path,scope,sha,size,rights,header))
                asset_ids[path] = aid
                if scope == "browser" and not path.endswith(".js"):
                    dst.execute("INSERT INTO retained_asset VALUES(?,?)", (aid,raw))
            for table in ("edition","book","chapter","canonical_verse","verse_text","reading_plan","reading_assignment"):
                copy_table(src,dst,table)
            aliases = {}
            for label, bid in src.execute("SELECT original_label,book_id FROM reading_assignment"):
                m = re.fullmatch(r"(.*?)\s+\d+(?:-\d+)?", label)
                alias = m[1] if m else label
                audit.require(alias not in aliases or aliases[alias] == bid, f"Ambiguous reading alias: {alias}")
                aliases[alias] = bid
            dst.executemany("INSERT INTO reading_alias VALUES(?,?)", aliases.items())
            for row in src.execute("SELECT * FROM dataset ORDER BY asset_path,name"):
                path,name = row[:2]
                if name in SKIP_DATASETS:
                    continue
                dst.execute("INSERT INTO dataset VALUES(?,?,?,?)", row)
                dst.executemany("INSERT INTO dataset_record VALUES(?,?,?,?,?)", src.execute(
                    "SELECT * FROM dataset_record WHERE asset_path=? AND dataset_name=? ORDER BY ordinal", (path,name)))
            order = audit.get_dataset(src, "data/strongs/find.js", "strong:find")
            dst.executemany("INSERT INTO strong_find_order VALUES(?,?)",
                            ((i,row[0]) for i,row in enumerate(order)))
            for path in ["data/xrefs.js", *[f"data/tsk/{bid}.js" for bid in range(1,67)]]:
                kind = "mysword" if path == "data/xrefs.js" else "tsk"
                grouped = audit.get_dataset(src,path,"MYSWORD_XREFS" if kind == "mysword" else "tsk:forward")
                old = src.execute("SELECT * FROM cross_reference WHERE asset_path=? ORDER BY ordinal", (path,)).fetchall()
                expected = list(audit.cross_rows(path,kind,grouped,None if kind=="mysword" else int(Path(path).stem)))
                audit.require(old == expected, f"Audit reference projection differs: {path}")
                groups = list(group_numbers(kind,grouped))
                audit.require(len(groups) == len(old), f"Group boundary mismatch: {path}")
                dst.executemany("INSERT INTO cross_reference VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
                                ((asset_ids[path], row[1], group, *row[2:]) for row,group in zip(old,groups)))
            validate(dst,baseline=True)
        audit.publish_database(temp,dest)
    finally:
        temp.unlink(missing_ok=True)
    print(f"Audit bytes: {candidate.stat().st_size:,}; compact master bytes: {dest.stat().st_size:,}")


def books(db):
    return [{"id":bid,"KJV":kjv,"ADB":adb,"BUGNA":bugna,
             "counts":[n for n, in db.execute("SELECT verse_count FROM chapter WHERE book_id=? ORDER BY number",(bid,))]}
            for bid,kjv,adb,bugna in db.execute("SELECT * FROM book ORDER BY id")]


def reading_plan(db):
    rows = db.execute("SELECT * FROM reading_assignment WHERE plan_id='public-52' ORDER BY week,weekday").fetchall()
    plan = [[row[4] for row in rows[i:i+7]] for i in range(0,len(rows),7)]
    aliases = dict(db.execute("SELECT alias,book_id FROM reading_alias"))
    audit.require(rows == audit.reading_rows(plan,aliases,books(db)), "Reading labels and coordinates disagree")
    return plan


def scripture(db,ed,bid):
    counts = [n for n, in db.execute("SELECT verse_count FROM chapter WHERE book_id=? ORDER BY number",(bid,))]
    chapters = [[] for _ in counts]
    for c,v,text in db.execute("SELECT chapter,verse,text FROM verse_text WHERE edition_id=? AND book_id=? ORDER BY chapter,verse",(ed,bid)):
        audit.require(v == len(chapters[c-1])+1, "Non-contiguous Scripture coordinates")
        chapters[c-1].append(text)
    audit.require([len(ch) for ch in chapters] == counts and bool(counts), "Incomplete Scripture book")
    return chapters


def mysword(db):
    values = {}
    for fb,fc,fv,tb,tc,tv,ec,ev in db.execute("""SELECT from_book,from_chapter,from_verse,to_book,to_chapter,
            to_verse,end_chapter,end_verse FROM cross_reference WHERE kind='mysword' ORDER BY ordinal"""):
        audit.require((tc,tv)==(ec,ev),"MySword callback requires a single target verse")
        key = f"{audit.CODES[fb-1]}.{fc}.{fv}"
        values.setdefault(key,[]).append(f"{audit.CODES[tb-1]}.{tc}.{tv}")
    return values


def treasury(db):
    forward, reverse = defaultdict(dict), defaultdict(dict)
    last = None
    for fb,fc,fv,tb,tc,tv,ec,ev,label,group in db.execute("""SELECT from_book,from_chapter,from_verse,
        to_book,to_chapter,to_verse,end_chapter,end_verse,word_label,group_no
        FROM cross_reference WHERE kind='tsk' ORDER BY from_book,ordinal"""):
        source, target = f"{fc}:{fv}", f"{tb}.{tc}.{tv}"
        if (tc,tv)!=(ec,ev):
            target += f"-{ec}.{ev}"
        groups = forward[fb].setdefault(source,[])
        identity = (fb,fc,fv,group)
        if last != identity:
            groups.append([label,[]])
        audit.require(groups[-1][0] == label, "Treasury group labels disagree")
        groups[-1][1].append(target)
        last = identity
        reverse[tb].setdefault(f"{tc}:{tv}",{}).setdefault(f"{fb}.{fc}.{fv}",None)
    for book in range(1,67):
        forward[book] = {key:[[label," ".join(targets)] for label,targets in groups]
                         for key,groups in forward[book].items()}
        reverse[book] = {key:" ".join(sources) for key,sources in reverse[book].items()}
    return forward, reverse


def strong_find(db):
    data = {key:json.loads(payload) for key,payload in db.execute("SELECT strong_id,payload FROM lexeme")}
    rows = []
    for key, in db.execute("SELECT strong_id FROM strong_find_order ORDER BY ordinal"):
        entry = data[key]
        rows.append([key,entry[0],entry[1],", ".join(w[0] for w in entry[6][:6]),len(entry[7].split())])
    return rows


def web_index(db):
    result = []
    for path,name in db.execute("SELECT asset_path,name FROM dataset WHERE name GLOB 'webster:[0-9]*' ORDER BY CAST(substr(name,9) AS INTEGER)"):
        first = db.execute("SELECT payload FROM dataset_record WHERE asset_path=? AND dataset_name=? ORDER BY ordinal LIMIT 1",(path,name)).fetchone()
        audit.require(first is not None, f"Empty Webster shard {path}")
        result.append(json.loads(first[0])[0].lower())
    return result


def render_asset(db,path,treasury_data=None):
    """Return a generated content asset; read no audit bytes or original JS files."""
    def callback(name,*args):
        return (name + "(" + ",".join(audit.dump(x) for x in args) + ");\n").encode("utf-8")
    if m := re.fullmatch(r"data/bible/(KJV|ADB|BUGNA)/(\d+)\.js",path):
        ed,bid = m[1],int(m[2])
        return callback("BE_BOOK",ed,bid,scripture(db,ed,bid))
    if m := re.fullmatch(r"data/plus/(\d+)\.js",path):
        bid = int(m[1])
        return callback("BE_PLUS",bid,scripture(db,"KJV_PLUS",bid))
    if m := re.fullmatch(r"data/tsk/(\d+)\.js",path):
        bid = int(m[1])
        fwd,back = treasury_data if treasury_data is not None else treasury(db)
        return callback("TSK_BOOK",bid,fwd[bid],back[bid])
    if m := re.fullmatch(r"data/strongs/([GH]\d+|find)\.js",path):
        key = m[1]
        value = strong_find(db) if key == "find" else audit.get_dataset(db,path,"strong:"+key)
        return callback("BE_STRONG",key,value)
    if m := re.fullmatch(r"data/webster/(\d+|index)\.js",path):
        key = m[1]
        value = web_index(db) if key == "index" else audit.get_dataset(db,path,"webster:"+key)
        return callback("BE_WEB",key if key=="index" else int(key),value)
    if re.fullmatch(r"data/[^/]+\.js",path):
        header = db.execute("SELECT comments FROM source_asset WHERE path=?",(path,)).fetchone()[0]
        if path == "data/books.js":
            values = {"BIBLE_BOOKS":books(db)}
        elif path == "data/reading-plan.js":
            values = {"READING_PLAN_52":reading_plan(db)}
        elif path == "data/xrefs.js":
            values = {"MYSWORD_XREFS":mysword(db)}
        else:
            values = {name:audit.get_dataset(db,path,name) for name, in db.execute(
                      "SELECT name FROM dataset WHERE asset_path=? ORDER BY name",(path,))}
        audit.require(bool(values),f"Unknown root dataset {path}")
        top = "// Generated from Foundation of Truth SQLite master. Original provenance comments follow.\n"
        return (top + (header+"\n" if header else "") + "".join(
                f"const {name}={js_value(value)};\n" for name,value in values.items())).encode("utf-8")
    raw = db.execute("SELECT r.content,s.sha256 FROM retained_asset r JOIN source_asset s ON s.id=r.asset_id WHERE s.path=?",(path,)).fetchone()
    audit.require(raw is not None and audit.digest(raw[0]) == raw[1],f"Missing/corrupt retained asset {path}")
    return raw[0]


# App files that only a later schema produces. An export from an older master would leave them out, or overwrite
# newer content (the Gospel chronology) with the older records.
APP_NEEDS = {"data/discipleship.js": 30, "data/gospel-chronology.js": 31, "data/jesus-lessons.js": 39,
             "data/history.js": 59, "data/lessons.js": 59, "data/theology.js": 59, "data/map-study.js": 39,
             "data/related-studies.js": 33, "data/topic-lessons.js": 54, "data/timeline-people.js": 54,
             "data/topic-lessons.tl.js": 54, "data/topic-lessons.ceb.js": 54, "data/timeline-people.tl.js": 54, "data/timeline-people.ceb.js": 54,
             "data/timeline-books.js": 56, "data/timeline-books.tl.js": 56, "data/timeline-books.ceb.js": 56,
             "data/fot-gospel-five-things.js": 34, "data/fot-gospel-three-standards.js": 34,
             "data/survey.js": 35, "data/visuals.js": 59, "data/comparative-studies.js": 44,
             "data/encyclopedia-index.js": 45, "data/encyclopedia-terms.js": 45, "data/encyclopedia-people.js": 45, "data/encyclopedia-places.js": 45,
             "data/print-tracts.js": 47, "data/print-sets.js": 57, "data/tribes.js": 58, "data/tribulation.js": 59,
             "data/bible/KJV/51.js": 48, "ministry/data/course.js": 49,
             "ministry/data/art.en.js": 53, "data/bible/BUGNA/43.js": 52}
# The draft picture library is only in a review tree (fot_static_art.REVIEW).
if (Path(__file__).resolve().parents[1] / "ministry/art/static-compositor.js").is_file():
    APP_NEEDS["ministry/art/data/library.js"] = 53


def require_current(version,root):
    newer = [f"{path} (schema v{need})" for path,need in APP_NEEDS.items() if version < need and (root/path).is_file()]
    audit.require(not newer,f"This master is schema v{version}, older than the app. Exporting it would lose: {', '.join(newer)}. "
                  "Bring it up to date first: python tools/fot_sync_master.py --master <file> --folder <new folder>")


def export(master,dest,root,allow_older=False):
    dest,root = dest.resolve(),root.resolve()
    audit.require(not dest.exists(),f"Export destination already exists: {dest}")
    audit.require(not dest.is_relative_to(root/"data"),"Do not write generated content inside source data/")
    dest.parent.mkdir(parents=True,exist_ok=True)
    stage = Path(tempfile.mkdtemp(prefix=".fot-generated-",dir=dest.parent))
    try:
        with closing(audit.connect_readonly(master)) as db:
            validate(db)
            fwd_back = treasury(db)
            baseline = db.execute("SELECT baseline_commit FROM content_release").fetchone()[0]
            version = db.execute("PRAGMA user_version").fetchone()[0]
            if not allow_older:
                require_current(version,root)
            manifest = {"baseline_commit":baseline,"schema_version":version,"mode":"structured SQL export","assets":[]}
            for path in export_paths(db,version):
                if version >= 23 and path == audit.HYMN_ASSET:
                    # The legacy 12 title records stay in the master as history; the hymn tables are authoritative.
                    from fot_english_hymnal import render as render_hymnal
                    raw = render_hymnal(db)
                else:
                    raw = render_asset(db,path,fwd_back)
                out = audit.safe_asset(stage,path)
                out.parent.mkdir(parents=True,exist_ok=True)
                out.write_bytes(raw)
                manifest["assets"].append({"path":path,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 3:
                from fot_phase8_calendar_sqlite import render as render_calendar
                raw = render_calendar(db)
                path = "data/calendar-lessons.js"
                out = stage / path
                out.parent.mkdir(parents=True,exist_ok=True)
                out.write_bytes(raw)
                manifest["assets"].append({"path":path,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 4:
                from fot_phase9_bc_ad_sqlite import render as render_bc_ad
                raw = render_bc_ad(db)
                path = "data/bc-ad-lessons.js"
                (stage/path).write_bytes(raw)
                manifest["assets"].append({"path":path,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 5:
                from fot_phase10_bible_history_sqlite import render as render_bible_history
                raw = render_bible_history(db)
                path = "data/bible-history-lessons.js"
                (stage/path).write_bytes(raw)
                manifest["assets"].append({"path":path,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 6:
                from fot_phase11_church_history import render as render_church_history
                raw = render_church_history(db)
                path = "data/church-history.js"
                (stage/path).write_bytes(raw)
                manifest["assets"].append({"path":path,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 7:
                from fot_historical_studies import render as render_history
                raw = render_history(db)
                path = "data/historical-studies.js"
                (stage/path).write_bytes(raw)
                manifest["assets"].append({"path":path,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 13:
                from fot_comparative_studies import render as render_comparative
                raw = render_comparative(db)
                path = "data/comparative-studies.js"
                (stage/path).write_bytes(raw)
                manifest["assets"].append({"path":path,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 14:
                from fot_lessons_v14 import render as render_lessons
                for path, raw in render_lessons(db).items():
                    (stage/path).write_bytes(raw)
                    manifest["assets"].append({"path":path,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 26:
                from fot_curriculum import render as render_curriculum, ASSET as curriculum_asset
                raw = render_curriculum(db)
                (stage/curriculum_asset).write_bytes(raw)
                manifest["assets"].append({"path":curriculum_asset,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 27:
                from fot_visuals import render as render_visuals, ASSET as visuals_asset
                raw = render_visuals(db)
                (stage/visuals_asset).write_bytes(raw)
                manifest["assets"].append({"path":visuals_asset,"sha256":audit.digest(raw),"bytes":len(raw)})
                for asset_path, content in db.execute("SELECT path,content FROM map_geometry ORDER BY path"):
                    raw = content.encode("utf-8")
                    (stage/asset_path).write_bytes(raw)
                    manifest["assets"].append({"path":asset_path,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 28:
                from fot_map_study import render as render_map_study
                for asset_path, raw in render_map_study(db.execute("SELECT kind,id,ordinal,payload FROM map_study").fetchall()).items():
                    (stage/asset_path).write_bytes(raw)
                    manifest["assets"].append({"path":asset_path,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 30:
                from fot_discipleship import render as render_discipleship, ASSET as discipleship_asset
                raw = render_discipleship(db)
                (stage/discipleship_asset).write_bytes(raw)
                manifest["assets"].append({"path":discipleship_asset,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 32:
                from fot_jesus import render as render_jesus, ASSET as jesus_asset
                raw = render_jesus(db)
                (stage/jesus_asset).write_bytes(raw)
                manifest["assets"].append({"path":jesus_asset,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 33:
                from fot_study import render as render_study, ASSET as study_asset
                raw = render_study(db)
                (stage/study_asset).write_bytes(raw)
                manifest["assets"].append({"path":study_asset,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 38:
                from fot_prayer import render as render_topic_lessons, ASSET as topic_asset
                raw = render_topic_lessons(db)
                (stage/topic_asset).write_bytes(raw)
                manifest["assets"].append({"path":topic_asset,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 45:
                from fot_encyclopedia import render as render_encyclopedia
                for asset_path, raw in render_encyclopedia(db).items():
                    (stage/asset_path).write_bytes(raw)
                    manifest["assets"].append({"path":asset_path,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 46:
                from fot_print import render as render_print, ASSET as print_asset
                raw = render_print(db)
                (stage/print_asset).write_bytes(raw)
                manifest["assets"].append({"path":print_asset,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 58:
                from fot_tribes import render as render_tribes, ASSET as tribes_asset
                raw = render_tribes(db)
                (stage/tribes_asset).write_bytes(raw)
                manifest["assets"].append({"path":tribes_asset,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 59:
                from fot_tribulation import render as render_tribulation, ASSET as tribulation_asset
                raw = render_tribulation(db)
                (stage/tribulation_asset).write_bytes(raw)
                manifest["assets"].append({"path":tribulation_asset,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 57:
                from fot_print_sets import render as render_print_sets, ASSET as print_sets_asset
                raw = render_print_sets(db)
                (stage/print_sets_asset).write_bytes(raw)
                manifest["assets"].append({"path":print_sets_asset,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 49:
                from fot_children import render as render_children
                for asset_path, raw in render_children(db).items():
                    (stage/asset_path).parent.mkdir(parents=True,exist_ok=True)
                    (stage/asset_path).write_bytes(raw)
                    manifest["assets"].append({"path":asset_path,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 54:
                from fot_timeline_people import render as render_timeline_people, ASSET as people_asset
                raw = render_timeline_people(db)
                (stage/people_asset).write_bytes(raw)
                manifest["assets"].append({"path":people_asset,"sha256":audit.digest(raw),"bytes":len(raw)})
                from fot_translations import render as render_translations
                for asset_path, raw in render_translations(db).items():
                    (stage/asset_path).write_bytes(raw)
                    manifest["assets"].append({"path":asset_path,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 56:
                from fot_timeline_books import render as render_timeline_books
                for asset_path, raw in render_timeline_books(db).items():
                    (stage/asset_path).write_bytes(raw)
                    manifest["assets"].append({"path":asset_path,"sha256":audit.digest(raw),"bytes":len(raw)})
            if version >= 60:
                from fot_lesson_editor import render_words
                for asset_path, raw in render_words(db).items():
                    (stage/asset_path).write_bytes(raw)
                    manifest["assets"].append({"path":asset_path,"sha256":audit.digest(raw),"bytes":len(raw)})
            (stage/"fot-content-manifest.json").write_text(audit.dump(manifest)+"\n",encoding="utf-8")
        if version >= 50:
            from fot_static_art import copy_art
            with closing(audit.connect_readonly(master)) as art_db:
                copy_art(art_db, root, stage)
        # Copy only the tracked browser shell/verification scripts, never the DB,
        # audit assets, private sources, node_modules or untracked user files.
        for path in audit.git(root,"ls-files","-z","--","index.html","fot-live.html","hymnal-review.html","media-review.html","protected-hymnal-setup.html","sw.js","manifest.webmanifest","icon.svg",".nojekyll","css","js","ministry/view.js","ministry/home.js","ministry/icons.js","ministry/games.js","ministry/games-more.js","ministry/scenes.js","ministry/stage.js","ministry/classroom.js","ministry/ministry.css","ministry/ui.en.js","ministry/ui.tl.js","ministry/ui.ceb.js","ministry/guide.en.js","ministry/guide.tl.js","ministry/guide.ceb.js","ministry/art","ministry/pack.js","ministry/pack.json","tests","PLAN.md").decode("utf-8").split("\0"):
            if not path:
                continue
            src,out = root/path,stage/path
            audit.require(src.resolve().is_relative_to(root) and not src.is_symlink(),f"Unsafe shell asset: {path}")
            out.parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(src,out)
        # This index is derived from the master, never copied from an independent
        # authoring catalog. It is outside the historical data-asset inventory.
        with closing(audit.connect_readonly(master)) as db:
            out = stage / dictionary.INDEX_PATH
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_bytes(dictionary.render(db))
        audit.require((stage/"index.html").exists(),"Missing browser shell")
        audit.require(not dest.exists(),f"Destination appeared: {dest}")
        stage.rename(dest)
    finally:
        if stage.exists():
            shutil.rmtree(stage)
    print(f"Generated review app: {dest}")


def verify_generated(candidate,generated):
    generated = generated.resolve()
    with closing(audit.connect_readonly(candidate)) as src:
        audit.validate(src)
        paths = source_paths(src)
        actual = sorted(p.relative_to(generated).as_posix() for p in (generated/"data").rglob("*") if p.is_file())
        audit.require(paths == actual,"Generated asset inventory mismatch")
        decoded = audit.extract_roots(generated,paths)
        roots = decoded["datasets"]
        canonical = audit.get_dataset(src,"data/books.js","BIBLE_BOOKS")
        for path in paths:
            raw = audit.safe_asset(generated,path).read_bytes()
            if path in roots:
                expected = {name for name, in src.execute("SELECT name FROM dataset WHERE asset_path=?",(path,))}
                audit.require(set(roots[path])==expected,f"Root declaration inventory mismatch: {path}")
            if path.endswith(".js"):
                audit.project(src,path,raw.decode("utf-8"),roots,canonical,verify=True)
                if path in roots:
                    original = src.execute("SELECT content FROM source_asset WHERE path=?",(path,)).fetchone()[0]
                    audit.require(all(line in raw.decode("utf-8") for line in comments(original).splitlines()),f"Provenance comment lost: {path}")
            else:
                audit.require(audit.digest(raw)==src.execute("SELECT sha256 FROM source_asset WHERE path=?",(path,)).fetchone()[0],
                              f"Notice changed: {path}")
        # Prove all original labels and coordinates, not only the plan display.
        plan = roots["data/reading-plan.js"]["READING_PLAN_52"]
        audit.require(src.execute("SELECT * FROM reading_assignment ORDER BY week,weekday").fetchall()
                      == audit.reading_rows(plan,decoded["aliases"],canonical),"Reading schedule changed")
        audit.require((generated/dictionary.INDEX_PATH).read_bytes() == dictionary.render(src),
                      "Derived dictionary search index differs from canonical records")
    print(f"All {len(paths)} generated assets match the audit's decoded content and source credits.")


def safe_generated_asset(root, path):
    """Audit inputs stay data/db-only; new ministry outputs get a narrow guard."""
    if path.startswith('ministry/'):
        audit.require(re.fullmatch(r'ministry/(?:data|art/data)/[A-Za-z0-9_.-]+\.js',path),f'Unsafe generated asset path: {path}')
        out=root/path
        audit.require(out.resolve().is_relative_to(root.resolve()) and not out.is_symlink(),f'Unsafe generated asset: {path}')
        return out
    return audit.safe_asset(root,path)


def verify_master_generated(database, generated):
    """Verify the current SQL master, including additive phase exports, byte for byte."""
    generated = generated.resolve()
    with closing(audit.connect_readonly(database)) as db:
        validate(db, baseline=True)
        expected = {}
        treasury_data = treasury(db)
        version = db.execute("PRAGMA user_version").fetchone()[0]
        for path in export_paths(db,version):
            if version >= 23 and path == audit.HYMN_ASSET:
                from fot_english_hymnal import render as render_hymnal
                expected[path] = render_hymnal(db)
            else:
                expected[path] = render_asset(db,path,treasury_data)
        for minimum, path, module in (
            (3,"data/calendar-lessons.js","fot_phase8_calendar_sqlite"),
            (4,"data/bc-ad-lessons.js","fot_phase9_bc_ad_sqlite"),
            (5,"data/bible-history-lessons.js","fot_phase10_bible_history_sqlite"),
            (6,"data/church-history.js","fot_phase11_church_history"),
            (7,"data/historical-studies.js","fot_historical_studies"),
            (13,"data/comparative-studies.js","fot_comparative_studies"),
        ):
            if version >= minimum:
                import importlib
                expected[path] = importlib.import_module(module).render(db)
        if version >= 14:
            from fot_lessons_v14 import render as render_lessons
            expected.update(render_lessons(db))
        if version >= 26:
            from fot_curriculum import render as render_curriculum, ASSET as curriculum_asset
            expected[curriculum_asset] = render_curriculum(db)
        if version >= 27:
            from fot_visuals import render as render_visuals, ASSET as visuals_asset
            expected[visuals_asset] = render_visuals(db)
            for path,content in db.execute("SELECT path,content FROM map_geometry ORDER BY path"):
                expected[path] = content.encode('utf-8')
        if version >= 28:
            from fot_map_study import render as render_map_study
            expected.update(render_map_study(db.execute("SELECT kind,id,ordinal,payload FROM map_study").fetchall()))
        if version >= 30:
            from fot_discipleship import render as render_discipleship, ASSET as discipleship_asset
            expected[discipleship_asset] = render_discipleship(db)
        if version >= 32:
            from fot_jesus import render as render_jesus, ASSET as jesus_asset
            expected[jesus_asset] = render_jesus(db)
        if version >= 33:
            from fot_study import render as render_study, ASSET as study_asset
            expected[study_asset] = render_study(db)
        if version >= 38:
            from fot_prayer import render as render_topic_lessons, ASSET as topic_asset
            expected[topic_asset] = render_topic_lessons(db)
        if version >= 45:
            from fot_encyclopedia import render as render_encyclopedia
            expected.update(render_encyclopedia(db))
        if version >= 46:
            from fot_print import render as render_print, ASSET as print_asset
            expected[print_asset] = render_print(db)
        if version >= 58:
            from fot_tribes import render as render_tribes, ASSET as tribes_asset
            expected[tribes_asset] = render_tribes(db)
        if version >= 59:
            from fot_tribulation import render as render_tribulation, ASSET as tribulation_asset
            expected[tribulation_asset] = render_tribulation(db)
        if version >= 57:
            from fot_print_sets import render as render_print_sets, ASSET as print_sets_asset
            expected[print_sets_asset] = render_print_sets(db)
        if version >= 49:
            from fot_children import render as render_children
            expected.update(render_children(db))
        if version >= 54:
            from fot_timeline_people import render as render_timeline_people, ASSET as people_asset
            expected[people_asset] = render_timeline_people(db)
            from fot_translations import render as render_translations
            expected.update(render_translations(db))
        if version >= 56:
            from fot_timeline_books import render as render_timeline_books
            expected.update(render_timeline_books(db))
        assets = [{"path":path,"sha256":audit.digest(raw),"bytes":len(raw)} for path,raw in expected.items()]
        roots = ['data', 'ministry/data', 'ministry/art/data']
        actual = sorted(p.relative_to(generated).as_posix() for folder in roots for p in (generated/folder).rglob('*') if p.is_file())
        if version >= 50:
            from fot_static_art import verify_art
            verify_art(db, generated)
        audit.require(actual == sorted(expected),f"Generated asset inventory mismatch: extra={sorted(set(actual)-set(expected))}, missing={sorted(set(expected)-set(actual))}")
        audit.require((generated/dictionary.INDEX_PATH).read_bytes() == dictionary.render(db),
                      "Derived dictionary search index differs from master")
        for path, raw in expected.items():
            audit.require(safe_generated_asset(generated,path).read_bytes() == raw, f"Generated content differs from master: {path}")
        manifest = json.loads((generated/"fot-content-manifest.json").read_text(encoding="utf-8"))
        audit.require(manifest == {
            "baseline_commit":db.execute("SELECT baseline_commit FROM content_release").fetchone()[0],
            "schema_version":version,"mode":"structured SQL export","assets":assets
        }, "Generated manifest differs from master")
    print(f"All {len(expected)+1} generated assets match the validated SQLite master byte for byte.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command",required=True)
    m = sub.add_parser("migrate")
    m.add_argument("--candidate",type=Path,required=True)
    m.add_argument("--output",type=Path,required=True)
    e = sub.add_parser("export")
    e.add_argument("--database",type=Path,required=True)
    e.add_argument("--output",type=Path,required=True)
    e.add_argument("--root",type=Path,default=HERE.parent)
    e.add_argument("--allow-older",action="store_true",help="rehearsal only: export a master older than the app")
    v = sub.add_parser("verify")
    authority = v.add_mutually_exclusive_group(required=True)
    authority.add_argument("--candidate",type=Path)
    authority.add_argument("--database",type=Path)
    v.add_argument("--generated",type=Path,required=True)
    args=parser.parse_args()
    if args.command=="migrate":
        migrate(args.candidate,args.output)
    elif args.command=="export":
        export(args.database,args.output,args.root,args.allow_older)
    else:
        if args.database:
            verify_master_generated(args.database,args.generated)
        else:
            verify_generated(args.candidate,args.generated)


if __name__=="__main__":
    main()

