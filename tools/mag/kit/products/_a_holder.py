"""Agent a: shared builder for the LF cylinder holders / connectors / feeders (Ф30). Not a product file."""
import math
from lib import grp, rbox, cyl
from products._a_common import ycyl, window, groove, sweep_tube, bez3, FIN

def holder(L=75, D=30, neck=None, ring=None, grooves=(), windows=(), cable=False, top_hole=False, finish='black'):
    """top at y=0, bottom at y=-L. neck=(r, h) narrower top part; ring=(r, h) step under the neck;
    windows=[(yc, w, h, contact)], facing +X."""
    f = FIN[finish]; R = D / 2.0; parts = []
    y = 0.0
    if neck:
        parts.append(ycyl(-neck[1], 0, neck[0], f, 40)); y = -neck[1]
        if top_hole: parts.append(ycyl(-0.3, 0.2, neck[0] * 0.55, 'black_in', 24))
    if ring:
        parts.append(ycyl(y - ring[1], y, ring[0], f, 48)); y -= ring[1]
    parts.append(ycyl(-L, y, R, f, 64))
    if top_hole and not neck: parts.append(ycyl(-0.3, 0.2, R * 0.4, 'black_in', 24))
    for g in grooves: parts.append(groove(R, g))
    for yc, w, h, contact in windows:
        parts.append(window(R, yc, w, h, 0))
        if contact:                                               # conductor seen in the window
            parts.append(window(R - 1.2, yc, 1.6, h * 0.8, 0, 'alu', 1.0))
    if cable:                                                     # short piece of the cable, as drawn
        pts = bez3([0, 0, 0], [0, 40, 0], [0, 60, 25], [0, 30, 60], 14)
        parts += grp(sweep_tube([list(p) for p in pts], 3.0, 'black'), 'cable')
    return parts
