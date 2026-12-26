#!/usr/bin/env python3
"""Turns the campaign text files in this folder into printable A4 PDFs.
Usage: python3 build.py            (everything)
       python3 build.py 01 04      (only campaigns whose file starts with 01 / 04)
"""
import re, sys, html, subprocess, pathlib, tempfile
HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / 'PDF'
BOOKS = {'T': ('Teacher book', 'TEACHER ONLY'), 'A': ('Player A', 'PLAYER A · KEEP SECRET'),
         'B': ('Player B', 'PLAYER B · KEEP SECRET'), 'S': ('Table pack', 'TABLE PACK · FOR EVERYONE')}
CSS = """
@page{size:A4;margin:15mm 16mm 16mm}
*{box-sizing:border-box}
html{-webkit-print-color-adjust:exact}
body{font:11.6pt/1.48 'Gentium Book Plus','Noto Serif CJK SC','Noto Serif',serif;color:#1b1b1b;margin:0}
h1,h2,h3,h4,.tag,.lab,th{font-family:'Inter Display','Inter',sans-serif;line-height:1.18}
.sess{break-before:page}
.sess>header{border-bottom:2.2pt solid var(--c);padding-bottom:7pt;margin-bottom:11pt;display:flex;justify-content:space-between;align-items:flex-end;gap:14pt}
.sess>header h1{font-size:21pt;margin:0;font-weight:750;letter-spacing:-.2pt}
.sess>header .tag{font-size:7.6pt;font-weight:700;color:var(--c);text-align:right;letter-spacing:.3pt;white-space:nowrap}
.sess>header .n{font:650 9pt 'Inter',sans-serif;color:#555}
h2{font-size:14.5pt;margin:15pt 0 5pt;font-weight:700;break-after:avoid;color:var(--c)}
h3{font-size:11.6pt;margin:11pt 0 3pt;font-weight:700;break-after:avoid}
h4{font-size:10pt;margin:8pt 0 2pt;break-after:avoid}
p{margin:0 0 6.5pt;orphans:3;widows:3} ul,ol{margin:2pt 0 7pt;padding-left:17pt} li{margin:2pt 0}
hr{border:0;border-top:.7pt solid #aaa;margin:10pt 0}
table{border-collapse:collapse;width:100%;margin:5pt 0 9pt;font-size:10.2pt;break-inside:avoid}
th{font-size:8.6pt;text-align:left;background:#eee;font-weight:700} th,td{border:.6pt solid #888;padding:4pt 6pt;vertical-align:top}
table.big td{height:26pt} 
.long table{break-inside:auto} tr{break-inside:avoid}
.doc{border:.9pt solid #555;padding:10pt 13pt;margin:8pt 0 11pt;break-inside:avoid;background:#fff}
.doc.flow{break-inside:auto}
.doc>.lab{font-size:7.8pt;font-weight:700;color:#444;border-bottom:.5pt solid #999;margin-bottom:6pt;padding-bottom:3pt}
.type{font-family:'Latin Modern Mono','Liberation Mono',monospace;font-size:10.6pt;line-height:1.42}
.hand{font-family:'Comic Neue',cursive;font-size:12.2pt;line-height:1.45}
.news{column-count:2;column-gap:14pt} .news .lab{column-span:all} .news h3{margin-top:0}
.pre{white-space:pre-wrap}
.box{background:#f1f1ee;padding:8pt 12pt;margin:8pt 0 10pt;break-inside:avoid} .box>.lab{font-size:9pt;font-weight:700;color:var(--c);margin-bottom:3pt}
.box.key{background:#fff;border:1.2pt solid var(--c)}
.box.flow{break-inside:auto}
.say{margin:6pt 0 9pt;padding:2pt 0 2pt 12pt;border-left:1.2pt solid #777;font-style:italic}
.words{columns:2;column-gap:16pt;font-size:10.4pt;margin:4pt 0 9pt} .words div{break-inside:avoid;margin-bottom:3pt}
.words b{font-family:'Inter',sans-serif;font-size:9.4pt}
.cards{display:grid;margin:6pt 0 10pt;border-left:.8pt dashed #777;border-top:.8pt dashed #777}
.cards>div{border-right:.8pt dashed #777;border-bottom:.8pt dashed #777;padding:9pt 10pt;min-height:78pt;break-inside:avoid;font-size:10.8pt}
.cards h3{margin-top:0}
.lines div{border-bottom:.6pt solid #999;height:21pt}
.T{font-size:10.5pt;line-height:1.42} .T table{font-size:9.6pt} .T .words{font-size:9.6pt} .T h2{font-size:13pt;margin-top:12pt} .T th,.T td{padding:3pt 6pt}
.space{border:.8pt solid #888;margin:6pt 0 10pt}
.mono{font-family:'Latin Modern Mono','Liberation Mono',monospace}
svg{max-width:100%;display:block;margin:6pt auto} svg text{font-family:'Inter',sans-serif}
.cover{height:262mm;display:flex;flex-direction:column;justify-content:space-between}
.cover h1{font-size:47pt;line-height:1.02;margin:0 0 12pt;font-weight:800;letter-spacing:-1pt;color:var(--c)}
.cover .sub{font-size:16pt;line-height:1.4;max-width:140mm}
.cover .who{font:750 25pt 'Inter Display',sans-serif;border-top:4pt solid var(--c);padding-top:11pt}
.cover .who small{display:block;font:500 11pt/1.45 'Inter',sans-serif;color:#444;margin-top:5pt;max-width:145mm}
.cover .top{font:650 10pt 'Inter',sans-serif;color:#444}
.pb{break-before:page}
.wc{break-inside:avoid;margin:0 0 9mm} .cover+.wc{break-before:page} .wc h3{color:var(--c);margin:0 0 3pt}
.wc div{display:grid;grid-template-columns:1fr 1.25fr;border:.8pt dashed #777;border-top-width:0;min-height:29pt;align-items:center} .wc h3+div{border-top-width:.8pt}
.wc b{font:700 13pt 'Inter',sans-serif;padding:4pt 10pt} .wc span{border-left:.5pt solid #bbb;padding:4pt 10pt;font-size:11.5pt;align-self:stretch;display:flex;align-items:center}
"""
def inl(s):
    s = re.sub(r'&(?!#?\w+;)', '&amp;', s).replace('<<', '&lt;').replace('>>', '&gt;')
    s = re.sub(r'`([^`]+)`', r'<span class="mono">\1</span>', s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    s = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])', r'<i>\1</i>', s)
    s = re.sub(r'_{4,}', lambda m: f'<span style="display:inline-block;border-bottom:.7pt solid #555;width:{len(m[0])*5.2:.0f}pt">&nbsp;</span>', s)
    return s
