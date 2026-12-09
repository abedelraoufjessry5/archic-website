"""MG31/MG112/MG32/MG113 (D36*L90*H150) and MG33/MG114/MG34/MG115/MG169 (D48*L150*H205): 35 mm magnetic spot
(MG p5 rows 93-100). Drawing end view: adapter, stem, tube D x L; total height H. Modelled aimed straight (light face up)."""
from lib import rbox, cyl, grp
SERIES = 'MG'
RIG = {"height": 150, "light": True, "aperture": {"y": 0, "r": 14}, "explode": {"emit": [0, 12, 0], "adapter": [0, -15, 0]}}
S = dict(D=36, L=90, H=150); B = dict(D=48, L=150, H=205)
VARIANTS = {
    'MG31': dict(S, rig={"height": 150, "aperture": {"y": 0, "r": 14}}), 'MG112': dict(S, rig={"height": 150, "aperture": {"y": 0, "r": 14}}),
    'MG32': dict(S, rig={"height": 150, "aperture": {"y": 0, "r": 14}}), 'MG113': dict(S, rig={"height": 150, "aperture": {"y": 0, "r": 14}}),
    'MG33': dict(B, rig={"height": 205, "aperture": {"y": 0, "r": 19}}), 'MG114': dict(B, rig={"height": 205, "aperture": {"y": 0, "r": 19}}),
    'MG34': dict(B, rig={"height": 205, "aperture": {"y": 0, "r": 19}}), 'MG115': dict(B, rig={"height": 205, "aperture": {"y": 0, "r": 19}}),
    'MG169': dict(B, rig={"height": 205, "aperture": {"y": 0, "r": 19}}),
}
AL, AW, AH = 124, 20, 18        # adapter from the drawing proportion

def build(D=36, L=90, H=150, rig=None):
    r = D / 2
    parts = [cyl([0, -L, 0], [0, -2, 0], r, 'black', 48),
             cyl([0, -2, 0], [0, 0, 0], r, 'black', 48),
             cyl([0, -1.5, 0], [0, 0.05, 0], r - 3, 'black_in', 40)]
    emit = [cyl([0, -4, 0], [0, -3.8, 0], r * 0.45, 'led', 24)]
    stem_top, stem_bot = -L, -(H - AH)
    parts.append(rbox([12, stem_top - stem_bot, 10], [0, (stem_top + stem_bot) / 2, 0], 'black'))
    ad = [rbox([AL, AH, AW], [0, -H + AH / 2, 0], 'black')]
    return parts + grp(emit, 'emit') + grp(ad, 'adapter')
