"""Agent b shared helpers for the MG Magnet Light list, pages 1-2 (no VARIANTS here: not a product).
Cross-sections are read from the drawings in the list's Remark column (mm)."""
import math
import numpy as np, trimesh
from shapely.geometry import Polygon, Point, box as sbox
from shapely.ops import unary_union
from lib import tv, rbox, cyl, grp, MATS

T = 1.5   # wall thickness used for all aluminium walls (drawing line pairs)


def ext_x(geom, x0, x1, name):
    """Extrude a shapely geometry drawn in (z, y) along X from x0 to x1."""
    out = []
    geoms = getattr(geom, 'geoms', [geom])
    for g in geoms:
        if g.is_empty or g.area < 1e-6: continue
        m = trimesh.creation.extrude_polygon(g, x1 - x0)
        m.apply_transform(trimesh.transformations.rotation_matrix(math.pi / 2, [0, 1, 0]))   # Z -> X
        m.apply_translation([x0, 0, 0])
        # rotation maps polygon x -> -z; mirror back so polygon x == model z
        m.apply_transform(np.diag([1, 1, -1, 1])); m.fix_normals()
        out.append(tv(m, name))
    return out


def flat(geom, y0, t, name):
    """Extrude a shapely geometry drawn in (x, z) plan view upward from y0 by t."""
    out = []
    for g in getattr(geom, 'geoms', [geom]):
        if g.is_empty: continue
        m = trimesh.creation.extrude_polygon(g, t)                      # along +Z
        m.apply_transform(trimesh.transformations.rotation_matrix(-math.pi / 2, [1, 0, 0]))   # Z -> Y, y -> -z
        m.apply_transform(np.diag([1, 1, -1, 1])); m.fix_normals()     # polygon y == model z
        m.apply_translation([0, y0, 0]); out.append(tv(m, name))
    return out


def R(x0, y0, x1, y1):
    return sbox(min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1))


def sym(*rects):
    """Rectangles given on the +z side, mirrored to -z."""
    out = []
    for (a, b, c, d) in rects:
        out += [R(a, b, c, d), R(-a, b, -c, d)]
    return out


# ---------------------------------------------------------------- track cross-section
def section(skirt_in=None, skirt_depth=0, core_w=27, core_h=28, ci=9.3, frel=20.3, chambers=False,
            foot_w=2.5, wings=None, ribs=None):
    """Returns (body_geom, copper_geom, magnet_geom) in (z, y); open side up, top at y=0.
    skirt: upper channel (inner width skirt_in) of depth skirt_depth above the conductor core.
    core: conductor channel of outer width core_w, height core_h; conductor faces at +-ci;
    magnet strip on the floor at frel below the core top. wings=(half_span, y); ribs=(z0, z1, y)."""
    yc = -skirt_depth; hw = core_w / 2; parts = []
    so = hw
    if skirt_in:
        so = skirt_in / 2 + T
        parts += sym((skirt_in / 2, yc, so, 0))                       # skirt walls
        if so > hw + 0.01:
            parts += sym((ci, yc - T, so, yc))                       # step plate from the skirt to the core
    parts += sym((hw - T, yc - core_h, hw, yc))                       # core outer walls
    parts += sym((ci, yc - T, hw - T, yc))                            # top ledge over the conductors
    if chambers:
        parts += sym((ci, yc - frel, ci + T, yc))                     # inner conductor wall, hollow chamber outside
    else:
        parts += sym((ci, yc - frel, hw - T, yc))
    parts += sym((ci - 1.8, yc - frel, ci, yc - frel + 2.2))          # small shoulders at the channel bottom
    base = core_h - frel - T
    if base > 3:                                                      # floor + open base slot with feet
        parts.append(R(-(hw - T), yc - frel - T, hw - T, yc - frel))
        parts += sym((hw - T - foot_w, yc - core_h, hw - T, yc - core_h + 1.2))
        for s in (1, -1):
            parts.append(Point(s * (hw - T - 1.7), yc - frel - T - 0.6).buffer(1.6, 8))
    else:                                                             # thick floor, round bosses at the bottom corners
        parts.append(R(-(hw - T), yc - core_h, hw - T, yc - frel))
        for s in (1, -1):
            parts.append(Point(s * (hw - 2.0), yc - core_h + 2.0).buffer(2.0, 8))
    if wings:
        hs, wy = wings
        parts += sym((so, wy - 1.2, hs, wy))
    if ribs:
        z0, z1, ry = ribs
        parts += sym((z0, ry - 1.2, z1, ry))
    body = unary_union(parts)
    cu = unary_union(sym((ci - 0.35, yc - 8.0, ci, yc - 5.0), (ci - 0.35, yc - 13.0, ci, yc - 10.0)))
    mw = ci - 2.2
    mag = R(-mw, yc - frel, mw, yc - frel + 1.4)
    return body, cu, mag


SECTIONS = {   # from the Remark drawings
    'MG1':   dict(skirt_in=23, skirt_depth=25, core_w=26, core_h=28),                       # 26 / 23 / 25 / 53
    'MG2':   dict(skirt_in=23, skirt_depth=25, core_w=26, core_h=22, frel=19,
                  wings=(31.5, -11), ribs=(13, 15.5, -18.4)),                                # 63 / 23 / 31 / 11 / 25 / 47
    'MG3':   dict(skirt_in=35, skirt_depth=50, core_w=38, core_h=29, ci=8.5, frel=19.3,
                  chambers=True, foot_w=7.5),                                              # 38 / 35 / 50 / 79
    'MG4':   dict(skirt_in=35, skirt_depth=50, core_w=26, core_h=22, frel=19,
                  wings=(37.5, -11), ribs=(19, 22, -27.8)),                                  # 75 / 35 / 44 / 11 / 50 / 72
    'MG128': dict(core_w=27, core_h=28),                                                   # 27 / 28
}


