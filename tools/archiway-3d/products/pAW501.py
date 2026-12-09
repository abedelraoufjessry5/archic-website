"""AW501 Mounting frame, single — no finish. Everything traced from photos/AW501.jpg: the black frame outline, its
square opening (rounded corners, with the clip notches on its edges), the 4 round corner eyelets, the 2 side slots and
the small notches on the outer edge. The opening is shown closed by the white protective cover seen in the photo
(its moulding is the photo itself on a flat cover). A white part sits behind the frame (seen along the top / right
edges in the photo) -> plain white slab of the frame's outline behind it.
SIZE: not measurable. The photo framing does not give it (every photo is scaled to fill the frame), so the black frame
is set to 86 x 86 mm, the size of the cover plate (assumed). Thicknesses not visible -> plain (frame 2 mm, white part 2 mm)."""
from way_lib import grp
from products._d import frame_parts, slab
NAME = 'mounting-frame-single'
IDS = ['AW501']
RIG = {'height': 86, 'light': False, 'explode': {'cover': [0, 0, 14]}}
def build(fin, pid='AW501', w=86.0):
    frame, outer, cover, eyelets, cuts, dec, size, mp = frame_parts(pid, w_mm=w, h_mm=86.0)
    body = [slab(frame, -2.0, 0.0, 'way_FR'), slab(outer, -4.0, -2.0, 'd_white')]
    body += [slab(e, -2.0, -0.05, 'd_eyelet') for e in eyelets]
    cov = [slab(cover, -2.0, -1.5, 'd_white'), dec]
    return body + grp(cov, 'cover')
