"""MC02: connect track and driver to track, DC48V 4-wire. MC03: direct connector module, DC48V 4-wire.
MC04: flexi power connector / corner module, DC48V 4-wire (MC list). The list gives no dimensions: proportions are taken from the
pictures only (module ~5 x its width); absolute scale is nominal. Black modules with round contacts on top."""
import math
from lib import rbox, cyl, MATS, mat
SERIES = 'MC'
MATS.setdefault('blue', mat('wire_blue', (30, 60, 170), 0.5))
RIG = {"height": 10, "light": False, "aperture": {"y": 0, "r": 4}, "explode": {}}
VARIANTS = {'MC02': dict(kind='lead'), 'MC03': dict(kind='direct'), 'MC04': dict(kind='flexi', rig={"height": 10})}
MW, MH = 12.0, 10.0

def module(x0, L, n=3, ang=0.0, z0=0.0):
    p = [rbox([L, MH, MW], [x0 + L / 2, -MH / 2, z0], 'black')]
    for i in range(n):
        x = x0 + L * (i + 1) / (n + 1)
        p.append(cyl([x, -0.2, z0], [x, 0.15, z0], 1.6, 'steel', 14))
    return p

def tube_path(pts, r, name):
    return [cyl(a, b, r, name, 10) for a, b in zip(pts[:-1], pts[1:])]

def build(kind='lead', rig=None):
    if kind == 'direct':      # long module, short narrow link, short module (picture)
        return module(-70, 80, 2) + [rbox([12, 6, 6], [16, -MH / 2, 0], 'black')] + module(22, 40, 1)
    if kind == 'flexi':       # two modules joined by a curved black flexible lead (picture)
        p = module(-30, 55, 3, z0=-35) + module(-25, 55, 3, z0=35)
        pts = [(25 + 22 * math.sin(t * math.pi), -MH / 2, -35 + 70 * (1 - math.cos(t * math.pi)) / 2) for t in [i / 16 for i in range(17)]]
        return p + tube_path(pts, 3, 'black')
    # lead: module + cable loop + small plug with coloured wire ends (picture)
    p = module(-60, 60, 3)
    pts = [(0, -MH / 2, 0)] + [(25 + 20 * math.sin(t), -MH / 2, -20 + 20 * math.cos(t)) for t in [math.pi * 1.0 - k * 0.35 for k in range(19)]]
    p += tube_path(pts, 3, 'black')
    e = pts[-1]
    p.append(rbox([10, 7, 8], [e[0] + 5, e[1], e[2]], 'grey'))
    for dz, m in ((-2, 'red'), (0, 'black'), (2, 'blue')):
        p.append(cyl([e[0] + 10, e[1], e[2] + dz], [e[0] + 18, e[1], e[2] + dz], 0.7, m, 6))
    return p
