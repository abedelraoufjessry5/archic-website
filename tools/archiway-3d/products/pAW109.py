"""AW109 Motion sensor — round PIR lens in a round opening at the plate centre.
Measured on all 4 photos (relative to each photo's plate box): centre (0, 0) +-0.2 mm, thin black ring at r 11.8-12.1 mm,
the faceted lens fills the ring (its own dark rim fades in from r ~10 mm). Lens look = crop of each finish's own photo
(facets, colour, highlight) on a low dome. Dome height is not visible in a front photo -> LENS_H, plain spherical cap."""
from shapely.geometry import Point
from way_lib import plate, mark, PLATE_T
from lib import grp
from products._b import PMap, crop_rgb, tex_mesh, dome, cyl_z, dark_wall

NAME = 'motion-sensor'
IDS = ['AW109DG', 'AW109WH', 'AW109GD', 'AW109BK']
RIG = {'height': 86, 'light': False, 'explode': {'lens': [0, 0, 12]}}

R_HOLE = 12.3      # outer edge of the black ring
R_LENS = 11.6      # lens edge (inner edge of the black ring)
LENS_H = 2.0       # not measurable (see notes)


def build(fin):
    pid = 'AW109' + fin
    pm = PMap(pid)
    parts = plate(fin, holes=[Point(0, 0).buffer(R_HOLE, resolution=48)])
    parts += [cyl_z(0, 0, R_HOLE, -PLATE_T + 0.5, -1.0, 'way_dark'), dark_wall(R_HOLE - 0.03, -1.0, -0.03)]
    lm = pm.iso(0, 0)
    cx, cy = lm.px(0, 0); rp = R_LENS * lm.s
    box = (cx - rp, cy - rp, cx + rp, cy + rp)
    lens = tex_mesh(dome(0, 0, R_LENS, LENS_H, -0.5), lm, box, crop_rgb(pid, box), 'pir_lens_' + fin,
                    blend=False, rough=0.45)
    return parts + grp([lens], 'lens') + mark(fin, true_pos=True)
