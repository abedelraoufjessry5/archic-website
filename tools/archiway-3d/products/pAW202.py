"""AW202 Universal socket 2-pin + 3-pin with switch (Zoho "5pin socket 13A", KS60-016).
Traced from photos/AW202*.jpg: two 2-pin openings + horizontal red neon + rocker on the top row, universal earth
opening (brass contacts) and two universal line openings below, ARCH print bottom right."""
from way_lib import plate
from products._c import Ctx, socket_set

NAME = 'universal-socket-2-pin-3-pin-with-switch'
IDS = ['AW202DG', 'AW202WH', 'AW202GD', 'AW202BK']
RIG = {'height': 86, 'light': False, 'explode': {'rocker': [0, 0, 18]}}

REF = 'AW202GD'
SPEC = [
    ('open', (164, 174, 216, 229), dict(core='dark', brass=False)),          # 2-pin L
    ('open', (274, 173, 328, 231), dict(core='dark', brass=False)),          # 2-pin R
    ('neon', (370, 190, 432, 216), {}),
    ('rocker', (469, 164, 550, 289), {}),
    ('open', (331, 325, 388, 444), dict(core='buffer', rimw=0.5)),          # earth, brass contacts
    ('open', (264, 461, 340, 523), dict(core='dark', brass=False)),
    ('open', (380, 461, 458, 522), dict(core='dark', brass=False)),
]


def build(fin):
    ref = Ctx(REF); own = Ctx('AW202' + fin)
    holes, parts, _ = socket_set(ref, own, SPEC)
    return plate(fin, holes=holes) + parts + own.mark()
