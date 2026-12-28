"""Render wordless classroom SVG layouts and register the derived assets as drafts."""
import json
from pathlib import Path
from xml.etree import ElementTree as ET

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
ART = ROOT / 'ministry/art'
NS = 'http://www.w3.org/2000/svg'
ET.register_namespace('', NS)


def node(parent, tag, **attrs):
    return ET.SubElement(parent, f'{{{NS}}}{tag}', {key.replace('_', '-'): str(value) for key, value in attrs.items()})


def box(parent, x, y, width, height, radius=2, **attrs):
    return node(parent, 'rect', x=x, y=y, width=width, height=height, rx=radius, **attrs)


def writing_lines(parent, x, y, count, width, spacing=8):
    for row in range(count):
        yy = y + row * spacing
        node(parent, 'line', x1=x, x2=x+width, y1=yy, y2=yy, stroke='#555', stroke_width=.3)


def sequencing(page):
    for index in range(6):
        x, y = 12 + (index % 2) * 95, 20 + (index // 2) * 87
        box(page, x, y, 91, 80, stroke_dasharray='2 2')
        box(page, x + 5, y + 6, 81, 54)
        writing_lines(page, x + 7, y + 69, 1, 76)


def verse_cards(page):
    for index in range(8):
        x, y = 12 + (index % 2) * 95, 18 + (index // 2) * 65
        box(page, x, y, 91, 61, stroke_dasharray='2 2')
        box(page, x + 5, y + 4, 81, 53, radius=4)
        writing_lines(page, x + 12, y + 20, 3, 66)
        writing_lines(page, x + 52, y + 48, 1, 26)


def timeline(page):
    for row in range(2):
        y = 91 + row * 114
        node(page, 'path', d=f'M15 {y}h178m-7 -4 7 4-7 4')
        for x in (35, 82, 129, 176):
            node(page, 'circle', cx=x, cy=y, r=2, fill='#fff')
            node(page, 'line', x1=x, x2=x, y1=y-5, y2=y-15)
            box(page, x-18, y-56, 36, 40)
            writing_lines(page, x-17, y+16, 2, 34)


def answer_sheet(page):
    writing_lines(page, 18, 22, 2, 174)
    for row in range(12):
        y = 43 + row * 19
        box(page, 18, y, 11, 11)
        writing_lines(page, 36, y + 7, 1, 156)


def match_sheet(page):
    for row in range(4):
        y = 31 + row * 61
        for x in (16, 139):
            box(page, x, y, 55, 46)
        for x in (77, 133):
            node(page, 'circle', cx=x, cy=y+23, r=1.5, fill='#fff')
        for x in (17, 140):
            writing_lines(page, x, y+54, 1, 53)


def projector_slide(page):
    node(page, 'rect', x=0, y=0, width=960, height=540, fill='#fff8e9', stroke='none')
    box(page, 52, 90, 520, 370, 16, fill='#f2e1c8', stroke='#a67d57', stroke_width=2)
    box(page, 600, 90, 308, 370, 16, fill='#fff8e9', stroke='#a67d57', stroke_width=2)
    node(page, 'path', d='M56 52h848m-848 436h848', stroke='#687449', stroke_width=3)


LAYOUTS = [
    ('OBJ-STORY-SEQUENCE-A4', (210, 297), sequencing),
    ('OBJ-MEMORY-VERSE-CARDS-A4', (210, 297), verse_cards),
    ('OBJ-TIMELINE-WORKSHEET-A4', (210, 297), timeline),
    ('OBJ-TEACHER-ANSWER-SHEET-A4', (210, 297), answer_sheet),
    ('OBJ-MATCH-THE-PICTURE-A4', (210, 297), match_sheet),
    ('OBJ-CLASSROOM-TWO-PANEL-SLIDE', (960, 540), projector_slide),
]


def main():
    target = ART / 'shared/classroom-layouts'
    target.mkdir(parents=True, exist_ok=True)
    sql = ['-- Draft wordless classroom layouts. Append after the coordinated art steps.']
    for ident, (width, height), layout in LAYOUTS:
        attrs = dict(viewBox=f'0 0 {width} {height}', fill='none', stroke='#222', stroke_width=.55)
        if ident.endswith('-A4'):
            attrs.update(width='210mm', height='297mm')
        root = ET.Element(f'{{{NS}}}svg')
        page = node(root, 'g', fill=attrs.pop('fill'), stroke=attrs.pop('stroke'),
                    stroke_width=attrs.pop('stroke_width'))
        root.attrib.update(attrs)
        layout(page)
        path = target / f'{ident}.svg'
        ET.ElementTree(root).write(path, encoding='utf-8')
        assert path.stat().st_size < 30_000
        key = f'$.art.assets."{ident}"'
        record = json.dumps(dict(kind='object', status='draft', file=path.relative_to(ART).as_posix(),
                                 size=[width, height], anchor=[0, 0], points={}), separators=(',', ':'))
        sql.append(f"UPDATE children_course SET payload=json_set(payload,'{key}',json('{record}')) "
                   f"WHERE id=1 AND json_type(payload,'{key}') IS NULL;")
    (ROOT / 'tools/fot_art_batch05_classroom.sql').write_text('\n'.join(sql) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
