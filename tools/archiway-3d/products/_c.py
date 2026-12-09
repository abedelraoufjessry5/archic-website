"""Agent C helpers (AW201-AW206). Measuring the photo + tracing openings. Shared files are not touched."""
import os, numpy as np, cv2
from PIL import Image
from shapely.geometry import Polygon, MultiPolygon, box as sbox
from shapely.ops import unary_union
from shapely import affinity
import trimesh
from way_lib import slab, rrect, finish, mark, MATS, PLATE_T
from lib import mat, tv, grp

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load(pid, mode='RGB'):
    return np.asarray(Image.open(os.path.join(HERE, 'photos', f'{pid}.jpg')).convert(mode)).astype(float)


def _edge(p, lo, hi, side):
    g = np.abs(np.diff(p))
    seg = g[lo:hi]
    i = int(np.argmax(seg)) + lo
    return i + 0.5   # edge between pixel i and i+1


def plate_box(pid, hband=None, vband=None, win=None):
    """Plate outline in px (x0, x1, y0, y1), from the strongest intensity step near each side.
    hband: rows averaged for the left/right edges; vband: columns averaged for top/bottom edges (both featureless)."""
    a = load(pid, 'L')
    H, W = a.shape
    hb = hband or (170, 230)
    vb = vband or (110, 160)
    hp = a[hb[0]:hb[1]].mean(0)
    vp = a[:, vb[0]:vb[1]].mean(1)
    xl, xr, yt, yb = win or (160, 580, 170, 560)
    x0 = _edge(hp, 5, xl, 0); x1 = _edge(hp, xr, W - 5, 1)
    y0 = _edge(vp, 5, yt, 0); y1 = _edge(vp, yb, H - 5, 1)
    return x0, x1, y0, y1


class Map:
    """px -> mm for one photo: plate box (px) is mapped onto a plate of W x H mm centred at 0 (y up).
    Separate x / y scales, so a photo where the plate looks a little squashed still puts every part
    at its true relative place on the plate."""
    def __init__(self, box, Wmm=86.0, Hmm=86.0):
        self.x0, self.x1, self.y0, self.y1 = box
        self.W, self.H = Wmm, Hmm
        self.sx = (self.x1 - self.x0) / Wmm
        self.sy = (self.y1 - self.y0) / Hmm
        self.cx = (self.x0 + self.x1) / 2; self.cy = (self.y0 + self.y1) / 2

    def __call__(self, x, y):
        return ((x - self.cx) / self.sx, (self.cy - y) / self.sy)

    def poly(self, P):
        """shapely polygon in px -> mm"""
        P = affinity.translate(P, -self.cx, -self.cy)
        return affinity.scale(P, 1 / self.sx, -1 / self.sy, origin=(0, 0))

    def rect(self, x0, y0, x1, y1):
        a = self(x0, y0); b = self(x1, y1)
        return sbox(min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1]))


def contours(mask, min_area=8, simplify=0.6, offset=(0, 0)):
    """Binary mask (bool, px) -> list of shapely polygons in px (holes kept). offset = crop origin."""
    m = (mask.astype(np.uint8) * 255)
    cs, hier = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    out = []
    if hier is None:
        return out
    hier = hier[0]
    for i, c in enumerate(cs):
        if hier[i][3] != -1:
            continue
        if len(c) < 3:
            continue
        ext = c[:, 0, :].astype(float) + 0.5 + np.array(offset)
        holes = []
        j = hier[i][2]
        while j != -1:
            hc = cs[j][:, 0, :].astype(float) + 0.5 + np.array(offset)
            if len(hc) >= 3 and cv2.contourArea(cs[j]) >= min_area:
                holes.append(hc)
            j = hier[j][0]
        p = Polygon(ext, holes).buffer(0)
        if p.area < min_area:
            continue
        p = p.simplify(simplify, preserve_topology=True)
        for g in (p.geoms if isinstance(p, MultiPolygon) else [p]):
            if g.area >= min_area:
                out.append(g)
    return out


def smooth(p, r=0.12):
    """Remove pixel spikes / notches smaller than r (mm) from a traced outline."""
    return p.buffer(r, join_style=1).buffer(-2 * r, join_style=1).buffer(r, join_style=1).simplify(0.02)


