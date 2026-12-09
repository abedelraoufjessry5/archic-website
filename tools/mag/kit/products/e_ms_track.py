"""MS01: MS magnetic track, surface / suspended, L3000*W13*H24 (section from the drawing 13 x 24, slot with lips).
MS02: MS magnetic track, recessed, L3000*W42*H24 (drawing: 15 wide neck/body, side wings to 42 wide, 10 mm below the open face).
Long piece: a 600 mm piece of the same section is modelled; the real length stays in the data. Open side faces +Y."""
from lib import grp
from products._e_common import extrude_x
SERIES = 'MS'
RIG = {"height": 24, "light": False, "aperture": {"y": 0, "r": 3.5}, "explode": {}}
VARIANTS = {'MS01': dict(kind='surface'), 'MS02': dict(kind='recessed', rig={"aperture": {"y": 0, "r": 3.5}})}
PIECE = 600

def build(kind='surface', rig=None):
    if kind == 'surface':
        sec = [(-6.5, -24), (6.5, -24), (6.5, 0), (3.5, 0), (3.5, -1.2), (5.5, -1.2), (5.5, -23), (-5.5, -23), (-5.5, -1.2),
               (-3.5, -1.2), (-3.5, 0), (-6.5, 0)]
    else:
        sec = [(-7.5, -24), (7.5, -24), (7.5, -11.5), (21, -11.5), (21, -10), (7.5, -10), (7.5, 0), (3.5, 0), (3.5, -1.2),
               (6.5, -1.2), (6.5, -23), (-6.5, -23), (-6.5, -1.2), (-3.5, -1.2), (-3.5, 0), (-7.5, 0), (-7.5, -10),
               (-21, -10), (-21, -11.5), (-7.5, -11.5)]
    return [extrude_x(sec, PIECE, 'black')]
