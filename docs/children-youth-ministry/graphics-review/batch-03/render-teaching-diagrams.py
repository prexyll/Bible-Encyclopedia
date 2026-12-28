"""Export local teaching diagrams and their draft SQLite bindings."""
import csv
import json
from pathlib import Path
import sqlite3
import subprocess
import sys
from xml.etree import ElementTree

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
TOOLS = ROOT / 'tools'
sys.path.insert(0, str(TOOLS))
import fot_art

ART = ROOT / 'ministry/art'
NS = 'http://www.w3.org/2000/svg'
SIZE = [960, 600]
ROWS = [('F14',
  'OBJ-SUPPER-BREAD-CUP',
  'Bread and a cup on a table.',
  'Tinapay at saro sa ibabaw ng mesa.',
  'Pan ug kopa ibabaw sa lamesa.',
  'Teaching still life for the Lord’s Supper, 1 Corinthians 11:23–26.'),
 ('T20',
  'OBJ-JORDAN-TWELVE-STONES',
  'Twelve stones beside the Jordan River.',
  'Labindalawang bato sa tabi ng Ilog Jordan.',
  'Dose ka bato daplin sa Suba sa Jordan.',
  'Teaching diagram of the memorial stones from the Jordan, Joshua 4:1–9.'),
 ('J10',
  'OBJ-TWO-BUILDERS-COMPARISON',
  'One house stands on rock while another leans on sand in the rain.',
  'Matatag ang bahay sa bato, habang nakatagilid ang bahay sa buhangin sa ulan.',
  'Lig-on ang balay sa bato samtang nagtakilid ang balay sa balas sa ulan.',
  'Comparison diagram for the two builders, Matthew 7:24–29.')]


ROWS.extend([
    ('J11', 'OBJ-SOWER-FOUR-SOILS', 'Seeds on a path, rocky ground, among thorns and in good soil.',
     'Mga binhi sa daan, batuhan, mga tinik at mabuting lupa.',
     'Mga liso sa dalan, kabatoan, tunokon nga mga tanom ug maayong yuta.',
     'Four-soils comparison for Luke 8:4–15.'),
    ('L06', 'OBJ-CHEERFUL-GIVING-DONATION', 'A person places food into a basket of provisions.',
     'May naglalagay ng pagkain sa isang basket ng mga panustos.',
     'Adunay nagbutang og pagkaon sa usa ka bukag sa mga suplay.',
     'Modern application illustration for cheerful giving, 2 Corinthians 9:6–7.'),
    ('R09', 'OBJ-SCREEN-CHOICES', 'A phone with message bubbles sits beside an open book.',
     'Nasa tabi ng bukas na aklat ang teleponong may mga mensahe.',
     'Tapad sa bukas nga libro ang telepono nga adunay mga mensahe.',
     'Youth discussion illustration to consider screen habits in light of Philippians 4:8.'),
])


def insert(group, ident, record):
    key = f'$.art.{group}."{ident}"'
    data = json.dumps(record, ensure_ascii=False, separators=(',', ':')).replace("'", "''")
    return (f"UPDATE children_course SET payload=json_set(payload,'{key}',json('{data}')) "
            f"WHERE id=1 AND json_type(payload,'{key}') IS NULL;")


def main():
    folder = ART / 'scenes/teaching-diagrams'
    prints = ART / 'shared/teaching-diagrams'
    folder.mkdir(parents=True, exist_ok=True)
    prints.mkdir(parents=True, exist_ok=True)
    lines = ['-- Draft teaching diagrams. Append to the coordinated artwork step.']
    bindings = {}
    (HERE / 'diagram-masters').mkdir(exist_ok=True)
    for subject, ident, en, tl, ceb, purpose in ROWS:
        master = HERE / 'diagram-masters' / f'{ident}.svg'
        output = folder / master.name
        output.write_bytes(master.read_bytes())
        document = ElementTree.parse(master).getroot()
        assert document.get('viewBox') == '0 0 960 600'
        for element in document.iter():
            if element.get('fill') not in (None, 'none'):
                element.set('fill', '#fff')
            if element.get('stroke'):
                element.set('stroke', '#000')
        ElementTree.register_namespace('', NS)
        page = ElementTree.Element(f'{{{NS}}}svg', width='210mm', height='297mm', viewBox='0 0 210 297')
        group = ElementTree.SubElement(page, f'{{{NS}}}g', transform='translate(12 77) scale(.19375)')
        group.extend(document)
        printable = prints / f'{ident}-A4.svg'
        ElementTree.ElementTree(page).write(printable, encoding='utf-8')
        for key, file, size in [(ident, output, SIZE), (ident + '-A4', printable, [210, 297])]:
            assert file.stat().st_size < 30_000
            lines.append(insert('assets', key, dict(kind='object', status='draft',
                         file=file.relative_to(ART).as_posix(), size=size, anchor=[0, 0], points={})))
        for age in (('RT',) if subject.startswith('R') else ('LE', 'BA', 'RT')):
            scene = f'SCN-{subject}-{age}-01'
            bindings[f'{age}-{subject}'] = scene
            lines.append(insert('scenes', scene, dict(lesson=subject, age=age,
                         status='draft', shows=purpose, size=SIZE, alt=dict(en=en, tl=tl, ceb=ceb),
                         layers=[dict(asset=ident, x=0, y=0)])))
    sql = '\n'.join(lines) + '\n'
    db = sqlite3.connect(':memory:')
    db.executescript("""CREATE TABLE children_course(id INTEGER PRIMARY KEY,payload TEXT);
    INSERT INTO children_course VALUES(1,'{"keep":true}');""")
    git = ['git', '-c', 'safe.directory=' + ROOT.as_posix()]
    for filename in ('fot_art_v49.sql', 'fot_static_art_v50.sql', 'fot_art_v50.sql'):
        db.executescript(subprocess.check_output(
            [*git, 'show', f'origin/claude/ministry-graphics:tools/{filename}'], cwd=ROOT).decode())
    for filename in ('batch02', 'batch03_svg', 'batch03_scenes', 'batch03_vectors'):
        db.executescript((TOOLS / f'fot_art_{filename}.sql').read_text(encoding='utf-8'))
    def payload():
        return json.loads(db.execute('SELECT payload FROM children_course').fetchone()[0])
    before = payload()
    db.executescript(sql)
    after = payload()
    db.executescript(sql)
    assert payload() == after and after['keep']
    assert fot_art.pictures(before['art']) == fot_art.pictures(after['art'])
    assert set(bindings.values()) == set(after['art']['scenes']) - set(before['art']['scenes'])
    (TOOLS / 'fot_art_batch04_diagrams.sql').write_text(sql, encoding='utf-8')
    coverage = ROOT / 'docs/children-youth-ministry/graphics-review/batch-03/coverage.csv'
    with coverage.open(encoding='utf-8', newline='') as stream:
        rows = list(csv.reader(stream))
    for row in rows[1:]:
        if row[1] in bindings:
            row[5] = bindings[row[1]]
    with coverage.open('w', encoding='utf-8', newline='') as stream:
        csv.writer(stream).writerows(rows)
    print(f'{len(ROWS)} diagrams, {len(bindings)} draft bindings; SQLite replay passed')


if __name__ == '__main__':
    main()
