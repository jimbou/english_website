"""{{m:TEXT}} -> flashes; {{m1}} / {{m2}} -> half of the alphabet each"""
import re
M=dict(zip('ABCDEFGHIJKLMNOPQRSTUVWXYZ','.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --..'.split()))
def show(c): return ' '.join('●' if x=='.' else '▬' for x in M[c])
def msg(t): return ' <b>/</b> '.join('&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;'.join('<span style="white-space:nowrap;font-size:9pt">'+show(c)+'</span>' for c in w) for w in t.split())
def tab(s): return '\n'.join('| '+' | '.join(f'**{c}** &nbsp; {show(c)}' for c in s[i:i+5])+' |' for i in range(0,len(s),5))
def expand(s):
    s=re.sub(r'\{\{m:(.+?)\}\}',lambda m:msg(m[1]),s)
    return s.replace('{{m1}}',tab('ABCDEFGHIJKLM')).replace('{{m2}}',tab('NOPQRSTUVWXYZ'))
