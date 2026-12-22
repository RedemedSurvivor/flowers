"""Bake tileable original distant flower drifts with NumPy and Pillow."""
import base64,io
from pathlib import Path
import numpy as np
from PIL import Image
rng=np.random.default_rng(417); N=768
y,x=np.mgrid[0:N,0:N]/N
swath=np.sin(2*np.pi*(3*x+y*.0)+2*np.sin(2*np.pi*(x+2*y)))+.75*np.sin(2*np.pi*(4*y-2*x)+.65*np.sin(2*np.pi*x))+.43*np.sin(2*np.pi*(5*x+4*y))
patch=np.int32(np.clip((swath+2.2)/4.4*7,0,6))
green=np.array([53,73,39])+rng.normal(0,11,(N,N,1))+np.dstack((swath*6,swath*5,swath*2))
pals=np.array([[226,154,157],[210,118,93],[234,181,105],[221,180,157],[221,134,144],[193,153,195],[224,192,133]])
bloom=rng.random((N,N,1))>.63
rgb=np.where(bloom,pals[patch]*rng.uniform(.70,1.05,(N,N,1)),green)
buf=io.BytesIO();Image.fromarray(np.uint8(np.clip(rgb,0,255))).save(buf,'WEBP',quality=75,method=4)
p=Path(__file__).resolve().parents[1]/'media/ground.js'
p.write_text("window.FieldGround='data:image/webp;base64,"+base64.b64encode(buf.getvalue()).decode()+"';\n")
