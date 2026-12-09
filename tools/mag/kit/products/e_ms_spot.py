"""MS track spots, black, LED COB, 24 deg, 3000K/4000K, CRI>90 (MS list rows 22, 32):
  MS45: 4W, round can SIZE Φ72*78mm (drawing ø73 x 78), deep black recess.   MS55: 7W, tube Φ36*90mm.
Picture/drawing: adapter (~66 mm), short stem, body. Modelled aimed straight: light face up, stem to the back, adapter below."""
from lib import rbox, cyl, lathe, grp
SERIES = 'MS'
RIG = {"height": 110, "light": True, "aperture": {"y": 0, "r": 12}, "explode": {"emit": [0, 12, 0], "adapter": [0, -15, 0]}}
VARIANTS = {'MS45': dict(D=72, L=78, stem=15, rig={"height": 101, "aperture": {"y": 0, "r": 22}}),
            'MS55': dict(D=36, L=90, stem=28, rig={"height": 126, "aperture": {"y": 0, "r": 11}})}
AL, AW, AH = 66, 9, 8

def build(D=72, L=78, stem=15, rig=None):
    r = D / 2
    rr = r - 3 if D > 50 else r - 2.5          # rim
    rec = 0.45 * L if D > 50 else 8            # recess depth
    prof = [(0, -L), (r - 4, -L), (r, -L + 4), (r, 0), (rr, 0), (rr, -2), (rr * 0.55, -rec), (0, -rec)]
    p = [lathe(prof, 'black', 64)]
    emit = [cyl([0, -rec + 0.05, 0], [0, -rec + 0.3, 0], rr * 0.35, 'lens', 32)]
    p.append(cyl([0, -L - stem, 0], [0, -L, 0], 5, 'black', 20))
    ad = [rbox([AL, AH, AW], [0, -L - stem - AH / 2, 0], 'black')]
    return p + grp(emit, 'emit') + grp(ad, 'adapter')
