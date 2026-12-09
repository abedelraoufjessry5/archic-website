"""AW110 Door indicator panel (Zoho: door bell switch with "do not disturb").
A rectangular module sits in a rectangular opening of the plate (thin dark gap all round); on the module a black window
with the two boxed texts DO NOT DISTURB (red) / PLEASE CLEAN UP (green) and, below it, a bell symbol.
Measured on the WH photo (relative to its plate box), checked on DG / GD / BK (within ~0.5 mm):
  opening x -33.0..32.8, y -28.1..28.1 mm; module 0.5 mm inside it; window x -23.8..23.3, y -12.7..23.2 mm, corner r ~1.3.
The window (texts, frames, glass) and the bell are crops of each finish's own photo. The module and window are kept flush
with the plate face: whether they stand proud or sit back is not visible in a front photo."""
import numpy as np, trimesh
from way_lib import plate, mark, slab, rrect, PLATE_T
from lib import grp
from shapely.geometry import box as sbox
from products._b import PMap, crop_rgb, print_rgba, tex_mesh, load

NAME = 'door-indicator-panel'
IDS = ['AW110DG', 'AW110WH', 'AW110GD', 'AW110BK']
RIG = {'height': 86, 'light': False, 'explode': {'module': [0, 0, 12]}}

OPEN = (-33.0, -28.1, 32.8, 28.1)       # x0, y0, x1, y1 mm
GAP = 0.5
WIN = (-23.8, -12.7, 23.3, 23.2)
WIN_R = 1.3
BELL_BOX = (318, 438, 402, 522)          # px, around the bell symbol (all photos)


def _win_box(pid):
    """Window box in this photo: the large near-black rectangle (strongest edges round the window area)."""
    a = load(pid).mean(2)
    def edge(p, lo, hi, sign):          # sign -1: lighter -> darker going in +px, +1: darker -> lighter
        d = np.diff(p[lo:hi]) * sign; return lo + int(np.argmax(d)) + 1
    pm = PMap(pid); cx, cy = int(pm.cx), int(pm.cy)
    rows = a[cy - 55:cy - 25, :].mean(0); cols = a[:, cx - 30:cx + 30].mean(1)
    return (edge(rows, cx - 165, cx - 130, -1), edge(cols, cy - 160, cy - 135, -1),
            edge(rows, cx + 125, cx + 160, 1) - 1, edge(cols, cy + 65, cy + 95, 1) - 1)


def _flat(poly, z):
    v, f = trimesh.creation.triangulate_polygon(poly)
    return trimesh.Trimesh(np.c_[v, np.full(len(v), z)], f, process=False)


def build(fin):
    pid = 'AW110' + fin
    pm = PMap(pid)
    x0, y0, x1, y1 = OPEN
    hole = sbox(x0, y0, x1, y1)
    parts = plate(fin, holes=[hole])
    parts.append(slab(hole, -PLATE_T + 0.5, -1.5, 'way_dark'))                       # dark behind the gap
    mod_poly = sbox(x0 + GAP, y0 + GAP, x1 - GAP, y1 - GAP)
    module = [slab(mod_poly, -PLATE_T + 1.0, 0.0, 'way_' + fin)]
    # window: this photo's own window, mapped onto the window outline
    wx0, wy0, wx1, wy1 = WIN
    wpoly = rrect(wx1 - wx0, wy1 - wy0, WIN_R)
    from shapely.affinity import translate
    wpoly = translate(wpoly, (wx0 + wx1) / 2, (wy0 + wy1) / 2)
    bx0, by0, bx1, by1 = _win_box(pid)
    wm = PMap.__new__(PMap); wm.pid = pid                                               # window-box -> WIN mapping
    wm.sx = (bx1 - bx0) / (wx1 - wx0); wm.sy = (by1 - by0) / (wy1 - wy0); wm.s = (wm.sx + wm.sy) / 2
    wm.cx = bx0 - wx0 * wm.sx; wm.cy = by0 + wy1 * wm.sy
    box = (bx0, by0, bx1, by1)
    module.append(tex_mesh(_flat(wpoly, 0.04), wm, box, crop_rgb(pid, box), 'door_window_' + fin, blend=False, rough=0.6))
    # bell symbol
    img = print_rgba(pid, BELL_BOX, k0=2.5, span=4.0, blur=(0.5 if fin in ('WH', 'GD') else 1.0), hp=9)
    (X0, Y1), (X1, Y0) = pm.mm(BELL_BOX[0], BELL_BOX[1]), pm.mm(BELL_BOX[2], BELL_BOX[3])
    from products._b import quad
    module.append(tex_mesh(quad(X0, Y0, X1, Y1, 0.05), pm, BELL_BOX, img, 'bell_' + fin))
    return parts + grp(module, 'module') + mark(fin, true_pos=True)
