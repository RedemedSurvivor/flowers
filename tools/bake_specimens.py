"""Pack eight original flower cutouts above foliage into an offline browser atlas.
Usage: python tools/bake_specimens.py path/to/normalized-flower-directory path/to/four-flora.webp
"""
from pathlib import Path
import io,base64,sys
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
folder=Path(sys.argv[1]); base=Image.open(sys.argv[2]).convert('RGBA')
names=['lily','ranunculus','marigold','red-rose','peony','blush-rose','delphinium','cosmos']
C=360; board=Image.new('RGBA',(C*4,C*2))
for k,name in enumerate(names):
    head=Image.open(folder/(name+'.webp')).convert('RGBA')
    tile=Image.new('RGBA',(C,C))
    if name=='delphinium':
        head.thumbnail((C*.72,C*.93),Image.Resampling.LANCZOS)
        tile.alpha_composite(head,((C-head.width)//2,8))
    else:
        leaf=[1,0,2,0,0,0,1,3][k]; sw=base.width//2
        foliage=base.crop((leaf%2*sw,leaf//2*sw+int(sw*.49),(leaf%2+1)*sw,(leaf//2+1)*sw))
        foliage.thumbnail((int(C*.75),int(C*.54)),Image.Resampling.LANCZOS)
        alpha=np.asarray(foliage.getchannel('A')).astype(float)
        ramp=np.clip(np.arange(alpha.shape[0])/max(1,alpha.shape[0]*.125),0,1)
        foliage.putalpha(Image.fromarray((alpha*ramp[:,None]).astype('uint8')))
        tile.alpha_composite(foliage,((C-foliage.width)//2,C-foliage.height-4))
        head.thumbnail((int(C*.94),int(C*.69)),Image.Resampling.LANCZOS)
        tile.alpha_composite(head,((C-head.width)//2,int(C*.054)))
    board.alpha_composite(tile,((k%4)*C,(k//4)*C))
buf=io.BytesIO();board.save(buf,'WEBP',quality=89,method=4)
out=Path(__file__).resolve().parents[1]/'media/extra.js';out.write_text("window.FlowerExtras='data:image/webp;base64,"+base64.b64encode(buf.getvalue()).decode()+"';\n")
