"""The Orrin language (Campaign 3). {{o:see+ta child fish+ne}} -> romanised, {{g:...}} -> glyphs, {{b:...}} -> both"""
import re
LEX=dict(king='koru',child='lami',fish='siko',book='tepa',door='munu',sea='ralo',key='pili',bird='nasu',mother='same',moon='loki',stone='tumo',lamp='kesi',diver='salo',
 see='lita',open='pano',hide='somu',carry='reka',eat='nima',sing='kilu',fear='mote',find='tiro',big='mola',old='sena',small='piri',golden='rasi',silent='nulo',
 one='nako',two='lure',three='misa',four='peto',five='sulo',six='rima')
LEX['break']='sapu'; LEX['not']='ma'; LEX['ask']='ke'
PRE={'ta','le','ki'}; SUF={'ne','ti','sa','ka','mu','ro'}
def word(t):
    b,*af=t.split('+'); w=LEX[b]
    for a in af:
        if a in PRE: w=a+w
        elif a in SUF: w+=a
        else: raise SystemExit('affix '+a)
    return w
def rom(s): return ' '.join(word(t) for t in s.split())
C={'k':'<path d="M20 9V31"/>','t':'<path d="M10 11H30M20 11V31"/>','s':'<path d="M27 11Q12 9 14 17T26 24T13 30"/>','m':'<path d="M9 30V16Q14 8 20 17Q26 8 31 16V30"/>',
 'n':'<path d="M11 30V18Q20 4 29 18V30"/>','l':'<path d="M12 9V30H29"/>','r':'<circle cx="20" cy="20" r="10.5"/>','p':'<path d="M20 9L31 30H9Z"/>'}
V={'a':[(20,2.5)],'i':[(37.5,20)],'u':[(20,37.5)],'o':[(2.5,20)],'e':[(3,37),(37,37)]}
def syl(c,v,x): return f'<g transform="translate({x} 0)"><rect x="-6" y="-6" width="52" height="52" rx="6" stroke="#999" stroke-width="1"/>{C[c]}'+''.join(f'<circle cx="{a}" cy="{b}" r="3" fill="#111" stroke="none"/>' for a,b in V[v])+'</g>'
def glyphs(text,h=30):
    out=[]
    for w in text.split():
        ss=re.findall('[ktsmnlrp][aiuoe]',w); assert ''.join(ss)==w,w
        W=56*len(ss); out.append(f'<svg viewBox="-8 -8 {W} 56" style="display:inline-block;height:{h}pt;margin:3pt 7pt 3pt 0;vertical-align:middle" fill="none" stroke="#111" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+''.join(syl(s[0],s[1],56*i) for i,s in enumerate(ss))+'</svg>')
    return ''.join(out)
def expand(s):
    s=re.sub(r'\{\{o:(.+?)\}\}',lambda m:'**'+rom(m[1])+'**',s)
    s=re.sub(r'\{\{g:(.+?)\}\}',lambda m:glyphs(rom(m[1])),s)
    s=re.sub(r'\{\{w:(.+?)\}\}',lambda m:glyphs(m[1]),s)
    return s
if __name__=='__main__':
    assert len(set(LEX.values()))==len(LEX)
    amb=[(a,p) for a in LEX.values() for p in PRE if a.startswith(p)]; print('starts like a prefix:',amb)
    from itertools import permutations
    n='nako lure misa peto sulo rima'.split(); sols=[]
    for v in permutations(range(1,13),6):
        d=dict(zip(n,v)); r=d['rima']
        if d['lure']**2==d['peto'] and d['lure']*d['misa']==r and d['misa']**2==r+d['misa'] and d['nako']*2==d['lure'] and d['sulo']+d['lure']==r+d['nako'] and d['sulo']**2==d['peto']*r+d['nako']: sols.append(d)
    print(sols)
    A=[d for v in permutations(range(1,13),4) for d in [dict(zip(['lure','misa','peto','rima'],v))] if d['lure']**2==d['peto'] and d['lure']*d['misa']==d['rima'] and d['misa']**2==d['rima']+d['misa']]
    print('A alone:',len(A),A[:4])
