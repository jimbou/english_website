# Rumour family tree: which single-parent trees need the fewest invented changes? features: None = not mentioned
from itertools import product
V={ # details as printed on the eight cards
'P':dict(verb='grew',who='pupils',seven=1,month='May',cm='1',by='class',buy=0,pct='3of10'),
'K':dict(verb='grew',who='pupils',seven=0,month='May',cm='1',by='none',buy=0,pct='3of10'),
'R':dict(verb='grew',who='pupils',seven=0,month='March',cm='3',by='none',buy=0,pct='3of10'),
'M':dict(verb='grew',who='children',seven=0,month='May',cm='1',by='study',buy=0,pct='30grow'),
'T':dict(verb='makes',who='children',seven=0,month=None,cm=None,by='scientists',buy=0,pct='30grow'),
'W':dict(verb='makes',who='children',seven=0,month=None,cm=None,by='doctors',buy=0,pct='30taller'),
'S':dict(verb='grew',who='pupils',seven=0,month='March',cm='3',by='none',buy=1,pct='3of10'),
}
def cost(p,c):
    t=0
    for f in V[c]:
        a,b=V[p][f],V[c][f]
        if a==b: continue
        t+= 1 if b is None else (6 if a is None else 2)   # forgetting is cheap, inventing dear, inventing the exact old detail very dear
        if f=='seven' and b==1: t+=6                       # restoring lost details is nearly impossible
        if f=='month' and b=='May' and a=='March': t+=1
    return t
best=[]
N=list(V)
for root in N:
    others=[n for n in N if n!=root]
    for ps in product(N,repeat=len(others)):
        par=dict(zip(others,ps))
        if any(k==v for k,v in par.items()): continue
        ok=True
        for n in others:
            s=set();x=n
            while x!=root:
                if x in s: ok=False;break
                s.add(x); x=par[x]
            if not ok: break
        if ok: best.append((sum(cost(par[n],n) for n in others),root,tuple(sorted(par.items()))))
best.sort(); m=best[0][0]
for b in best[:4]: print(b)
print('ties for best:',sum(b[0]==m for b in best))
print('mean pocket money',sum([10,10,10,20,200])/5)
