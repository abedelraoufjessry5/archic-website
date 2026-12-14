# Pull every embedded picture out of the price-list PDFs at native resolution (alpha from smask kept), with its place on the page.
import fitz, json, glob, os
out = []
for pdf in sorted(glob.glob('/home/claude/mag/pages200/*.pdf')):
    name = os.path.basename(pdf)[:-4]; doc = fitz.open(pdf)
    for pno, page in enumerate(doc, 1):
        for info in page.get_image_info(xrefs=True):
            xr = info['xref']
            if not xr: continue
            pix = fitz.Pixmap(doc, xr)
            sm = doc.extract_image(xr).get('smask') or 0
            if sm:
                try: pix = fitz.Pixmap(pix, fitz.Pixmap(doc, sm))
                except Exception: pass
            if pix.n - pix.alpha > 3: pix = fitz.Pixmap(fitz.csRGB, pix)
            fn = f'emb/{name}-{pno}-x{xr}.png'
            if not os.path.exists(fn): pix.save(fn)
            out.append(dict(pdf=name, page=pno, xref=xr, file=fn, w=pix.width, h=pix.height, alpha=bool(pix.alpha), bbox=[round(v, 1) for v in info['bbox']]))
json.dump(out, open('emb.json', 'w'), indent=0)
print(len(out), 'images')
