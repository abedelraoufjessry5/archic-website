"""Agent B helpers (AW107, AW108, AW109, AW110, AW123). Shared files are not touched.

Photo -> mm mapping: in these photos the plate is NOT 560 px wide (way_lib's assumption) but ~532 px wide and
~545 px tall (AW1xx photos) / ~540 x 517 (AW123 photos), centred near (360, 355). Each part is therefore placed
relative to that photo's own plate box (measured with photo_box() below), so it sits where the photo has it on the
86 x 86 plate. Round parts use the mean of the two axis scales.

Decals (knob prints, scales, symbols, lens, display window) are crops of the product's own photo, never redrawn.
"""
import os
import numpy as np, trimesh
from PIL import Image, ImageFilter
from trimesh.visual.material import PBRMaterial
from way_lib import PLATE_W
from lib import tv, MATS, mat

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load(pid):
    return np.asarray(Image.open(os.path.join(ROOT, 'photos', f'{pid}.jpg')).convert('RGB')).astype(float)


def photo_box(pid):
    """Plate face box in the photo (x0, x1, y0, y1) from the strongest edge along several rows / columns."""
    a = load(pid).mean(2)
    out = []
    for axis in (0, 1):
        vals = []
        for k in range(200, 521, 40):
            p = a[k - 3:k + 3, :].mean(0) if axis == 0 else a[:, k - 3:k + 3].mean(1)
            d = np.abs(np.diff(p))
            lo = 40 + int(np.argmax(d[40:150])); hi = 570 + int(np.argmax(d[570:690]))
            vals.append((lo, hi))
        v = np.array(vals); out.append((float(np.median(v[:, 0])) + 1, float(np.median(v[:, 1])) + 1))
    (x0, x1), (y0, y1) = out
    return x0, x1, y0, y1


class PMap:
    """photo px <-> model mm for one photo, from its plate box."""
    def __init__(self, pid, box=None):
        self.pid = pid
        x0, x1, y0, y1 = box or photo_box(pid)
        self.cx, self.cy = (x0 + x1) / 2, (y0 + y1) / 2
        self.sx, self.sy = (x1 - x0) / PLATE_W, (y1 - y0) / PLATE_W
        self.s = (self.sx + self.sy) / 2

    def mm(self, x, y):
        return ((x - self.cx) / self.sx, (self.cy - y) / self.sy)

    def px(self, X, Y):
        return (self.cx + X * self.sx, self.cy - Y * self.sy)

    def L(self, n_px):
        return n_px / self.s

    def iso(self, X, Y, xp=None, yp=None):
        """Isotropic map (scale s) for a round part whose model centre is (X, Y) mm and photo centre (xp, yp) px."""
        q = PMap.__new__(PMap); q.pid = self.pid
        if xp is None: xp, yp = self.px(X, Y)
        q.s = q.sx = q.sy = self.s
        q.cx, q.cy = xp - X * self.s, yp + Y * self.s
        return q


# ---------------------------------------------------------------- decals from the photo
def _poly_bg(L, mask, deg=2, it=4):
    """Smooth background (quadratic in x, y) fitted robustly to the pixels in mask: the print is what sticks out."""
    h, w = L.shape
    yy, xx = np.mgrid[0:h, 0:w]; xx = xx / w - .5; yy = yy / h - .5
    terms = [np.ones_like(xx), xx, yy, xx * xx, xx * yy, yy * yy][:(6 if deg == 2 else 3)]
    A = np.stack([t.ravel() for t in terms], 1)
    keep = mask.ravel().copy()
    for _ in range(it):
        c = np.linalg.lstsq(A[keep], L.ravel()[keep], rcond=None)[0]
        r = L.ravel() - A @ c
        s = 1.4826 * np.median(np.abs(r[keep])) + 1e-6
        keep = mask.ravel() & (np.abs(r) < 2.5 * s)
    return (A @ c).reshape(h, w), s


