"""AW401 Blank plate — plain cover plate, the ARCH print bottom right is left to the print pass."""
from way_lib import plate, mark
NAME = 'blank-plate'
IDS = ['AW401DG', 'AW401WH', 'AW401GD', 'AW401BK']
RIG = {'height': 86, 'light': False, 'explode': {}}
def build(fin):
    return plate(fin) + mark(fin, true_pos=True)