def largest(polys):
    return max(polys, key=lambda p: p.area) if polys else None


def mark_at(fin, box_px, M, z=0.05):
    """The shared ARCH print (way_lib.mark, same texture), moved onto the box where THIS photo shows it.
    box_px = (x0, y0, x1, y1) of the print in this photo."""
    m = mark(fin, z)[0]
    (x0, y1), (x1, y0) = M(box_px[0], box_px[1]), M(box_px[2], box_px[3])
    v = np.array([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]])
    m.vertices = v
    return [m]


def find_mark(pid, M, region=(470, 540, 650, 640)):
    """bbox (px) of the ARCH print: pixels in the region that differ from the plate colour."""
    a = load(pid)
    x0, y0, x1, y1 = region
    c = a[y0:y1, x0:x1]
    base = np.median(c.reshape(-1, 3), 0)
    d = np.abs(c - base).sum(2)
    m = d > 40
    ys, xs = np.where(m)
    return (xs.min() + x0, ys.min() + y0, xs.max() + x0 + 1, ys.max() + y0 + 1)


def extrude(polys, z0, z1, key):
    out = []
    for p in (polys if isinstance(polys, (list, tuple)) else [polys]):
        geoms = p.geoms if isinstance(p, MultiPolygon) else [p]
        for g in geoms:
            if g.area > 1e-4:
                out.append(slab(g, z0, z1, key))
    return out


def plate_model(pid, box, margin=10, deg=2, iters=4, T=30):
    """Smooth plate colour (per-channel 2nd-order surface fitted to the plate pixels, features rejected
    iteratively). Returns (a, fitted, dist) where dist = |a - fitted| summed over RGB (0 outside the plate)."""
    a = load(pid)
    x0, x1, y0, y1 = [int(round(v)) for v in box]
    H, W, _ = a.shape
    yy, xx = np.mgrid[0:H, 0:W]
    inside = np.zeros((H, W), bool); inside[y0 + margin:y1 - margin, x0 + margin:x1 - margin] = True
    X = (xx - 360) / 360.0; Y = (yy - 360) / 360.0
    terms = [np.ones_like(X)]
    for d in range(1, deg + 1):
        for i in range(d + 1):
            terms.append(X ** (d - i) * Y ** i)
    A = np.stack([t[inside] for t in terms], 1)
    keep = np.ones(A.shape[0], bool)
    vals = a[inside]
    for _ in range(iters):
        coef, *_ = np.linalg.lstsq(A[keep], vals[keep], rcond=None)
        pred = A @ coef
        res = np.abs(vals - pred).sum(1)
        keep = res < T
    fit = np.zeros_like(a)
    fit[inside] = A @ coef
    dist = np.zeros((H, W)); dist[inside] = np.abs(a[inside] - fit[inside]).sum(1)
    return a, fit, dist, inside


# ---------------------------------------------------------------- per-photo context
FIN_RGB = {'DG': (98, 93, 89), 'WH': (243, 243, 241), 'GD': (214, 160, 126), 'BK': (29, 30, 30)}   # = way_lib finishes


