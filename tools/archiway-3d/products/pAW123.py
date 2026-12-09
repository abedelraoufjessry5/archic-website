"""AW123 3-gang toggle switch (only DG, WH, GD exist). Three round bezels in a row, each with a round dark opening; from
it a polished-metal lever runs down to a ball (lever down in all 3 photos).
Measured (AW123 photos, relative to each photo's plate box; these photos frame the plate at ~540 x 517 px):
  bezel centres x -19.4 / 0 / +19.3 mm (DG, WH, GD agree within 0.4), y -0.3..-1.0 -> -0.6; bezel r 8.3 mm (51 px, round);
  dark opening r 4.55 mm (57 px wide, concentric); inner collar r ~2.8 mm (thin highlight arc); ball r 3.9 mm (48 px),
  its centre 3.7 mm below the bezel centre in the front view.
Colours from the photos: bezels = plate colour in each finish (DG grey, WH white, GD champagne); levers and balls polished
silver in all three photos (Zoho calls the WH / GD levers "golden": the photos show silver, the photos are followed).
The AW123GD photo plate is champagne (168,153,132), not the rose-gold of the other GD photos -> own material b_gd123.
ARCH print: light grey in all three AW123 photos -> mark('WH', true_pos=True) on every finish.
Not visible: bezel height (1 mm), lever length / angle (ball centre at the lowest z that clears the bezel: BALL_Z), back."""
import numpy as np, trimesh
from shapely.geometry import Point
from way_lib import plate, mark, slab, rrect, PLATE_W, PLATE_R, PLATE_T, finish
from lib import grp, cyl, tv, MATS, mat
from products._b import cyl_z, dark_wall

NAME = 'toggle-switch-3-gang'
IDS = ['AW123DG', 'AW123WH', 'AW123GD']
RIG = {'height': 86, 'light': False, 'explode': {'toggle': [0, 0, 14]}}

MATS.setdefault('b_gd123', mat('b_gd123', (162, 143, 121), 0.5, 0.0))     # AW123GD photo plate (168,153,132), scaled like way_GD
MATS.setdefault('b_collar', mat('b_collar', (70, 70, 72), 0.3, 1.0))      # dark polished collar inside the opening

XS = (-19.35, 0.0, 19.35)
Y0 = -0.6
R_BEZ = 8.3
BEZ_H = 1.0
R_OPEN = 4.55
R_COLLAR = 2.8
R_BALL = 3.9
DROP = 3.7                       # ball centre below the bezel centre, front view
BALL_Z = BEZ_H + R_BALL + 1.0    # lowest that clears the bezel (not measurable)
R_LEVER = 2.2


def build(fin):
    fm = 'b_gd123' if fin == 'GD' else finish(fin)
    holes = [Point(x, Y0).buffer(R_OPEN, resolution=32) for x in XS]
    poly = rrect(PLATE_W, PLATE_W, PLATE_R)
    for h in holes:
        poly = poly.difference(h)
    parts = [slab(poly, -PLATE_T, 0.0, fm)]                  # same slab as way_lib.plate(), own colour for GD
    tog = []
    for x in XS:
        parts.append(cyl_z(x, Y0, R_OPEN, -PLATE_T + 0.5, -4.0, 'way_dark'))
        parts.append(dark_wall(R_OPEN - 0.03, -4.0, BEZ_H - 0.03, X=x, Y=Y0))
        ring = Point(x, Y0).buffer(R_BEZ, resolution=32).difference(Point(x, Y0).buffer(R_OPEN, resolution=32))
        parts.append(slab(ring, 0.0, BEZ_H, fm))
        seam = Point(x, Y0).buffer(R_BEZ + 0.18, resolution=32).difference(Point(x, Y0).buffer(R_BEZ, resolution=32))
        parts.append(slab(seam, -0.3, 0.02, 'way_dark'))      # dark outline round each bezel, seen in all 3 photos
        tog.append(cyl_z(x, Y0, R_COLLAR, -4.0, 0.3, 'b_collar'))
        b = np.array([x, Y0 - DROP, BALL_Z])
        tog.append(cyl([x, Y0, -1.0], b, R_LEVER, 'b_collar', 24))      # shaft reads dark polished in all 3 photos
        sph = trimesh.creation.uv_sphere(radius=R_BALL, count=[32, 48]); sph.apply_translation(b)
        tog.append(tv(sph, 'way_chrome'))
    # the ARCH print in the AW123 photos is light grey / silver on all three finishes (closest shared print: WH)
    return parts + grp(tog, 'toggle') + mark('WH', true_pos=True)
