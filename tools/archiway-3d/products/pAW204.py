"""AW204 Double universal socket (Zoho "double multi socket 13A", KS60-046).
Traced from photos/AW204*.jpg: horizontal double plate, two rockers top centre, two universal sockets (earth opening
with bronze-coloured contacts + two line openings each), two red neons between them, ARCH print bottom right.
Plate size: height taken as 86 mm like the single plates; width from the photo's aspect (648 x 387 px) = 144 mm."""
from products._c import Ctx, socket_set, plate_wh, is_warm

NAME = 'double-universal-socket'
IDS = ['AW204DG', 'AW204WH', 'AW204GD', 'AW204BK']
RIG = {'height': 86, 'light': False, 'explode': {'rocker': [0, 0, 18]}}

PW, PH = 144.0, 86.0
CTX = dict(Wmm=PW, Hmm=PH, hband=(200, 260), vband=(60, 110), win=(150, 570, 250, 450))
CROP = (100, 200, 640, 500)
REF = 'AW204GD'
E = dict(core='buffer', rimw=0.4, brass_mat='sample', brass_pred=is_warm, min_brass=0.3)
LN = dict(core='dark', brass=False, rimw=0.4)
SPEC = [
    ('rocker', (287, 237, 345, 326), dict(gap=0.45)),
    ('rocker', (379, 237, 433, 326), dict(gap=0.45)),
    ('open', (177, 328, 218, 412), E),
    ('open', (504, 328, 545, 412), E),
    ('neon', (308, 420, 324, 463), dict(frame=0.4)),
    ('neon', (397, 420, 413, 463), dict(frame=0.4)),
    ('open', (128, 425, 183, 468), LN),
    ('open', (211, 425, 266, 468), LN),
    ('open', (455, 425, 510, 469), LN),
    ('open', (538, 426, 593, 469), LN),
]


def build(fin):
    ref = Ctx(REF, **CTX); own = Ctx('AW204' + fin, **CTX)
    holes, parts, _ = socket_set(ref, own, SPEC)
    return plate_wh(fin, PW, PH, holes=holes) + parts + own.mark(region=(600, 495, 690, 545))
