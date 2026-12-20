# Remove the plain studio backdrop from supplier/studio pictures: only backdrop-coloured areas that are large or touch the edge go;
# small backdrop-coloured specks inside the product (between crystals, inside glass) are kept. Nothing is drawn or added.
import sys, json, os, glob, numpy as np, cv2
from PIL import Image
L={p['id']:p for p in json.load(open('/home/claude/codes/site_products_20261213.json'))}
def cut(src, out, tol, minfrac=0.0012):
    im=np.array(Image.open(src).convert('RGB')); H,W,_=im.shape
    a=im.astype(int); corners=np.array([a[3,3],a[3,W-4],a[H-4,3],a[H-4,W-4],a[3,W//2],a[H-4,W//2]])
    bg=np.median(corners,axis=0)
    d=np.abs(a-bg).sum(2); near=(d<=tol).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(near,connectivity=4)
    border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    rm=np.zeros(n,bool)
    for q in range(1,n):
        if q in border or st[q,4]>=minfrac*W*H: rm[q]=True
    mask=(~rm[lab]).astype(np.uint8)*255
    # soft edge from colour distance (1-2 px), no erosion of thin wires
    soft=np.clip((d-tol*0.5)/(tol*0.8),0,1)*255
    edge=cv2.dilate((mask==0).astype(np.uint8),np.ones((3,3),np.uint8)).astype(bool)&(mask>0)
    alpha=mask.astype(np.float32); alpha[edge]=np.minimum(alpha[edge],soft[edge]); alpha=alpha.astype(np.uint8)
    ys,xs=np.where(alpha>20); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    p=Image.fromarray(np.dstack([im,alpha]),'RGBA').crop((x0,y0,x1,y1)); k=1040/max(p.size)
    p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS)
    c=Image.new('RGBA',(1200,1200),(0,0,0,0)); c.paste(p,((1200-p.width)//2,(1200-p.height)//2),p); c.save(out,'WEBP',quality=92)
    return bg.astype(int).tolist()
if __name__=='__main__':
    os.makedirs('out',exist_ok=True)
    for arg in sys.argv[1:]:
        i,tol=arg.split(':'); m=L[i]['m3d']; src=sorted(glob.glob(f'/home/claude/real/views/{m}/1.webp'))[0]
        print(i, cut(src,f'out/{i}.webp',int(tol)))
