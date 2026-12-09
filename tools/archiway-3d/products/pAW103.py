"""AW103 3-gang switch: 3 full-height rockers side by side, split by thin dark gaps measured in all 4 photos:
x = 270 / 449.5 px -> -14.5 / +14.5 mm (equal thirds of the face). No dot / print on the rockers in any photo. ARCH print bottom right (on the right-hand rocker)."""
from products._a import rocker_plate, mark_at_photo, grp
NAME = 'three-gang-switch'
IDS = ['AW103DG', 'AW103WH', 'AW103GD', 'AW103BK']
RIG = {'height': 86, 'light': False, 'explode': {'rocker': [0, 0, 18]}}
SPLITS = (-14.5, 14.5)


def build(fin):
    return rocker_plate(fin, SPLITS) + grp(mark_at_photo(fin), 'rocker')
