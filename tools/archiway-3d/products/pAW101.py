"""AW101 1-gang switch: one rocker covering the whole plate face (no split line visible in any of the 4 photos), ARCH print
bottom right. Back body / rocker thickness not visible -> plain slabs (see notes/a.md)."""
from products._a import rocker_plate, mark_at_photo, grp
NAME = 'one-gang-switch'
IDS = ['AW101DG', 'AW101WH', 'AW101GD', 'AW101BK']
RIG = {'height': 86, 'light': False, 'explode': {'rocker': [0, 0, 18]}}


def build(fin):
    return rocker_plate(fin) + grp(mark_at_photo(fin), 'rocker')
