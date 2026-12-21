"""Review stanza/chorus markers in a PRIVATE owner hymn JSON without exposing lyrics.

Only aggregates marker statistics and hymn numbers needing human review.
Never prints or writes hymn lyrics.
"""
import argparse
import json
import re
from pathlib import Path

STANZA=re.compile(r"^\d{1,2}\s*[.)]\s+")
CHORUS=re.compile(r"^(?:coro|chorus|refrain)(?:\s*\([^\n]*\))?\s*:",re.I)

def analyze(records):
    if not isinstance(records,list) or len(records)!=254:
        raise ValueError("Expected exactly 254 private hymns")
    stats={"hymns":254,"stanzas":0,"choruses":0,"unclassified":0,"review_hymns":[]}
    numbers=[]
    for record in records:
        if record.get("language")!="ceb" or not isinstance(record.get("raw_body"),str):
            raise ValueError("Invalid private hymn record")
        number=int(record["number"])
        numbers.append(number)
        blocks=[b.strip() for b in re.split(r"\n\s*\n",record["raw_body"].replace("\r\n","\n").replace("\r","\n")) if b.strip()]
        ambiguous=0
        for block in blocks:
            first=block.split("\n",1)[0].strip()
            if STANZA.match(first):stats["stanzas"]+=1
            elif CHORUS.match(first):stats["choruses"]+=1
            else:stats["unclassified"]+=1;ambiguous+=1
        if ambiguous:stats["review_hymns"].append({"number":number,"unclassified_parts":ambiguous})
    if sorted(numbers)!=list(range(1,255)):
        raise ValueError("Missing or duplicate hymn numbers")
    return stats

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--private-json",type=Path,required=True)
    parser.add_argument("--report",type=Path,required=True)
    args=parser.parse_args()
    if args.report.exists():raise SystemExit("Report already exists; choose a new path")
    records=json.loads(args.private_json.read_text(encoding="utf-8-sig"))
    args.report.write_text(json.dumps(analyze(records),indent=2),encoding="utf-8")
    print("Review report created. No hymn lyrics included.")