def cells(r): return [c.strip() for c in r.strip().strip('|').split('|')]
def md(lines):
    out, i, para = [], 0, []
    def flush():
        if para: out.append('<p>' + '<br>'.join(inl(x) for x in para) + '</p>'); para.clear()
    while i < len(lines):
        l = lines[i]; s = l.strip()
        m = re.match(r':::\s*(\w+)\s*(.*)', s)
        if m:
            flush(); depth, j, body = 1, i + 1, []
            while j < len(lines):
                t = lines[j].strip()
                if re.match(r':::\s*\w', t): depth += (0 if re.match(r':::\s*(lines|space)\b', t) else 1)
                elif t == ':::':
                    depth -= 1
                    if not depth: break
                body.append(lines[j]); j += 1
            if m[1] in ('lines', 'space'): out.append(block(m[1], m[2], [])); i += 1; continue
            if depth: raise SystemExit(f'unclosed block: {s}')
            out.append(block(m[1], m[2], body)); i = j + 1; continue
        if not s: flush(); i += 1; continue
        if s == '===': flush(); out.append('<div class="pb"></div>'); i += 1; continue
        m = re.match(r'(#{2,4})\s+(.*)', s)
        if m: flush(); n = len(m[1]); out.append(f'<h{n}>{inl(m[2])}</h{n}>'); i += 1; continue
        if re.fullmatch(r'-{3,}', s): flush(); out.append('<hr>'); i += 1; continue
        if s.startswith('|'):
            flush(); rows = []
            while i < len(lines) and lines[i].strip().startswith('|'): rows.append(lines[i]); i += 1
            head = len(rows) > 1 and re.fullmatch(r'[|\s:-]+', rows[1].strip()) and '-' in rows[1]
            h = ''
            if head: h = '<tr>' + ''.join(f'<th>{inl(c)}</th>' for c in cells(rows[0])) + '</tr>'; rows = rows[2:]
            empty = any(not c for r in rows for c in cells(r))
            body = [cells(x) for x in rows]; nc = max(len(x) for x in body) if body else 0
            col = ''
            if empty and nc > 1:
                vis = lambda t: len(re.sub(r'<[^>]+>|[*_`]', '', t))
                hd = re.findall(r'<th>(.*?)</th>', h); ws = []
                for c in range(nc):
                    txt = [x[c] if c < len(x) else '' for x in body]; hl = vis(hd[c]) if c < len(hd) else 0
                    full = max([vis(t) for t in txt] + [0]); blank = sum(not t for t in txt)
                    w = max(min(full, 60) * .95, min(hl, 26) * 1.15, 5)
                    if blank >= len(txt) / 2: w = max(w, 60 if nc == 2 else 24 if nc < 5 else 9)
                    ws.append(w)
                col = '<colgroup>' + ''.join(f'<col style="width:{100*w/sum(ws):.1f}%">' for w in ws) + '</colgroup>'
            out.append(f'<table class="{"big" if empty else ""}"{" style='table-layout:fixed'" if col else ""}>{col}{h}' + ''.join('<tr>' + ''.join(f'<td>{inl(c)}</td>' for c in cells(r)) + '</tr>' for r in rows) + '</table>'); continue
        m = re.match(r'([-*]|\d+[.)])\s+', s)
        if m:
            flush(); tag = 'ul' if m[1] in '-*' else 'ol'; items = []; nums = []
            start = re.match(r'\d+', m[1])
            while i < len(lines) and lines[i].strip():
                t = lines[i].strip(); k = re.match(r'([-*]|\d+[.)])\s+(.*)', t)
                if k: items.append([k[2]]); nums.append(re.sub(r'\D','',k[1]))
                elif t.startswith((':::', '#', '|')): break
                else: items[-1].append(t)
                i += 1
            out.append(f'<{tag}>' + ''.join(f'<li value="{n}">' .replace(' value=""','') + '<br>'.join(inl(x) for x in it) + '</li>' for it, n in zip(items, nums)) + f'</{tag}>'); continue
        para.append(s); i += 1
    flush(); return '\n'.join(out)
