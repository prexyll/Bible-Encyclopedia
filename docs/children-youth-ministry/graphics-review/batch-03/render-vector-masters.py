"""Render local SVG teaching-object masters into game and A4 variants."""
from pathlib import Path
import xml.etree.ElementTree as ET

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
NS = 'http://www.w3.org/2000/svg'
ET.register_namespace('', NS)
TARGET = ROOT / 'ministry/art/shared/batch-03'
for master in sorted((HERE / 'vector-masters').glob('OBJ-*.svg')):
    svg = ET.parse(master).getroot()
    assert svg.get('viewBox') == '0 0 200 140', master
    stem = master.stem
    ET.ElementTree(svg).write(TARGET / (stem + '-GAME.svg'), encoding='utf-8')
    page = ET.Element(f'{{{NS}}}svg', width='210mm', height='297mm', viewBox='0 0 210 297')
    group = ET.SubElement(page, f'{{{NS}}}g', transform='translate(15 66) scale(.9)')
    for element in svg.iter():
        for attr, ink in [('fill', 'white'), ('stroke', 'black')]:
            if element.get(attr) not in (None, 'none'):
                element.set(attr, ink)
    group.extend(list(svg))
    ET.ElementTree(page).write(TARGET / (stem + '-A4.svg'), encoding='utf-8')
