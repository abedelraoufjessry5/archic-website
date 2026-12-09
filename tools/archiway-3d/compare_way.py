r"""Side-by-side check for one ARCHI WAY id: the real photo (front) next to the model from the front, plus a 3/4 view.
    python compare_way.py AW101WH            -> out/AW101WH_vs_photo.jpg
The photo is a straight-on front view of the plate. The model's face points to +Z, centred at the origin.
Open the image and look at it: outline, corner radius, every opening, button, knob, lens and print must sit where the photo has them."""
import asyncio, base64, io, os, sys, pathlib
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out')

async def main(pid):
    b64 = base64.b64encode(open(os.path.join(OUT, f'{pid}.glb'), 'rb').read()).decode()
    T = 460
    ph = Image.open(os.path.join(HERE, 'photos', f'{pid}.jpg')).convert('RGB').resize((T, T))
    tiles = [ph]
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width': 520, 'height': 520})
        await pg.goto(pathlib.Path(HERE, 'qa.html').as_uri()); await pg.wait_for_function('window.__ready===true')
        for az, el in ((0, 0), (38, 18), (88, 0)):
            u = await pg.evaluate('([a,b,c])=>window.__show(a,b,c)', [b64, float(az), float(el)])
            tiles.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((T, T)))
        await b.close()
    row = Image.new('RGB', (T * len(tiles), T), 'white')
    for i, t in enumerate(tiles): row.paste(t, (i * T, 0))
    ImageDraw.Draw(row).text((8, 8), f'{pid}   photo | model front | 3/4 | side', fill=(200, 0, 0))
    out = os.path.join(OUT, f'{pid}_vs_photo.jpg'); row.save(out, quality=88); print(out)

if __name__ == '__main__':
    for pid in sys.argv[1:]:
        asyncio.run(main(pid))
