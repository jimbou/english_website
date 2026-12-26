import re
s=open('10-the-white-road.txt').read(); N={}
for blk in re.split(r'\n(?=@@)',s):
    m=re.match(r'@@([AB]) (\d)',blk)
    if not m: continue
    for q in re.split(r'\n(?=#### )',blk)[1:]:
        n=int(re.match(r'#### (\d+)',q)[1]); t=re.split(r'\n(?=## |:::)',q)[0]
        assert (n%2==1)==(m[1]=='A'),('wrong book',n); assert n not in N
        N[n]=(int(m[2]),[int(x) for x in re.findall(r'→ (\d+)',t)],'End of stage' in t)
print(len(N),'sections; missing:',[i for i in range(1,max(N)+1) if i not in N])
reach=set()
def go(n):
    if n in reach: return
    reach.add(n); st,to,end=N[n]
    for x in to: assert N[x][0]==st,(n,x); go(x)
    if not to: assert end,('dead end',n)
for st in range(1,8):
    first=min(k for k in N if N[k][0]==st); go(first)
print('unreachable',set(N)-reach)
def paths(n): return [[n]] if not N[n][1] else [[n]+p for x in N[n][1] for p in paths(x)]
for st in range(1,8):
    f=min(k for k in N if N[k][0]==st); print('stage',st,len(paths(f)),'different routes')
