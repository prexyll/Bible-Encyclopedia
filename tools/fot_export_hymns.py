"""Export rights-reviewed FOT hymn metadata from schema-v3 SQLite as classic JS.

Never exports unreviewed lyrics. No runtime SQLite or fetch required.
"""
import argparse
import json
from pathlib import Path
import sqlite3
from contextlib import closing

def export(db_path: Path, output: Path):
    if not db_path.is_file() or output.exists():
        raise ValueError("Database missing or export destination already exists")
    with closing(sqlite3.connect(f"file:{db_path.resolve().as_posix()}?mode=ro",uri=True)) as db:
        if db.execute("PRAGMA user_version").fetchone()[0] != 3:
            raise ValueError("Expected FOT schema v3")
        records=[]
        for language,number,title,author,composer,source,rights,permission in db.execute(
            "SELECT language,number,title,author,composer,source,rights,permission_note FROM hymn ORDER BY language,number"):
            parts=db.execute("SELECT part_kind,lyric FROM hymn_part WHERE language=? AND number=? ORDER BY ordinal",(language,number)).fetchall()
            record={"language":language,"number":number,"title":title,"author":author,"composer":composer,
                    "source":source,"rights":rights,"permissionNote":permission}
            if rights != "unreviewed":
                record["verses"]=[lyric for kind,lyric in parts if kind=="verse"]
                chorus=[lyric for kind,lyric in parts if kind=="chorus"]
                if chorus: record["chorus"]=chorus[0]
            records.append(record)
        if db.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
            raise ValueError("Database integrity failure")
    output.parent.mkdir(parents=True,exist_ok=True)
    output.write_text("// Generated from reviewed FOT SQLite v3. Do not edit by hand.\nconst FOT_HYMN_EXPORT="+
                      json.dumps(records,ensure_ascii=False,separators=(",",":"))+";\n",encoding="utf-8")
    return len(records)

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--database",type=Path,required=True)
    parser.add_argument("--output",type=Path,required=True)
    args=parser.parse_args()
    print("Hymns exported:",export(args.database,args.output))
