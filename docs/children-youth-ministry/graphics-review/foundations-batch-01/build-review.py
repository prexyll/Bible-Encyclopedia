"""Build the standalone, wordless-asset comparison; never imported by ministry."""
from pathlib import Path
import json,html
HERE=Path(__file__).resolve().parent
data=json.loads((HERE/'batch-manifest.json').read_text())
NOTES={
 'F08':('LE-F08 · classroom gift analogy · Ephesians 2:8–9','The freely offered box supports the lesson’s giving/receiving illustration. These are ordinary human hands; no payment, works or divine anatomy is pictured.'),
 'F10':('RT-F10 · Acts 8:35–38, before baptism','Philip explains Scripture; the officer attends to the scroll. Both remain on the dry bank. This is not an immersion demonstration, nor a claim that water saves.'),
 'F12':('BA-F12 · Matthew 6:5–15; seated context in Matthew 5:1','Jesus teaches attentive listeners about prayer. His seated posture follows the Sermon on the Mount setting. No image depicts the Father or treats a prayer posture as magical.')
}
style='''*{box-sizing:border-box}body{margin:0;background:#f6f0e5;color:#382f29;font:16px/1.5 system-ui,sans-serif}main{max-width:1420px;margin:auto;padding:30px 24px}h1{font-size:clamp(28px,4vw,46px);line-height:1.1;margin:10px 0 16px}h2{margin:28px 0 5px;font-size:25px}.eyebrow{font-size:12px;letter-spacing:.13em;text-transform:uppercase;color:#526039}.badge{border:1px solid #687449;border-radius:20px;padding:5px 10px;display:inline-block;font-size:12px}.intro{max-width:1050px}.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}figure{margin:0;border:1px solid #cabc9f;border-radius:10px;overflow:hidden;background:#fffdf8}figcaption{padding:10px 14px;font-size:14px;font-weight:600}.art{background:#fff8e9;aspect-ratio:3/2}.art img{display:block;width:100%;height:100%;object-fit:contain}footer{padding:10px 14px;font-size:12px;color:#61574b}a{color:#45562e;text-underline-offset:3px}.note{border-top:1px solid #c9bca4;margin-top:26px;padding-top:18px}.context{font-size:14px;color:#5d5346}.triple{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.detail{height:300px;position:relative;overflow:hidden}.detail img{width:920px;max-width:none;position:absolute;top:-25px;left:50%;transform:translateX(-50%)}@media(max-width:650px){main{padding:22px 12px}.pair{grid-template-columns:1fr;gap:10px}h2{font-size:22px}.context{font-size:13px}.triple{grid-template-columns:1fr}}'''
rows=[];slides=[];compress=[]
for a in data['assets']:
    id=a['id'];context,note=NOTES[a['lesson']]
    variants={v['purpose']:v for v in a['variants']}
    v=variants['lesson'];s=variants['interactive'];proj=variants['projection']
    cards=''
    for caption,f in [('Storybook · actual lesson WebP',v),('Lightweight · actual SVG',s)]:
        meta=f"{f['bytes']:,} bytes"+(f" · {f['dimensions'][0]} × {f['dimensions'][1]} · q{f['quality']}" if 'quality' in f else ' · editable vector')
        cards+=f'<figure><figcaption>{caption}</figcaption><div class="art"><img src="../../../../ministry/art/{f["path"]}" alt="{html.escape(a["alt"]["en"])}"></div><footer>{meta}</footer></figure>'
    rows.append(f'<section><h2>{a["title"]}</h2><p class="context">{id} · {context}</p><div class="pair">{cards}</div><p class="intro">{note}</p><p class="context">Lesson WebP + SVG: {v["bytes"]+s["bytes"]:,} bytes. They are alternatives; do not load both by default. <a href="../../../../ministry/art/{proj["path"]}">Full-resolution projection WebP</a>: {proj["bytes"]:,} bytes, separately loaded for projection.</p></section>')
    slides.append(f'<section id="{id}"><h2>{id} · {a["title"]}</h2><img src="../../../../ministry/art/{proj["path"]}" alt="{html.escape(a["alt"]["en"])}"><p>Actual {proj["dimensions"][0]} × {proj["dimensions"][1]} WebP · q{proj["quality"]} · {proj["bytes"]:,} bytes · review only</p></section>')
    qset=''
    for label in ['mobile-q65','mobile-q75','mobile-q80']:
        c=next(c for c in a['candidates'] if c['label']==label)
        qset+=f'<figure><figcaption>{label} · {c["bytes"]:,} bytes</figcaption><div class="art"><img src="{c["path"]}" alt="{id} {label}"></div></figure>'
    compress.append(f'<h2>{id}</h2><div class="triple">{qset}</div><p><a href="masters/{id}.png">Preserved original master (review only)</a> · <a href="../../../../ministry/art/{proj["path"]}">Selected native projection WebP</a></p>')
    # Face/hand detail at equal magnification; only CSS crops, not altered files.
    detail=''
    for label,url in [('Original master',f'masters/{id}.png'),('Native q65',f'evidence/compression/{id}-native-q65.webp'),('Native q80',f'evidence/compression/{id}-native-q80.webp')]:
        detail+=f'<figure><figcaption>{label} · identical CSS magnification</figcaption><div class="detail"><img src="{url}" alt="{id} {label} detail"></div></figure>'
    compress.append('<div class="triple">'+detail+'</div>')
head=f'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>{style}</style>'
(HERE/'index.html').write_text(head+'<title>Foundation of Truth — Foundations artwork batch 01</title><main><div class="eyebrow">Foundation of Truth · Children &amp; Youth Ministry</div><h1>Foundations: three teaching moments.</h1><div class="badge">Batch 01 · final visual approval pending</div><p class="intro">Actual exported WebP and SVG artwork for the lesson content. Revised character specifications are approved; these new scenes still require approval before integration or mass production. Wordless art is shared across English, Tagalog and Cebuano.</p><p><a href="README.md">Review notes</a> · <a href="projection.html">Projection comparison</a> · <a href="compression-review.html">Compression comparison</a> · <a href="INTEGRATION-HANDOFF.md">Registry/offline handoff</a></p>'+''.join(rows)+'<div class="note"><strong>Approval requested:</strong> scene accuracy, character consistency, clear teaching action, mobile/projection quality and the SVG simplifications. No startup, lesson, game engine, navigation, migration or offline-pack implementation is changed. Original masters stay outside ministry downloads; all production-format raster files are WebP.</div></main></html>')
(HERE/'projection.html').write_text('''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Actual projection WebP exports</title><style>body{margin:0;background:#1e2417;color:#f6efdb;font:16px system-ui}section{height:100vh;min-height:500px;padding:15px;display:flex;flex-direction:column;align-items:center;justify-content:center;box-sizing:border-box}h2{font-size:22px;margin:0 0 12px}img{display:block;max-width:100%;height:calc(100vh - 130px);max-height:1024px;object-fit:contain}p{font-size:14px}</style>'''+''.join(slides)+'</html>')
(HERE/'compression-review.html').write_text(head+'<title>Scene WebP compression review</title><main><h1>Scene compression: actual decoded exports.</h1><p>Compare 960 × 640 quality 65/75/80, plus equal-magnification native q65/q80 and original master details. Default lesson files and full-resolution projection files are separately selected; masters are not production downloads.</p>'+''.join(compress)+'</main></html>')
print('Built comparison, projection and compression galleries')
