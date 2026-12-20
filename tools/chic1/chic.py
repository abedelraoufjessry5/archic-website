import numpy as np, cv2, os
from PIL import Image, ImageOps
D='/mnt/user-data/uploads/四季 伊拉克206/'
J={'3D-CM041G':'MD20212-120.jpg','3D-CM127B':'MD22071W-80GBK.png','3D-CM129B':'MB22071W-40 BK.jpg','3D-CM131B':'MD20168-65BK(1).jpg','3D-CM136G':'MD20267L-10GD.png'}
W2={'3D-WM008B':'MB3651 (9).JPG','3D-WM008G':'MB3651AB.jpg'}
def flood(bgr,tol):
    a=bgr.astype(int); h,w,_=a.shape
    bg=np.median(np.array([a[2,2],a[2,w-3],a[h-3,2],a[h-3,w-3]]),axis=0)
    near=(np.abs(a-bg).sum(axis=2)<=tol).astype(np.uint8)
    # every backdrop-coloured region big enough is backdrop (also the panels enclosed by the wires); small ones are holes in the product
    n,lab,st,_=cv2.connectedComponentsWithStats(near,connectivity=4)
    bgm=np.zeros_like(near)
    for q in range(1,n):
        if st[q,4]>=1500: bgm[lab==q]=1
    return ((1-bgm)*255).astype(np.uint8)
for pid,f in J.items():
    im=ImageOps.exif_transpose(Image.open(D+f)).convert('RGB'); W,H=im.size
    s=2000/max(W,H); sm=np.array(im.resize((int(W*s),int(H*s)),Image.LANCZOS))[:,:,::-1]
    # flatten backdrop gradient a bit: compare to local blurred background via tolerance
    m=flood(sm,30)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats((m>0).astype(np.uint8),8)
    big=st[1:,4].max(); keep=np.zeros(n,bool); keep[1:]=st[1:,4]>=big*0.002; m=(keep[lab]*255).astype(np.uint8)
    m=cv2.GaussianBlur(m,(0,0),0.8)
    a=cv2.resize(m,(W,H),interpolation=cv2.INTER_LINEAR)
    ys,xs=np.where(a>20); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    p=Image.fromarray(np.dstack([np.array(im)[y0:y1,x0:x1],a[y0:y1,x0:x1]]),'RGBA'); k=1040/max(p.size)
    p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS)
    c=Image.new('RGBA',(1200,1200),(0,0,0,0)); c.paste(p,((1200-p.width)//2,(1200-p.height)//2),p)
    os.makedirs(f'out/{pid}',exist_ok=True); c.save(f'out/{pid}/1.webp','WEBP',quality=90); print(pid,(W,H),p.size)
for pid,f in W2.items():
    im=ImageOps.exif_transpose(Image.open(D+f)).convert('RGB'); W,H=im.size; s=min(W,H)
    im=im.crop(((W-s)//2,(H-s)//2,(W-s)//2+s,(H-s)//2+s)).resize((1200,1200),Image.LANCZOS)
    os.makedirs(f'out/{pid}',exist_ok=True); im.save(f'out/{pid}/1.webp','WEBP',quality=90); print(pid,(W,H))
