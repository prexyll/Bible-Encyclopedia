"""Build the encyclopedia database and the browser data files.

  python tools/build-data.py path/to/bible.sqlite

Sources you can edit:
  db/history.csv      events (opens in Excel)
  db/prophecies.txt   prophecies, step by step
Bible text: Bible Doodle Studio scripture/bible.sqlite (KJV, ADB 1905, BUGNA 1917; public domain).

Output:
  db/encyclopedia.sqlite   everything in one database
  data/*.js                the same data for the web app. Each Bible book is one small
                           script, so the app also works by double-clicking index.html
                           (browsers block fetch() on file://, but allow script tags).

The build stops if a Bible reference does not exist or an event has no source.
"""
import csv
import json
import pathlib
import re
import sqlite3
import sys

root = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root / "tools"))
import fot_curriculum
db = sqlite3.connect(f"file:{pathlib.Path(sys.argv[1]).resolve().as_posix()}?mode=ro", uri=True)
meta = json.loads(db.execute("select json from metadata").fetchone()[0])


def dump(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8", newline="\n")


# ---------- Bible text ----------
# Typing errors in the source database, checked against other public-domain KJV copies (owner, 2026-12-28).
CORRECTIONS = {("KJV", 51, 3, v): lambda t: t.replace("what soever", "whatsoever") for v in (17, 23)}
# The source database has the words of Cebuano John 6:9 run together; only the spaces are added (2026-12-28).
CORRECTIONS[("BUGNA", 43, 6, 9)] = lambda t: t.replace("Mayusadinhikabatangalalakenga", "May usa dinhi ka bata nga lalake nga")
# Eleven KJV verses with one word in two pieces, checked against five digital copies (owner, 2026-12-29). Isaiah 38:18 stays.
for split, places in {"can not": [(44, 4, 16), (44, 4, 20), (44, 5, 39), (54, 5, 25), (55, 2, 13), (58, 9, 5)],
                      "here unto": [(54, 2, 7), (54, 6, 12), (55, 1, 11)], "here in": [(55, 2, 9), (58, 6, 17)]}.items():
    for place in places:
        CORRECTIONS[("KJV", *place)] = lambda t, split=split: t.replace(split, split.replace(" ", ""), 1)
for ed in ("KJV", "ADB", "BUGNA"):
    for book in meta["books"]:
        chapters = [[""] * n for n in book["counts"]]
        for c, v, t in db.execute("select chapter,verse,text from verse where edition=? and book=?", (ed, book["id"])):
            chapters[c - 1][v - 1] = CORRECTIONS.get((ed, book["id"], c, v), lambda x: x)(t)
        write(root / "data/bible" / ed / f"{book['id']}.js", f'BE_BOOK("{ed}",{book["id"]},{dump(chapters)});\n')
write(root / "data/books.js", "const BIBLE_BOOKS=" + dump([{k: b[k] for k in ("id", "KJV", "ADB", "BUGNA", "counts")} for b in meta["books"]]) + ";\n")

# ---------- history + prophecy ----------
names = {b["KJV"]: b for b in meta["books"]}


def check_refs(text, where):
    """Return [(book, chapter, from, to)]; stop on any verse that does not exist."""
    out = []
    for ref in filter(None, (r.strip() for r in text.split(";"))):
        m = re.fullmatch(r"(.+?) (\d+):(\d+)(?:-(\d+))?", ref)
        if not m or m[1] not in names:
            raise SystemExit(f"{where}: cannot read reference '{ref}'")
        b, c, v1 = names[m[1]], int(m[2]), int(m[3])
        v2 = int(m[4] or v1)
        if not (c <= len(b["counts"]) and 1 <= v1 <= v2 <= b["counts"][c - 1]):
            raise SystemExit(f"{where}: verse does not exist '{ref}'")
        out.append((b["id"], c, v1, v2))
    return out


def need(ok, message):
    if not ok:
        raise SystemExit(message)


def build_lessons(source="db/lessons.txt", first=1):
    """db/lessons.txt -> data/lessons.js, db/curriculum.txt -> data/curriculum-lessons.js. Numbers follow file order."""
    topics, rows, cur, pt, topic = {}, [], None, None, None
    for i, raw in enumerate((root / source).read_text(encoding="utf-8").splitlines(), 1):
        line, where = raw.strip(), f"{source} line {i}"
        if not line or line.startswith("# ") and not topics:
            continue
        if line.startswith("== "):
            key, name = (x.strip() for x in line[3:].split("|"))
            topics[key], topic = name, key
        elif line.startswith("# "):
            cur = [len(rows) + first, line[2:].strip(), topic, 0, 0, [], [], "", []]
            rows.append(cur); pt = None
        elif line.startswith("- "):
            head, _, refs = line[2:].partition("|")
            refs = [r.strip() for r in refs.split(";") if r.strip()]
            check_refs("; ".join(re.sub(r"^Psalm ", "Psalms ", r) for r in refs), where)
            pt = [head.strip(), "", refs, []]; cur[8].append(pt)
        elif line.startswith("|"):
            need(pt is not None, f"{where}: a table must be inside a point")
            pt[3].append([c.strip() for c in line.strip("|").split("|")])
        else:
            need(cur is not None, f"{where}: text before the first lesson")
            if pt is None: cur[7] = (cur[7] + " " + line).strip()
            else: pt[1] = (pt[1] + " " + line).strip()
    for r in rows:
        need(r[7] and r[8], f"lesson {r[0]} {r[1]}: needs an opening and at least one point")
        refs = list(dict.fromkeys(x for p in r[8] for x in p[2]))
        r[3], r[6] = len(refs), refs
        r[5] = list(dict.fromkeys(re.fullmatch(r"(.+?) \d+:.*", x)[1] for x in refs))
    titles = [r[1] for r in rows]
    need(len(set(titles)) == len(titles), "two lessons have the same title")
    if first > 1:
        (root / fot_curriculum.ASSET).write_bytes(fot_curriculum.render_js(topics, rows))
        print(f"curriculum      {len(rows)}")
        return
    by = {}
    for r in rows:
        for x in r[6]:
            b = re.fullmatch(r"(.+?) \d+:.*", x)[1]
            by.setdefault(b, {}).setdefault(r[0], [r[0], r[1], 0])[2] += 1
    book = {b: sorted(v.values(), key=lambda x: -x[2]) for b, v in by.items()}
    write(root / "data/lessons.js", "// Made by tools/build-data.py from db/lessons.txt. Edit that file, not this one.\n"
          "// [number, title, topic, verse count, 0, books, all verses, opening, [[point, text, verses, table rows]]]\n"
          f"const LESSON_TOPICS={dump(topics)};\nconst LESSONS={dump(rows)};\nconst BOOKLESSONS={dump(book)};\n")
    print(f"lessons         {len(rows)}")


def strongs_dict():
    d = {}
    for f in (root / "data/strongs").glob("*.js"):
        m = re.fullmatch(r"([GH])\d+\.js", f.name)
        if not m: continue
        t = f.read_text(encoding="utf-8"); obj = json.loads(t[t.index("{"):t.rindex("}") + 1])
        for n, v in obj.items(): d[m[1] + n] = v
    return d


def plus_has(num, ref):
    """True when the KJV+ text of ref (one verse or a short range) carries Strong's number num."""
    (b, c, v1, v2), = check_refs(re.sub(r"^Psalm ", "Psalms ", ref), "word " + num)
    t = (root / "data/plus" / f"{b}.js").read_text(encoding="utf-8")
    ch = json.loads(t[t.index("["):t.rindex("]") + 1])[c - 1]
    want = "{" + num[1:] + "}"
    return (num[0] == "H") == (b <= 39) and any(want in ch[v - 1] or "{" + num[1:].lstrip("0") + "}" in ch[v - 1] for v in range(v1, v2 + 1))


def build_theology():
    """db/theology.txt + db/theology-list.txt -> data/theology.js. Every part is checked."""
    cats, title, cat = [], {}, None
    for line in (root / "db/theology-list.txt").read_text(encoding="utf-8").splitlines():
        if line.startswith("== "): cat = line[3:].strip(); cats.append([cat, 0, 0])
        elif re.match(r"\d+\. ", line):
            n, t = line.split(". ", 1); n = int(n); title[n] = (t.strip(), len(cats) - 1)
            cats[-1][1] = cats[-1][1] or n; cats[-1][2] = n
    need(sorted(title) == list(range(1, len(title) + 1)), "theology-list: numbers must run 1, 2, 3 ...")
    S, rows, cur, last = strongs_dict(), [], None, None
    def refs(text, where):
        r = [x.strip() for x in text.split(";") if x.strip()]
        check_refs("; ".join(re.sub(r"^Psalm ", "Psalms ", x) for x in r), where); return r
    path = root / "db/theology.txt"
    for i, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        line, where = raw.strip(), f"db/theology.txt line {i}"
        if not line or line.startswith("# "): continue
        m = re.fullmatch(r"## (\d+) (.+)", line)
        if m:
            n = int(m[1]); need(n in title and title[n][0] == m[2].strip(), f"{where}: '{m[2]}' is not number {n} in theology-list.txt")
            cur = {"n": n, "t": m[2].strip(), "c": title[n][1], "def": "", "main": [], "w": [], "ot": [], "nt": [], "p": [], "ex": "", "x": [], "app": "", "end": "", "see": [], "les": []}
            rows.append(cur); last = None; continue
        need(cur is not None, f"{where}: text before the first lesson")
        m = re.fullmatch(r"\[([FIA])\] (.+?)(?: \| (.+))?", line)
        if m:
            last = [m[1], m[2].strip(), "", refs(m[3] or "", where)]; cur["p"].append(last); continue
        key, sep, val = line.partition(": ")
        if sep and key in ("def", "main", "word", "ot", "nt", "ex", "wrong", "fix", "apply", "end", "see", "lessons"):
            val = val.strip()
            if key == "word":
                num, ref, note = (x.strip() for x in (val.split("|") + ["", ""])[:3])
                need(num in S, f"{where}: {num} is not in the Strong's dictionary")
                need(plus_has(num, ref), f"{where}: {num} is not used in {ref} (KJV+ text)")
                e = S[num]; cur["w"].append([num, ref, note, e[0], e[1], e[3], e[4]]); last = None
            elif key in ("main", "ot", "nt"): cur[key] += refs(val, where); last = None
            elif key == "wrong":
                txt, _, r = val.partition("|"); last = [txt.strip(), "", refs(r, where)]; cur["x"].append(last)
            elif key == "fix": need(cur["x"], f"{where}: fix: needs a wrong: before it"); cur["x"][-1][1] = val; last = cur["x"][-1]
            elif key == "see": cur["see"] = [int(x) for x in re.findall(r"\d+", val)]; last = None
            elif key == "lessons": cur["les"] = [x.strip() for x in val.split(";") if x.strip()]; last = None
            else: k = {"apply": "app"}.get(key, key); cur[k] = val; last = k
        else:
            # a line that continues the field or point above
            if isinstance(last, list) and len(last) == 4: last[2] = (last[2] + " " + line).strip()
            elif isinstance(last, list): last[1] = (last[1] + " " + line).strip()
            elif isinstance(last, str): cur[last] = (cur[last] + " " + line).strip()
            else: raise SystemExit(f"{where}: cannot tell what this line belongs to")
    nums = [r["n"] for r in rows]
    need(len(set(nums)) == len(nums), "db/theology.txt: a lesson number is used twice")
    t = (root / "data/lessons.js").read_text(encoding="utf-8"); lessons = {x[1]: x[0] for x in json.JSONDecoder().raw_decode(t, t.index("const LESSONS=") + 14)[0]}
    for r in rows:
        w = f"theology {r['n']} {r['t']}"
        for k in ("def", "main", "ot", "nt", "app", "end"): need(r[k], f"{w}: missing {k}")
        need({p[0] for p in r["p"]} == set("FIA"), f"{w}: needs [F], [I] and [A] points")
        need(all(p[2] and p[3] for p in r["p"]), f"{w}: every point needs text and verses")
        for p in r["p"]: need(len(p[2]) >= 60, f"{w}: point '{p[1]}' needs a fuller explanation (60+ letters)")
        for x in r["x"]: need(len(x[1]) >= 45, f"{w}: the fix for '{x[0][:40]}' needs a fuller answer (45+ letters)")
        for k in ("ex", "app", "end"): need(len(r[k]) >= 70, f"{w}: {k} needs more (70+ letters)")
        need(r["x"] and all(x[0] and x[1] for x in r["x"]), f"{w}: needs wrong: and fix: pairs")
        need(r["see"], f"{w}: needs see: links")
        for s in r["see"]: need(s in title and s != r["n"], f"{w}: see {s} is not in theology-list.txt")
        for s in r["les"]: need(s in lessons, f"{w}: no lesson titled '{s}' in db/lessons.txt")
        r["les"] = [lessons[s] for s in r["les"]]
        r["p"].sort(key=lambda p: "FIA".index(p[0]))
    rows.sort(key=lambda r: r["n"])
    done = [sum(1 for r in rows if r["c"] == i) for i in range(len(cats))]
    write(root / "data/theology.js", "// Made by tools/build-data.py from db/theology.txt. Edit that file, not this one.\n"
          f"const THEO_CATS={dump([[c[0], c[1], c[2], d] for c, d in zip(cats, done)])};\nconst THEOLOGY={dump(rows)};\n")
    print(f"theology        {len(rows)} of {len(title)}")
    ahead = sorted({s for r in rows for s in r["see"]} - set(nums))
    if ahead: print(f"  links to lessons not written yet: {ahead}")


build_lessons()
build_lessons("db/curriculum.txt", fot_curriculum.FIRST)
build_theology()


prophecies, cur = [], None
for n, line in enumerate((root / "db/prophecies.txt").read_text(encoding="utf-8").splitlines(), 1):
    line, where = line.strip(), f"db/prophecies.txt line {n}"
    if not line or line.startswith("#"):
        continue
    if line.startswith("@"):
        pid, group, status, given, done, lessons = (x.strip() for x in line[1:].split("|"))
        need(status in ("fulfilled", "partly", "future", "type"), f"{where}: unknown status")
        cur = dict(id=pid, group=group, status=status, given=int(given), done=int(done) if done else None,
                   lessons=[int(x) for x in lessons.split(",") if x], steps=[])
        prophecies.append(cur)
    elif line.startswith("- "):
        title, refs, text, when, link = (p.strip() for p in line[2:].split("|"))
        check_refs(refs, where)
        cur["steps"].append(dict(t=title, r=refs, x=text, w=when, link=link, where=where))
    else:
        key, value = line.split(":", 1)
        need(key in ("en", "tl", "ceb", "sum", "view", "src", "key"), f"{where}: unknown line")
        cur[key] = value.strip()
        if key == "key":
            k = [x.strip() for x in value.split("|")]
            need(len(k) == 2, f"{where}: key needs two verses: given | fulfilled")
            for r in k: check_refs(r, where)
            cur["key"] = k
ids = {p["id"] for p in prophecies}
need(len(ids) == len(prophecies), "duplicate prophecy id")

with open(root / "db/history.csv", encoding="utf-8-sig", newline="") as f:
    events = list(csv.DictReader(f))
for e in events:
    where = f"db/history.csv '{e['id']}'"
    check_refs(e["refs"], where)
    need(e["certainty"] in ("exact", "about", "disputed"), f"{where}: certainty")
    need(e["layer"] in ("bible", "jewish", "church", "father", "martyr", "canon", "world"), f"{where}: layer")
    need(e["source"], f"{where}: no source, no claim")
    need(not e["prophecy"] or e["prophecy"] in ids, f"{where}: unknown prophecy")
    e["year"], e["end_year"] = int(e["year"]), int(e["end_year"]) if e["end_year"] else None
    need(e["year"] != 0, f"{where}: there is no year 0")

# Each prophecy step points to where it happens on the timeline: a real event, a year, or a future part (no date set).
FUTURE, KINDS, byid = "RTAKE", ("given", "fulfil", "part", "shadow", "age", "lesson", "possible", "past"), {e["id"]: e for e in events}
for p in prophecies:
    for s in p["steps"]:
        where, at = s.pop("where"), []
        for one in filter(None, (x.strip() for x in s.pop("link").split(";"))):
            w = one.split()
            need(len(w) in (2, 3) and w[1] in KINDS, f"{where}: cannot read link '{one}'")
            if w[0] == "=":
                need(len(w) == 3 and w[2] in byid, f"{where}: unknown event in '{one}'")
                ev = byid[w[2]]; at.append(dict(y=ev["year"], c=ev["certainty"], k=w[1], e=w[2]))
            elif w[0] in FUTURE:
                need(len(w) == 2, f"{where}: a future part has no event yet '{one}'")
                at.append(dict(f=FUTURE.index(w[0]), k=w[1]))
            elif w[0] == "-":
                at.append(dict(k=w[1]))
            else:
                y, _, c = w[0].partition(":")
                need(re.fullmatch(r"-?\d+", y) and int(y) != 0 and c in ("exact", "about", "disputed"), f"{where}: cannot read year in '{one}'")
                at.append(dict(y=int(y), c=c, k=w[1], **({"e": w[2]} if len(w) == 3 else {})))
                need(len(w) == 2 or w[2] in byid, f"{where}: unknown event in '{one}'")
            need(at[-1]["k"] != "lesson" or "y" not in at[-1] and "f" not in at[-1], f"{where}: a lesson has no timeline point")
        need(at, f"{where}: every step needs a timeline link")
        s["at"] = at

# A list of every prophecy link, for the owner to check (rebuilt each time).
def say(a):
    when = ("Rapture", "Tribulation", "Second Coming", "Kingdom", "Eternity")[a["f"]] + ", no date" if "f" in a else (f"{-a['y']} BC" if a["y"] < 0 else f"AD {a['y']}") + f" ({a['c']})" if "y" in a else "no date"
    return f"{a['k']}: {when}" + (f" = {byid[a['e']]['title']}" if a.get("e") else "")
lines = ["# Prophecy links on the timeline", "", "Built by tools/build-data.py from db/prophecies.txt. Check each line; change the last column in db/prophecies.txt.", ""]
for p in prophecies:
    lines += [f"## {p['en']}", "", f"Line ends: given at **{p['key'][0]}**, fulfilled at **{p['key'][1]}**", "", "| # | Step | Verses | Timeline link |", "|---|---|---|---|"]
    lines += [f"| {i} | {s['t']} | {s['r']} | {'; '.join(say(a) for a in s['at'])} |" for i, s in enumerate(p["steps"], 1)] + [""]
(root / "PROPHECY_LINKS.md").write_text("\n".join(lines), encoding="utf-8")

write(root / "data/history.js",
      "// Built from db/ by tools/build-data.py. Do not edit here.\n"
      f"const HISTORY={dump(events)};\nconst PROPHECIES={dump(prophecies)};\n")

# ---------- one SQLite database with everything ----------
target = root / "db/encyclopedia.sqlite"
target.unlink(missing_ok=True)
out = sqlite3.connect(target)
out.executescript("""
create table bible_edition(id text primary key,title text,lang text,year int,license text);
create table book(id integer primary key,name_en text,name_tl text,name_ceb text);
create table verse(edition text,book int,chapter int,verse int,text text,primary key(edition,book,chapter,verse)) without rowid;
create table event(id text primary key,year int,end_year int,certainty text,layer text,title text,text text,source text,prophecy text);
create table event_verse(event text,book int,chapter int,verse_from int,verse_to int);
create table person(id integer primary key,name text unique);
create table place(id integer primary key,name text unique);
create table event_person(event text,person int);
create table event_place(event text,place int);
create table prophecy(id text primary key,grp text,status text,year_given int,year_fulfilled int,
  title_en text,title_tl text,title_ceb text,summary text,other_views text,book_source text);
create table prophecy_step(prophecy text,step int,title text,text text,fulfilment text,primary key(prophecy,step));
create table prophecy_link(prophecy text,step int,kind text,year int,certainty text,future text,event text);
create table prophecy_verse(prophecy text,step int,book int,chapter int,verse_from int,verse_to int);
create table prophecy_lesson(prophecy text,lesson int);
create table lesson(id integer primary key,number int,title text,topic text,verse_refs int,words int);
create table strongs(id text primary key,word text,translit text,pronounce text,meaning text);
create table cross_ref(from_ref text,to_ref text);
""")
out.executemany("insert into bible_edition values(?,?,?,?,?)", [(e["id"], e["title"], e["lang"], e["year"], e["license"]) for e in meta["editions"]])
out.executemany("insert into book values(?,?,?,?)", [(b["id"], b["KJV"], b["ADB"], b["BUGNA"]) for b in meta["books"]])
out.executemany("insert into verse values(?,?,?,?,?)", db.execute("select edition,book,chapter,verse,text from verse"))
for e in events:
    out.execute("insert into event values(?,?,?,?,?,?,?,?,?)",
                [e[k] or None for k in ("id", "year", "end_year", "certainty", "layer", "title", "text", "source", "prophecy")])
    out.executemany("insert into event_verse values(?,?,?,?,?)", [(e["id"], *r) for r in check_refs(e["refs"], e["id"])])
    for kind, col in (("person", "people"), ("place", "place")):
        for name in filter(None, (x.strip() for x in e[col].split(","))):
            out.execute(f"insert or ignore into {kind}(name) values(?)", (name,))
            out.execute(f"insert into event_{kind} select ?,id from {kind} where name=?", (e["id"], name))
for p in prophecies:
    out.execute("insert into prophecy values(?,?,?,?,?,?,?,?,?,?,?)",
                [p.get(k) for k in ("id", "group", "status", "given", "done", "en", "tl", "ceb", "sum", "view", "src")])
    out.executemany("insert into prophecy_lesson values(?,?)", [(p["id"], n) for n in p["lessons"]])
    for i, s in enumerate(p["steps"], 1):
        out.execute("insert into prophecy_step values(?,?,?,?,?)", (p["id"], i, s["t"], s["x"], s["w"]))
        out.executemany("insert into prophecy_link values(?,?,?,?,?,?,?)", [(p["id"], i, a["k"], a.get("y"), a.get("c"), "RTAKE"[a["f"]] if "f" in a else None, a.get("e")) for a in s["at"]])
        out.executemany("insert into prophecy_verse values(?,?,?,?,?,?)", [(p["id"], i, *r) for r in check_refs(s["r"], p["id"])])


def js_const(file, name):
    text = (root / "data" / file).read_text(encoding="utf-8")
    start = f"const {name}="
    return json.JSONDecoder().raw_decode(text, text.index(start) + len(start))[0]


out.executemany("insert into lesson(number,title,topic,verse_refs,words) values(?,?,?,?,?)", [x[:5] for x in js_const("lessons.js", "LESSONS")])
out.executemany("insert into strongs values(?,?,?,?,?)", js_const("strongs.js", "STRONGS"))
out.executemany("insert into cross_ref values(?,?)", [(a, b) for a, bs in js_const("xrefs.js", "MYSWORD_XREFS").items() for b in bs])
out.executescript("create index cross_from on cross_ref(from_ref); create index event_year on event(year);")
out.commit()
for t in ("verse", "event", "person", "place", "prophecy", "prophecy_step", "prophecy_link", "prophecy_verse", "cross_ref", "lesson", "strongs"):
    print(f"{t:15}", out.execute(f"select count(*) from {t}").fetchone()[0])
out.close()
