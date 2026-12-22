"""Build the owner's private Bible Notes import file from his own PDF.

The result holds the complete text, so it must stay outside Git and outside the public app.
Every page is checked word by word against the PDF. Pages with drawings also carry a page picture.

    python tools/fot_private_notes.py --pdf NOTES.pdf --master work/v21.sqlite --output /private/FOT-Private-Bible-Notes.json
"""
from collections import Counter
from contextlib import closing
from pathlib import Path
import argparse, base64, hashlib, json, sqlite3
import pymupdf

ROOT = Path(__file__).resolve().parents[1]


def rows(page):
    """Text rows in reading order: [indent, style, text]; style 2 = topic heading, 1 = bold, 0 = normal."""
    spans = [s for b in page.get_text('dict')['blocks'] for l in b.get('lines', []) for s in l['spans'] if s['text'].strip()]
    spans.sort(key=lambda s: (s['origin'][1], s['bbox'][0]))
    lines = []
    for span in spans:
        # Superscripts such as 1st sit a little higher than their line.
        if lines and abs(span['origin'][1] - lines[-1][0]['origin'][1]) <= 6.5:
            lines[-1].append(span)
        else:
            lines.append([span])
    result = []
    for line in lines:
        line.sort(key=lambda s: s['bbox'][0])
        text, end = '', None
        for span in line:
            gap = 0 if end is None else span['bbox'][0] - end
            text += ('   ' if gap > 14 else ' ' if gap > 1.5 and not text.endswith(' ') else '') + span['text']
            end = span['bbox'][2]
        main = max(line, key=lambda s: len(s['text']))
        bold = bool(main['flags'] & 16)
        result.append([max(0, min(8, round((line[0]['bbox'][0] - 72) / 36))), 2 if bold and main['size'] >= 13 else 1 if bold else 0, text.strip()])
    return result


def build(pdf, master):
    raw, notes = Path(pdf).read_bytes(), []
    review = {}
    with closing(sqlite3.connect(Path(master).resolve().as_uri() + '?mode=ro', uri=True)) as db:
        source = db.execute('SELECT id FROM pdf_source WHERE sha256=?', (hashlib.sha256(raw).hexdigest(),)).fetchone()
        if not source:
            raise ValueError('This PDF is not the reviewed edition')
        review = dict(db.execute('SELECT page,decision FROM pdf_page_assessment WHERE source_id=?', source))
    topics = []
    with pymupdf.open(stream=raw, filetype='pdf') as doc:
        for number, page in enumerate(doc, 1):
            lines = rows(page)
            squash = lambda t: Counter(''.join(t.split()))
            if squash(''.join(x[2] for x in lines)) != squash(page.get_text()):
                raise ValueError(f'Text of page {number} is not complete')
            item = {'n': number, 'lines': lines}
            if number in review:
                item['review'] = review[number]
            if any(d['rect'].height > 6 for d in page.get_drawings()) or page.get_images():
                item['image'] = 'data:image/jpeg;base64,' + base64.b64encode(page.get_pixmap(dpi=100, colorspace=pymupdf.csGRAY).tobytes('jpeg', jpg_quality=60)).decode()
            topics += [{'t': x[2].strip(' -—:'), 'n': number} for x in lines if x[1] == 2 and len(x[2]) > 1]
            notes.append(item)
    return {'format': 'fot-private-notes', 'version': 1, 'title': 'Bible Notes', 'topics': topics, 'pages': notes}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ('pdf', 'master', 'output'):
        parser.add_argument('--' + name, type=Path, required=True)
    args = parser.parse_args()
    if args.output.resolve().is_relative_to(ROOT):
        raise SystemExit('Choose an output folder outside the public repository')
    data = build(args.pdf, args.master)
    args.output.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f"{len(data['pages'])} pages, {len(data['topics'])} topics, {sum('image' in p for p in data['pages'])} page pictures, "
          f"{sum('review' in p for p in data['pages'])} reviewed pages, {args.output.stat().st_size:,} bytes; all text verified")
