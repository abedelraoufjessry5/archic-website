# Agent C — AW201–AW206 (wall sockets)

All 24 ids built (4 finishes per base, every id in products.json): `out/AW20xDG|WH|GD|BK.glb` + rig.json.
Product files: `products/pAW201.py` … `pAW206.py`. Helpers: `products/_c.py` (shared files are not touched).
Every id was compared with `compare_way.py` and checked by eye.

## Method (same for every base)
- **Plate box measured in every photo** (strongest intensity step on each side). In these photos the plate is
  **532 px wide, not 560**, and the height varies between photos (502–546 px), so the photos are slightly squashed
  vertically. Each photo is mapped onto the 86 x 86 plate with its own x and y scale (`_c.Map`), so parts keep
  their true place relative to the plate edges.
- **Plate colour** = a smooth 2nd-order colour surface fitted to the plate pixels (the gold and white plates have a
  lighting gradient); a feature = pixels that differ from that surface.
- **Openings are traced, not drawn.** Threshold → cv2 contours → shapely polygon → simplified (0.6 px) and pixel
  spikes under 0.12 mm removed. Geometry comes from one reference photo per base (the GD photo: best contrast against
  black holes and dark rims). It is shared by the 4 finishes. Colours, brass and shutters come from each finish's
  own photo.
  - *outer outline* = plate cut-out.
  - *core* = the black hole (dark pixels for line / 2-pin openings). For openings filled with brass, the core is
    the outline shrunk by the rim width (0.4–0.55 mm, measured).
  - *rim* = the thin band of the socket module face that shows between cut-out and hole. In the photos it is brown
    on GD, light on WH and dark on DG/BK. Its colour is sampled from each finish's photo.
  - *brass* = brass-coloured / lit pixels inside the core of **each finish's own photo**, so the brass shape
    differs a little between finishes as the photos do.
- **Rocker**: the frame outline is traced. The face is that outline less the dark gap line (0.55 mm; 0.45 mm on
  AW204). Face colour is sampled per finish.
- **Neon**: the frame outline is traced. The lens is that outline less the 0.5 mm dark frame, using the shared
  `way_red`.
- **ARCH print**: the shared `mark()` texture, moved onto the letters' position in each photo. The offset is
  measured against the AW401 photo the texture was cut from. On AW204 the print is also scaled, because that photo
  has a different scale.
- Colours sampled from a photo are converted by their ratio to that photo's plate colour, then multiplied by the
  way_lib finish colour. This keeps the photo's contrast. Hole interiors use an own near-black `c_hole`.

## Kept plain / assumed (not visible in any photo)
- Plate: way_lib's plain 86 x 86 x 9 slab, R3 (AW204: same build at 144 x 86, see below).
- Depth of the holes and ports is not visible. Module face sits 0.4–1.0 mm behind the face, a flat dark floor 1.8 mm
  behind, and the cavity ends at 6 mm. Brass and shutters are flat plates 1.3–1.75 mm behind the face. The shape of
  the contacts in depth is not visible.
- **Rocker height**: flat, 1.2 mm proud of the face (gap floor at −2.5 mm). Every photo shows a shaded band at the
  top or bottom of the rocker. This is its tilt, i.e. the switch position, and it differs between photos (top on
  DG, bottom on GD). It is **not modelled**: the rocker is kept flat in one sampled colour. Explode group:
  `rocker` (+18 mm).
- Neon lens: flat, 0.25 mm behind the face.
- No screws, clips, back box or side profile anywhere.

## AW201 universal socket with switch — DONE
Reference AW201GD (plate 535 x 546 px). Earth opening (keyhole) 9.5 x 19.2 mm at (−8.5, −1.1) with brass contacts
on the right half (all 4 photos show brass). Two line openings about 12.8 x 10 mm at y −18. Rocker 13.0 x 19.8 mm
at (21.1, 15.3). Neon 4.2 x 9.9 mm at (22.3, −17.2).

