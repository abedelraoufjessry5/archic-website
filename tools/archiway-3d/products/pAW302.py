"""AW302 TV socket, threaded connector — one round opening in the centre; inside a bronze toothed ring (traced from
AW302DG), a grey disc and a bright hollow pin. Opening centre (0.02, 0.07) mm, radius 5.78 mm (AW302DG / AW302GD)."""
import numpy as np
from scipy import ndimage
from shapely.geometry import Point
from way_lib import plate, mark, grp
from products._d import slab, tube, disc, photo, Map, trace
NAME = 'tv-socket-threaded'
IDS = ['AW302DG', 'AW302WH', 'AW302GD', 'AW302BK']
RIG = {'height': 86, 'light': False, 'explode': {'module': [0, 0, 14]}}
C = (0.02, 0.07); R = 5.78

def _teeth():
    """Toothed ring outline: the bronze pixels (red clearly above blue) inside the opening of AW302DG."""
    p = 'AW302DG'; rgb = photo(p); mp = Map(p, 86, 86)
    m = (rgb[..., 0] - rgb[..., 2] > 18) & (rgb.sum(2) > 90)
    yy, xx = np.mgrid[0:720, 0:720]; cx, cy = 359.7, 354.8
    m &= np.hypot(xx - cx, yy - cy) < 34
    m = ndimage.binary_opening(m, iterations=1) | (np.hypot(xx - cx, yy - cy) < 22)   # teeth + their inner ring (r 22 px)
    poly = trace(m, mp, simplify=0.03)
    return poly.difference(Point(C).buffer(2.6, resolution=24)).intersection(Point(C).buffer(R - 0.15, resolution=48))

TEETH = _teeth()
def build(fin):
    body = plate(fin, holes=[disc(C, R)]) + mark(fin, true_pos=True)
    mod = [slab(disc(C, R), -8.0, -6.0, 'way_dark'),
           tube(C, R, R - 0.6, -6.0, -0.4, 'way_dark'),
           slab(TEETH, -6.0, -1.5, 'd_bronze'),                      # threaded body seen end-on (depth not visible)
           slab(disc(C, 2.6), -6.0, -2.2, 'd_disc'),                  # grey disc r 16 px
           tube(C, 1.4, 1.05, -6.0, -1.8, 'way_chrome')]              # hollow centre pin
    return body + grp(mod, 'module')
