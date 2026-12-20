# Task: trace the real cross-section (end face) of aluminium LED profiles from studio photos

Context: ARCHIC lighting website. Each product below is an aluminium/silicone LED profile photographed in a studio.
We will re-render each profile as a clean catalogue image: the body is extruded from YOUR traced outline, and the end
face shows the real photo. The owner's rule: it must match reality 100%; nothing invented. So trace exactly what is in
the photo. Never guess a shape you cannot see.

Raw photos: /mnt/user-data/uploads/ايتمات ارجي جديد/DSC0NNNN.JPG (4240x2832 after EXIF transpose).
Helpers (in /home/claude/prof/tools):
- python3 grid.py <frame> x0 y0 x1 y1 out.png [scale] [rot_deg]   -> crop of the raw photo, optionally rotated CCW by rot_deg about the crop centre, with a labelled pixel grid. Coordinates on the grid = LEVELED CROP coordinates.
- python3 overlay.py trace.json out.png [scale]                    -> draws your polygons on the leveled crop for checking.
Use the Read tool to look at the PNGs. Make a small downscaled view of the whole frame first to find the end face.

For EACH product:
1. Look at all listed frames (and only those). Pick the frame where the END FACE (cut cross-section) is seen most
   head-on and largest. If no frame shows the end face, write {"id":..., "no_end_view": true, "note": "..."} and move on.
2. Choose a crop box around the end face with ~4% margin, and rot (degrees, CCW positive, PIL convention) so the
   section's base/bottom edge is horizontal. The end face should be upright: cover/diffuser (if any) on TOP.
   If in the photo the cover is at the bottom or the side, still give rot so that the cover ends up on top (e.g. 180 or 90).
   NOTE: rot is applied about the crop centre with expand=False, so make the crop roughly square and large enough
   that nothing is cut off after rotation.
3. In the leveled crop, trace:
   - "outer": the closed outline of the WHOLE end face (aluminium + cover together), clockwise, following every external
     step, lip, flange, groove opening and curve. Sample curves every ~1-2% of the width. Typical 10-60 points.
     Do not include internal cavities (they will show from the photo). Open slots/grooves that cut into the outer edge
     (e.g. T-slots at the base) DO count: follow them.
   - "cover": the closed outline of the diffuser/cover part only (opal/smoke/clear plastic), as seen on the end face.
     Include its real shape (flat, curved/domed, raised edges, lips). Omit if there is no cover.
4. Verify with overlay.py at a scale where you can see ~1-2 px accuracy (zoom into parts with grid.py if needed).
   Iterate until the red/green lines sit exactly on the real edges. Check every corner.
5. Fill also: "frame", "crop":[x0,y0,x1,y1], "rot", "body":"silver"|"black"|"white"|"beige", "cover_type":"opal"|"smoke"|"clear"|"none",
   "cover_color_note" (e.g. "milky white"), "notes" (anything unusual: label sticker, bent piece, end caps...).
   Also "long_view_frame": a frame number that shows the length of the profile best (for checking colours), and
   "cover_long_shape": describe how the cover looks along the length (flat / domed / raised edges / flush / recessed).
6. Save /home/claude/prof/trace/<id>.json (one per product) and the final overlay as /home/claude/prof/trace/<id>_overlay.png.

Final answer: one line per product: id, frame, number of outer/cover points, and anything you were unsure about.
Be precise and honest; if part of an edge is hidden or blurred, say which part.

## ADDITION (important) — perspective correction field "rect"
The camera never sees the end face perfectly head-on, so the traced outline keeps some perspective (e.g. a wall that
is really vertical looks slanted). For each product ALSO give "rect": 4 points [TL, TR, BR, BL] in leveled-crop
coordinates that in reality form an axis-aligned RECTANGLE on the end face — normally the 4 outer corners of the main
body (for sections with flanges: the two flange tips on the top line and the two bottom corners only if they are
symmetric and the real shape is a rectangle between them; otherwise pick 4 corners of the box part). Put them exactly
on the corners. If the section has no 4 points that are truly a rectangle, give "rect": null and say why.