## AW202 universal 2-pin + 3-pin with switch — DONE
Reference AW202GD. Top row: two 2-pin D-shaped openings, 8.8 x 9.1 mm, at x −27.3 / −9.5, y 25. Horizontal neon
10.1 x 4.3 mm at (6.4, 24.9). Rocker 12.9 x 20.3 mm at (24, 21). Below: earth keyhole 9.6 x 18.8 mm at (−0.2, −4.5)
with brass, and line openings at x ±9.4, y −21.7.

## AW203 universal with USB-A + USB-C — DONE
Reference AW203GD. USB-A cut-out 15.1 x 7.6 mm at (−18.9, 18.1). USB-C stadium 10.2 x 4.5 mm at (2.8, 19.7).
Rocker 13.2 x 19.9 mm at (21, 15.4). Earth and line openings as on AW201. **No neon** (none in any photo).
- Inside the USB ports, the lit parts of each finish's photo (shell lip, tongue strip, contact pads) are traced and
  modelled as thin flat plates in their sampled colours. The real 3D tongue and shell depth are not visible.
- The earth opening on AW203 is dark in all photos, with only dim brass bits. Only clearly brass pixels are kept,
  so the opening is almost all black, as in the photos.

## AW204 double universal socket — DONE
Reference AW204GD. **Plate size**: the photo gives only the aspect, 648 x 387 px = 1.672. The height is taken as
86 mm like the single plates, so the width is **144 mm** (assumed). Corner R3 and thickness 9 are the same as
way_lib. The plate is built with `_c.plate_wh` (same construction as `way_lib.plate`).
- Two rockers 12.5 x 20 mm at x ±10, y 16.7.
- Two earth keyholes 9.2 x 18.8 mm at x ±36.4, y −2.9.
- Four line openings at x ±27.1 / ±45.7, y −19.8.
- Two neons 4.1 x 9.9 mm at x ±10, y −18.5.
- The contacts on this model are **dark bronze, not bright brass**, in all 4 photos. They are traced with a "warm
  pixel" rule, and their colour is sampled per finish (metallic).
- The compare front view crops the wide plate (the camera fits the height), so the print bottom right only shows in
  the 3/4 view.

## AW205 round-pin socket with switch — DONE
Reference AW205GD. Top round hole 11.2 x 10.8 mm at (−7.5, 6.6). Two round holes, 9.1 mm, at (−20.3, −18.8) and
(5.4, −18.9). Rocker 13 x 20 mm at (20.8, 15.4). Neon 4 x 9.8 mm at (22.2, −17.4).
- The grey shutter visible in each hole (a disc low in the small holes, a bar at the top of the big hole) is traced
  from each finish's photo. It is modelled as a flat plate in its sampled colour.

## AW206 recessed round socket — DONE (simplest of the six; inner details partly plain)
Reference AW206GD. Circles measured from the photo:
- Plate cut-out / insert rim, Ø 302 px = **Ø 49 mm**.
- Recessed well, Ø 249 px = **Ø 40.4 mm**.
- Two pin holes, Ø 39 px = **Ø 6.3 mm**, at x ±9.3 mm, y +0.6 mm.

Each finish has its own ring and well colour: smoky grey on DG, white on WH, translucent bronze on GD, black on BK.
The brass earth clips at the top and bottom are traced from each finish's photo; on some photos only the lit part of
the clip is picked up, so the top clip can come out smaller than in the photo.

Kept plain / not modelled:
- The well depth (flat floor 8 mm behind the face) and its wall.
- The two side keying ribs at 3 and 9 o'clock inside the well. They are faintly visible in the photos but not
  modelled.
- The slight step on the insert rim.
- No shutters (none visible).

## Differences between finishes followed from the photos
- Rocker, rim, shutter, ring and well colours are sampled per finish.
- Brass outlines are per finish.
- AW204 contacts are bronze in every finish.
- AW203: the earth opening shows almost no brass in any finish.
