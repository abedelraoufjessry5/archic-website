"""Agent A helpers for the ARCHI WAY rocker plates (AW101-AW106). Uses the shared way_lib helpers, edits nothing shared.

Measured in the photos (720x720, all finishes of AW101-AW106): the plate face spans x 94..626 px and y 83.5..626.5 px
(532 x 543 px), centre (360, 355) -- not 560 px centred at (360, 360) as way_lib.px assumes. ppx() maps photo pixels to mm
by normalising each axis to that measured plate box (86 x 86 mm model plate)."""
import os
import numpy as np, trimesh
from PIL import Image
from shapely.geometry import box as sbox
from trimesh.visual.material import PBRMaterial
from way_lib import PLATE_W, PLATE_T, PLATE_R, PX_PER_MM, finish, rrect, slab, mark, grp, MATS
from lib import mat

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PL_X0, PL_X1, PL_Y0, PL_Y1 = 94.0, 626.0, 83.5, 626.5      # measured plate face box in the photos (px)
RK_T = 2.0      # rocker thickness: NOT visible in any photo (front views only), kept plain
GAP = 0.55      # split line between rockers: 3-4 px dark line in the photos -> ~0.55 mm

MATS.setdefault('a_lens', mat('a_lens_red', (72, 4, 10), 0.8))   # indicator lens: deep red of the AW105 photos (~60,19,24 on DG), tuned so the QA render keeps the photo's lens/face contrast


def ppx(x, y):
    """Photo pixel -> model mm, normalised to the measured plate box."""
    return (-PLATE_W / 2 + (x - PL_X0) / (PL_X1 - PL_X0) * PLATE_W,
            PLATE_W / 2 - (y - PL_Y0) / (PL_Y1 - PL_Y0) * PLATE_W)


def mark_at_photo(fin, z=0.05):
    """The shared ARCH print (way_lib.mark, texture untouched), re-placed so its MARK_BOX lands where the photos have it
    relative to the measured plate box (way_lib.px assumes a 560 px plate centred at 360,360)."""
    ms = mark(fin, z)
    for m in ms:
        v = m.vertices.copy()
        X = v[:, 0] * PX_PER_MM + 360; Y = 360 - v[:, 1] * PX_PER_MM
        nx, ny = ppx(X, Y)
        v[:, 0], v[:, 1] = nx, ny
        m.vertices = v
    return ms


def _gray(pid):
    return np.asarray(Image.open(os.path.join(ROOT, 'photos', f'{pid}.jpg')).convert('RGB')).astype(float)


def print_decal(src_id, box, fin_id, name, z=0.05, lighter=False, cut=0.12):
    """A print (laser marking) lifted from the photo, never redrawn: alpha = how far each pixel of photos/<src_id>.jpg
    departs from the face colour inside box=(x0,y0,x1,y1) px; colour = the print colour sampled from photos/<fin_id>.jpg."""
    x0, y0, x1, y1 = box
    a = _gray(src_id)[y0:y1, x0:x1]
    g = a.mean(2); F = np.median(g)
    dev = (g - F) if lighter else (F - g)
    al = np.clip(dev / max(dev.max(), 1e-6), 0, 1)
    al[al < cut] = 0
    al = np.clip((al - cut) / (1 - cut), 0, 1)
    # colour from the finish's own photo: align the alpha to that photo (shift within +-10 px, best correlation), then read
    # the colour under the strongest print pixels and extrapolate to full print strength
    B = _gray(fin_id)
    best = None
    for dy in range(-10, 11):
        for dx in range(-10, 11):
            b = B[y0 + dy:y1 + dy, x0 + dx:x1 + dx]; gb = b.mean(2)
            c = abs(np.corrcoef(al.ravel(), gb.ravel())[0, 1])
            if best is None or c > best[0]:
                best = (c, b, dx, dy)
    b = best[1]; Fb = np.median(b.reshape(-1, 3), 0)
    sel = al > 0.6
    col = np.clip(Fb + (np.median(b[sel], 0) - Fb) / al[sel].mean(), 0, 255)
    S = 8
    A = Image.fromarray((al * 255).astype(np.uint8)).resize(((x1 - x0) * S, (y1 - y0) * S), Image.BICUBIC)
    rgba = Image.new('RGBA', A.size, tuple(int(c) for c in col) + (0,)); rgba.putalpha(A)
    # place it where the finish's own photo has it (if the print is clear enough there to be located), else where src has it
    sx, sy = (best[2], best[3]) if best[0] > 0.6 else (0, 0)
    (mx0, my1), (mx1, my0) = ppx(x0 + sx, y0 + sy), ppx(x1 + sx, y1 + sy)
    v = np.array([[mx0, my0, z], [mx1, my0, z], [mx1, my1, z], [mx0, my1, z]])
    m = trimesh.Trimesh(v, np.array([[0, 1, 2], [0, 2, 3]]), process=False)
    pm = PBRMaterial(name=name, baseColorTexture=rgba, alphaMode='BLEND', roughnessFactor=0.6, doubleSided=True)
    m.visual = trimesh.visual.TextureVisuals(uv=np.array([[0, 0], [1, 0], [1, 1], [0, 1]], float), material=pm)
    return [m], tuple(int(c) for c in col)


def rocker_plate(fin, splits=(), holes=(), group='rocker'):
    """Back body (plain slab, not visible) + the face split into full-height pieces at x = splits (mm),
    separated by GAP with a dark floor in the gap. holes: shapely polygons cut through the face pieces."""
    full = rrect(PLATE_W, PLATE_W, PLATE_R)
    parts = [slab(full, -PLATE_T, -RK_T, finish(fin))]
    edges = [-PLATE_W] + list(splits) + [PLATE_W]
    face = []
    for a, b in zip(edges[:-1], edges[1:]):
        xa = a + (GAP / 2 if a > -PLATE_W else 0); xb = b - (GAP / 2 if b < PLATE_W else 0)
        poly = full.intersection(sbox(xa, -PLATE_W, xb, PLATE_W))
        for h in holes:
            poly = poly.difference(h)
        face.append(slab(poly, -RK_T, 0.0, finish(fin)))
    parts += grp(face, group)
    for s in splits:
        parts.append(slab(full.intersection(sbox(s - GAP / 2 - 0.02, -PLATE_W, s + GAP / 2 + 0.02, PLATE_W)), -RK_T, -RK_T + 0.2, 'way_dark'))
    return parts
