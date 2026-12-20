# trace JSON -> face texture + render config -> rendered catalogue image (1200 canvas, product fit to 1040)
import sys, json, os, subprocess, numpy as np, cv2
from PIL import Image, ImageOps, ImageDraw, ImageFilter
sys.path.insert(0,'/home/claude/sr2')
D=['/mnt/user-data/uploads/ايتمات ارجي جديد/DSC%05d.JPG','/mnt/user-data/uploads/ارجي ايتمات/DSC%05d.JPG']
_net=None
def sr(rgb):
    global _net
    import rrdb
    if _net is None: _net=rrdb.load('/home/claude/sr2/x4plus.pth',23)
    return rrdb.run(_net,rgb)
def prep(t, outdir):
    src=next(d%t['frame'] for d in D if os.path.exists(d%t['frame']))
    x0,y0,x1,y1=t['crop']; im=ImageOps.exif_transpose(Image.open(src)).convert('RGB').crop((x0,y0,x1,y1))
    if t.get('rot'): im=im.rotate(t['rot'],resample=Image.BICUBIC,expand=False,fillcolor=(128,128,128))
    P=np.array(t['outer'],float); C=np.array(t['cover'],float) if t.get('cover') else None
    if t.get('rect'):
        r=np.array(t['rect'],np.float32); Wr=(np.linalg.norm(r[1]-r[0])+np.linalg.norm(r[2]-r[3]))/2; Hr=(np.linalg.norm(r[3]-r[0])+np.linalg.norm(r[2]-r[1]))/2
        dst=np.float32([r[0],r[0]+[Wr,0],r[0]+[Wr,Hr],r[0]+[0,Hr]]); Hm=cv2.getPerspectiveTransform(r,dst)
        w0,h0=im.size; cr=cv2.perspectiveTransform(np.float32([[[0,0],[w0,0],[w0,h0],[0,h0]]]),Hm)[0]
        mn=cr.min(0); mx=cr.max(0); T=np.array([[1,0,-mn[0]],[0,1,-mn[1]],[0,0,1]]); Hm=T@Hm
        Wn,Hn=int(np.ceil(mx[0]-mn[0])),int(np.ceil(mx[1]-mn[1]))
        im=Image.fromarray(cv2.warpPerspective(np.array(im),Hm,(Wn,Hn),flags=cv2.INTER_CUBIC,borderValue=(128,128,128)))
        tr=lambda Q: cv2.perspectiveTransform(np.float32([Q]),Hm)[0].astype(float)
        P=tr(P); C=tr(C) if C is not None else None
    Wc,Hc=im.size
    # polygon alpha (supersampled), eroded ~1px
    k=4; m=Image.new('L',(Wc*k,Hc*k),0); ImageDraw.Draw(m).polygon([(x*k,y*k) for x,y in P],fill=255)
    a=np.array(m.resize((Wc,Hc),Image.LANCZOS)); a=cv2.erode(a,np.ones((2,2),np.uint8))
    rgb=np.array(im).astype(np.float32); Lm=rgb.mean(2)[a>200]
    lo,hi=np.percentile(Lm,4),np.percentile(Lm,99.5)
    o=np.clip((rgb-lo)/max(hi-lo,1),0,1)**0.92*255; o=o.astype(np.uint8)
    up=1
    fp0=f'{outdir}/{t["id"]}_face.png'
    if os.path.exists(fp0) and os.path.getmtime(fp0)>os.path.getmtime(t['_path']):
        face=Image.open(fp0); o=None
    elif max(Wc,Hc)<700:
        o=sr(o); up=4; a=cv2.resize(a,(Wc*4,Hc*4),interpolation=cv2.INTER_CUBIC)
    if o is not None:
        face=Image.fromarray(o).filter(ImageFilter.UnsharpMask(1.6,60,2)); face.putalpha(Image.fromarray(a))
    fp=f'{outdir}/{t["id"]}_face.png'
    if o is not None: face.save(fp)
    xs,ys=P[:,0],P[:,1]; bx0,bx1,by0,by1=xs.min(),xs.max(),ys.min(),ys.max(); cx,cy=(bx0+bx1)/2,(by0+by1)/2; s=1/(bx1-bx0)
    def simp(pts):
        a=np.array(pts,np.float32).reshape(-1,1,2); e=max(1.0,0.008*(bx1-bx0)); return cv2.approxPolyDP(a,e,True).reshape(-1,2)
    norm=lambda pts:[[round((x-cx)*s,5),round(-(y-cy)*s,5)] for x,y in simp(pts)]
    cfg={'face':os.path.relpath(fp,os.path.dirname(os.path.abspath(__file__))),'face_w':Wc*s,'face_h':Hc*s,'face_cx':(Wc/2-cx)*s,'face_cy':-(Hc/2-cy)*s,
         'outer':norm(P),'cover':norm(C) if C is not None else None,'body':t.get('body','silver'),'cover_type':t.get('cover_type','none'),
         'aspect':(by1-by0)*s}
    return cfg
if __name__=='__main__':
    out='/home/claude/prof/out'; os.makedirs(out,exist_ok=True); os.makedirs('cfg',exist_ok=True); os.makedirs('faces',exist_ok=True)
    jobs=[]
    for tf in sys.argv[1:]:
        t=json.load(open(tf)); t['_path']=tf
        if t.get('no_end_view'): continue
        cfg=prep(t,'faces'); ov=t.get('render',{}); cfg.update(ov)
        asp=cfg['aspect']; cfg.setdefault('len',3.6); cfg.setdefault('dist',5.6+1.6*max(asp,0.4))
        cf=f'cfg/{t["id"]}.json'; json.dump(cfg,open(cf,'w'))
        jobs.append({'page':'render2.html','cfgfile':cf,'out':f'{out}/{t["id"]}_raw.png'})
    json.dump(jobs,open('jobs.json','w'))
    subprocess.run(['timeout','600','python3','shoot.py','jobs.json'])
    for j in jobs:
        im=Image.open(j['out']); p=im.crop(im.getbbox()); k=1040/max(p.size); p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS)
        c=Image.new('RGBA',(1200,1200),(0,0,0,0)); c.paste(p,((1200-p.width)//2,(1200-p.height)//2),p); c.save(j['out'].replace('_raw.png','.png'))
        print('done',j['out'])
