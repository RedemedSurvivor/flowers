"""Bake an original four-cell RGBA floral sheet into two lighting passes.
Usage: python tools/bake_flowers.py path/to/2x2-source.png media/flora
The source need not ship; the lightweight game-ready outputs are in media/.
"""
import sys
from pathlib import Path
from PIL import Image, ImageFilter
import numpy as np
src=Image.open(sys.argv[1]).convert('RGBA')
tiles=[]
for j in range(2):
    for i in range(2):
        b=src.crop((src.width*i//2,src.height*j//2,src.width*(i+1)//2,src.height*(j+1)//2))
        box=b.getchannel('A').point(lambda a: 255 if a>70 else 0).getbbox()
        b=b.crop(box)
        b.thumbnail((370,370), Image.Resampling.LANCZOS)
        tiles.append(b)
atlas=Image.new('RGBA',(768,768))
for k,b in enumerate(tiles):
    x=(k%2)*384+(384-b.width)//2;y=(k//2)*384+377-b.height
    atlas.paste(b,(x,y))
base=Path(sys.argv[2]);atlas.save(str(base)+'.webp',quality=89,method=6,exact=True)
# A data URL keeps WebGL textures origin-clean even when the user double-clicks
# the extracted index.html rather than serving it over HTTP.
import base64
packed=base.with_suffix('.webp')
base.with_suffix('.js').write_text("window.FlowerTexture='data:image/webp;base64,"+base64.b64encode(packed.read_bytes()).decode()+"';\n")
