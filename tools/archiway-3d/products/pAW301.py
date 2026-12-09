"""AW301 TV socket — one round opening in the plate centre with a female coax receptacle inside (photos AW301xx).
Measured on AW301DG / AW301GD (sharpest edges): opening centre (0.05, 0.45) mm, radius 5.85 mm.
Inside, as the photos show it: near-black connector body, a faint slotted collet ring, a bright hollow centre pin.
Depth of everything inside the opening is not visible -> plain, flat steps (see notes/d.md)."""
from shapely.geometry import Point
from way_lib import plate, mark, grp
from products._d import slab, tube, disc
NAME = 'tv-socket'
IDS = ['AW301DG', 'AW301WH', 'AW301GD', 'AW301BK']
RIG = {'height': 86, 'light': False, 'explode': {'module': [0, 0, 14]}}
C = (0.05, 0.45); R = 5.85
def build(fin):
    body = plate(fin, holes=[disc(C, R)]) + mark(fin, true_pos=True)
    mod = [slab(disc(C, R), -8.0, -6.0, 'way_dark'),                 # back of the recess (depth not visible)
           tube(C, R, R - 0.6, -6.0, -0.4, 'way_dark'),               # dark wall of the receptacle
           tube(C, 4.6, 3.2, -6.0, -3.0, 'way_dark'),                 # slotted collet ring (very dark in the photos)
           tube(C, 1.45, 1.1, -6.0, -2.5, 'way_chrome')]              # hollow centre pin, r 9 px / 7 px
    return body + grp(mod, 'module')
