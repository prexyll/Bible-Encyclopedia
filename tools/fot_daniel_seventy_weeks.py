"""Apply the Daniel 9 lesson to a NEW SQLite candidate and export a browser asset.

Never mutate the original master. The generated JS is derived exclusively from SQLite.
"""
import argparse
import json
from pathlib import Path
import sqlite3

def build(source: Path, output: Path, asset: Path):
    source=source.resolve(); output=output.resolve(); asset=asset.resolve()
    if not source.is_file() or output.exists() or source==output:
        raise ValueError("Source must exist and output must be a new SQLite path")
    output.parent.mkdir(parents=True,exist_ok=True)
    try:
        with sqlite3.connect(f"file:{source.as_posix()}?mode=ro",uri=True) as src, sqlite3.connect(output) as db:
            src.backup(db)
            db.execute("PRAGMA foreign_keys=ON")
            if db.execute("PRAGMA user_version").fetchone()[0] not in (10,11,12):
                raise ValueError("Expected an existing FOT schema-v10–v12 master candidate")
            db.executescript((Path(__file__).with_suffix('.sql')).read_text(encoding='utf-8'))
            if db.execute("PRAGMA integrity_check").fetchone()[0]!="ok" or db.execute("PRAGMA foreign_key_check").fetchall():
                raise ValueError("SQLite integrity or foreign keys failed")
            db.commit()
            lesson=db.execute("SELECT id,title,doctrine,summary,source_notes FROM daniel_seventy_weeks_lesson").fetchone()
            sections=db.execute("SELECT ordinal,heading,explanation,kjv_references FROM daniel_seventy_weeks_section ORDER BY ordinal").fetchall()
            timeline=db.execute("SELECT ordinal,label,chronology,kjv_references,certainty FROM daniel_seventy_weeks_timeline ORDER BY ordinal").fetchall()
            if len(sections)!=11 or len(timeline)!=7: raise ValueError("Incomplete Daniel lesson")
            data={"id":lesson[0],"title":lesson[1],"doctrine":lesson[2],"summary":lesson[3],"notes":lesson[4],
                  "sections":[dict(zip(("ordinal","heading","explanation","refs"),r)) for r in sections],
                  "timeline":[dict(zip(("ordinal","label","chronology","refs","certainty"),r)) for r in timeline]}
            asset.parent.mkdir(parents=True,exist_ok=True)
            if asset.exists():raise ValueError("Refusing to overwrite an existing generated asset")
            asset.write_text("/* Generated from FOT SQLite master. */\nconst FOT_DANIEL_LESSON = "+
                             json.dumps(data,ensure_ascii=False,indent=2)+";\n",encoding="utf-8")
    except Exception:
        output.unlink(missing_ok=True)
        raise

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--master",type=Path,required=True)
    p.add_argument("--output",type=Path,required=True)
    p.add_argument("--asset",type=Path,required=True)
    a=p.parse_args()
    build(a.master,a.output,a.asset)
