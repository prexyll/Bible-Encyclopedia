"""Paint reusable FOT scene layers locally and prepare draft SQLite asset rows."""
import hashlib
import io
import math
import json
from pathlib import Path
import random
import sys
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
ART = ROOT / 'ministry/art'
SIZE = (1536, 1024)


def gradient(size, top, bottom):
    line = Image.new('RGB', (1, size[1]))
    line.putdata([
        tuple(round(a+(b-a)*y/(size[1]-1)) for a,b in zip(top,bottom))
        for y in range(size[1])
    ])
    return line.resize(size).convert('RGBA')


def ridge(image, height, relief, color, randomizer):
    width, bottom = image.size
    points = [(-90 + i * 114, height + randomizer.randrange(-relief, relief))
              for i in range(17)]
    contour = []
    for (left, start), (right, end) in zip(points, points[1:]):
        for x in range(left, right, 3):
            mix = (1 - math.cos(math.pi * (x-left)/(right-left))) / 2
            contour.append((x, start+(end-start)*mix))
    ImageDraw.Draw(image).polygon(contour + [(width, bottom), (0, bottom)], fill=color)


def texture(image, seed):
    rng = random.Random(seed)
    grain = Image.frombytes('L', image.size, rng.randbytes(image.width*image.height))
    grain = grain.filter(ImageFilter.GaussianBlur(.55))
    dark = grain.point(lambda value: max(0, (116-value)//5))
    light = grain.point(lambda value: max(0, (value-137)//5))
    alpha = image.getchannel('A')
    for value, mask in [((68, 50, 36), dark), ((255, 248, 215), light)]:
        layer = Image.new('RGBA', image.size, value)
        layer.putalpha(mask)
        image = Image.alpha_composite(image, layer)
    image.putalpha(alpha)
    return image


def ground_marks(draw, rng, horizon, palette, count):
    for _ in range(count):
        y = rng.randrange(horizon, SIZE[1])
        x = rng.randrange(SIZE[0])
        depth = (y-horizon)/(SIZE[1]-horizon)
        width = rng.uniform(2, 15) * (.2 + depth)
        color = rng.choice(palette)
        if rng.random() < .62:
            draw.line((x,y,x-width*.4,y-width), fill=color, width=max(1,round(depth*2)))
            draw.line((x,y,x+width*.5,y-width*.7), fill=color, width=1)
        else:
            draw.ellipse((x-width,y,x+width,y+max(1,width*.22)), fill=color)


def setting(lake):
    rng = random.Random(18 if lake else 42)
    canvas = gradient(SIZE, (134, 174, 191), (255, 235, 191))
    clouds = Image.new('RGBA', SIZE)
    brush = ImageDraw.Draw(clouds)
    for x,y,stretch in [(235,134,180),(948,206,245),(1332,108,152)]:
        for _ in range(16):
            dx = rng.randrange(-stretch, stretch)
            dy = rng.randrange(-22,22)
            width = rng.randrange(28,110)
            brush.ellipse((x+dx-width,y+dy-15,x+dx+width,y+dy+15),
                          fill=(255,241,205,rng.randrange(25,115)))
    canvas.alpha_composite(clouds.filter(ImageFilter.GaussianBlur(8)))
    for height, relief, color in [(366,72,'#9aa7a1'),(434,58,'#a8aa8d'),
                                   (495,44,'#a2a383'),(553,36,'#8c9468')]:
        ridge(canvas,height,relief,color,rng)
    draw = ImageDraw.Draw(canvas)
    if lake:
        water = gradient((1536,620),(116,155,156),(91,133,130))
        canvas.paste(water,(0,450))
        for _ in range(2100):
            y = rng.randrange(454,1000)
            x = rng.randrange(1536)
            span = rng.uniform(3,34)*(.22+(y-450)/550)
            draw.line((x,y,x+span,y), fill=rng.choice(['#88aaa1','#729792','#9db5a5','#658c88']),
                      width=rng.choice([1,1,2]))
        shore = [(0,668),(150,697),(310,761),(483,796),(670,850),(942,882),
                 (1197,904),(1536,879),(1536,1024),(0,1024)]
        draw.polygon(shore,fill='#b69d6f')
        draw.line(shore[:8], fill='#dece9f', width=8)
        ground_marks(draw,rng,920,['#a38c61','#c6ab7a','#968554','#d6be86'],1150)
    else:
        draw.polygon([(0,608),(233,560),(480,559),(794,603),(1130,573),(1536,600),
                      (1536,1024),(0,1024)],fill='#a9a469')
        draw.polygon([(0,746),(224,692),(532,657),(890,693),(1248,635),(1536,685),
                      (1536,1024),(0,1024)],fill='#bdaf77')
        draw.polygon([(0,891),(300,829),(685,819),(990,856),(1536,798),(1536,1024),(0,1024)],
                     fill='#c4b680')
        ground_marks(draw,rng,650,['#9e9b65','#ae9f64','#cbbd82','#8c9157','#d2c493'],3600)
        for x,y in [(151,620),(1299,664),(1413,621)]:
            draw.line((x,y,x+9,y-86), fill='#75644c',width=11)
            for _ in range(100):
                dx,dy = rng.randrange(-62,63),rng.randrange(-49,50)
                if (dx/62)**2+(dy/50)**2 <= 1:
                    r=rng.randrange(5,19)
                    draw.ellipse((x+dx-r,y-91+dy-r,x+dx+r,y-91+dy+r),
                                 fill=rng.choice(['#7d875d','#909565','#a9a679','#68784f']))
    return texture(canvas,101 if lake else 102)


def sheep():
    canvas=Image.new('RGBA',(768,560))
    draw=ImageDraw.Draw(canvas)
    for x,y in [(239,340),(343,341),(480,337),(541,331)]:
        draw.rounded_rectangle((x,y,x+36,487),radius=14,fill='#887963')
        draw.rounded_rectangle((x-2,470,x+42,497),radius=8,fill='#4c4237')
    draw.ellipse((124,111,592,395),fill='#baa989')
    rng=random.Random(27)
    for _ in range(450):
        x,y=rng.randrange(130,575),rng.randrange(117,386)
        if ((x-357)/220)**2+((y-249)/124)**2 > 1:
            continue
        radius=rng.randrange(12,31)
        shade=tuple(min(251,max(127,v+round((252-y)*.24)+rng.randrange(-8,9)))
                    for v in (219,205,172))
        draw.ellipse((x-radius,y-radius,x+radius,y+radius),fill=shade)
    for x,y in [(230,494),(337,494),(471,494),(533,494)]:
        draw.line((x+10,y,x+33,y),fill='#6d5e4c',width=2)
    draw.ellipse((502,141,651,285),fill='#d4c5a2')
    draw.ellipse((550,188,683,335),fill='#a38d70')
    draw.ellipse((599,255,694,337),fill='#b49d7c')
    draw.ellipse((509,177,589,204),fill='#8e795f')
    draw.ellipse((624,224,642,241),fill='#332c25')
    draw.ellipse((629,226,635,231),fill='#fff3d4')
    draw.ellipse((675,288,684,296),fill='#4b3a2b')
    draw.arc((642,285,690,323),10,105,fill='#6d5643',width=3)
    for _ in range(260):
        x,y=rng.randrange(145,555),rng.randrange(130,372)
        if ((x-357)/199)**2+((y-249)/108)**2 < 1:
            r=rng.randrange(4,12)
            draw.arc((x-r,y-r,x+r,y+r),205,300,fill=rng.choice(['#ede0be','#e0d0ac','#cbbd9e']),width=1)
    return texture(canvas,103)


def fishing_boat():
    canvas = Image.new('RGBA', (928, 480))
    draw = ImageDraw.Draw(canvas)
    outer = [(46,154),(101,197),(194,223),(342,234),(541,229),(709,206),
             (803,173),(885,112),(864,226),(819,291),(745,333),(653,360),
             (485,381),(334,384),(214,365),(129,327),(74,264)]
    draw.polygon(outer, fill='#694732')
    draw.polygon([(57,157),(176,198),(319,213),(503,207),(713,178),(883,115),
                  (798,224),(699,263),(478,285),(243,277),(119,234)], fill='#aa7850')
    draw.polygon([(100,207),(228,242),(463,252),(677,227),(821,185),(791,223),
                  (690,257),(493,279),(242,273),(134,239)], fill='#523c2d')
    for x,y,w in [(252,248,126),(425,251,141),(614,230,121)]:
        draw.polygon([(x,y),(x+w,y-9),(x+w+17,y+7),(x+6,y+19)],fill='#b8895d')
    for offset,color in [(1,'#b6885b'),(24,'#996943'),(47,'#815637'),(69,'#754d33')]:
        draw.line([(91+offset/2,255+offset),(182,293+offset),(340,316+offset*.84),
                   (497,310+offset*.8),(654,283+offset*.8),(769,238+offset*.6),
                   (856-offset/2,175+offset*.67)],fill=color,width=8,joint='curve')
    draw.line(outer[:8],fill='#d6ae77',width=9,joint='curve')
    rng=random.Random(37)
    for _ in range(250):
        x,y=rng.randrange(120,801),rng.randrange(249,345)
        if canvas.getpixel((x,y))[3] and canvas.getpixel((x+10,y))[3]:
            draw.line((x,y,x+10,y-1),fill=rng.choice(['#a37551','#795239','#9a6b47']),width=1)
    return texture(canvas,104)


sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'graphics-production'))
from lock import guard  # noqa: E402


def export(ident, image, folder, kind, width, anchor):
    master = HERE / 'masters' / f'{ident}.png'
    master.parent.mkdir(exist_ok=True)
    image.save(master, optimize=True)
    profiles = {}
    for name, size, suffix in [
        ('lesson', (width, round(image.height*width/image.width)), ''),
        ('projection', image.size, '.projection'),
    ]:
        resized = image.resize(size, Image.Resampling.LANCZOS)
        if resized.getchannel('A').getextrema() == (255,255):
            resized = resized.convert('RGB')
        options = []
        for quality in ([72, 80, 87] if name == 'lesson' else [80]):
            output = io.BytesIO()
            resized.save(output, 'WEBP', quality=quality, method=6, exact=True)
            options.append((quality,output.getvalue()))
        data = dict(options)[80]
        file = guard(ART / folder / f'{ident}{suffix}.webp')
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(data)
        with Image.open(io.BytesIO(data)) as decoded:
            assert decoded.size == size
            if resized.mode == 'RGBA':
                assert decoded.getchannel('A').tobytes() == resized.getchannel('A').tobytes()
        profiles[name] = dict(src=file.relative_to(ART).as_posix(),width=size[0],height=size[1],
                              bytes=len(data),sha256=hashlib.sha256(data).hexdigest())
        print(ident,name,{quality:len(blob) for quality,blob in options})
    return dict(kind=kind,status='draft',file=profiles['lesson']['src'],size=list(image.size),
                anchor=anchor,points={},profiles=profiles)


def main():
    palette = [
        ('BG-ROLLING-SHEEP-PASTURE',setting(False),'backgrounds','background',768,[0,0]),
        ('BG-GALILEE-LAKESHORE-CALM',setting(True),'backgrounds','background',768,[0,0]),
        ('OBJ-SHEEP-STANDING',sheep(),'objects','object',352,[391,497]),
        ('OBJ-GALILEE-FISHING-BOAT',fishing_boat(),'objects','object',480,[460,359]),
    ]
    sql = ['-- Local storybook layers. Append as draft records in the coordinated artwork step.']
    proof = Image.new('RGB',(960,640),'#fff8e9')
    for index,(ident,image,folder,kind,width,anchor) in enumerate(palette):
        key=f'$.art.assets."{ident}"'
        record=json.dumps(export(ident,image,folder,kind,width,anchor),separators=(',',':'))
        sql.append(f"UPDATE children_course SET payload=json_set(payload,'{key}',json('{record}')) "
                   f"WHERE id=1 AND json_type(payload,'{key}') IS NULL;")
        lesson_path=ART/json.loads(record)['file']
        with Image.open(lesson_path) as decoded:
            preview=decoded.convert('RGBA')
            preview.thumbnail((480,320),Image.Resampling.LANCZOS)
            x,y=[(0,0),(480,0),(0,320),(480,320)][index]
            proof.paste(preview,(x,y),preview)
            if index==3:
                proof.paste('#50453a',(480,320,960,640))
                proof.paste(preview,(480,320),preview)
    proof.save(HERE/'layer-proof.jpg',quality=93)
    (ROOT/'tools/fot_art_batch06_layers.sql').write_text('\n'.join(sql)+'\n',encoding='utf-8')


if __name__ == '__main__':
    main()
