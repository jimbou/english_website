#!/usr/bin/env python3
"""Builds the website version from the same campaign text files as the PDFs.
Usage: python3 build_web.py   ->  ../Web/the-long-game.html (one self-contained file)  +  ../Web/link-the-screens.py
Paper-only instructions are swapped for screen ones in WEB below; every swap must match, or the build stops."""
import re, json, base64, pathlib, shutil
import build, maze, plays
HERE = pathlib.Path(__file__).resolve().parent; W = HERE / 'web'; OUT = HERE.parent / 'Web'
w = lambda name, **d: '<div data-w="%s" data-d="%s"></div>' % (name, json.dumps(d, ensure_ascii=False).replace('&', '&amp;').replace('"', '&quot;'))
raw = lambda h: f':::raw\n{h}\n:::'

# ---------- screen versions of blocks ----------
old_block, old_inl = build.block, build.inl
BOOK = 'T'
def inl(s):
    if BOOK != 'T': s = re.sub(r'_{4,}', lambda m: f'<input class="blank" aria-label="fill in" size="{max(4, min(18, len(m[0])))}">', s)
    return old_inl(s)
def block(k, arg, body):
    if k == 'lines': return f'<textarea class="lines" rows="{max(2, round(int(arg or 6) * .8))}"></textarea>'
    if k == 'space':
        mm = int(re.match(r'\d+', arg or '60')[0]); return f'<div data-w="draw" data-d="{{&quot;h&quot;:{max(200, mm * 4)}}}"></div>'
    if k in ('key', 'keyflow'):
        return f'<details class="key"><summary>{inl(arg) if arg else "Answer key"}</summary>{build.md(body)}</details>'
    if k == 'cards':
        n = arg.split()[0] if arg else '3'; cs, cur = [], []
        for b in body + ['---']:
            if b.strip() == '---':
                if any(x.strip() for x in cur): cs.append(build.md(cur))
                cur = []
            else: cur.append(b)
        return f'<div class="cards c{n}{" stamp" if "stamp" in arg else ""}">' + ''.join(f'<div class="card">{c}</div>' for c in cs) + '</div>'
    return old_block(k, arg, body)
build.block, build.inl = block, inl

