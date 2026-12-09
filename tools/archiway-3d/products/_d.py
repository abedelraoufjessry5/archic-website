"""Agent D helpers (photo measuring + small parts). Shared way_lib.py / lib.py are not edited."""
import os, math
import numpy as np, trimesh
from PIL import Image
from shapely.geometry import Polygon, MultiPolygon, Point
from shapely.ops import unary_union
from lib import tv, MATS, mat

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def photo(pid, mode='RGB'):
    return np.asarray(Image.open(os.path.join(HERE, 'photos', f'{pid}.jpg')).convert(mode)).astype(float)

def _edge(prof, from_end=False, band=230):
    """position of the strongest step in the outer band of a profile (from the start, or from the end)."""
    from scipy.ndimage import gaussian_filter1d
    p = gaussian_filter1d(prof.astype(float), 1.0)
    g = np.abs(np.gradient(p))
    if from_end:
        n = len(p); i = int(np.argmax(g[n - band:])) + n - band
    else:
        i = int(np.argmax(g[:band]))
    return i

def plate_box(pid, band=230):
    """Plate outline in the photo, px: (x0, x1, y0, y1): strongest edge step on several rows / columns, median.
    The soft shadow round the plate is a gradual ramp, the plate edge is a step."""
    a = photo(pid, 'L'); H, W = a.shape
    cy = H // 2; cx = W // 2
    xs0, xs1, ys0, ys1 = [], [], [], []
    for r in range(cy - 100, cy + 101, 20):
        xs0.append(_edge(a[r], False, band)); xs1.append(_edge(a[r], True, band))
    for c in range(cx - 160, cx + 161, 20):
        ys0.append(_edge(a[:, c], False, band + 40)); ys1.append(_edge(a[:, c], True, band + 40))
    return tuple(float(np.median(L)) for L in (xs0, xs1, ys0, ys1))

class Map:
    """px -> mm for one photo, from its plate bbox and the plate's size in mm (x right, y up, origin plate centre).
    Separate x / y scales: the photos are shot slightly from above, so the plate's height is foreshortened."""
    def __init__(self, pid, w_mm, h_mm, box=None):
        self.box = box or plate_box(pid)
        x0, x1, y0, y1 = self.box
        self.sx = (x1 - x0) / w_mm; self.sy = (y1 - y0) / h_mm
        self.cx = (x0 + x1) / 2; self.cy = (y0 + y1) / 2
    def __call__(self, x, y):
        return ((x - self.cx) / self.sx, (self.cy - y) / self.sy)
    def poly(self, pts):
        return Polygon([self(x, y) for x, y in pts])

def trace(mask, mp, simplify=0.15, min_area=1.0):
    """Biggest blob(s) of a boolean px mask -> shapely polygon in mm (marching squares)."""
    from skimage import measure
    cs = measure.find_contours(mask.astype(float), 0.5)
    polys = []
    for c in cs:
        if len(c) < 8: continue
        p = Polygon([mp(x, y) for y, x in c]).buffer(0)
        if p.area >= min_area: polys.append(p)
    if not polys: return None
    polys.sort(key=lambda p: -p.area)
    return polys[0].simplify(simplify)

