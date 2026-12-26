# Campaign 1: is the locker plan unique, and is there exactly one possible thief?
from itertools import permutations
st={'C','D','Linen'}; S=['10','12','14','16','18','C','D','Linen']; sols=[]
for p in permutations(S):
    i={x:k for k,x in enumerate(p)}
    if not i['10']<i['12']<i['14']<i['16']<i['18']: continue
    if any(p[k] in st and p[k+1] in st for k in range(7)): continue
    if i['10']!=0 or i['18']!=7 or i['C']>i['D']: continue
    if i['12']==7 or p[i['12']+1] not in {'C','D'}: continue
    if not(p[i['16']-1] in st and i['16']<7 and p[i['16']+1] in st): continue
    sols.append(p)
print(sols)
s=sols[0]; tick=[x for k,x in enumerate(s) if x in st and s[k-1]=='12' and s[k+1]=='14']; print('ticking behind 12 and 14:',tick)
P=['A','11','13','15','17','19','Stairs','B']; n=0
for p in permutations(P):
    i={x:k for k,x in enumerate(p)}
    if i['11']<i['13']<i['15']<i['17']<i['19'] and i['Stairs']==s.index('14') and i['B']==s.index('Linen') and i['A']==0: n+=1; print(p,'opposite C:',p[s.index('C')])
print('port solutions',n)
# theft window 21:36-22:04 ; minutes covered by a confirmed alibi
m=lambda t:int(t[:2])*60+int(t[3:])
alibi={'Felix':[('21:30','22:05')],'Reyes':[('21:30','22:05')],'Pruitt':[('21:35','22:05')],'Shaw':[('21:35','22:05')],'Kit':[('21:40','22:04')],'Vale':[('21:42','21:43'),('22:00','22:20')]}
# the job (case, stairs, locker, back) takes at least ten minutes
for k,v in alibi.items():
    free=[t for t in range(m('21:36'),m('22:04')) if not any(m(a)<=t<m(b) for a,b in v)]
    run=best=0;prev=-9
    for t in free: run=run+1 if t==prev+1 else 1; best=max(best,run); prev=t
    print(k,'longest free stretch',best,'min', 'POSSIBLE' if best>=10 else '')
