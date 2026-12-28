"""Export-only conversion: preserve original masters, compare WebP 65/80/90.

No cropping, retouching, upscaling or color edits. Selected q80 follows review
of evidence/compression-detail.png; it is not a universal setting for scenes.
"""
from pathlib import Path
from PIL import Image, ImageChops, ImageStat
import json, hashlib, shutil

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[3]
OUT=ROOT/'ministry/art/storybook/characters'
OUT.mkdir(parents=True,exist_ok=True)
CANDIDATES=HERE/'evidence/compression'
CANDIDATES.mkdir(parents=True,exist_ok=True)
records=[]
for id in ['CHR-JESUS','CHR-PHILIP','CHR-ETHIOPIAN']:
    master=HERE/'masters'/f'{id}.png'
    image=Image.open(master).convert('RGB')
    row={'id':id,'status':'final-visual-approval-pending','master':f'masters/{id}.png','masterBytes':master.stat().st_size,'dimensions':list(image.size),'masterSha256':hashlib.sha256(master.read_bytes()).hexdigest(),'candidates':[]}
    for quality in [65,80,90]:
        file=CANDIDATES/f'{id}-q{quality}.webp'
        image.save(file,'WEBP',quality=quality,method=6)
        decoded=Image.open(file).convert('RGB')
        delta=ImageStat.Stat(ImageChops.difference(image,decoded))
        row['candidates'].append({'quality':quality,'bytes':file.stat().st_size,'meanAbsoluteRGBError':round(sum(delta.mean)/3,3),'path':f'evidence/compression/{file.name}'})
    dest=OUT/f'{id}.webp'
    shutil.copyfile(CANDIDATES/f'{id}-q80.webp',dest)
    row.update(selectedQuality=80,selectedBytes=dest.stat().st_size,illustration=f'storybook/characters/{id}.webp',svg=f'characters/{id}.svg',selectedSha256=hashlib.sha256(dest.read_bytes()).hexdigest())
    records.append(row)
(HERE/'evidence/compression-measurements.json').write_text(json.dumps(records,indent=2)+'\n')
print(json.dumps({'selected':'WebP q80 method6, native dimensions','totalBytes':sum(r['selectedBytes'] for r in records),'records':records},indent=2))
