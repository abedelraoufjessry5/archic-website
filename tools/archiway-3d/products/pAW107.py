"""AW107 Rotary dimmer — round knob in a round opening, centred on the plate. The lamp symbol and the tapered scale arc
are printed on the knob face (crop of each finish's own photo; the DG photo shows the knob turned ~160 deg, kept as seen).
Measured (all 4 photos, relative to each photo's plate box): opening centre (0, 0) +-0.3 mm, dark ring r 19.3-19.6 mm.
Knob protrusion: the WH photo shows a shadow under the knob, but its height cannot be read from a front view -> KNOB_H,
plain flat-faced cylinder, no grip, no chamfer."""
from shapely.geometry import Point
from way_lib import plate, mark, PLATE_T
from lib import grp
from products._b import PMap, print_rgba, tex_mesh, disc, cyl_z, dark_wall

NAME = 'rotary-dimmer'
IDS = ['AW107DG', 'AW107WH', 'AW107GD', 'AW107BK']
RIG = {'height': 86, 'light': False, 'explode': {'knob': [0, 0, 18]}}

R_HOLE = 19.9      # outer edge of the dark ring
R_KNOB = 18.8      # knob face edge
KNOB_H = 3.0       # not measurable (see notes)


def build(fin):
    pid = 'AW107' + fin
    pm = PMap(pid)
    parts = plate(fin, holes=[Point(0, 0).buffer(R_HOLE, resolution=48)])
    parts.append(cyl_z(0, 0, R_HOLE, -PLATE_T + 0.5, -2.0, 'way_dark'))          # dark recess behind the opening
    parts.append(dark_wall(R_HOLE - 0.03, -2.0, -0.03))                              # opening wall reads dark in every photo
    knob = [cyl_z(0, 0, R_KNOB, -2.0, KNOB_H, 'way_' + fin)]
    # print on the knob face: crop of this finish's photo around the knob
    km = pm.iso(0, 0)
    kx, ky = km.px(0, 0)
    rp = R_KNOB * km.s
    box = (kx - rp, ky - rp, kx + rp, ky + rp)
    rin = rp - 4
    img = print_rgba(pid, box, mask=lambda x, y: (x - kx) ** 2 + (y - ky) ** 2 < rin * rin,
                     k0=2.5, span=4.0, blur=(0.5 if fin in ('WH', 'GD') else 1.0))
    knob.append(tex_mesh(disc(0, 0, R_KNOB - 0.3, KNOB_H + 0.04), km, box, img, 'knob_print_' + fin))
    return parts + grp(knob, 'knob') + mark(fin, true_pos=True)