def disc(c, r, n=96):
    return Point(c).buffer(r, resolution=n // 4)

def slab(poly, z0, z1, key):
    m = trimesh.creation.extrude_polygon(poly, z1 - z0)
    m.apply_translation([0, 0, z0])
    return tv(m, key)

def tube(c, r_out, r_in, z0, z1, key, sec=96):
    """Ring along Z (annulus extruded)."""
    return slab(Point(c).buffer(r_out, resolution=sec // 4).difference(Point(c).buffer(r_in, resolution=sec // 4)), z0, z1, key)

def decal(img_rgba, x0, y0, x1, y1, z, name):
    """Picture (from the photo itself) on a quad x0..x1, y0..y1 (mm) at depth z, facing +Z."""
    from trimesh.visual.material import PBRMaterial
    v = np.array([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]); f = np.array([[0, 1, 2], [0, 2, 3]])
    m = trimesh.Trimesh(v, f, process=False)
    pm = PBRMaterial(name=name, baseColorTexture=img_rgba, alphaMode='BLEND', roughnessFactor=0.6, doubleSided=True)
    m.visual = trimesh.visual.TextureVisuals(uv=np.array([[0, 0], [1, 0], [1, 1], [0, 1]], float), material=pm)
    return m

def fit_circle(pts):
    """Least-squares circle through px points -> (cx, cy, r)."""
    P = np.asarray(pts, float); x, y = P[:, 0], P[:, 1]
    A = np.c_[2 * x, 2 * y, np.ones(len(x))]; b = x * x + y * y
    (cx, cy, c), *_ = np.linalg.lstsq(A, b, rcond=None)
    return cx, cy, math.sqrt(c + cx * cx + cy * cy)

def round_opening(pid, cx0, cy0, r_max=48, drop=0.35, rows=(-0.9, 0.35)):
    """Edge points of a round opening around (cx0, cy0): on each row, walking in from outside, the first pixel darker than
    (1-drop) x face (or lighter for a dark face: any |diff| > drop x 255 / 2). Only rows from rows[0]*r to rows[1]*r
    (the lower edge is lost in the part's shadow). Returns the fitted circle (cx, cy, r) in px."""
    a = photo(pid, 'L')
    face = np.median(a[int(cy0) - 80:int(cy0) - 60, int(cx0) - 30:int(cx0) + 30])
    thr = max(25, drop * (face if face > 90 else 255 - face) * 0.6)
    pts = []
    for y in range(int(cy0 + rows[0] * r_max * 0.8), int(cy0 + rows[1] * r_max)):
        row = a[y]
        for side in (-1, 1):
            xs = range(int(cx0 + side * r_max), int(cx0), -side)
            for x in xs:
                if abs(row[x] - face) > thr:
                    pts.append((x, y)); break
    return fit_circle(pts)

# ---- materials sampled from my own photos (defined here, not in the shared files)
MATS.update({
    'd_fdiel': mat('d_f_dielectric', (246, 244, 240), 0.5),        # F connector face, white in all AW303/AW304 photos
    'd_bronze': mat('d_bronze', (103, 84, 66), 0.45, 0.5),          # AW302 toothed ring, median of the 4 photos
    'd_disc': mat('d_grey_disc', (78, 80, 84), 0.5),                # AW302 disc round the pin
    'd_sh_DG': mat('d_shutter_DG', (161, 154, 152), 0.55),           # data/tel shutter as photographed per finish
    'd_sh_WH': mat('d_shutter_WH', (220, 220, 218), 0.55),
    'd_sh_GD': mat('d_shutter_GD', (248, 222, 200), 0.5),
    'd_sh_BK': mat('d_shutter_BK', (30, 30, 30), 0.6),
    'd_white': mat('d_frame_white', (240, 240, 238), 0.6),           # white part behind the frames
    'd_eyelet': mat('d_eyelet', (175, 175, 178), 0.35, 0.6),         # grey corner eyelets on the frames
})

def line_decal(pid, x0, y0, x1, y1, mp, z, name, k=2.2, color=(20, 20, 20), blur=9):
    """Dark print / emboss lines inside a px box of the photo -> transparent decal in mm at depth z.
    alpha = how much darker than the local surface a pixel is (from the photo itself)."""
    from scipy.ndimage import median_filter
    a = photo(pid, 'L')[y0:y1, x0:x1]
    bg = median_filter(a, size=blur)
    al = np.clip((bg - a) * k, 0, 255).astype(np.uint8)
    rgba = np.zeros(a.shape + (4,), np.uint8); rgba[..., :3] = color; rgba[..., 3] = al
    img = Image.fromarray(rgba).resize((a.shape[1] * 4, a.shape[0] * 4), Image.LANCZOS)
    (X0, Y1), (X1, Y0) = mp(x0, y0), mp(x1, y1)
    return decal(img, X0, Y0, X1, Y1, z, name)

def photo_decal(pid, x0, y0, x1, y1, mp, z, name, alpha_mask=None):
    """The photo's own pixels inside a px box as a texture (used for the frames' protective cover)."""
    rgb = photo(pid)[y0:y1, x0:x1].astype(np.uint8)
    al = np.full(rgb.shape[:2], 255, np.uint8) if alpha_mask is None else (alpha_mask[y0:y1, x0:x1] * 255).astype(np.uint8)
    img = Image.fromarray(np.dstack([rgb, al]))
    (X0, Y1), (X1, Y0) = mp(x0, y0), mp(x1, y1)
    return decal(img, X0, Y0, X1, Y1, z, name)

def frame_parts(pid, w_mm=None, h_mm=86.0, black=75):
    """Mounting frame traced from its photo: black frame outline with every light cut-out in it.
    Returns (frame_poly, cover_poly, eyelets[], cuts[], cover_decal, size_mm)."""
    from scipy import ndimage
    a = photo(pid, 'L')
    blk = a < black
    lab, n = ndimage.label(blk); s = ndimage.sum(blk, lab, range(1, n + 1)); blk = lab == (np.argmax(s) + 1)
    ys, xs = np.where(blk)
    box = (float(xs.min()), float(xs.max() + 1), float(ys.min()), float(ys.max() + 1))
    if w_mm is None:
        w_mm = h_mm * (box[1] - box[0]) / (box[3] - box[2])
    mp = Map(pid, w_mm, h_mm, box=box)
    full = ndimage.binary_fill_holes(blk)
    outer = trace(full, mp, simplify=0.1)
    inner = full & ~blk
    inner = ndimage.binary_opening(inner, iterations=1)
    lab, n = ndimage.label(inner)
    blobs = []
    for k in range(1, n + 1):
        m = lab == k; area = m.sum()
        if area < 25: continue
        poly = trace(ndimage.binary_fill_holes(m), mp, simplify=0.05)
        if poly is None: continue
        blobs.append((area, m, poly))
    blobs.sort(key=lambda t: -t[0])
    cover_m = ndimage.binary_fill_holes(blobs[0][1]); cover = blobs[0][2]
    eyelets, cuts = [], []
    for area, m, poly in blobs[1:]:
        circ = 4 * math.pi * poly.area / poly.length ** 2
        (eyelets if circ > 0.8 and area < 400 else cuts).append(poly)
    frame = outer.difference(unary_union([b[2] for b in blobs]))
    ys, xs = np.where(cover_m)
    dec = photo_decal(pid, xs.min(), ys.min(), xs.max() + 1, ys.max() + 1, mp, -1.49, 'cover_' + pid, alpha_mask=cover_m)
    return frame, outer, cover, eyelets, cuts, dec, (w_mm, h_mm), mp