def block(k, arg, body):
    lab = f'<div class="lab">{inl(arg)}</div>' if arg else ''
    if k in ('doc', 'type', 'hand', 'news', 'docflow'):
        c = {'doc': '', 'docflow': 'flow'}.get(k, k); return f'<div class="doc {c}">{lab}{md(body)}</div>'
    if k == 'pre': return f'<div class="doc type pre">{lab}{inl(chr(10).join(body))}</div>'
    if k in ('box', 'key', 'keyflow', 'boxflow'):
        c = {'box': '', 'key': 'key', 'keyflow': 'key flow', 'boxflow': 'flow'}[k]
        if k.startswith('key') and not arg: lab = '<div class="lab">Answer key</div>'
        return f'<div class="box {c}">{lab}{md(body)}</div>'
    if k == 'say': return f'<div class="say">{md(body)}</div>'
    if k == 'long': return f'<div class="long">{md(body)}</div>'
    if k == 'words':
        r = [b.split('|', 1) for b in body if '|' in b]
        return '<div class="words">' + ''.join(f'<div><b>{inl(a.strip())}</b> {inl(b.strip())}</div>' for a, b in r) + '</div>'
    if k == 'cards':
        a = arg.split(); n = int(a[0]) if a else 3; mh = f'min-height:{a[1]}' if len(a) > 1 else ''
        cs, cur = [], []
        for b in body + ['---']:
            if b.strip() == '---':
                if any(x.strip() for x in cur): cs.append(md(cur))
                cur = []
            else: cur.append(b)
        while len(cs) % n: cs.append('')
        return f'<div class="cards" style="grid-template-columns:repeat({n},1fr)">' + ''.join(f'<div style="{mh}">{c}</div>' for c in cs) + '</div>'
    if k == 'lines': return '<div class="lines">' + '<div></div>' * int(arg or 6) + '</div>'
    if k == 'space': return f'<div class="space" style="height:{arg or "60mm"}"></div>'
    if k == 'raw': return '\n'.join(body)
    raise SystemExit(f'unknown block {k}')
def parse(p):
    meta, secs, cur = {}, [], None
    txt = p.read_text(encoding='utf8')
    if '{{' in txt:
        import orrin, morse, plays, maze; txt = maze.expand(morse.expand(orrin.expand(plays.expand(txt))))
    for l in txt.split('\n'):
        m = re.match(r'@(\w+)\s*:\s*(.*)', l)
        if m and cur is None: meta[m[1]] = m[2]; continue
        m = re.match(r'@@([TABS])\s+(\S+)\s*\|\s*(.*)', l)
        if m: cur = (m[1], m[2], m[3], []); secs.append(cur); continue
        if cur: cur[3].append(l)
    return meta, secs
