# Agent D — notes

Helpers: `products/_d.py` (photo measuring, tracing, decals, my own materials `d_*`). Shared files not touched.

## Measuring method (all bases)
- Plate edges found per photo as the strongest brightness step on 11-17 rows/columns (`plate_box`). Single plates measure
  ~533 px wide (not 560 as way_lib assumes; the 560 includes the soft shadow halo).
- The photos are NOT square-scaled: the same 86 mm plate measures 473-558 px tall vs 531-535 px wide. So every
  measurement is mapped with separate x / y scales from that photo's own plate edges (`Map`). Plates taken as 86 x 86.
- Same geometry for the 4 finishes; positions measured on the sharpest photos (DG / GD), then checked on every finish
  with compare_way (all 26 ids compared).
- Small offsets of deep / proud parts in the photos (pin lower, F face higher) are parallax of the camera, so the
  parts are kept concentric with their opening.
- The renders show way_dark as mid grey under the viewer light. That is the material, not the geometry.

## AW301 TV socket — DONE (4 finishes)
- Round opening: centre (0.05, 0.45) mm, r 5.85 mm (DG/GD fitted circle; WH/BK edges too soft to fit, checked by eye).
- Inside as seen: near-black receptacle wall, faint slotted collet ring (r 3.2-4.6, very dark), bright hollow pin
  (r 1.45 / 1.1, from the 9 px / 7 px ring). Collet slots not modelled (only faint). Depth of all inner parts NOT VISIBLE,
  kept plain (flat steps between -8 and -2.5 mm).

## AW302 TV socket, threaded connector — DONE (4 finishes)
- Round opening (0.02, 0.07) r 5.78. Bronze toothed ring TRACED from AW302DG (red above blue mask, r < 34 px), colour =
  median of the 4 photos (103,84,66). Grey disc r 2.6, hollow pin r 1.4 / 1.05. Teeth outline is lumpy (photo is ~70 px
  across); depth NOT VISIBLE, kept plain. Threads along the body are not visible from the front, not modelled.

## AW303 TV + data — DONE (4 finishes); AW304 TV + telephone — DONE (4 finishes)
- Same plate layout on both (AW304 re-measured: within 1-2 px). Round opening (-12.2, 0.45) r 5.95; square opening
  x 5.73..19.12, y -7.2..7.2 (13.4 x 14.4 mm).
- F connector: chrome base ring r 4.7 and barrel r 4.1 (two outlines in the photo), white face r 3.7, centre hole r 0.65.
  Protrusion NOT MEASURABLE (the photo shows the barrel side but no scale for depth): kept at 2 mm. Thread not modelled.
- Shutter x 6.21..18.31, y -4.38..4.06, recessed (front at -1 mm, NOT VISIBLE, plain) with a 0.8 mm lip at its bottom.
  Symbol (computer / telephone) = dark-line decal taken from each finish's own photo. Shutter colour follows each photo:
  lighter than the plate on DG (161,154,152) and GD (248,222,200), slightly darker white on WH, same black on BK.
- The lit strip below the shutter and the dark band above it in the photos are the opening's walls seen with parallax;
  the opening is modelled straight-walled (no chamfer invented). The RJ45 / phone jack behind the shutter is not visible.

## AW402 Double blank plate — DONE (4 finishes)
- It IS a different shape: wide plate. Width:height measured 1.677 / 1.681 / 1.654 / 1.664 (mean 1.669).
- Height taken as 86 mm (assumed, same as single plates) -> 143.5 x 86 mm. Cross-check: at that scale the ARCH print is
  ~9.7 mm wide vs ~10 mm on the single plates. Corner R3 and thickness 9 as the single plate (side not visible).
- ARCH print bottom right: way_lib mark(), moved right so its offsets from the corner match the photos (4.0-4.2 mm).
- compare_way's fixed camera crops the wide plate; it was checked with a 0.6-scaled copy (/tmp only, not in out/).

## AW501 Mounting frame, single — DONE; AW502 Mounting frame, double — DONE
- Traced from the photo: black frame outline (incl. edge notches), opening with its clip notches, 4 round eyelets
  (grey discs), 2 side slots and the small cut-outs. The opening carries the white protective cover from the photo;
  its moulding lines are the photo's own pixels on a flat cover.
- A white part shows along the top/right edges (behind the frame, parallax): plain white slab of the frame outline.
- SIZE UNKNOWN: each photo is scaled to fill its frame, so it doesn't tell the size against the 86 mm plate. AW501 black
  frame set to 86 x 86 (assumed). AW502 height 86 (assumed), width from its own 625 x 370 px -> 145.3 mm. Frame 2 mm and
  white part 2 mm thick: NOT VISIBLE, plain. Material way_FR (shared), lighter than the near-black in the photo.
