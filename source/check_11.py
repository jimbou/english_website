from itertools import permutations as P, product
def rep(name,dom,A,B):
    f=lambda cs:[d for d in dom if all(c(d) for c in cs)]
    print(name,'A only',len(f(A)),'B only',len(f(B)),'both',len(f(A+B)),f(A+B)[:2])
    for i in range(len(A+B)):
        c=A+B; 
        if len(f(c[:i]+c[i+1:]))==1: print('   clue',i,'is unnecessary')
q=[dict(zip(('Ada','Ben','Cho','Dan','Eve'),p)) for p in P(range(1,6))]
rep('queue',q,[lambda d:d['Ben']==d['Eve']+1,lambda d:d['Cho'] not in(1,5)],
    [lambda d:abs(d['Dan']-d['Cho'])==2,lambda d:d['Ada']>d['Cho'],])
own=('Kim','Lou','Max','Nia')
bikes=[dict(col=dict(zip(own,c)),pr=dict(zip(own,p))) for c in P(('red','blue','green','black')) for p in P(('tyre','brakes','key','bell'))]
w=lambda d,k,v:next(o for o in own if d[k][o]==v)
rep('bikes',bikes,[lambda d:w(d,'col','red')==w(d,'pr','tyre'),lambda d:d['pr']['Kim'] not in('key','bell'),lambda d:d['col']['Nia'] in('green','black')],
    [lambda d:d['col']['Lou']=='blue',lambda d:w(d,'col','green')==w(d,'pr','bell'),lambda d:d['pr']['Nia']!='bell',lambda d:d['pr']['Lou']!='brakes'])
E=('chess','piano','dentist','football','library')
wk=[dict(zip(E,p)) for p in P(range(1,6))]
rep('week',wk,[lambda d:d['chess']<d['dentist'],lambda d:d['piano']==d['football']+2],[lambda d:abs(d['dentist']-d['library'])==1,lambda d:d['library']!=5])
