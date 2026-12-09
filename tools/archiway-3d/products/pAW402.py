"""AW402 Double blank plate — a wide plain plate, NOT the 86 mm square.
Measured: plate edges in AW402DG/WH/GD/BK give width:height = 1.677 / 1.681 / 1.654 / 1.664 (mean 1.669).
Height taken as 86 mm like the single plates (assumed; cross-check: with it, the ARCH print measures ~9.7 mm wide,
the same as on the single plates, ~10 mm) -> 143.5 x 86 mm. Corner R3, thickness 9 as the single plate (not visible).
ARCH print bottom right, same offsets from the corner as on the single plate (measured 4.0-4.2 mm in the AW402 photos)."""
from way_lib import rrect, slab, finish, mark, PLATE_T, PLATE_R
NAME = 'double-blank-plate'
IDS = ['AW402DG', 'AW402WH', 'AW402GD', 'AW402BK']
RIG = {'height': 86, 'light': False, 'explode': {}}
W, H = 143.5, 86.0
def build(fin):
    m = mark(fin)
    for p in m:
        p.apply_translation([(W - 86.0) / 2, 0, 0])
    return [slab(rrect(W, H, PLATE_R), -PLATE_T, 0.0, finish(fin))] + m