def print_rgba(pid, box, mask=None, k0=2.2, span=14.0, blur=0.6, up=3, sign=0, hp=0):
    """RGBA texture of the print inside box=(x0, y0, x1, y1) px of photo pid: alpha = how far a pixel stands out from
    the smooth background (noise floor k0*sigma, full at +span levels); colour = the photo pixel itself.
    mask(xpx, ypx) -> bool selects where a print may be (elsewhere alpha 0). sign: +1 only lighter, -1 only darker."""
    x0, y0, x1, y1 = [int(round(v)) for v in box]
    im = Image.open(os.path.join(ROOT, 'photos', f'{pid}.jpg')).convert('RGB').crop((x0, y0, x1, y1))
    im = im.resize(((x1 - x0) * up, (y1 - y0) * up), Image.LANCZOS)
    rgb = np.asarray(im).astype(float)
    L = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(blur * up))).astype(float)
    h, w = L.shape
    yy, xx = np.mgrid[0:h, 0:w]
    xp, yp = x0 + (xx + .5) / up, y0 + (yy + .5) / up
    m = np.ones((h, w), bool) if mask is None else mask(xp, yp)
    if hp:      # high-pass: background = median over hp px (thin strokes only; soft shadows and highlights drop out)
        from scipy.ndimage import median_filter
        bg = median_filter(L, size=int(hp * up) | 1, mode='nearest')
        r = (L - bg)[m]; s = 1.4826 * np.median(np.abs(r - np.median(r))) + 1e-6
    else:
        bg, s = _poly_bg(L, m)
    d = L - bg
    if sign: d = d * sign
    else: d = np.abs(d)
    a = np.clip((d - k0 * s) / span, 0, 1)
    a[~m] = 0
    out = np.dstack([rgb, a * 255]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def crop_rgb(pid, box, up=3):
    x0, y0, x1, y1 = [int(round(v)) for v in box]
    im = Image.open(os.path.join(ROOT, 'photos', f'{pid}.jpg')).convert('RGB').crop((x0, y0, x1, y1))
    return im.resize(((x1 - x0) * up, (y1 - y0) * up), Image.LANCZOS)


def _uv(pm, V, box):
    x0, y0, x1, y1 = box
    U = []
    for X, Y in V[:, :2]:
        xp, yp = pm.px(X, Y)
        U.append(((xp - x0) / (x1 - x0), 1 - (yp - y0) / (y1 - y0)))
    return np.array(U)


def tex_mesh(m, pm, box, img, name, blend=True, rough=0.6, metal=0.0, factor=None):
    """Give mesh m (vertices in mm) a planar front texture: each vertex takes the photo pixel it sits on."""
    kw = dict(name=name, baseColorTexture=img, roughnessFactor=rough, metallicFactor=metal, doubleSided=True)
    if blend: kw['alphaMode'] = 'BLEND'
    if factor is not None: kw['baseColorFactor'] = factor
    m.visual = trimesh.visual.TextureVisuals(uv=_uv(pm, np.asarray(m.vertices), box), material=PBRMaterial(**kw))
    return m


def quad(X0, Y0, X1, Y1, z):
    V = np.array([[X0, Y0, z], [X1, Y0, z], [X1, Y1, z], [X0, Y1, z]], float)
    return trimesh.Trimesh(V, np.array([[0, 1, 2], [0, 2, 3]]), process=False)


def disc(X, Y, r, z, seg=96):
    th = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    V = np.r_[[[X, Y, z]], np.c_[X + r * np.cos(th), Y + r * np.sin(th), np.full(seg, z)]]
    F = [[0, 1 + i, 1 + (i + 1) % seg] for i in range(seg)]
    return trimesh.Trimesh(V, np.array(F), process=False)


def cyl_z(X, Y, r, z0, z1, matkey, seg=96):
    c = trimesh.creation.cylinder(radius=r, height=z1 - z0, sections=seg)
    c.apply_translation([X, Y, (z0 + z1) / 2])
    return tv(c, matkey)


def dome(X, Y, r, h, z0, nr=24, seg=96):
    """Spherical cap of base radius r and height h standing on z0 (open at the base)."""
    R = (r * r + h * h) / (2 * h); zc = z0 + h - R
    V = [[X, Y, z0 + h]]
    for i in range(1, nr + 1):
        rr = r * i / nr; zz = zc + np.sqrt(R * R - rr * rr)
        for j in range(seg):
            t = 2 * np.pi * j / seg; V.append([X + rr * np.cos(t), Y + rr * np.sin(t), zz])
    F = [[0, 1 + j, 1 + (j + 1) % seg] for j in range(seg)]
    for i in range(nr - 1):
        a0, b0 = 1 + i * seg, 1 + (i + 1) * seg
        for j in range(seg):
            j1 = (j + 1) % seg
            F += [[a0 + j, b0 + j, b0 + j1], [a0 + j, b0 + j1, a0 + j1]]
    return trimesh.Trimesh(np.array(V), np.array(F), process=False)


def sample(pid, box, q=50):
    """Median sRGB of a px box of the photo (to read a part colour)."""
    x0, y0, x1, y1 = box
    a = load(pid)[y0:y1, x0:x1].reshape(-1, 3)
    return tuple(int(v) for v in np.percentile(a, q, axis=0))


def dark_wall(r, z0, z1, X=0.0, Y=0.0, seg=96):
    """Open dark tube lining a round opening (inside face), so the gap round a knob/lens reads dark as in the photos."""
    th = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    V = np.r_[np.c_[X + r * np.cos(th), Y + r * np.sin(th), np.full(seg, z0)], np.c_[X + r * np.cos(th), Y + r * np.sin(th), np.full(seg, z1)]]
    F = []
    for j in range(seg):
        j1 = (j + 1) % seg; F += [[j, j1, seg + j1], [j, seg + j1, seg + j]]
    return tv(trimesh.Trimesh(V, np.array(F), process=False), 'way_dark')


def knob_unit(pid, fin, pm, r_hole, r_knob, h, k0=2.5, span=4.0, hp=0, rin_frac=None):
    """Round opening (centre 0,0) with a dark recess + lining, and a plain flat cylinder knob of height h whose face
    carries the print cropped from this finish's photo. Returns (hole polygon, body parts, knob parts)."""
    from shapely.geometry import Point
    from way_lib import PLATE_T
    hole = Point(0, 0).buffer(r_hole, resolution=48)
    body = [cyl_z(0, 0, r_hole, -PLATE_T + 0.5, -2.0, 'way_dark'), dark_wall(r_hole - 0.03, -2.0, -0.03)]
    knob = [cyl_z(0, 0, r_knob, -2.0, h, 'way_' + fin)]
    km = pm.iso(0, 0)
    kx, ky = km.px(0, 0)
    rp = r_knob * km.s; rin = rp * rin_frac if rin_frac else rp - 4
    box = (kx - rp, ky - rp, kx + rp, ky + rp)
    img = print_rgba(pid, box, mask=lambda x, y: (x - kx) ** 2 + (y - ky) ** 2 < rin * rin,
                     k0=k0, span=span, blur=(0.5 if fin in ('WH', 'GD') else 1.0), hp=hp)
    knob.append(tex_mesh(disc(0, 0, r_knob - 0.3, h + 0.04), km, box, img, 'knob_print_' + fin))
    return hole, body, knob
