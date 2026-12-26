from itertools import product, combinations
# evacuation
G={'miners':120,'goatherds':80,'families':200,'patients':60,'pupils':140,'elders':100}
P={'Hall':220,'Sheds':200,'School':200,'Monastery':100}
sol=[]
for a in product(P,repeat=6):
    d=dict(zip(G,a))
    if any(sum(G[g] for g in G if d[g]==p)>P[p] for p in P): continue
    if d['goatherds']!='Sheds' or d['patients']!='Hall': continue
    if d['families']==d['patients']: continue
    if d['patients']=='Monastery' or d['pupils']=='Monastery' or d['families']=='Monastery': continue
    if d['pupils']==d['goatherds']: continue
    sol.append(d)
print(len(sol),sol)
# illness: which single/double factors explain exactly the sick
sick=set('ACDG'); allp=set('ABCDEFGH')
F={'Tuesday market':set('ABCDGH'),'north well':set('ABCE'),'works outdoors':set('BDFG'),'fish':set('ACDGEF'),'mushrooms':set('CDFH'),'cheese':set('ABGE')}
print([k for k,v in F.items() if v==sick],[c for c in combinations(F,2) if F[c[0]]&F[c[1]]==sick or F[c[0]]|F[c[1]]==sick])
# economy: buildings affordable if they co-operate perfectly over 8 years
import itertools
food,timber,iron,salt=10,5,5,5
B=sorted([(3,2),(3,1),(3,3),(2,3),(2,2),(4,1),(4,2)]*2); t=timber;i=iron
for y in range(8): food+=7-6; t+=4-2; i+=3; salt+=3-1
print('end food',food,'timber for building',t,'iron',i,'cost of everything',sum(b[0] for b in B),sum(b[1] for b in B))
