import random, statistics as st
from functools import lru_cache
@lru_cache(None)
def win(n): return n==0 or any(n-k>=0 and not win(n-k) for k in(1,2,3))   # n==0: previous player took the last stone and lost
print('21 stones, first player can force a win:',win(21),' losing starts:',[n for n in range(1,30) if not win(n)])
# Tidewater: 6x6, A moves up (row 0->5), B down
def game(rng,pa,pb,need=3,cap=400,fix='none'):
    P=[{(0,c) for c in(1,2,3,4)},{(5,c) for c in(1,2,3,4)}]; T=0
    if fix in('one','two'): P[1].discard((5,2)); P[1].add((4,2))
    if fix=='two': P[1].discard((5,3)); P[1].add((4,3))
    order=(0,1)
    home=[0,5]; far=[5,0]; d=[1,-1]
    def send(p,pos):
        free=[(home[p],c) for c in range(6) if (home[p],c) not in P[0]|P[1]]; P[p].discard(pos); P[p].add(rng.choice(free))
    while T<cap:
        for p in order:
            T+=1; me,op=P[p],P[1-p]; mv=[]
            for(r,c) in me:
                if r==far[p]: continue
                for dr,dc in((d[p],0),(d[p],1),(d[p],-1),(0,1),(0,-1)):
                    n=(r+dr,c+dc)
                    if not(0<=n[0]<6 and 0<=n[1]<6) or n in me: continue
                    if n in op:
                        if dr and dc and n[0]!=home[1-p] and n[0]!=far[1-p]: mv.append(((r,c),n,3))
                        continue
                    mv.append(((r,c),n,1 if dr else 0))
            if not mv: continue
            if (pa,pb)[p]=='smart':
                def score(m):
                    s=m[2]*2+rng.random()
                    if m[1][0]==far[p]: s+=4
                    for x in op:
                        if x[0]!=far[1-p] and x[0]-d[p]==m[1][0] and abs(x[1]-m[1][1])==1 and m[1][0]!=far[p]: s-=2.5
                    return s
                m=max(mv,key=score)
            else: m=rng.choice(mv)
            if m[2]==3: send(1-p,m[1])
            me.discard(m[0]); me.add(m[1])
            if sum(x[0]==far[p] for x in me)>=need: return p,T
        if fix=='alt': order=order[::-1]
        if fix=='roll':
            order=rng.choice([(0,1),(1,0)])
        t=rng.randint(1,6)
        if t<5:
            s=-1 if t<3 else 1
            for r in(2,3):
                row=[(q,x) for q in(0,1) for x in list(P[q]) if x[0]==r]
                for q,x in row: P[q].discard(x)
                off=[]
                for q,x in row:
                    n=(r,x[1]+s)
                    if 0<=n[1]<6: P[q].add(n)
                    else: off.append(q)
                for q in off: send(q,None)
    return None,T
rng=random.Random(4)
for fix in('none','one','two','alt','roll'):
    for need in(2,3):
        R=[game(rng,'smart','smart',need,400,fix) for _ in range(4000)]; print(fix,'need',need,'A',round(sum(r[0]==0 for r in R)/4000,2),'B',round(sum(r[0]==1 for r in R)/4000,2),'median turns',st.median(r[1] for r in R),'max',max(r[1] for r in R))
