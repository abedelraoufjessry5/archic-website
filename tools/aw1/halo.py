# White plates on a white backdrop: rembg kept a grey shadow ring around some. Remove only grey (not black) pixels that
# connect to the outside; black parts (terminals, holes) and the plate itself are untouched.
import json, os, sys, numpy as np, cv2
from PIL import Image
best=json.load(open('best.json')); os.makedirs('clean',exist_ok=True)
frames=sorted({f for k,v in best.items() if k.endswith('WH') for f in v}|{2957,2956})
for f in frames:
    p=f'cut/{f}.webp'
    if not os.path.exists(p): continue
    a=np.array(Image.open(p)); al=a[...,3].astype(np.uint8); L=cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2GRAY)
    plate=np.percentile(L[al>240],60)
    cand=((al<110)|((L>70)&(L<plate*0.86))).astype(np.uint8)
    n,lab=cv2.connectedComponents(cand,connectivity=4)
    bl=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])).tolist())-{0}; ext=np.isin(lab,list(bl)) & (cand==1)
    before=(al>128).sum(); al2=al.copy(); al2[ext]=0
    # soft edge: 1px feather
    al2=cv2.GaussianBlur(al2,(0,0),0.7); al2[ext]=np.minimum(al2[ext],0)
    frac=1-(al2>128).sum()/before
    a[...,3]=al2; Image.fromarray(a,'RGBA').save(f'clean/{f}.webp','WEBP',quality=90)
    print(f, round(float(plate)), 'removed %.1f%%'%(frac*100))
