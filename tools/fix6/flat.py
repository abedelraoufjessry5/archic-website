# Owner's request: no shine on the Valor downlight — rim one even colour, diffuser one even colour.
# Shape, edges, groove line and clips stay from the photo; only the surface shading of rim and diffuser is evened out.
import sys, numpy as np, cv2
from PIL import Image
def ell_fit(pts, it=6, tight=0.012):
    sel=pts
    for k in range(it):
        (cx,cy),(MA,ma),ang=cv2.fitEllipse(sel); t=np.deg2rad(ang); c,s=np.cos(t),np.sin(t); x=pts[:,0]-cx; y=pts[:,1]-cy
        r=np.sqrt(((x*c+y*s)/(MA/2))**2+((-x*s+y*c)/(ma/2))**2); sel=pts[np.abs(r-1)<(0.05 if k<2 else tight)]
    return (cx,cy),(MA,ma),ang
def rmap(shape,e):
    (cx,cy),(MA,ma),ang=e; H,W=shape; yy,xx=np.mgrid[0:H,0:W]; t=np.deg2rad(ang); c,s=np.cos(t),np.sin(t); x=xx-cx; y=yy-cy
    return np.sqrt(((x*c+y*s)/(MA/2))**2+((-x*s+y*c)/(ma/2))**2)
for d in sys.argv[1:]:
    im=np.array(Image.open(f'{d}.webp')); a=im[...,3]; rgb=im[...,:3].astype(np.float32); L=cv2.cvtColor(im[...,:3],cv2.COLOR_RGB2GRAY).astype(np.float32)
    cs,_=cv2.findContours((a>128).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); outer=ell_fit(max(cs,key=len).reshape(-1,2).astype(np.float32))
    Ro=rmap(L.shape,outer)
    # groove between rim and diffuser: darkest ring inside the rim
    Ls=cv2.GaussianBlur(L,(0,0),2)
    band=(Ro>0.55)&(Ro<0.93)&(a>250)&(Ls<190)
    ys,xs=np.where(band); inner=ell_fit(np.stack([xs,ys],1).astype(np.float32),it=8,tight=0.02)
    Ri=rmap(L.shape,inner)
    (icx,icy),(iMA,ima),_=inner; px=4.0/(min(iMA,ima)/2)      # ~4 px in R units
    panel=(Ri<1-px)&(a>250)
    groove=(np.abs(Ri-1)<=px)&(a>250)
    rim=(Ri>1+px)&(Ro<1-0.004)&(a>250)
    edge=(Ro>=1-0.004)&(a>0)&(Ro<1.02)
    out=rgb.copy()
    pc=np.median(rgb[panel],0); rc=np.median(rgb[rim],0)
    out[panel]=pc; out[rim]=rc
    # groove & outer edge: keep the photo's line but never brighter than the rim colour (removes the highlight there)
    for m in (groove,edge):
        lum=L[m][:,None]; out[m]=np.minimum(rgb[m], rc*np.clip(lum/ max(rc.mean(),1),0,1))
    # soft transitions (1.5 px) so nothing looks cut
    soft=cv2.GaussianBlur(out,(0,0),1.2); keep=(panel|rim); out[~keep]=out[~keep]; out=np.where((groove|edge)[...,None],soft,out)
    res=np.dstack([np.clip(out,0,255).astype(np.uint8),a]); Image.fromarray(res,'RGBA').save(f'{d}_flat.webp','WEBP',quality=92)
    print(d,'panel',pc.round(),'rim',rc.round(),'inner',[round(v) for v in inner[1]])
