"""ARCHIC 3D shared parts library. Units mm, Y up, flange top face at y=0. Products live in products/pXXXXX.py and return a list of parts."""
import sys, math, os
import numpy as np, trimesh
from trimesh.visual.material import PBRMaterial

SEG = 128

def srgb2lin(c): c = c / 255; return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def mat(name, rgb, rough=0.5, metal=0.0):
    return PBRMaterial(name=name, baseColorFactor=[round(srgb2lin(x), 5) for x in rgb] + [1.0],
                       roughnessFactor=rough, metallicFactor=metal, doubleSided=True)
MATS = {
    'white': mat('powder_white', (236, 236, 233), 0.52),
    'white_in': mat('inner_white', (226, 226, 223), 0.6),
    'grey': mat('holder_grey', (120, 122, 126), 0.45, 0.3),
    'red': mat('clip_red', (120, 18, 38), 0.38),
    'steel': mat('steel', (205, 207, 212), 0.28, 1.0),
    'black': mat('powder_black', (22, 23, 26), 0.55),
    'gloss': mat('gloss_black', (8, 9, 11), 0.15),
    'gold': mat('gold_brushed', (201, 162, 94), 0.32, 1.0),
    'alu': mat('aluminium', (196, 198, 200), 0.35, 1.0),
    'opal': mat('opal_diffuser', (246, 246, 242), 0.35),
    'lens': mat('lens_clear', (235, 238, 240), 0.08),
    'led': mat('led_yellow', (236, 200, 90), 0.4),
    'copper': mat('copper', (184, 115, 51), 0.3, 1.0),
    'black_in': mat('inner_black', (12, 12, 14), 0.7),
    'grey_dark': mat('dark_grey', (60, 62, 66), 0.5),
}
def tv(m, name): m.visual = trimesh.visual.TextureVisuals(material=MATS[name]); return m

# ---- profile helpers (r, y) --------------------------------------------------------------
def arc(cx, cy, r, a0, a1, n=10):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
def bez(p0, c, p1, n=24):
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1]) for t in (i / n for i in range(n + 1))]
def chain(*parts):
    o = []
    for p in parts:
        for q in p:
            if not o or math.hypot(o[-1][0] - q[0], o[-1][1] - q[1]) > 1e-6: o.append(tuple(q))
    return o

def lathe(profile, name, seg=SEG, a0=0.0, a1=2 * math.pi):
    P = np.array(profile, float); n = len(P)
    full = abs(a1 - a0 - 2 * math.pi) < 1e-6
    th = np.linspace(0, 2 * math.pi, seg, endpoint=False) if full else np.linspace(a0, a1, seg)
    V = np.zeros((n * seg, 3))
    for i, (r, y) in enumerate(P):
        V[i * seg:(i + 1) * seg] = np.c_[r * np.cos(th), np.full(seg, y), r * np.sin(th)]
    F = []
    for i in range(n - 1):
        for j in range(seg if full else seg - 1):
            a = i * seg + j; b = i * seg + (j + 1) % seg; c = (i + 1) * seg + j; d = (i + 1) * seg + (j + 1) % seg
            F += [[a, b, c], [b, d, c]]
    return tv(trimesh.Trimesh(V, np.array(F), process=False), name)

def cyl(p0, p1, r, name, sec=12):
    p0, p1 = np.array(p0, float), np.array(p1, float); L = np.linalg.norm(p1 - p0)
    c = trimesh.creation.cylinder(radius=r, height=L, sections=sec)
    T = trimesh.geometry.align_vectors([0, 0, 1], (p1 - p0) / L); T[:3, 3] = (p0 + p1) / 2
    c.apply_transform(T); return tv(c, name)
def ball(p, r, name):
    b = trimesh.creation.icosphere(subdivisions=2, radius=r); b.apply_translation(p); return tv(b, name)
def rbox(ext, pos, name, rad=0.8):
    b = trimesh.creation.box(extents=ext)
    b = b.smoothed() if False else b
    b.apply_translation(pos); return tv(b, name)

