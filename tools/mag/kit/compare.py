r"""Side by side: the price-list picture of a code next to the model, from views you choose.
    python compare.py MG1 30:20 90:0        (azimuth:elevation in degrees, one panel per view)
Picture: /home/claude/mag/pics/<CODE>.png (crop it yourself from pages200/*.png). Writes out/<CODE>/vs_pic.jpg — open it and look."""
import asyncio, base64, io, os, sys, pathlib
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
KIT = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(KIT)
async def main(code, views):
    glb = os.path.join(ROOT, 'out', code, 'model.glb'); b64 = base64.b64encode(open(glb, 'rb').read()).decode(); T = 360; tiles = []
    pic = os.path.join(ROOT, 'pics', code + '.png')
    ph = Image.open(pic).convert('RGB') if os.path.exists(pic) else Image.new('RGB', (T, T), (230, 230, 230)); ph.thumbnail((T - 20, T - 20))
    bg = Image.new('RGB', (T, T), (214, 218, 226)); bg.paste(ph, ((T - ph.width) // 2, (T - ph.height) // 2)); tiles.append(bg)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width': 520, 'height': 520})
        await pg.goto(pathlib.Path(KIT, 'qa.html').as_uri()); await pg.wait_for_function('window.__ready===true')
        for v in views or ['35:25']:
            az, el = v.split(':'); u = await pg.evaluate('([a,b,c])=>window.__show(a,b,c)', [b64, float(az), float(el)])
            im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((T, T)); ImageDraw.Draw(im).text((6, 6), f'az={az} el={el}', fill=(0, 0, 0)); tiles.append(im)
        await b.close()
    s = Image.new('RGB', (T * len(tiles), T)); [s.paste(t, (i * T, 0)) for i, t in enumerate(tiles)]
    ImageDraw.Draw(s).text((6, 6), code + '  picture | model', fill=(0, 0, 0))
    out = os.path.join(ROOT, 'out', code, 'vs_pic.jpg'); s.save(out, quality=85); print(out)
if __name__ == '__main__':
    asyncio.run(main(sys.argv[1], sys.argv[2:]))
