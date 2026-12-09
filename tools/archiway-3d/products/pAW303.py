"""AW303 TV + data socket: round opening left with an F connector (threaded barrel, white face, centre hole), square
opening right with a recessed shutter carrying an embossed computer symbol and a lip at its bottom.
Measured (photos AW303xx/AW304xx, plate edges -> 86 x 86 mm, x / y scaled separately):
  round opening centre (-12.2, 0.45) r 5.95 | square opening x 5.73..19.12, y -7.2..7.2
  shutter x 6.21..18.31, y -4.38..4.06, lip = its bottom 0.8 mm | F barrel r 4.1, base ring r 4.7, white face r 3.7, hole r 0.65
Symbol lines are taken from each finish's own photo (dark-line decal). Depths are not visible -> plain (notes/d.md)."""
from shapely.geometry import box
from way_lib import plate, mark, grp
from products._d import slab, tube, disc, Map, line_decal
NAME = 'tv-data-socket'
IDS = ['AW303DG', 'AW303WH', 'AW303GD', 'AW303BK']
RIG = {'height': 86, 'light': False, 'explode': {'module': [0, 0, 14], 'connector': [0, 0, 18]}}
C1, R1 = (-12.2, 0.45), 5.95
SQ = box(5.73, -7.2, 19.12, 7.2)
SH = (6.21, -4.38, 18.31, 4.06)
FACE_Z = -1.0

def socket(pid, fin):
    body = plate(fin, holes=[disc(C1, R1), SQ]) + mark(fin, true_pos=True)
    f = [slab(disc(C1, R1), -6.0, -5.0, 'way_dark'),
         slab(disc(C1, 4.7), -5.0, 0.6, 'way_chrome'),          # base ring of the barrel (wider outline in the photo)
         slab(disc(C1, 4.1), 0.6, 2.0, 'way_chrome'),           # threaded barrel (thread not modelled: depth not visible)
         slab(disc(C1, 3.7), 2.0, 2.05, 'd_fdiel'),             # white face
         slab(disc(C1, 0.65), 2.05, 2.08, 'way_dark')]          # centre hole
    x0, y0, x1, y1 = SH
    sh = [slab(SQ, -6.0, -5.0, 'way_dark'),                    # recess behind the square opening
          slab(box(x0, y0, x1, y1), -5.0, FACE_Z, 'd_sh_' + fin),  # shutter
          slab(box(x0, y0, x1, y0 + 0.8), FACE_Z, FACE_Z + 0.5, 'd_sh_' + fin)]  # lip (highlight band in the photos)
    mp = Map(pid, 86, 86)
    px0, py0 = mp.cx + x0 * mp.sx, mp.cy - y1 * mp.sy
    px1, py1 = mp.cx + x1 * mp.sx, mp.cy - (y0 + 0.9) * mp.sy
    mp2 = lambda x, y: ((x - mp.cx) / mp.sx, (mp.cy - y) / mp.sy)
    k = 4.0 if fin == 'BK' else 2.2
    sh.append(line_decal(pid, int(px0), int(py0), int(px1), int(py1), mp2, FACE_Z + 0.02, 'symbol_' + pid, k=k))
    return body + grp(f, 'connector') + grp(sh, 'module')

def build(fin):
    return socket('AW303' + fin, fin)
