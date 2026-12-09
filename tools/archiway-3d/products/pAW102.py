"""AW102 2-gang switch: 2 full-height rockers side by side, split by thin dark gaps measured in all 4 photos:
x = 359.5 px (all 4 finishes) -> 0.0 mm. No dot / print on the rockers in any photo. ARCH print bottom right (on the right-hand rocker)."""
from products._a import rocker_plate, mark_at_photo, grp
NAME = 'two-gang-switch'
IDS = ['AW102DG', 'AW102WH', 'AW102GD', 'AW102BK']
RIG = {'height': 86, 'light': False, 'explode': {'rocker': [0, 0, 18]}}
SPLITS = (0.0,)


def build(fin):
    return rocker_plate(fin, SPLITS) + grp(mark_at_photo(fin), 'rocker')