# ---------- swaps: (file, old, new, [count]) ----------
ALPHA = {'A': 'ABCDEFGHIJKLM', 'B': 'NOPQRSTUVWXYZ'}
WEB = [
 ('*', r'\(Table pack (\d+)\)', r'(Table screen)', 're'),
 ('*', r'(?:from )?Table pack 4 \(cut up in advance; A gets odd numbers, B gets even(?: numbers)?\)', 'with the buttons below (A gets the odd ones, B the even ones)', 're'),
 ('*', r'Table pack \d+(?=[ .:,;|])', 'Table screen', 're'),
 ('01', r'\(print page 5 of the Table pack separately and hide it\)', '(sealed on the Table screen until you say so)', 're'),
 ('01', '| Table screen, scissors |', '| Table screen |', 's'),
 ('01', '| Table screen, a big sheet of paper |', '| Table screen |', 's'),
 ('01', '| pencils, erasers |', '| Table screen |', 's'),
 ('01', 'Cut out the six cards. Fill them in together.', 'Fill in the six cards together.', 's'),
 ('01', 'Tape these strips end to end, or copy the line onto a big sheet. Ship\'s time only.', 'Put every scrap of evidence on the line. Ship\'s time only.', 's'),
 ('01', 'their pages are already printed that way', 'their pages are already written that way', 's'),
 ('02', 'Keep this on the table for all eight years. Use a pencil.', 'This stays on the Table screen for all eight years.', 's'),
 ('03', 'Fold this page. Open it only when the door is open.', 'Open this only when the door is open.', 's'),
 ('03', 'are printed normally', 'are written normally', 's'),
 ('04', 'Table screen: cut out ten **mechanisms**', 'The Table screen has ten **mechanisms**', 's'),
 ('04', 'as printed**', 'as written**', 's'),
 ('04', '"Left" and "right" are printed on the board.', '"Left" and "right" are written on the board.', 's'),
 ('04', 'Four coins or buttons each, in two colours, and one die.', 'Tap a boat, then tap a square. The board doesn\'t know the rules and won\'t stop a wrong move. **You** have to notice.', 's'),
 ('06', 'Then lay a pencil across the ladder where the line is.', 'Tap a card, then tap the place where it should go. Then decide: between which two cards is the line?', 's'),
 ('08', 'puts the paper down and', 'turns the screen away and', 's'),
 ('08', 'put the paper down, and', 'turn the screen away, and', 's'),
 ('08', "don't show the paper", "don't show your screen", 's'),
 ('08', '**without** the paper', '**without** the screen', 's'),
 ('10', 'Cut out the cards. **Sixty kilos, no more.**', '**Sixty kilos, no more.** Tap a thing to put it on the sledge or take it off.', 's'),
 ('10', 'Cut out the item cards (Table screen).', 'Open the sledge on the Table screen.', 's'),
 ('10', 'and say which way your compass will point. Draw your way.', 'and say which way your compass will point. Then press that letter. You won\'t see where you are.', 's'),
 ('11', 'The cards are printed with the game: cut them out, or read them aloud.', 'Every set of cards has a button that deals them one at a time, big enough for everybody to see.', 's'),
 ('11', ' Cut along the dashed lines.', ' Deal the cards one at a time and give each player his own half.', 's'),
]
WIDGET = []   # (camp, book, sess, regex or None (=append), html)
def put(c, b, s, pat, html): WIDGET.append((c, b, str(s), pat, html))
RAW = r':::raw\n.*?\n:::'
put('01','S',4, RAW, raw(w('line', who=['Dr Vale','Felix Brandt','Odile Pruitt','Gordon Shaw','Tomas Reyes','Kit Larkin','The ship'])))
put('01','S',6, r'(:::raw\n.*?\n:::)', r'\1' + '\nWrite a name in each room as you find out who sleeps where.\n' + raw(w('deck3')))
put('02','S',1, r'\| Year \| Corvane food.*?(?=\n\n\| Building)', raw(w('ledger')))
put('02','S',1, r'\*\*Trust: Corvane\*\*.*?\n', '')
put('03','S',2, None, '## The writing desk\nOnly open this when you two have worked out the system.\n' + raw('<details class="seal"><summary>We know how the signs work</summary>' + w('glyph') + '</details>'))
put('03','S',5, None, raw(w('locks')))
put('03','S',8, RAW, '')
put('03','S',8, r'\{\{g:sing\+ki\}\}', raw('<details class="seal"><summary>The door is open</summary><div class="huge">{{g:sing+ki}}</div></details>'))
put('04','S',3, RAW, raw(w('tide')))
put('05','A',6, r'## What Ines saw from her window.*?(?=## Your half)', '## What Ines saw from her window\n' + raw(w('window', who='A', msg=['PELL ALIVE','COMB FALLS IF WARM'])) + '\n')
put('05','B',6, r'## What Oskar saw.*?(?=## Your half)', '## What Oskar saw from his window\n' + raw(w('window', who='B', msg=['EMIL GONE TO COMB','PLUS ONE HERE'])) + '\n')
put('05','S',6, None, 'Curtains closed. One of you sends, and the other one reads the light.\n' + raw(w('lamp')))
put('05','S',7, None, 'Read the ten pieces in turn, without stopping. Here are the sounds of that night.\n' + raw(w('sound', set=['bell','churchbell','wind','door','roar','steps'])))
put('06','S',1, r':::cards 3 84pt', ':::cards 3 stamp')
for s in range(1, 9): put('07','S',s, None, raw(w('sound', set=['jingle','rain','steps','door','phone','bell','hum','tick','static','roar','laugh','alarm'])))
put('07','S',4, r'\*\*The bridge\.\*\* Teacher: cut these up.*', '')
put('07','T',4, r'(?=:::words)', '## Send the slips\n' + raw(w('slips', who='T')) + '\n')
put('07','A',4, None, '## Slips from the phone room\n' + raw(w('slips', who='A')))
put('07','B',4, None, '## Slips from the phone room\n' + raw(w('slips', who='B')))
for s, p in ((2, 'lift'), (5, 'lost')):
    for b in 'AB': put('07', b, s, r'(?=\{\{play:%s:%s\}\})' % (p, b), raw(w('cue', play=p, who=b)) + '\n')
MON = ['January','February','March','April','May','June']; DAY = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
put('08','A',2, r':::space 62mm', raw(w('graph', x=MON, y=[100,102,101,104,103,105], unit='pairs')))
put('08','B',2, r':::space 62mm', raw(w('graph', x=DAY, y=[19.0,19.2,19.1,19.4,19.3,19.5], unit='°C')))
put('08','S',8, r':::cards.*', raw(w('vote')))
put('09','B',3, r'(?=## Results)', '## The colour lists\n' + raw(w('stroop')) + '\n')
put('10','S',1, r'\| \| \|\n\|---\|---\|\n\| Day .*?\n\n', '')
put('10','S',1, r':::cards.*', raw(w('sled')))
put('10','S',6, None, 'Four people, one lamp, sixteen minutes. The bridge carries two. Tap who crosses, then send them.\n' + raw(w('bridge')))
put('10','A',4, r'\{\{mazeA\}\}', raw(w('mapA')))
put('10','B',4, r'\{\{mazeB\}\}', raw(w('walkB')))
ALWAYS = {'02': ('The great ledger', '1'), '06': ('The Book of Precedents', '0'), '10': ('Expedition sheet', 'sheet')}

