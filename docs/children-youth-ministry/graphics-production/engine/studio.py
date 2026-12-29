"""Raster and paint texture for the drawings (the v2 to v5 pipeline, many pictures per browser start)."""
import json
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

SHOOT = """
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const jobs=JSON.parse(fs.readFileSync(process.argv[2])),b=await chromium.launch();let n=0;
const run=async()=>{const p=await b.newPage({deviceScaleFactor:jobs[0].dpr});while(n<jobs.length){const j=jobs[n++];
await p.setViewportSize({width:j.w,height:j.h});await p.setContent('<style>body{margin:0}svg{display:block}</style>'+fs.readFileSync(j.svg,'utf8'));
await p.screenshot({path:j.png,omitBackground:true,timeout:240000});}await p.close()};
await Promise.all([run(),run(),run()]);await b.close()})();
"""


def noise(shape, cell, rng):
    small = rng.random((shape[0] // cell + 2, shape[1] // cell + 2)).astype(np.float32)
    return np.asarray(Image.fromarray(small).resize((shape[1] + cell, shape[0] + cell), Image.BICUBIC))[:shape[0], :shape[1]] - .5


def texture(image, strength=1.0):
    """Painted surface: broad mottling, slanted brush marks, fine grain. Fixed seed."""
    a = np.asarray(image.convert('RGBA')).astype(np.float32)
    rng = np.random.default_rng(9)
    brush = noise(a.shape[:2], 5, rng)
    brush = sum(np.roll(brush, (k * 2, -k), (0, 1)) for k in range(6)) / 6
    tone = 1 + strength * (noise(a.shape[:2], 70, rng) * .045 + brush * .085 + noise(a.shape[:2], 2, rng) * .03)
    a[..., :3] = np.clip(a[..., :3] * tone[..., None], 0, 255)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def raster(canvases, dpr=1.5, strength=1.0):
    """[Canvas] -> [RGBA image at the canvas's own size]"""
    out = []
    with tempfile.TemporaryDirectory() as temp:
        temp, jobs = Path(temp), []
        for i, c in enumerate(canvases):
            (temp / f'{i}.svg').write_text(c.svg())
            jobs.append(dict(svg=str(temp / f'{i}.svg'), png=str(temp / f'{i}.png'), w=c.w, h=c.h, dpr=dpr))
        (temp / 'jobs.json').write_text(json.dumps(jobs))
        (temp / 'shoot.js').write_text(SHOOT)
        subprocess.run(['node', str(temp / 'shoot.js'), str(temp / 'jobs.json')], check=True)
        for i, c in enumerate(canvases):
            image = Image.open(temp / f'{i}.png').convert('RGBA').resize((c.w, c.h), Image.LANCZOS)
            out.append(texture(image, strength))
    return out