def helix(center, axis_dir, r, length, turns, wire_r, name):
    """Torsion coil: helix of short cylinders along `axis_dir` (unit), centred at `center`."""
    axis_dir = np.array(axis_dir, float); axis_dir /= np.linalg.norm(axis_dir)
    u = np.cross(axis_dir, [0, 1, 0]); u = u / np.linalg.norm(u) if np.linalg.norm(u) > 1e-6 else np.array([1, 0, 0])
    v = np.cross(axis_dir, u)
    N = int(turns * 14); pts = []
    for i in range(N + 1):
        t = i / N; a = 2 * math.pi * turns * t
        pts.append(np.array(center) + axis_dir * (length * (t - 0.5)) + r * (math.cos(a) * u + math.sin(a) * v))
    return [cyl(a, b, wire_r, name, 8) for a, b in zip(pts[:-1], pts[1:])]

# ---- clip: slim red blade at the rim (leaning out), two wire arms down to a foot nub, torsion coil at the foot ---------
def clip(side, R_f, blade_h=26.0, blade_w=5.0, blade_z=11.0, lean=12.0, foot=(34.0, -57.0), color='red'):
    s = side; parts = []
    # blade: pivot at its bottom end, leaning outward
    bl = trimesh.creation.box(extents=[blade_w, blade_h, blade_z])
    bl.apply_translation([0, blade_h / 2 - 3.0, 0])            # bottom at y=-3 relative
    bl.apply_transform(trimesh.transformations.rotation_matrix(math.radians(-lean * s), [0, 0, 1], [0, 0, 0]))
    bl.apply_translation([s * (R_f + 1.5), -15.5, 0])
    parts.append(tv(bl, color))
    top = np.array([s * (R_f + 4.5 + 0.0), -15.5 - 3.0, 0.0])
    for z in (-3.4, 3.4):
        a = np.array([top[0], top[1], z]); b = np.array([s * foot[0], foot[1], z])
        parts.append(cyl(a, b, 0.55, 'steel'))
    parts += helix([s * foot[0], foot[1], 0], [0, 0, 1], 1.9, 6.8, 4.5, 0.42, 'steel')
    # chunky white foot nub the arm hooks around
    parts.append(tv(trimesh.creation.capsule(height=9.0, radius=2.6, count=[10, 10]).apply_translation([s * (foot[0] - 1.5), foot[1] - 4.0, 0]), 'white'))
    return parts


def wordmark(R_b, D):
    from PIL import Image, ImageDraw, ImageFont
    W, H = 1024, 256
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    try: f = ImageFont.truetype('arial.ttf', 150); f2 = ImageFont.truetype('arial.ttf', 34)
    except Exception: f = f2 = ImageFont.load_default()
    d.text((W // 2, 150), 'ARCHI', font=f, fill=(150, 152, 156, 255), anchor='mm'); d.text((W // 2, 40), 'L I G H T   F O R', font=f2, fill=(150, 152, 156, 255), anchor='mm')
    seg = 40; arc_w = math.radians(62)
    th = np.linspace(math.pi / 2 - arc_w / 2, math.pi / 2 + arc_w / 2, seg)
    y0, y1 = -30.0, -12.0; r = R_b + 0.08
    V = []; UV = []
    for yy, vv in ((y1, 1.0), (y0, 0.0)):
        for t_, uu in zip(th, np.linspace(1, 0, seg)):
            V.append([r * math.cos(t_), yy, r * math.sin(t_)]); UV.append([uu, vv])
    V = np.array(V); F = []
    for j in range(seg - 1):
        a, b, c, d_ = j, j + 1, seg + j, seg + j + 1
        F += [[a, c, b], [b, c, d_]]
    m = trimesh.Trimesh(V, np.array(F), process=False)
    pm = PBRMaterial(name='wordmark', baseColorTexture=im, alphaMode='BLEND', roughnessFactor=0.6, doubleSided=True)
    m.visual = trimesh.visual.TextureVisuals(uv=np.array(UV), material=pm)
    return m


# ---- grouping for the showcase viewer ------------------------------------------------------
def grp(parts, name):
    """Tag parts with a group name. Groups are what the showcase animates:
    'body' (default, static), 'emit' (glowing lamp face), clip0/clip1/... (spring clips), any other name = an explodable part."""
    for p in (parts if isinstance(parts, (list, tuple)) else [parts]):
        p.metadata['group'] = name
    return parts
