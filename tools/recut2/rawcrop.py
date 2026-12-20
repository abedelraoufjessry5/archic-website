# Real photo, backdrop kept: crop around the product, square, 1200px. No retouching beyond the crop.
import sys, numpy as np
from PIL import Image, ImageOps
from rembg import remove, new_session
S=new_session('isnet-general-use')
D=['/mnt/user-data/uploads/ايتمات ارجي جديد/DSC%05d.JPG','/mnt/user-data/uploads/ارجي ايتمات/DSC%05d.JPG']
import os
for arg in sys.argv[1:]:
    fr,out=arg.split(':'); fr=int(fr)
    src=next(d%fr for d in D if os.path.exists(d%fr))
    im=ImageOps.exif_transpose(Image.open(src)).convert('RGB'); W,H=im.size
    sm=im.resize((W//6,H//6)); m=np.array(remove(sm,session=S,only_mask=True))
    ys,xs=np.where(m>100); x0,x1,y0,y1=xs.min()*6,xs.max()*6,ys.min()*6,ys.max()*6
    cx,cy=(x0+x1)/2,(y0+y1)/2; s=max(x1-x0,y1-y0)*1.18; s=min(s,W,H)
    l=int(min(max(cx-s/2,0),W-s)); t=int(min(max(cy-s/2,0),H-s))
    c=im.crop((l,t,l+int(s),t+int(s))).resize((1200,1200),Image.LANCZOS)
    os.makedirs(os.path.dirname(out),exist_ok=True); c.save(out,'WEBP',quality=90); print(fr,out,int(s))
