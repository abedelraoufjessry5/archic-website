"""AW201 Universal socket with switch (Zoho "multi socket 13A", KS60-015).
Traced from photos/AW201*.jpg: universal earth opening with brass contacts, two universal line openings,
rocker switch top right, red neon below it, ARCH print bottom right."""
from way_lib import plate
from products._c import Ctx, socket_set

NAME = 'universal-socket-with-switch'
IDS = ['AW201DG', 'AW201WH', 'AW201GD', 'AW201BK']
RIG = {'height': 86, 'light': False, 'explode': {'rocker': [0, 0, 18]}}

REF = 'AW201GD'          # geometry reference (best contrast); colours, brass and rocker band from each finish's own photo
SPEC = [  # boxes (px) in the reference photo
    ('open', (279, 305, 337, 423), dict(core='buffer', rimw=0.5)),          # earth, brass contacts
    ('open', (211, 441, 288, 501), dict(core='dark', brass=False)),          # line L
    ('open', (328, 441, 405, 501), dict(core='dark', brass=False)),          # line R
    ('rocker', (454, 197, 533, 323), {}),
    ('neon', (488, 436, 512, 497), {}),
]


def build(fin):
    ref = Ctx(REF); own = Ctx('AW201' + fin)
    holes, parts, _ = socket_set(ref, own, SPEC)
    return plate(fin, holes=holes) + parts + own.mark()