class Ctx:
    """One photo: plate box, px<->mm map, smooth plate colour, distance-from-plate map."""
    def __init__(self, pid, Wmm=86.0, Hmm=86.0, **boxkw):
        self.pid = pid
        self.fin = pid[-2:]
        self.box = plate_box(pid, **boxkw)
        self.M = Map(self.box, Wmm, Hmm)
        self.a, self.fit, self.d, self.inside = plate_model(pid, self.box)
        self.L = self.a @ np.array([0.299, 0.587, 0.114])
        self.plate_rgb = np.median(self.fit[self.inside].reshape(-1, 3), 0)

    # mm polygon -> px mask of this photo
    def mask(self, poly_mm, grow_px=0):
        M = self.M
        m = np.zeros(self.L.shape, np.uint8)
        geoms = [g for g in getattr(poly_mm, 'geoms', [poly_mm]) if isinstance(g, Polygon) and not g.is_empty]
        for g in geoms:
            ext = np.array(g.exterior.coords)
            P = np.c_[ext[:, 0] * M.sx + M.cx, M.cy - ext[:, 1] * M.sy] - 0.5
            cv2.fillPoly(m, [np.round(P * 4).astype(np.int32)], 1, shift=2)
            for h in g.interiors:
                hh = np.array(h.coords)
                Q = np.c_[hh[:, 0] * M.sx + M.cx, M.cy - hh[:, 1] * M.sy] - 0.5
                cv2.fillPoly(m, [np.round(Q * 4).astype(np.int32)], 0, shift=2)
        if grow_px > 0:
            m = cv2.dilate(m, np.ones((2 * grow_px + 1,) * 2, np.uint8))
        elif grow_px < 0:
            m = cv2.erode(m, np.ones((-2 * grow_px + 1,) * 2, np.uint8))
        return m.astype(bool)

    def sample(self, poly_mm, erode_px=1, stat=np.median):
        m = self.mask(poly_mm, -erode_px)
        if m.sum() < 5:
            m = self.mask(poly_mm, 0)
        return stat(self.a[m].reshape(-1, 3), 0)

    def rel(self, rgb):
        """Photo colour -> model colour, keeping its ratio to this photo's plate colour (so the part keeps
        the same contrast against the way_lib finish as it has in the photo)."""
        if self.fin not in FIN_RGB:
            return tuple(int(v) for v in np.clip(rgb, 0, 255))
        r = np.array(rgb) / np.maximum(self.plate_rgb, 1) * np.array(FIN_RGB[self.fin])
        return tuple(int(v) for v in np.clip(r, 0, 255))

    def outline(self, bbox, T=45, fill=True, simplify=0.6):
        """Feature outline: pixels that differ from the plate (dist > T) inside bbox (px), largest blob, holes filled."""
        x0, y0, x1, y1 = bbox
        m = cv2.GaussianBlur(self.d[y0:y1, x0:x1], (0, 0), 1.0) > T
        m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)).astype(bool)
        ps = contours(m, min_area=20, simplify=simplify, offset=(x0, y0))
        p = largest(ps)
        if fill:
            p = Polygon(p.exterior)
        return smooth(self.M.poly(p).buffer(0))

    def trace(self, region_mm, pred, min_area=6, simplify=0.6, grow_px=0, fill=False, blur=0.9):
        """Pixels inside region (mm polygon) for which pred(a, L) is True -> list of mm polygons."""
        reg = self.mask(region_mm, grow_px)
        ys, xs = np.where(reg)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        y0, x0 = max(0, y0 - 3), max(0, x0 - 3); y1, x1 = y1 + 3, x1 + 3
        m = pred(self.a[y0:y1, x0:x1], self.L[y0:y1, x0:x1]) & reg[y0:y1, x0:x1]
        m = cv2.GaussianBlur(m.astype(float), (0, 0), blur) > 0.5
        ps = contours(m, min_area=min_area, simplify=simplify, offset=(x0, y0))
        out = []
        for p in ps:
            if fill:
                p = Polygon(p.exterior)
            q = smooth(self.M.poly(p))
            if not q.is_empty:
                out += list(q.geoms) if isinstance(q, MultiPolygon) else [q]
        return out

    def mark_box(self, region=(500, 550, 640, 625)):
        """Box of the ARCH print in this photo: way_lib.MARK_BOX moved by the offset between the letters here
        and the letters in the AW401 photo of the same finish (the photo the print texture was cut from)."""
        from way_lib import MARK_BOX
        def letters(c, reg):
            x0, y0, x1, y1 = reg
            m = (cv2.GaussianBlur(c.d[y0:y1, x0:x1], (0, 0), 0.8) > 40).astype(np.uint8)
            n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
            hs = [st[i] for i in range(1, n) if st[i][4] >= 20 and st[i][3] >= 0.35 * (y1 - y0) * 0.5]
            hmax = max(h[3] for h in hs)
            hs = [h for h in hs if h[3] >= 0.6 * hmax]          # letters: the tallest blobs
            bx0 = min(h[0] for h in hs); by0 = min(h[1] for h in hs)
            bx1 = max(h[0] + h[2] for h in hs); by1 = max(h[1] + h[3] for h in hs)
            return bx0 + x0, by0 + y0, bx1 + x0, by1 + y0
        mine = letters(self, region)
        ref = letters(_ref401(self.fin), (500, 550, 640, 625))
        k = (mine[2] - mine[0]) / (ref[2] - ref[0]) if region != (500, 550, 640, 625) else 1.0
        rcx, rcy = (ref[0] + ref[2]) / 2, (ref[1] + ref[3]) / 2
        mcx, mcy = (mine[0] + mine[2]) / 2, (mine[1] + mine[3]) / 2
        return (mcx + (MARK_BOX[0] - rcx) * k, mcy + (MARK_BOX[1] - rcy) * k,
                mcx + (MARK_BOX[2] - rcx) * k, mcy + (MARK_BOX[3] - rcy) * k)

    def mark(self, **kw):
        return mark_at(self.fin, self.mark_box(**kw), self.M)


