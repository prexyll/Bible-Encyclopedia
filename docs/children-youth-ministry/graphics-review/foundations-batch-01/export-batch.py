"""Reproducible WebP variants/measurements. Original masters are never edited."""
from pathlib import Path
from PIL import Image,ImageChops,ImageStat
import json,hashlib

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[3]
OUT=ROOT/'ministry/art/storybook/scenes'
OUT.mkdir(parents=True,exist_ok=True)
CANDIDATES=HERE/'evidence/compression'
CANDIDATES.mkdir(parents=True,exist_ok=True)
SPECS=[
 ('SCN-F08-LE-01','F08','LE',[], 'A freely offered gift','An adult offers a wrapped gift to a child’s open hands.','Isang nakatatanda na nag-aabot ng nakabalot na regalo sa nakabukas na mga kamay ng isang bata.','Usa ka hamtong nga nagtanyag og giputos nga regalo ngadto sa bukas nga mga kamot sa usa ka bata.'),
 ('SCN-F10-RT-01','F10','RT',['CHR-PHILIP','CHR-ETHIOPIAN'],'Scripture before baptism','Philip explains Scripture while the Ethiopian officer holds an open scroll beside water; both stand on dry ground.','Ipinaliliwanag ni Felipe ang Kasulatan habang hawak ng pinunong taga-Etiopia ang bukas na balumbon sa tabi ng tubig; kapwa sila nakatayo sa tuyong lupa.','Gipasabot ni Felipe ang Kasulatan samtang gigunitan sa opisyal nga taga-Etiopia ang bukas nga linukot daplin sa tubig; silang duha nagtindog sa uga nga yuta.'),
 ('SCN-F12-BA-01','F12','BA',['CHR-JESUS'],'Jesus teaches about prayer','Jesus speaks to two seated listeners on a hillside.','Si Jesus na nagsasalita sa dalawang nakaupong tagapakinig sa gilid ng burol.','Si Jesus nga nakigsulti sa duha ka naglingkod nga tigpaminaw sa bakilid.')
]
records=[]
for id,lesson,age,chars,title,en,tl,ceb in SPECS:
    master=HERE/'masters'/f'{id}.png'
    image=Image.open(master).convert('RGB')
    row=dict(id=id,lesson=lesson,age=age,characters=chars,title=title,alt={'en':en,'tl':tl,'ceb':ceb},altStatus='en review candidate; tl/ceb machine drafts',status='owner-final-scene-approval-pending',master=f'masters/{id}.png',masterBytes=master.stat().st_size,masterDimensions=list(image.size),masterSha256=hashlib.sha256(master.read_bytes()).hexdigest(),candidates=[],variants=[])
    for width,quality,label in [(image.width,65,'native-q65'),(image.width,80,'native-q80'),(960,65,'mobile-q65'),(960,75,'mobile-q75'),(960,80,'mobile-q80')]:
        scaled=image if width==image.width else image.resize((width,round(image.height*width/image.width)),Image.Resampling.LANCZOS)
        dest=CANDIDATES/f'{id}-{label}.webp'
        scaled.save(dest,'WEBP',quality=quality,method=6)
        decoded=Image.open(dest).convert('RGB')
        error=ImageStat.Stat(ImageChops.difference(scaled,decoded))
        row['candidates'].append(dict(label=label,width=scaled.width,height=scaled.height,quality=quality,bytes=dest.stat().st_size,meanAbsoluteRGBError=round(sum(error.mean)/3,3),path=f'evidence/compression/{dest.name}'))
    # Review the actual exported variants before accepting the selections; they remain
    # scene approval candidates, not approved optional-pack contents.
    lesson_label='mobile-q75' if id=='SCN-F10-RT-01' else 'mobile-q80'
    for label,suffix,purpose in [(lesson_label,'','lesson'),('native-q80','.projection','projection')]:
        source=CANDIDATES/f'{id}-{label}.webp'
        dest=OUT/f'{id}{suffix}.webp';dest.write_bytes(source.read_bytes())
        c=next(c for c in row['candidates'] if c['label']==label)
        row['variants'].append(dict(purpose=purpose,path=str(dest.relative_to(ROOT/'ministry/art')),bytes=dest.stat().st_size,dimensions=[c['width'],c['height']],quality=c['quality'],sha256=hashlib.sha256(dest.read_bytes()).hexdigest()))
    vector=ROOT/'ministry/art/scenes'/f'{id}.svg'
    row['variants'].append(dict(purpose='interactive',path=f'scenes/{id}.svg',bytes=vector.stat().st_size,viewBox='0 0 960 600',sha256=hashlib.sha256(vector.read_bytes()).hexdigest()))
    records.append(row)
result={'status':'review-only; not an executable runtime registry or offline-pack manifest','latestClaudeReviewed':'75f1cbe757316c9e080a049d03f52fac175770c1','coordination':'https://github.com/prexyll/Bible-Encyclopedia/issues/19','startupArtworkBytesAdded':0,'localeReuse':['en','tl','ceb'],'masterPolicy':'Original PNG masters excluded from ministry/art and production downloads','assets':records}
(HERE/'batch-manifest.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps([{'id':r['id'],'variants':[{k:v[k] for k in ['purpose','bytes']} for v in r['variants']]} for r in records],indent=2))
