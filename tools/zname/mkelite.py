# The pieces that open every list: Simon, ARCHI and CHIC taking turns (Simon in simon_order.json's mixed order; ARCHI and
# CHIC best-photographed first, their kinds taking turns). Writes elite_top.json {id: {"top": n}} for zphotos.js.
# Everything else sorts after: other real photos, then the Simon tiles, then the 3D-only pieces last.
import json
rows = [r.split(',') for line in open('elite_src.txt') for r in line.strip().split(';') if r]
rows = [dict(id=a, b=b, f=f, s=s, real=int(n), k=i) for i, (a, b, f, s, n) in enumerate(rows)]
assert len(rows) == 91, len(rows)
def queue(rs, sections):
    # pass 1: pieces with 2-3 photos, the sections taking turns (inside a section the families take turns);
    # pass 2: the rest in the same way
    out = []
    for good in (True, False):
        per = {}
        for s in sections:
            l = sorted([r for r in rs if r['s'] == s and (r['real'] >= 2) == good], key=lambda r: (-r['real'], r['k']))
            fams = {}
            for r in l: fams.setdefault(r['f'], []).append(r)
            mixed, fq = [], list(fams.values())
            while any(fq):
                for q in fq:
                    if q: mixed.append(q.pop(0))
            per[s] = mixed
        while any(per.values()):
            for s in sections:
                if per[s]: out.append(per[s].pop(0))
    return out
A = queue([r for r in rows if r['b'] == 'a' and r['s'] not in ('acce', 'driv')], ['spot', 'faca', 'magn', 'outd']) + \
    queue([r for r in rows if r['b'] == 'a' and r['s'] in ('acce', 'driv')], ['acce', 'driv'])   # power supplies and accessories after the lights
C = queue([r for r in rows if r['b'] == 'c'], ['chan', 'wall', 'crys', 'floo'])
assert len(A) + len(C) == 91
S = json.load(open('simon_order.json'))
qs, order = [list(S), [r['id'] for r in A], [r['id'] for r in C]], []
while any(qs):
    for q in qs:
        if q: order.append(q.pop(0))
json.dump({i: {'top': n + 1} for n, i in enumerate(order)}, open('elite_top.json', 'w'), indent=0)
print(len(order)); print(' '.join(order[:24]))
