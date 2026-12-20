import json, sys, os
from PIL import Image, ImageDraw, ImageOps, ImageFont
jobs=json.load(open('jobs2.json'))
ids=sys.argv[2:]; out=sys.argv[1]
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
D=['/mnt/user-data/uploads/ايتمات ارجي جديد/DSC%05d.JPG','/mnt/user-data/uploads/ارجي ايتمات/DSC%05d.JPG']
H=230; rows=[]
for i in ids:
    j=jobs[i]; tiles=[]
    for n,fr in enumerate(j['frames'],1):
        for o in ['out_cat2','out2']:
            p=f'{o}/{i}/{n}.webp'
            if not os.path.exists(p): continue
            im=Image.open(p); a=Image.new('RGBA',im.size,(110,110,110,255)); a.alpha_composite(im)
            t=a.convert('RGB').resize((H,H),Image.LANCZOS); ImageDraw.Draw(t).text((4,4),f'{n}{"c" if o=="out_cat2" else "r"} {fr}',font=f,fill=(255,255,0)); tiles.append(t)
    src=next((d%j['frames'][0] for d in D if os.path.exists(d%j['frames'][0])),None)
    if src:
        r=ImageOps.exif_transpose(Image.open(src)).convert('RGB'); r.thumbnail((int(H*1.5),H)); tiles.insert(0,r)
    w=sum(t.width for t in tiles)+6*len(tiles); row=Image.new('RGB',(max(w,400),H+20),'white'); x=0
    for t in tiles: row.paste(t,(x,20)); x+=t.width+6
    ImageDraw.Draw(row).text((4,2),f"{i}  {j['slug'][:70]}",font=f,fill=(0,0,140)); rows.append(row)
W=max(r.width for r in rows); S=Image.new('RGB',(W,sum(r.height for r in rows)),'white'); y=0
for r in rows: S.paste(r,(0,y)); y+=r.height
S.save(out,quality=82); print(out,S.size)
