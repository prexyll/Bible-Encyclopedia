"""Import FOT English starter hymn metadata into a separate schema-v3 SQLite candidate.

Does not overwrite a master database and does not import unverified lyrics.
Usage: python tools/fot_seed_english_hymns.py --database work/fot-v3.sqlite
The database must be a separate review candidate, never the published master.
"""
import argparse
from pathlib import Path
import re
import sqlite3

TITLES = [
 "Amazing Grace","Holy, Holy, Holy","What a Friend We Have in Jesus",
 "Blessed Assurance","Rock of Ages","Nearer, My God, to Thee",
 "All Hail the Power of Jesus' Name","Jesus Paid It All",
 "When I Survey the Wondrous Cross","There Is a Fountain Filled with Blood",
 "Come Thou Fount of Every Blessing","To God Be the Glory"
]

def seed(path):
    if not path.is_file() or path.name == "encyclopedia.sqlite":
        raise ValueError("A separate existing v3 review database is required")
    db=sqlite3.connect(f"file:{path.resolve().as_posix()}?mode=rw",uri=True)
    try:
        db.execute("PRAGMA foreign_keys=ON")
        if db.execute("PRAGMA user_version").fetchone()[0] != 3:
            raise ValueError("Expected v3 review database")
        with db:
            for i,title in enumerate(TITLES,1):
                number=f"E{i:03d}"
                existing=db.execute("SELECT title,rights FROM hymn WHERE language='en' AND number=?",(number,)).fetchone()
                if existing is not None:
                    if existing != (title,"unreviewed"):
                        raise ValueError("Existing English record differs: "+number)
                    continue
                db.execute("""INSERT INTO hymn(language,number,title,source,rights)
                    VALUES ('en',?,?,?,'unreviewed')""",
                    (number,title,"English starter catalog — lyrics/source rights pending"))
        if db.execute("PRAGMA integrity_check").fetchone()[0] != "ok" or db.execute("PRAGMA foreign_key_check").fetchall():
            raise ValueError("Database integrity failure")
        return db.execute("SELECT count(*) FROM hymn WHERE language='en'").fetchone()[0]
    finally:
        db.close()

if __name__ == "__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--database",required=True,type=Path)
    args=p.parse_args()
    print("English hymns in review SQLite:",seed(args.database))