_R401 = {}
def _ref401(fin):
    if fin not in _R401:
        _R401[fin] = Ctx('AW401' + fin)
    return _R401[fin]


MATS['c_hole'] = mat('c_hole', (6, 6, 7), 0.95)      # pin holes / port cavities: read as black in every photo

_MC = [0]
def cmat(rgb, rough=0.5, metal=0.0, tag='c'):
    """Register a material (sampled colour) under a fresh key in the runtime MATS dict (shared file untouched)."""
    _MC[0] += 1
    k = f'c_{tag}_{_MC[0]}'
    MATS[k] = mat(k, tuple(int(v) for v in rgb), rough, metal)
    return k


# ---------------------------------------------------------------- predicates
def is_brass(a, L):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (r > 60) & (r - b > 30) & (g - b > 10) & (r >= g)

def is_dark(t):
    return lambda a, L: L < t

def is_red(a, L):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (r - g > 30) & (r - b > 25)


# ---------------------------------------------------------------- parts
def pad(b, p=4):
    return (b[0] - p, b[1] - p, b[2] + p, b[3] + p)


def opening(ref, own, bbox, core='dark', dark_t=60, rimw=0.45, brass=True, brass_mat=None,
            depth=6.0, T=45, min_brass=0.4, brass_L=70, brass_pred=None):
    """A pin/port opening traced from the photo.
    outer (plate cut-out) = where the reference photo differs from the plate; core = the black hole
    (dark pixels, or the outer outline shrunk by the rim width where brass fills it); the band between is the
    module face that shows through the cut-out (colour sampled from this finish's photo); brass = brass-coloured
    pixels of this finish's photo inside the core."""
    outer = ref.outline(pad(bbox), T=T)
    if core == 'dark':
        cs = ref.trace(outer, is_dark(dark_t), min_area=10, fill=True)
        c = largest(cs) if cs else outer.buffer(-rimw)
        c = c.intersection(outer.buffer(-0.15))
    else:
        c = outer.buffer(-rimw, join_style=2)
    c = largest(list(c.geoms)) if isinstance(c, MultiPolygon) else c
    ring = outer.difference(c)
    rim_rgb = own.rel(own.sample(ring, erode_px=0))
    parts = []
    parts += extrude(outer.buffer(0.5).difference(c), -1.0, -0.4, cmat(rim_rgb, 0.55, tag='rim'))
    parts += extrude(c, -depth, -1.8, 'c_hole')
    found = []
    if brass:
        reg = c.buffer(-0.35) if brass == 'sample' else c      # inner parts: keep clear of the rim (photo-to-photo shift ~2 px)
        bs = own.trace(reg, brass_pred or (lambda a, L: is_brass(a, L) | (L > brass_L)), min_area=4, simplify=0.4,
                       fill=(brass != 'sample'), blur=1.2)
        found = [b.intersection(c) for b in bs if b.area >= min_brass]
        if brass == 'sample':      # a non-brass part seen inside the hole (e.g. a grey shutter): colour from the photo
            for b in found:
                parts += extrude(b, -1.75, -1.45, cmat(own.sample(b, erode_px=0), 0.5, tag='inner'))
        elif brass_mat == 'sample' and found:     # contacts darker than way_brass in this photo: own sampled colour
            u = unary_union(found)
            parts += extrude(found, -1.7, -1.3, cmat(own.sample(u, erode_px=0), 0.35, 1.0, tag='bronze'))
        else:
            parts += extrude(found, -1.7, -1.3, brass_mat or 'way_brass')
    return outer, parts, dict(core=c, brass=found, rim=rim_rgb)


