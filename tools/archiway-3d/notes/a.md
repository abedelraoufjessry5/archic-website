# Agent A notes: AW101–AW106 (rocker plates)

Helper: `products/_a.py` (no shared file edited). All 24 ids were built and compared against their photos (`out/<id>_vs_photo.jpg`).

## Findings that apply to every plate (for the lead)
- **Plate size in the photos is not 560 px.** On every AW101–AW106 photo the plate face spans x 94..626 px and y 83.5..626.5 px, which is **532 x 543 px, centred at (360, 355)**. `way_lib.px()` assumes 560 px centred at (360, 360), so it places parts about 5 % too close to the centre and about 0.8 mm too high. I used my own `ppx()`, which maps each axis to the measured plate box.
- **Corner radius:** the corner profile in the BK/DG photos (AW101, AW102, AW106) reaches the straight edge 5–8 px from the corner. That is **R ≈ 8–9 px ≈ 1.3–1.5 mm**, not the 3 mm (19 px) in `PLATE_R`. I kept `PLATE_R` so all models stay consistent. If you change it in way_lib, my models pick the new value up on rebuild.
- **ARCH print:** I use the shared `mark()` with the texture unchanged. `mark_at_photo()` only moves its quad so that MARK_BOX lands at the right photo pixels relative to the measured plate box (about 2 mm further right and lower than `px()` puts it). It is grouped with the rocker/button because the print sits on that part.
- The photo plate is about 2 % taller than wide (543 vs 532 px). The model plate stays 86 x 86.
- Specks on the WH photos (for example the tick at 187,95 on AW101WH and at 317,626 on AW105WH) appear on WH only, so I treated them as dust and did not model them.
- The QA render makes all finishes look lighter than the photos (RoomEnvironment + ACES). The face colours are the shared `way_*` materials and I did not change them.

## Shared construction (`rocker_plate`)
- In every photo the whole face is the moving part (rocker or push), with no frame around it. I split the 86x86x9 plate into a back body (z −9..−2) and face piece(s) (z −2..0, same outline, same finish). **Rocker thickness of 2 mm: not visible, kept plain.** The side and back are plain slabs.
- Split lines between rockers: a dark line 3–4 px wide in all photos, so the gap is **0.55 mm**, running the full height to both edges. It has a thin `way_dark` floor on the body at the bottom of the gap.
  - In the WH photos the gap is mid-grey for the top and bottom ~12 mm and black in between (the mechanism shows through). On GD/DG/BK it is dark all along, with a few small lighter bits of mechanism at about 1/3 and 2/3 of the height.
  - I modelled it as a uniform dark floor and did not model the mechanism bits. A finish-coloured floor at the ends would make the line vanish in a render with no occlusion.
- Explode: `rocker` (or `button`) [0, 0, 18].

## AW101 1-gang switch: DONE (DG, WH, GD, BK)
- One face piece covering the whole plate. No split line, dot or print on it in any of the 4 photos, only ARCH at bottom right.

## AW102 2-gang switch: DONE (DG, WH, GD, BK)
- Split measured at x = 357–360 px in all 4 photos, giving 0.0 mm. Two equal rockers. No dot or print on the rockers.

## AW103 3-gang switch: DONE (DG, WH, GD, BK)
- Splits at x = 269–271 / 448.5–451 px, giving −14.5 / +14.5 mm (equal thirds within 0.2 mm). No dot or print.

## AW104 4-gang switch: DONE (DG, WH, GD, BK)
- Splits at x = 224–226 / 359–361 / 494–495.5 px, giving −21.8 / 0 / +21.8 mm (equal quarters within 0.3 mm). No dot or print.

## AW105 switch with indicator, marked 45A: DONE (DG, WH, GD, BK)
- One face piece, no split line.
- Indicator window measured on WH/GD: x 330.5..388, y 225.7..244.7 px. That is a 9.3 x 3.05 mm rounded rectangle (corner ~0.45 mm, 2–3 px) centred at (−0.1, 18.9) mm.
  - It is cut through the rocker with a dark floor.
  - The red lens is inset 0.2 mm, which gives the thin dark edge seen in the photos.
  - **Lens depth: not visible, kept flush** (top at −0.05 mm).
- Lens material `a_lens` (72, 4, 10), roughness 0.8, defined in `_a.py`. The photo lens is about (60, 19, 24) on DG. I tuned the value so the QA render keeps the photo's lens-to-face contrast; the earlier glossy red rendered pink from the front.
- "45A" is lifted from the AW105WH photo (box 316,470–390,505 px), not redrawn. Each finish takes its print colour and position from its own photo:
  - WH ≈ grey 116, DG ≈ light (174,167,153), GD ≈ brown (141,72,37), BK ≈ grey (127,121,121), each extrapolated to full print strength.
  - **On the GD photo the 45A sits 8 px (≈1.3 mm) further right than on WH/BK/DG.** The window does not move, so GD follows its own photo.

## AW106 bell push: DONE (DG, WH, GD, BK)
- One face piece (`button` group), with no visible button outline or split.
- The bell symbol (loop, dashed centre line, oval clapper, dashed rim line) is lifted from the AW106WH photo (box 304,394–404,498 px), not redrawn. Its colour and position come from each finish's photo:
  - GD +2,+2 px, BK +1,−1 px.
  - DG is too faint to locate (correlation 0.22), so it stays at the WH position with its very faint lighter colour, as in the photo.
- On BK the bell is clearly visible in the photo but faint in the QA render. This is the same lighting effect as the shared ARCH mark (photo colour 64 on face 30).
- **Push travel and depth: not visible, kept plain.**
