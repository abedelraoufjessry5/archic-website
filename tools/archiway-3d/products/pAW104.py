"""AW104 4-gang switch: 4 full-height rockers side by side, split by thin dark gaps measured in all 4 photos:
x = 224.5 / 360 / 494.5 px -> -21.8 / 0 / +21.8 mm (equal quarters). No dot / print on the rockers in any photo. ARCH print bottom right (on the right-hand rocker)."""
from products._a import rocker_plate, mark_at_photo, grp
NAME = 'four-gang-switch'
IDS = ['AW104DG', 'AW104WH', 'AW104GD', 'AW104BK']
RIG = {'height': 86, 'light': False, 'explode': {'rocker': [0, 0, 18]}}
SPLITS = (-21.8, 0.0, 21.8)


def build(fin):
    return rocker_plate(fin, SPLITS) + grp(mark_at_photo(fin), 'rocker')