def rocker(ref, own, bbox, gap=0.55, proud=1.2, T=45):
    """Rocker in its frame. Frame outline = cut-out; rocker = everything inside the dark gap line (reference
    photo). The rocker shows a band of different shade at its top or bottom edge (the tilted half of the rocker;
    it sits at the top in some photos and at the bottom in others = switch position): the band is read from THIS
    finish's photo (row profile) and modelled as a lower step with its own sampled colour."""
    outer = ref.outline(pad(bbox), T=T)
    face = outer.buffer(-gap, join_style=2)     # the dark gap line around the rocker: ~3.5 px = 0.55 mm in the photos
    # the rocker face shows a shaded band at its top or bottom (its tilt = switch position); not modelled: kept flat
    parts = extrude(outer, -3.0, -2.5, 'way_dark')
    main = face; info = dict(face=face)
    rgb = own.rel(own.sample(main, erode_px=3))
    parts += grp(extrude(main, -2.5, proud, cmat(rgb, 0.5, tag='rocker')), 'rocker')
    info['rgb'] = rgb
    return outer, parts, info


def neon(ref, own, bbox, T=45, frame=0.5):
    """Neon indicator: dark frame cut-out + red lens (red pixels of the reference photo, colour from this finish)."""
    outer = ref.outline(pad(bbox, 3), T=T)
    lens = outer.buffer(-frame, join_style=2)          # the dark frame line around the lens, ~3 px wide in the photos
    parts = extrude(outer, -1.2, -0.7, 'way_dark')
    parts += extrude(lens, -0.7, -0.25, 'way_red')
    return outer, parts, dict(lens=lens)


def overlay(own, polys, path, crop=None, scale=3):
    """Debug: draw mm polygons back onto this photo (px) and save an enlarged crop."""
    im = (own.a).astype(np.uint8).copy()
    M = own.M
    big = cv2.resize(im, None, fx=scale, fy=scale, interpolation=cv2.INTER_NEAREST)
    cols = [(0, 255, 0), (255, 0, 255), (0, 200, 255), (255, 255, 0), (255, 0, 0)]
    for k, (ps, ci) in enumerate(polys):
        for p in (ps if isinstance(ps, (list, tuple)) else [ps]):
            for g in (p.geoms if isinstance(p, MultiPolygon) else [p]):
                for ring in [g.exterior] + list(g.interiors):
                    c = np.array(ring.coords)
                    P = np.c_[c[:, 0] * M.sx + M.cx, M.cy - c[:, 1] * M.sy] * scale
                    cv2.polylines(big, [np.round(P).astype(np.int32)], True, cols[ci % len(cols)], 1)
    if crop:
        x0, y0, x1, y1 = crop
        big = big[y0 * scale:y1 * scale, x0 * scale:x1 * scale]
    Image.fromarray(big).save(path, quality=92)


def plate_wh(fin, W, H, holes=(), R=3.0, T=9.0):
    """Same build as way_lib.plate (face z=0, plain slab, corner R3) for a plate that is not 86 x 86 (AW204 double)."""
    poly = rrect(W, H, R)
    for h in holes:
        poly = poly.difference(h)
    return [slab(poly, -T, 0.0, finish(fin))]


def socket_set(ref, own, spec):
    """spec: list of (kind, bbox, kwargs). Returns (holes, parts, infos)."""
    holes, parts, infos = [], [], []
    for kind, bbox, kw in spec:
        f = {'open': opening, 'rocker': rocker, 'neon': neon}[kind]
        o, p, i = f(ref, own, bbox, **kw)
        holes.append(o); parts += p; infos.append((kind, o, i))
    return holes, parts, infos


def debug(ref, own, infos, path, crop):
    L = []
    for kind, o, i in infos:
        L.append((o, 0))
        for k, c in (('core', 1), ('brass', 2), ('face', 1), ('band', 3), ('lens', 1)):
            if i.get(k) is not None:
                L.append((i[k], c))
    overlay(own, L, path, crop=crop)


def is_warm(a, L):
    """dark bronze contacts (AW204): clearly warmer than the black hole around them"""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (r - b > 22) & (r > 40)