def section_parts(key, x0, x1):
    body, cu, mag = section(**SECTIONS[key])
    return ext_x(body, x0, x1, 'black') + ext_x(cu, x0, x1, 'copper') + ext_x(mag, x0, x1, 'black_in')


def sec_bounds(key):
    body, _, _ = section(**SECTIONS[key])
    return body.bounds   # (zmin, ymin, zmax, ymax)


def plate_poly(L, W, holes=(), x0=0.0, r=1.6, rr=None):
    """Plan-view (x, z) plate from x0 to x0+L, width W centred on z=0, round holes at x positions."""
    p = R(x0, -W / 2, x0 + L, W / 2)
    if rr: p = p.buffer(-rr).buffer(rr)
    for hx in holes:
        p = p.difference(Point(hx, 0).buffer(r, 12))
    return p


def tube(points, r, name, sec=10):
    return [cyl(a, b, r, name, sec) for a, b in zip(points[:-1], points[1:])]


def slice_keep(meshes, normal, origin=(0, 0, 0)):
    out = []
    for m in meshes:
        mat = m.visual.material
        s = m.slice_plane(origin, normal, cap=True)
        if s is None or len(s.faces) == 0: continue
        s.visual = trimesh.visual.TextureVisuals(material=mat); out.append(s)
    return out


# ---------------------------------------------------------------- corners (swept track section, mitred at 45 deg)
REFL_XZ = np.array([[0, 0, 1, 0], [0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1]], float)   # swap x<->z
REFL_XY = np.array([[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]], float)   # swap x<->y


def _mirror(meshes, M):
    out = []
    for m in meshes:
        c = m.copy(); c.apply_transform(M); c.fix_normals()
        c.visual = trimesh.visual.TextureVisuals(material=m.visual.material); c.metadata = dict(m.metadata); out.append(c)
    return out


def _holes_plate(L, W, x0, nh, r=1.6):
    xs = [x0 + L * (i + 0.5) / nh for i in range(nh)]
    return plate_poly(L, W, xs, x0=x0, r=r, rr=1.0)


def corner_cc(key, arm, plate='L', ext=None, pw=18):
    """Ceiling-to-ceiling L corner: both arms in the XZ plane, open side up (+Y).
    arm = outer size of the body (SIZE column), measured from the outer corner."""
    zmin, ymin, zmax, ymax = sec_bounds(key)
    s = SECTIONS[key]; hw = (s.get('skirt_in') or 0) / 2 + T if s.get('skirt_in') else s['core_w'] / 2
    hw = max(hw, s['core_w'] / 2)
    x1 = arm - hw
    if plate == 'L':          # picture: the body arms are about half the plate arms; SIZE read as the overall size
        x1 = 0.5 * arm - hw; ext = arm - hw - x1
    A = slice_keep(section_parts(key, -zmax - 2, x1), [1, 0, -1])
    parts = A + _mirror(A, REFL_XZ)
    yb = ymin + 1.4                                                 # joining plates sit in the base slot
    if plate == 'L':
        pl = unary_union([R(-pw / 2, -pw / 2, x1 + ext, pw / 2), R(-pw / 2, -pw / 2, pw / 2, x1 + ext)])
        holes = [Point(0, 0)] + [Point(x1 + ext * f, 0) for f in (0.25, 0.6, 0.9)] + [Point(0, x1 + ext * f) for f in (0.25, 0.6, 0.9)]
        holes += [Point(x1 * 0.45, 0), Point(0, x1 * 0.45)]
        for h in holes: pl = pl.difference(h.buffer(1.8, 12))
        parts += grp(flat(pl, yb, 1.5, 'black'), 'plate')
    else:                                                           # two contact tabs at each end
        ext = ext or 26
        yc = -s.get('skirt_depth', 0); yt = yc - s.get('frel', 20.3) + 1.6
        for zo in (-5, 5):
            tab = _holes_plate(ext + 10, 7, x1 - 10, 3, r=1.2)
            m = flat(tab, yt, 1.0, 'black'); [t.apply_translation([0, 0, zo]) for t in m]
            parts += grp(m, 'tabs') + grp(_mirror(m, REFL_XZ), 'tabs')
    return parts


def corner_cw(key, arm, tabs='one', ext=26, pw=18):
    """Inside corner bent about the track width (ceiling-to-wall / wall-to-wall, inner): arm A along +X open +Y,
    arm B along +Y open +X; the open sides face the inside of the corner."""
    zmin, ymin, zmax, ymax = sec_bounds(key)
    H = -ymin; x1 = arm - H
    A = slice_keep(section_parts(key, -H - 2, x1), [1, -1, 0])
    parts = A + _mirror(A, REFL_XY)
    s = SECTIONS[key]
    if tabs == 'one':                                               # joining plate in the base slot, out of each end
        t = _holes_plate(ext + 12, pw, x1 - 12, 2, r=1.8)
        m = flat(t, ymin + 1.4, 1.5, 'black')
    else:                                                           # two contact tabs side by side at each end
        yc = -s.get('skirt_depth', 0); yt = yc - s.get('frel', 20.3) + 1.6
        m = []
        for zo in (-5, 5):
            mm = flat(_holes_plate(ext + 10, 7, x1 - 10, 3, r=1.2), yt, 1.0, 'black')
            [q.apply_translation([0, 0, zo]) for q in mm]; m += mm
    parts += grp(m, 'tabs') + grp(_mirror(m, REFL_XY), 'tabs')
    return parts
