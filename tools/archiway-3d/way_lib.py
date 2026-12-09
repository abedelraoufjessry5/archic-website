"""ARCHI WAY shared parts. Units mm. The plate stands upright: its FACE points to +Z, centred at the origin (x right, y up).
Use these so all 23 models share one plate, one set of finishes and one print.

Photos: photos/<id>.jpg, 720x720, straight-on front view on a light grey sweep. The plate is about 560 px wide in every
photo, so 1 mm = 560 / 86 = 6.51 px when the plate is taken as 86 mm (the usual size for this kind of plate; NOT measured,
no photo shows a scale). Measure every opening, button and knob in px from the photo and divide by PX_PER_MM.
"""
import math
import numpy as np, trimesh
from shapely.geometry import box as sbox, Point, Polygon
from lib import mat, MATS, tv, grp

PLATE_W = 86.0          # assumed (see above)
PLATE_T = 9.0           # assumed: no photo shows the side; kept as a plain slab. Write this in NOTES.md, never invent a side profile
PLATE_R = 1.4           # corner radius, measured on the photos (8-9 px on a 532 px plate)
PX_PER_MM = 560 / PLATE_W

# finishes sampled from the AW101 photos (face colour, flat light)
MATS.update({
    'way_DG': mat('way_grey', (98, 93, 89), 0.62),          # site "Dark grey", Zoho "GREY"
    'way_WH': mat('way_white', (243, 243, 241), 0.55),
    'way_GD': mat('way_gold', (214, 160, 126), 0.5, 0.0), # Zoho "GOLDEN"; reads champagne / rose-gold in the photos
    'way_BK': mat('way_black', (29, 30, 30), 0.6),
    'way_FR': mat('way_frame', (59, 59, 61), 0.6),          # AW501 / AW502 mounting frames
    'way_dark': mat('way_dark', (18, 18, 20), 0.5),         # socket openings, slots
    'way_red': mat('way_red', (150, 20, 30), 0.35),         # neon indicator
    'way_chrome': mat('way_chrome', (215, 216, 220), 0.2, 1.0),
    'way_brass': mat('way_brass', (200, 160, 70), 0.3, 1.0),
})


def finish(fin):
    """'DG','WH','GD','BK' -> material key; '' (frames) -> way_FR."""
    return 'way_' + (fin if fin in ('DG', 'WH', 'GD', 'BK') else 'FR')


def rrect(w, h, r):
    """Rounded rectangle (shapely) centred at 0."""
    r = max(0.01, min(r, w / 2 - 0.01, h / 2 - 0.01))
    return sbox(-w / 2 + r, -h / 2 + r, w / 2 - r, h / 2 - r).buffer(r, resolution=12)


def slab(poly, z0, z1, matkey):
    """Extrude a shapely polygon (x, y in mm) from z0 to z1 (z = toward the viewer)."""
    m = trimesh.creation.extrude_polygon(poly, z1 - z0)
    m.apply_translation([0, 0, z0])
    return tv(m, matkey)


def plate(fin, holes=()):
    """The cover plate: 86 x 86, corner R3, face at z = 0, back at z = -PLATE_T.
    holes: shapely polygons cut through the face (openings where a module sits)."""
    poly = rrect(PLATE_W, PLATE_W, PLATE_R)
    for h in holes:
        poly = poly.difference(h)
    return [slab(poly, -PLATE_T, 0.0, finish(fin))]


def px(x_px, y_px):
    """Photo pixel (720x720 image, origin top-left) -> model mm (origin at plate centre, y up).
    Uses the plate centre at the image centre; check against your photo's actual plate bbox and correct if off."""
    return ((x_px - 360) / PX_PER_MM, (360 - y_px) / PX_PER_MM)


# ---- the "ARCH" print, bottom right of every plate (taken from the photos of the blank plates, never redrawn)
MARK_BOX = (526, 574, 614, 608)     # px in the 720x720 photos

def mark(fin, z=0.05, true_pos=False):
    """Laser-etched ARCH mark as a transparent decal just in front of the face. Only add it where the product's photo shows it."""
    import os
    from PIL import Image
    from trimesh.visual.material import PBRMaterial
    f = fin if fin in ('DG', 'WH', 'GD', 'BK') else 'BK'
    img = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'marks', f'mark_{f}.png'))
    if true_pos:   # the plate is 532 px wide, centred at (360, 355) in the photos
        tp = lambda x, y: ((x - 360) / (532 / PLATE_W), (355 - y) / (532 / PLATE_W))
        (x0, y1), (x1, y0) = tp(MARK_BOX[0], MARK_BOX[1]), tp(MARK_BOX[2], MARK_BOX[3])
    else:
        (x0, y1), (x1, y0) = px(MARK_BOX[0], MARK_BOX[1]), px(MARK_BOX[2], MARK_BOX[3])
    v = np.array([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]); faces = np.array([[0, 1, 2], [0, 2, 3]])
    m = trimesh.Trimesh(v, faces, process=False)
    pm = PBRMaterial(name='arch_mark_' + f, baseColorTexture=img, alphaMode='BLEND', roughnessFactor=0.6, doubleSided=True)
    m.visual = trimesh.visual.TextureVisuals(uv=np.array([[0, 0], [1, 0], [1, 1], [0, 1]], float), material=pm)
    return [m]


__all__ = ['PLATE_W', 'PLATE_T', 'PLATE_R', 'PX_PER_MM', 'finish', 'rrect', 'slab', 'plate', 'px', 'mark', 'grp', 'tv', 'MATS']