def cover(meta, b):
    who = {'T': 'Teacher book<small>Session plans, scripts, secrets and answers. Keep it off the table.</small>',
           'A': 'Player A<small>Never show these pages to Player B. You may read them aloud, explain them and answer questions about them, but the paper stays with you. Print or open only one session at a time.</small>',
           'B': 'Player B<small>Never show these pages to Player A. You may read them aloud, explain them and answer questions about them, but the paper stays with you. Print or open only one session at a time.</small>',
           'S': 'Table pack<small>Maps, cards and documents that everyone can see. Dashed lines are for scissors.</small>'}[b]
    return f'<section class="cover"><div class="top">The Long Game<br>Campaign {meta["num"]}</div><div><h1>{inl(meta["title"])}</h1><div class="sub">{inl(meta["tagline"])}</div></div><div class="who">{who}</div></section>'
def render(name, title, color, body):
    page = f'<!doctype html><meta charset="utf8"><title>{html.escape(title)}</title><style>:root{{--c:{color}}}{CSS}</style><body>{body}'
    with tempfile.TemporaryDirectory(dir=HERE) as d:
        f = pathlib.Path(d) / 'p.html'; f.write_text(page, encoding='utf8'); o = OUT / name; o.parent.mkdir(parents=True, exist_ok=True)
        foot = f'<div style="font:7pt Inter,sans-serif;width:100%;padding:0 16mm;display:flex;justify-content:space-between;color:#555"><span>{html.escape(title)}</span><span class="pageNumber"></span></div>'
        js = HERE / 'print.js'
        subprocess.run(['node', str(js), str(f), str(o), foot], check=True, timeout=180)
    n = re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', str(o)], capture_output=True, text=True).stdout)[1]
    print(f'{n:>4} pages  {name}')
def main():
    want = sys.argv[1:]
    for p in sorted(HERE.glob('[0-9][0-9]-*.txt')):
        if want and not any(p.name.startswith(w) for w in want): continue
        meta, secs = parse(p); folder = p.stem
        for b, (bn, tag) in BOOKS.items():
            if meta.get('single') and b != 'T': continue
            ss = [s for s in secs if s[0] == b]
            if not ss: continue
            body = '' if meta.get('nocover') else cover(meta, b)
            for _, num, t, ls in ss:
                n = f'Session {num}' if num.isdigit() and num != '0' else ''
                tg = '' if meta.get('single') else tag
                body += f'<section class="sess {b}"><header><div><div class="n">{n}</div><h1>{inl(t)}</h1></div><div class="tag">{tg}</div></header>{md(ls)}</section>'
            fn = f'{folder}.pdf' if meta.get('single') else f'{folder}/{ {"T":"1 Teacher book","A":"2 Player A","B":"3 Player B","S":"4 Table pack"}[b] }.pdf'
            render(fn, meta['title'] + ('' if meta.get('single') else ' · ' + bn), meta['color'], body)
        if not meta.get('single'): total = wordcards(meta, secs, folder); print(f'      {total} words')
def wordcards(meta, secs, folder):
    body = cover({**meta}, 'S').replace('Table pack<small>Maps, cards and documents that everyone can see. Dashed lines are for scissors.</small>', 'Word cards<small>Eight for every session. Cut along the dashed lines and fold in the middle: the word on one side, the meaning on the other. Used for Word Debt (see the Master Guide).</small>')
    k = 0
    for b, num, t, ls in secs:
        if b != 'T' or num == '0': continue
        j = '\n'.join(ls); m = re.search(r':::words\n(.*?)\n:::', j, re.S)
        if not m: continue
        rows = [x.split('|', 1) for x in m[1].split('\n') if '|' in x]
        k += len(rows)
        body += f'<section class="wc"><h3>Session {num} · {inl(t)}</h3>' + ''.join(f'<div><b>{inl(a.strip())}</b><span>{inl(c.strip())}</span></div>' for a, c in rows) + '</section>'
    render(f'{folder}/5 Word cards.pdf', meta['title'] + ' · Word cards', meta['color'], body); return k
if __name__ == '__main__': main()
