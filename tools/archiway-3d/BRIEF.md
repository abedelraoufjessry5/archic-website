# ARCHI WAY 3D models — brief for the build agents

Owner: Abu Ra'ouf (ARCHIC, Baghdad). Site: archic.co, section ARCHI WAY = wall switches and sockets (plates).

## RULE NUMBER ONE — nothing invented
- Every shape, opening, button, knob, lens, slot, colour and print comes from **that product's own photo** in `photos/<id>.jpg`. Nothing else.
- The photos are straight-on front views only. Anything no photo shows (the side profile, the back, the depth of a socket) is kept as the **plainest possible shape** and written in your NOTES file as "not visible, kept plain". No "typical" details, no guessed screws, no decorative bevels.
- The 4 finishes of one model share the same geometry; only the finish material changes. If a photo of one finish shows a different part colour (e.g. chrome toggle on one, gold on another), follow that photo for that finish.
- A missing model is better than a wrong one: after 5 rounds that still don't match, write FAILED + reason in your notes and move on.

## Files (all in /home/claude/way3d)
- `photos/<id>.jpg` — 720x720 front photo of every site id (93). `products.json` — every id with its site name, description, specs, Zoho code and Zoho name (Zoho name tells you the function: "5pin socket 13A", "45A GRID SWITCH", "satellite +computer", ...).
- `way_lib.py` — SHARED, DO NOT EDIT: `plate(fin, holes=[...])` the 86x86x9 cover plate (face at z=0, facing +Z, centred), `mark(fin)` the ARCH print bottom right (taken from the photos — add it only if the product's photo shows it, which is nearly always), `rrect`, `slab(poly, z0, z1, matkey)`, `finish(fin)`, `px(x_px, y_px)` photo pixel -> mm, `PX_PER_MM` (6.51), materials in `MATS` (`way_DG/WH/GD/BK/FR`, `way_dark`, `way_red`, `way_chrome`, `way_brass`). `lib.py` (also shared, do not edit) has `cyl`, `ball`, `rbox`, `lathe`, `grp`, `mat`, `tv`.
  If you need a new material or helper, define it inside your own product file (or `products/_<yourletter>.py`), never in the shared files.
- `products/pAW401.py` — a finished example (blank plate): copy its shape.
- `python3 build_way.py AW101` -> `out/AW101DG.glb` ... one GLB + rig.json per id in `IDS`.
- `python3 compare_way.py AW101WH` -> `out/AW101WH_vs_photo.jpg` (photo | model front | 3/4 | side). **Open it with the Read tool and look.** Compare every finish you build at least once.

## How to build one model
1. Open the photos of all its finishes. Measure in px (numpy on the JPG): positions and sizes of every opening/part; convert with `px()` / `PX_PER_MM`. The plate in the photo is ~560 px; check its bbox in your photo and correct the centre if needed.
2. `products/pAWxxx.py` defines `NAME` (kebab-case English), `IDS` (only the ids that exist in products.json for that base code), `RIG`, `build(fin)`.
3. Openings: cut them with `plate(fin, holes=[...])` and put a dark recess (`way_dark`) behind, a few mm deep (depth not visible -> plain). Raised parts (rocker, knob, lens, toggle, module face) are separate meshes in front of the face, height as read from shading only if obvious, otherwise 1-2 mm and noted.
4. Group explodable parts with `grp(parts, 'rocker')`, `'knob'`, `'module'` etc. Everything else is body.
5. `RIG = {"height": 86, "light": False, "explode": {"rocker": [0, 0, 18]}}` (mm; explode offsets push the part toward the viewer). No clips, no light.
6. build -> compare -> fix until outline, every opening and part position, proportions and colours match the photo. Usually 2-4 rounds.

## Your output
- GLBs in `out/`, product files in `products/`.
- `notes/<yourletter>.md`: per base code — DONE / FAILED, what was measured, what was assumed or kept plain, anything that differs between finishes.
- Final message back: one line per base code (done / failed + why). Keep it short.
