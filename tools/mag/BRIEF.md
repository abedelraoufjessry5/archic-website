# ARCHIC magnetic range: 3D models + product data from the price lists

Client: ARCHIC (archic.co), Iraqi architectural-lighting brand. Owner: Abu Ra'ouf. These products go on the website,
in ARCHI › Magnetic track, each with its own 3D product page. The owner wants it fast (about an hour), but correct.

## RULE NUMBER ONE: nothing invented (the owner's top priority)
- Every shape, size, part and colour comes from **that code's own picture in the price list**, its **drawing**
  (the MG and MS lists have cross-section drawings with dimensions), and its **SIZE column**. Nothing else.
- A part the picture does not show is left out, or kept as the plainest possible shape. No decorative or "typical"
  details, no guessed features. A missing model is better than a wrong one: if you cannot read a picture, set
  `"model": null` and `"status": "failed: <reason>"` for that code, and move on.
- Text/logos only where the picture shows them.
- **No prices anywhere** (not in data, names or descriptions).

## Inputs (read only)
- `pages200/<LIST>-<page>.png`: each price-list page at 200 dpi. **Look at them** (Read tool) to see pictures, drawings and rows.
- `pages200/<LIST>-<page>.txt`: the same page as text (pdftotext -layout), for codes, sizes, wattage, CCT, beam, etc.
- `pages200/<LIST>.pdf`: the original (pdfimages can pull the embedded pictures at full resolution if a crop is too small).

## Your outputs (only yours: never edit another agent's files)
1. `pics/<CODE>.png`: the code's picture cropped from the page (PIL crop of pages200/*.png, or pdfimages). One per code.
   Colour variants of one shape may share the same crop: still save one file per code.
2. `kit/products/<prefix>_<shape>.py`: one file per **shape** (prefix = your agent letter, e.g. `b_track20.py`).
   `VARIANTS` holds one entry per order code (colour / length / wattage variants of the same shape). See `kit/products/_example.py`.
3. `out/<CODE>/model.glb` + `rig.json` (made by `python3 kit/build.py CODE ...`) and `out/<CODE>/vs_pic.jpg` (made by `python3 kit/compare.py CODE 35:25 0:0 90:0`).
   **Open vs_pic.jpg and look**: proportions, cross-section, number of heads/cells, end caps, adapter, colours must match the picture.
   Fix and rebuild until it honestly matches (2–3 rounds is normal). One compare per shape is enough when variants only change colour.
4. `data/<letter>.json`: a JSON list, one object per code, written as you go (rewrite the whole file each time):
```json
{"code": "MG1", "series": "MG", "list": "MG Magnet Light", "group": "Tracks",
 "name_en": "Magnetic track 20 mm, recessed", "name_ar": "مسار مغناطيسي 20 مم، غاطس",
 "desc_en": "One or two plain sentences of what it is and how it is installed, only from the list.",
 "desc_ar": "نفس الوصف بالعربي، جمل بسيطة.",
 "sp": {"power": "12W", "cct": "3000K", "beam": "24°", "voltage": "48V DC", "dimensions": "L1000*W27*H52 mm",
        "finish": "Black", "material": "Aluminium", "installation": "Recessed", "cri": "Ra>90"},
 "pic": "pics/MG1.png", "model": "MG1", "status": "ok"}
```
   - `group` is one of: `Tracks`, `Connectors & corners`, `Linear lights`, `Grille lights`, `Spots`, `Pendants & suspended`,
     `Power supplies & feeds`, `Accessories`. (Pick the closest.)
   - `sp`: only keys the list gives a value for; copy values as written (units kept). Skip empty / "~" values.
   - Names: plain and descriptive, in English and Arabic (Arabic as used in Iraq/Lebanon lighting trade: مسار مغناطيسي، إنارة خطية، سبوت، زاوية وصل، باور سبلاي...). Include the distinguishing variable (length, wattage, colour).

## Model conventions
- Units mm, Y up, exported in metres by build.py. Centre the model on x = 0, z = 0.
- **Light face up**: the light-emitting face (lens / opal / cells) is the top face at y ≈ 0 and looks +Y; the body and the
  track adapter are below it (y < 0). The product viewer turns it over to show it lit. Tracks and channels: the open side
  (where modules click in) faces +Y, same idea. Pendants: canopy at top, light at the bottom — for these put the light
  face at the bottom and set `"hang": true` in RIG.
- Long straight pieces (tracks, profiles, linear lights longer than 1200 mm): model a **600 mm piece** of the same
  section and end caps, and keep the real length in `sp.dimensions`. Shorter pieces at their real length.
- Group parts with `lib.grp(parts, name)`: `body` (default), `emit` (the glowing face: lens, opal, LED cells), any other
  name = a part that lifts away in the exploded view (`adapter`, `head`, `cap`, ...).
- RIG (mm): `{"height": <total height>, "light": true|false, "aperture": {"y": <y of light face>, "r": <half width of the
  light face>}, "explode": {"emit": [0, 12, 0], "adapter": [0, -15, 0]}}`. `light: false` for tracks, connectors,
  corners, power supplies, accessories.
- Materials in `kit/lib.py` MATS: black, gloss, white, grey, grey_dark, gold, alu, steel, opal, lens, led, copper,
  black_in, white_in. Add a new one in your own product file if needed (never edit lib.py: other agents use it).
- Cross-sections: `trimesh.creation.extrude_polygon(shapely Polygon)` (see `_example.py: extrude_x`), round parts with
  `lib.lathe(profile)` or `lib.cyl`, boxes with `lib.rbox(ext, pos, mat, rad)`.
- Keep files small: a few thousand triangles per product is plenty.

## Machine
Two CPUs shared by several agents: run compare.py with 2–3 views only, don't run builds in parallel loops, no big renders.

## When done
Print a short summary: codes done, codes failed (with reason). Your data file must list **every code of your range**.
