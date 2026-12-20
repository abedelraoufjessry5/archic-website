import json, os, shutil, tarfile, hashlib
jobs=json.load(open('jobs.json')); qc={}
for f in ['qc_mine.json','qc_a.json','qc_b.json']:
    if os.path.exists(f):
        d=json.load(open(f))
        for k,v in d.items(): qc[k]=v['keep'] if isinstance(v,dict) else v
shutil.rmtree('deploy',ignore_errors=True); os.makedirs('deploy/real')
m={}
for i,keep in qc.items():
    if i not in jobs or not keep: continue
    slug=jobs[i]['slug']; d=f'deploy/real/{slug}'; os.makedirs(d)
    for n,v in enumerate(sorted(keep),1): shutil.copy(f'fin/{i}/{v}.webp',f'{d}/{n}.webp')
    m[i]={'real':len(keep),'src':f'/3d/real/{slug}/1.webp?v=c1220'}
json.dump(m,open('recut_photos.json','w'),indent=0)
json.dump(sorted(jobs[i]['slug'] for i in m),open('recut_folders.json','w'))
with tarfile.open('recut.tgz','w:gz') as t: t.add('deploy/real',arcname='real')
print('products',len(m),'views',sum(v['real'] for v in m.values()),'no-photo',[i for i in jobs if i in qc and not qc[i]], 'not reviewed',[i for i in jobs if i not in qc])
print(hashlib.md5(open('recut.tgz','rb').read()).hexdigest(), os.path.getsize('recut.tgz'))
