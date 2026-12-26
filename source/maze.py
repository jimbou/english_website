"""Ice field for Campaign 10, session 4. A's map shows crevasses, B's grid is empty. Checked: solvable, shortest route length printed."""
import random
from collections import deque
N=8
def solve(b,s,t):
    q=deque([(s,'')]);seen={s}
    while q:
        (r,c),p=q.popleft()
        if (r,c)==t: return p
        for d,(dr,dc) in dict(N=(-1,0),S=(1,0),E=(0,1),W=(0,-1)).items():
            n=(r+dr,c+dc)
            if 0<=n[0]<N and 0<=n[1]<N and n not in b and n not in seen: seen.add(n);q.append((n,p+d))
def make():
    rng=random.Random(11);best=None
    for _ in range(6000):
        b={(rng.randrange(N),rng.randrange(N)) for _ in range(25)}-{(7,0),(0,7)}
        p=solve(b,(7,0),(0,7))
        if p:
            turns=sum(x!=y for x,y in zip(p,p[1:])); k=(len(set(p))==4)*4+len(p)+turns
            if best is None or k>best[0]: best=(k,b,p)
    return best[1],best[2]
B,P=make()
def svg(show):
    s=46;o=34;out=[f'<svg viewBox="0 0 {N*s+90} {N*s+50}" width="62%"><g fill="none" stroke="#444" stroke-width="1">']
    for r in range(N):
        for c in range(N):
            out.append(f'<rect x="{o+c*s}" y="{o+r*s}" width="{s}" height="{s}"/>')
            if show and (r,c) in B: out.append(f'<path d="M{o+c*s+6} {o+r*s+s-8}l9 -12l5 6l8 -16l6 7l7 -13" stroke="#111" stroke-width="3"/>')
    out.append('</g><g font-size="13" font-weight="700" text-anchor="middle">')
    out.append(f'<text x="{o+s/2}" y="{o+7*s+28}">START</text><text x="{o+7*s+s/2}" y="{o+20}">CAMP</text>')
    if show: out.append(f'<text x="{o+N*s+24}" y="{o+30}">N</text><path d="M{o+N*s+24} {o+62}v-26m-6 8l6 -9l6 9" stroke="#111" stroke-width="2" fill="none"/>')
    for i in range(N): out.append(f'<text x="{o+i*s+s/2}" y="{o-8}" font-weight="500">{"ABCDEFGH"[i]}</text><text x="{o-14}" y="{o+i*s+28}" font-weight="500">{i+1}</text>')
    return ''.join(out)+'</g></svg>'
def runs(p):
    o=[];
    for x in p:
        if o and o[-1][0]==x:o[-1][1]+=1
        else:o.append([x,1])
    return ' · '.join(f'{n} {dict(N="north",S="south",E="east",W="west")[d]}' for d,n in o)
def comp(p): return ''.join(dict(N='W',E='N',S='E',W='S')[x] for x in p)   # needle's north is really east
def expand(s): return s.replace('{{mazeA}}',svg(True)).replace('{{mazeB}}',svg(False)).replace('{{mazekey}}',runs(P)).replace('{{mazecompass}}',runs(comp(P)))
if __name__=='__main__':
    print(P,len(P)); print(runs(P)); print('compass:',runs(comp(P)))
    for r in range(N): print(''.join('#' if (r,c) in B else '.' for c in range(N)))
    # bridge puzzle
    import heapq
    T=dict(a=1,b=2,h=6,s=9)
    q=[(0,'abhs',0)];seen={}
    from itertools import combinations
    while q:
        t,l,side=heapq.heappop(q)
        if not l and side: print('bridge minimum',t);break
        if seen.get((l,side),99)<=t: continue
        seen[(l,side)]=t
        grp=l if side==0 else ''.join(x for x in 'abhs' if x not in l)
        for k in (1,2):
            for g in combinations(grp,k):
                nl=''.join(x for x in 'abhs' if (x in l)!=(x in g)); heapq.heappush(q,(t+max(T[x] for x in g),nl,1-side))
