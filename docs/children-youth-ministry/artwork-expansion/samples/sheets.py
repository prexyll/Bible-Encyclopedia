"""python3 sheets.py: approval.pdf (colour and coloring sheet side by side) and coloring-A4.pdf (the sheets at real print size)."""
import html
import subprocess
from pathlib import Path

from PIL import Image
from scenes import SCENES

HERE = Path(__file__).resolve().parent
CSS = '@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font:12pt/1.35 Arial,sans-serif;color:#111}section{width:297mm;height:209mm;padding:10mm;break-after:page;overflow:hidden}section:last-child{break-after:auto}h1{font-size:17pt;margin:0 0 1mm}p{margin:0 0 3mm}'
side = lone = ''
for k, s in SCENES.items():
    Image.open(HERE / f'out/{k}.projection.webp').save(HERE / f'out/{k}.tmp.jpg', quality=88)  # a PDF stores JPEG small, WebP large
    ages, e = ', '.join(s['ages']), html.escape
    side += (f'<section><h1>{k}. {e(s["title"])}</h1><p>Lesson {s["lesson"]} ({ages}) · {e(s["ref"])}</p><div class="two"><img src="out/{k}.tmp.jpg"><img src="out/{k}.coloring.webp"></div>'
             f'<p>{e(s["alt"])}</p><p><i>{e(s["imagined"])}</i></p><p>Approve &#9744; &nbsp;&nbsp; Change &#9744; &nbsp; Notes: ______________________________________________________</p></section>')
    lone += f'<section><img src="out/{k}.coloring.webp"></section>'
JS = "const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.goto(process.argv[1]);await p.pdf({path:process.argv[2],preferCSSPageSize:true,printBackground:true});await b.close()})()"
for name, body, css in (('approval', side, '.two{display:flex;gap:5mm;margin:14mm 0 8mm}.two img{width:136mm;border:.3mm solid #999}'), ('coloring-A4', lone, 'img{width:277mm;height:auto;display:block;margin-top:2mm}')):
    f = HERE / f'{name}.html'
    f.write_text(f'<!DOCTYPE html><meta charset="utf-8"><style>{CSS}{css}</style>{body}', encoding='utf-8')
    subprocess.run(['node', '-e', JS, f.as_uri(), str(HERE / f'{name}.pdf')], check=True)
    f.unlink()
for f in (HERE / 'out').glob('*.tmp.jpg'):
    f.unlink()
