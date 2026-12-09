# Agent B notes: AW107, AW108, AW109, AW110, AW123

Helpers are in `products/_b.py`. `way_lib.py` and `lib.py` are unchanged.

## Applies to all five
- **The plate scale differs from way_lib's assumption.** In these photos the plate is not 560 px wide. It measures about 532 x 545 px (AW1xx photos, centre about (360, 355)) and about 540 x 517 px (AW123 photos). The rings, lenses and bezels are perfectly round, so the photos are not stretched. `PMap(pid)` measures each photo's own plate box and places every part relative to that box. Positions use the scale of each axis, and round sizes use the mean of the two. With `px()` / 6.51 everything would come out about 4 % too small and slightly off-centre.
  The shared `mark()` also uses 6.51, so the ARCH print sits about 2 mm further from the edge than in the photos. This is for the lead to check. I did not touch it.
- **Prints, symbols, scales, the lens and the display window are crops of each finish's own photo.** Nothing was redrawn. For transparent prints, alpha is how far a pixel stands out from a smooth background fit: a quadratic fit for knob prints, a 9 px median for thin strokes. The colour is the photo pixel.
- **Not visible, kept plain:** sides, back, the depth of every opening (a dark slab a few mm behind plus a dark lining of the opening wall), and the height of every raised part. Each height is one constant at the top of its product file, so it is easy to change.
- **Renderer colours:** in `compare_way` the GD and DG plates render lighter than the photos. This comes from the shared materials and lighting, not from these files.

## AW107 rotary dimmer: DONE (DG, WH, GD, BK)
- **Measured on all 4 photos:** the opening is centred at (0, 0) ±0.3 mm. The dark ring is at r 19.3–19.6 mm. Built as an opening of r 19.9 and a knob face of r 18.8.
- **Print on the knob face:** the lamp symbol and the tapered scale arc. It is taken from each finish's own photo.
- **DG differs:** its photo shows the knob turned about 160°, and it is kept as seen.
- **Kept plain:** the knob height, KNOB_H = 3 mm. The WH photo shows a shadow under the knob, so it does stand out, but the height cannot be read from a front view. The knob is a flat cylinder with no grip, chamfer or edge rounding. The DG photo shows a darker band at the face edge that may be a rounded edge; it was not modelled.

## AW108 rotary fan control: DONE (DG, WH, GD, BK)
- **Measured:** the same opening and knob as AW107, re-checked on the AW108 photos (centre ±0.4 mm, ring r 19.4–19.5).
- **Prints:** the fan symbol on the knob, and the scale on the plate (1–5, tick arcs, ON OFF). Both are taken from each photo's own crop.
- **DG differs:** its photo shows no scale on the plate, only a very faint ON OFF below the knob, so it is built as seen (almost blank). The AW108DG photo also frames the plate smaller (524 px), and its own box is used.
- **Kept plain:** KNOB_H = 3 mm, as in AW107.

## AW109 motion sensor: DONE (DG, WH, GD, BK)
- **Measured:** the lens is centred at (0, 0) ±0.2 mm. The thin black ring is at r 11.8–12.1 mm. Built as an opening of r 12.3 and a lens of r 11.6.
- **Lens look:** the faceted pattern, colour and highlight are an opaque crop of each finish's photo, laid on the dome.
- **Kept plain:** the dome height, LENS_H = 2 mm, as a plain spherical cap. It is not visible in a front photo.

## AW110 door indicator panel: DONE (DG, WH, GD, BK)
- **Measured on WH and checked on the other three (within about 0.5 mm):**
  - rectangular opening: x −33.0..32.8 mm, y −28.1..28.1 mm
  - module: 0.5 mm inside the opening
  - black window: x −23.8..23.3 mm, y −12.7..23.2 mm, corner radius about 1.3 mm
- **Window and bell:** the window (DO NOT DISTURB red frame, PLEASE CLEAN UP green frame, the glass) is mapped from each photo's own detected window box. The bell is a print crop.
- **Kept plain:** the module and window sit flush with the plate. Whether they stand out or sit back is not visible.
- **Colour:** the module colour equals the plate colour in all four photos.
- **Grouping:** the module is an explodable `module` group.

## AW123 3-gang toggle switch: DONE (DG, WH, GD only)
- **Measured (AW123 photos):**
  - bezel centres: x −19.35 / 0 / +19.35 mm, y −0.6 mm
  - bezel r 8.3 mm (51 px, round)
  - round dark opening r 4.55 mm, concentric with the bezel
  - inner collar r about 2.8 mm (a thin highlight arc)
  - ball r 3.9 mm (48 px). In the front view its centre is 3.7 mm below the bezel centre; the lever is down in all photos.
- **Colours, followed from each photo:**
  - Bezels are the plate colour in each finish, with a thin dark seam round each one (visible in all three photos).
  - The balls are polished silver in all three. Zoho calls the WH and GD levers "golden", but the photos show silver and were followed.
  - The shaft reads dark polished metal in all photos, so it uses dark metal.
  - The AW123GD plate is champagne in its photo (168,153,132), not the rose-gold of every other GD photo (222,172,137). It gets its own material, `b_gd123` (162,143,121), scaled like way_GD; the plate slab is built the same way as `plate()`.
  - The ARCH print is light grey/silver in all three AW123 photos, so `mark('WH')` is used on every finish.
- **Kept plain:**
  - bezel height 1 mm
  - lever length and angle: the front view cannot show them. The ball centre is set at the lowest height that clears the bezel (BALL_Z = 5.9 mm), and the lever is straight from the opening to it.
  - The outer balls in the photo look shifted outward, which suggests they stand further out than this. The amount cannot be measured, so BALL_Z is a deliberate minimum.
- **Grouping:** the levers are an explodable `toggle` group.
