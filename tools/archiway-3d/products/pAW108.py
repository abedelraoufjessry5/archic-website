"""AW108 Rotary fan control — same round knob / opening as AW107 (measured again on the AW108 photos: centre (0, 0)
+-0.4 mm, dark ring r 19.4-19.5 mm). Fan symbol on the knob face and the step scale (1-5, ticks, ON OFF) on the plate to
the left of the knob are crops of each finish's own photo. The DG photo shows no scale on the plate (only a very faint
ON OFF below the knob) -> built as seen. Knob height not visible -> KNOB_H, plain cylinder."""
from way_lib import plate, mark
from lib import grp
from products._b import PMap, print_rgba, tex_mesh, quad, knob_unit

NAME = 'rotary-fan-control'
IDS = ['AW108DG', 'AW108WH', 'AW108GD', 'AW108BK']
RIG = {'height': 86, 'light': False, 'explode': {'knob': [0, 0, 18]}}

R_HOLE = 19.9
R_KNOB = 18.8
KNOB_H = 3.0
SCALE_BOX = (170, 160, 400, 530)      # px, region of the plate print round the left of the knob (all photos)


def build(fin):
    pid = 'AW108' + fin
    pm = PMap(pid)
    hole, body, knob = knob_unit(pid, fin, pm, R_HOLE, R_KNOB, KNOB_H, k0=2.5, span=4.0, hp=9, rin_frac=0.8)
    parts = plate(fin, holes=[hole]) + body
    # plate print (scale): crop of the photo outside the opening
    km = pm.iso(0, 0); kx, ky = km.px(0, 0); ro = R_HOLE * km.s + (6 if fin in ('WH', 'GD') else 10)
    img = print_rgba(pid, SCALE_BOX, mask=lambda x, y: (x - kx) ** 2 + (y - ky) ** 2 > ro * ro,
                     k0=3.5, span=6.0, blur=(0.5 if fin in ('WH', 'GD') else 1.0), hp=9, up=2)
    (X0, Y1), (X1, Y0) = pm.mm(SCALE_BOX[0], SCALE_BOX[1]), pm.mm(SCALE_BOX[2], SCALE_BOX[3])
    parts.append(tex_mesh(quad(X0, Y0, X1, Y1, 0.05), pm, SCALE_BOX, img, 'fan_scale_' + fin))
    return parts + grp(knob, 'knob') + mark(fin, true_pos=True)
