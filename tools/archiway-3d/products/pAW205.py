"""AW205 Round-pin socket with switch (Zoho "UK socket 15A", KS60-018).
Traced from photos/AW205*.jpg: one large round earth hole and two round line holes (grey shutters visible inside),
rocker top right, red neon bottom right, ARCH print bottom right."""
from way_lib import plate
from products._c import Ctx, socket_set

NAME = 'round-pin-socket-with-switch'
IDS = ['AW205DG', 'AW205WH', 'AW205GD', 'AW205BK']
RIG = {'height': 86, 'light': False, 'explode': {'rocker': [0, 0, 18]}}

REF = 'AW205GD'
SPEC = [
    ('open', (279, 283, 349, 351), dict(core='buffer', rimw=0.5, brass='sample', brass_L=26, min_brass=0.4)),
    ('open', (205, 445, 262, 499), dict(core='buffer', rimw=0.5, brass='sample', brass_L=26, min_brass=0.4)),
    ('open', (366, 444, 422, 501), dict(core='buffer', rimw=0.5, brass='sample', brass_L=26, min_brass=0.4)),
    ('rocker', (452, 202, 529, 325), {}),
    ('neon', (488, 435, 512, 494), {}),
]


def build(fin):
    ref = Ctx(REF); own = Ctx('AW205' + fin)
    holes, parts, _ = socket_set(ref, own, SPEC)
    return plate(fin, holes=holes) + parts + own.mark()