GUIDE_SWAP = (r'## What to print.*?(?=\n===)', '''## One screen, everybody together
This is how the site opens. The three of you look at the same page: boards, puzzles, plays and all the writing are open to everybody.

- **Secrets.** When a player has something that the other one mustn't know, there's a button: *Only Player A looks*. The page then tells the other one to turn his chair round and gives him a small job. A reads, hides the page and tells it **from memory**. That's harder than reading from a paper, and better English.
- **Writing.** *One text together*: one boy types, the other one tells him what to write, and they swap every few lines. *One each*: two boxes side by side. For a long text, let them write on paper and type only the best paragraph.
- **What happens now.** The line at the top shows the step and starts its timer. It never shows an answer.
- **Your notes.** The button *Teacher's notes* covers the screen first. It's easier to keep them somewhere else: on your phone, or as the printed teacher's PDF.

In *The Two Halves of Winter* each boy reads a whole chapter alone, which takes three to six minutes. Give them the two PDF booklets for that one, so that they can read at the same time. The same is true if you teach online and share your screen: nobody can turn round, so send each boy his own Player PDF.

## If you ever have more screens
Press *One screen* at the top right and choose Teacher, Player A, Player B or Table on each device. On the same wifi, run `link-the-screens.py` on your computer (it's in the same folder as the downloaded site) and open the address that it shows on every device. Then everything moves together, and you can watch both boys write.

**Swap A and B between campaigns**, not within one.

Everything they write is kept in the browser of that screen. Use *Save a copy* in Tools now and then: clearing the browser would delete it.

## Before each session (ten minutes)
Read the session plan · look at the people you'll have to play · get the real things that some sessions need (coins, foil, cups). You don't have to act well. You only have to answer *exactly the question that was asked*.
''')

def swap(cid, txt, used):
    for i, (f, a, b, mode) in enumerate(WEB):
        if f not in ('*', cid): continue
        n = len(re.findall(a, txt)) if mode == 're' else txt.count(a)
        used[i] = used.get(i, 0) + n
        txt = re.sub(a, b, txt) if mode == 're' else txt.replace(a, b)
    return txt
def post(h, book, cid):
    """empty cells become fields; tables scroll on phones"""
    if book != 'T':
        h = re.sub(r'<td></td>', '<td><textarea class="cell" rows="1" aria-label="write here"></textarea></td>', h)
        h = re.sub(r'<td>%</td>', '<td class="pc"><input class="blank" size="3" inputmode="numeric" aria-label="per cent"> %</td>', h)
    h = re.sub(r" style='table-layout:fixed'(?=>)", '', re.sub(r'<colgroup>.*?</colgroup>', '', h))  # paper widths squeeze words on a screen
    h = re.sub(r'(<table.*?</table>)', r'<div class="scroll">\1</div>', h, flags=re.S)
    h = h.replace('stroke="#111"', 'stroke="currentColor"').replace('fill="#111"', 'fill="currentColor"') if cid == '03' else h
    h = re.sub(r'(<svg viewBox="0 0 [^>]*width=.*?</svg>)', r'<div class="plate">\1</div>', h, flags=re.S)
    if cid == '10' and book in 'AB':
        parts = re.split(r'(?=<h4>\d+</h4>)', h); out = parts[0]
        for p in parts[1:]:
            n = re.match(r'<h4>(\d+)</h4>', p)[1]; m = re.search(r'<h2>|<div class="box|<div class="doc|<div data-w|<h3>', p); cut = m.start() if m else len(p)
            body = re.sub(r'→ (\d+)', r'<button class="to" data-to="\1">→ \1</button>', p[:cut])
            out += f'<section class="sec" data-n="{n}">{body}</section>{p[cut:]}'
        h = out
    return h
