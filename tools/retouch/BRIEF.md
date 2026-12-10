# ARCHIC product photo retouch: brief for every agent

These are real studio photos of lighting products sold by ARCHIC (Baghdad), already cut out (transparent PNG).
The owner's rules, word for word in spirit:
- The product must look REAL. Never change the product's shape, colour, size, parts or proportions.
- Nothing invented: don't draw parts, don't "improve" the design, don't add anything.
- Only fix photo defects: things that are not the product, cut-out mistakes, tape, dust, specks.

## Files
- Helpers: `/home/claude/retouch/rt.py` (read its docstring first). `import sys; sys.path.insert(0,'/home/claude/retouch'); from rt import *`
- Jobs: `/home/claude/retouch/jobs.json`: per frame (DSC number): slug, product name, and the defects to fix, each with
  `n` (the number the owner sees), `type`, `where`, `cat_box` (box in the full-res catalog PNG pixels; the box is ROUGH, look around it).
- Originals are read-only (`load(n)`, `raw_in_cat(n)`). Write only through `save(n, rgba, note)`. Never write anywhere in /mnt/user-data.
- `current(n)` returns your latest saved version, so you can work in steps.

## Method, best first
1. **Remove** (alpha -> 0) what is not the product: floating cut-out leftovers, broken detached wire bits, leftover background
   patches, another product's parts, a stand/box the product sits on. `remove_floating(im, box)` drops alpha islands fully inside
   a box; for pixels attached to the product build a precise mask (colour/brightness thresholds inside the box, `cv2` morphology)
   and `erase(im, mask)`.
2. **Restore from the real photo** where the cut-out wrongly erased part of the product (a hole, a chopped edge, a missing wire):
   `raw = raw_in_cat(n)` is the real camera photo aligned to the catalog canvas (check the printed "mean abs diff" is small,
   under ~6). Copy RGB from `raw` and set alpha 255 only on the exact pixels of the missing product part (build the mask from
   the raw photo: e.g. pixels that differ from the studio backdrop), with a soft 1-2 px alpha edge. This is real pixels, not invention.
3. **Inpaint** only for tape, dust, specks, smudges ON the product: `inpaint(im, mask)` (LaMa). Keep masks tight (the tape/speck
   plus 2-4 px). Large areas: do them in pieces. Only one inpaint runs at a time across agents (a lock), so be patient.

If a fix would need guessing what the product looks like (no real pixels to restore from), DON'T: leave it and say so in your report.
If a box turns out not to be a real defect (it's part of the product), leave it and say so.

## Checking (mandatory)
- Look before and after with the Read tool: `preview(im, box, '/tmp/<you>_x.jpg', pad=...)`, and `before_after(n, [boxes])`
  (writes `/home/claude/retouch/out/ba/DSCnnnnn.jpg`). Zoom into each fix. Check edges: no halos, no grey fringes, no smears,
  no repeated patterns, no change to the product outline elsewhere.
- Compare: `np.abs(load(n).astype(int)-current(n).astype(int)).sum(-1)>0` should be nonzero only around the defects.

## Report (your final message)
One line per frame: DSC number, the defect numbers fixed, how (removed / restored from photo / inpainted), anything left and why.