def main():
    global BOOK
    import orrin, morse
    camps, used, sw = [], {}, {}
    for p in sorted(HERE.glob('[0-9][0-9]-*.txt')):
        cid = p.name[:2]; txt = swap(cid, p.read_text(encoding='utf8'), used)
        if cid == '00':
            txt, n = re.subn(GUIDE_SWAP[0], lambda m: GUIDE_SWAP[1], txt, flags=re.S); assert n == 1
        meta, secs, cur = {}, [], None
        for l in txt.split('\n'):
            m = re.match(r'@(\w+)\s*:\s*(.*)', l)
            if m and cur is None: meta[m[1]] = m[2]; continue
            m = re.match(r'@@([TABS])\s+(\S+)\s*\|\s*(.*)', l)
            if m: cur = [m[1], m[2], m[3], []]; secs.append(cur); continue
            if cur: cur[3].append(l)
        for s in secs: s[3] = '\n'.join(s[3])
        for i, (c, b, s, pat, new) in enumerate(WIDGET):
            if c != cid: continue
            hit = [x for x in secs if x[0] == b and x[1] == s]
            if not hit and b == 'S' and pat is None:
                t = next(x[2] for x in secs if x[0] == 'T' and x[1] == s); hit = [['S', s, t, '']]; secs.append(hit[0])
            assert hit, (c, b, s, 'no such page')
            if pat is None: hit[0][3] += '\n\n' + new + '\n'; continue
            flags = re.S if pat not in (':::cards 3 84pt',) else 0
            t, n = re.subn(pat, (lambda m, new=new: new.replace(r'\1', m[1]) if m.lastindex else new), hit[0][3], count=1, flags=flags)
            assert n == 1, (c, b, s, pat, 'pattern not found'); hit[0][3] = t
        C = dict(id=cid, title=meta['title'], tag=meta['tagline'], color=meta['color'], words={}, T={}, A={}, B={}, S={})
        if meta.get('single'): C['pages'] = []
        for b, s, t, body in secs:
            BOOK = b
            if b == 'T':
                m = re.search(r':::words\n(.*?)\n:::', body, re.S)
                if m: C['words'][s] = [[build.inl(y.strip()) for y in x.split('|', 1)] for x in m[1].split('\n') if '|' in x]
            if '{{' in body: body = maze.expand(morse.expand(orrin.expand(plays.expand(body))))
            if cid == '01' and b == 'S' and s == '6':
                a, z = body.split('\n===\n'); h = build.md(a.split('\n')) + '<details class="seal"><summary>The envelope from Locker C. Open it when your teacher says so</summary>' + build.md(z.split('\n')) + '</details>'
            else: h = build.md([l for l in body.split('\n') if l.strip() != '===' or meta.get('single')])
            h = post(h.replace('<div class="pb"></div>', ''), b, cid); page = dict(t=build.inl(t), h=h)
            if meta.get('single'): C['pages'].append(page)
            else: C[b][s] = page
        if cid in ALWAYS: C['always'] = ALWAYS[cid]
        camps.append(C)
    for i, (f, a, b, mode) in enumerate(WEB):
        if mode != 'opt' and not used.get(i): raise SystemExit(f'swap never matched: {f} {a}')
    slips = re.findall(r'### Slip (\d) · ([\d:]+)\n(.*?)\n(?:---|:::)', (HERE / '07-dead-air.txt').read_text(encoding='utf8'), re.S)
    assert len(slips) == 6
    P = {}
    for k, (cast, t) in plays.P.items():
        P[k] = dict(cast=dict(x.strip().split(': ') for x in cast.split('·')), lines=[l.split(': ', 1) for l in t.strip().split('\n')])
    import orrin as O
    data = dict(camps=camps, slips=[[int(a), b, old_inl(c)] for a, b, c in slips], plays=P,
                maze=dict(cracks=sorted(map(list, maze.B)), n=maze.N), glyph=dict(C=O.C, V=O.V))
    js = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c').replace('\u2028', ' ')
    font = lambda n: base64.b64encode((W / 'fonts' / n).read_bytes()).decode()
    face = lambda fam, n, st='normal', wt='400 900': f"@font-face{{font-family:'{fam}';font-style:{st};font-weight:{wt};font-display:swap;src:url(data:font/woff2;base64,{font(n)}) format('woff2')}}\n"
    css = (W / 'style.css').read_text() + face('Gabarito', 'gabarito-latin-wght-normal.woff2') + face('Literata', 'literata-latin-wght-normal.woff2', wt='200 900') + face('Literata', 'literata-latin-wght-italic.woff2', 'italic', '200 900') + face('Patrick Hand', 'patrick-hand-latin-400-normal.woff2', wt='400')
    page = (W / 'page.html').read_text().replace('/*CSS*/', css)
    for name in ('art.js', 'app.js', 'widgets.js', 'together.js', 'start.js'): page = page.replace(f'/*{name}*/', (W / name).read_text())
    page = page.replace('"DATA"', js)
    OUT.mkdir(exist_ok=True); (OUT / 'the-long-game.html').write_text(page, encoding='utf8'); shutil.copy(W / 'link-the-screens.py', OUT)
    print(f'the-long-game.html  {len(page)//1024} KB, {len(camps)} books, {sum(len(c[b]) for c in camps for b in "TABS")} pages, {page.count("data-w=")} playable parts')
    vis = re.sub(r'<[^>]+>', '', ' '.join(p['h'] for c in camps for p in [*c['T'].values(), *c['A'].values(), *c['B'].values(), *c['S'].values(), *c.get('pages', [])]))
    for m in re.finditer(r'.{50}(\bcut (?:up|out|along)|scissors|Table pack|\btape\b|[Pp]rint(?:ed)?\b|dashed|\{\{|:::).{40}', vis): print('  check wording:', m[0].replace('\n', ' '))
if __name__ == '__main__': main()
