// ---------- one screen: everybody looks at the same thing, and real secrets come up for one player at a time ----------
// A task that is word for word the same for both players is shared. The rest is secret, except the tasks named here.
const OPEN = {'01/2': /^(Your job|Interview notes|Five-line)/, '01/5': /^Interview 1/, '01/6': /^Send the crew/, '01/8': /^(Useful|Front page)/, '02/2': /^Explain/, '02/4': /^The medicine/, '02/7': /^Speech/, '03/8': /^What was inside/, '04/2': /^The operation/, '05/1': /^The trade/, '05/3': /^(A promise|Advice)/, '05/4': /^(The chain|The letter)/, '05/5': /^(If they|Twelve)/, '05/8': /^Chapter/, '06/2': /^Written/, '06/5': /^The speech/, '06/6': /^In the judges/, '06/8': /^The letter/, '07/1': /^The caller/, '07/3': /^Doors/, '07/4': /^The bridge/, '07/6': /^The script/, '08/1': /^Questions/, '08/2': /^The advert/, '08/7': /./, '09/1': /^Your theory/, '09/2': /./, '09/3': /./, '09/4': /./, '09/5': /./, '09/7': /./, '10/2': /^Logbook/, '10/4': /^Logbook/, '10/5': /./, '10/6': /./, '10/7': /^Logbook/, '10/8': /./};
// The same task for both, but nobody should see the other one's answer.
const HUSH = {'01/1': /sealed/, '01/8': /^My two/, '02/2': /^My notes/, '03/7': /^My puzzle/, '05/6': /^Three dangerous/, '06/1': /^My best question/, '06/2': /./, '06/3': /^(Questions I|What I believe)/, '06/4': /^(Three|My best)/, '06/5': /^What I want/, '06/7': /^Three/, '10/7': /^Before I vote/};
const WAIT = ['On paper: write three questions that you’ll ask him. One of them must begin with “How sure are you that…?”', 'On paper: write five words that you expect in his text. Later, count how many he really uses.', 'Whisper to your teacher: what is he reading about, and what will he try to leave out?', 'On paper: tell the story so far in exactly 25 words.', 'Whisper to your teacher: describe one thing in this room as if it were evidence in a crime.', 'On paper: write two true sentences and one false one about this story. He’ll have to find the false one.', 'Whisper to your teacher everything you know so far. Your teacher may ask one question.'];
// step names that would give something away, or that were written for the teacher
const CALL = [[/^Seven traps/, 'The small print'], [/^Yearly turn, /, 'Yearly turn'], [/^First yearly turn/, 'First yearly turn'], [/^Welcome to Radio|^"Welcome to Radio/, 'Welcome to Radio Nowhere'], [/^Rehearse the tour/, 'Rehearse the tour'], [/^Look at the picture/, 'Look at the picture'], [/^Word Debt, plus/, 'Word Debt'], [/^What's in the locker/, 'The locker'], [/^What must have happened/, 'What must have happened here?']];
const other = b => b === 'A' ? 'B' : 'A';
const group = root => { const g = [[]]; for (const n of [...root.childNodes]) { if (n.nodeName === 'H2') g.push([]); g[g.length - 1].push(n); } return g; };
const isWrite = n => n.nodeType === 1 && (n.matches('.lw,textarea,input.blank,[data-w]') || !!n.querySelector('textarea,input.blank,[data-w]'));
const inBook = (c, ns) => c.id === '10' && ns.some(n => n.classList?.contains('sec'));

// what stays on the screen when only one player looks
function keepSecret(c, s, b, ns) {
  if (inBook(c, ns)) return ns.filter(n => n.nodeType === 1 && !n.matches('p,.sec,form.closed,[data-w=walkB]') && !(b === 'B' && /^The ice field/.test(n.textContent.trim())));
  if (c.id === '05' && s === '7' && ns[0]?.nodeName !== 'H2') return [];
  const cue = ns.findIndex(n => n.nodeType === 1 && n.querySelector('[data-w=cue]')); if (cue >= 0) return ns.slice(cue + 1).filter(n => n.textContent.trim() || isWrite(n));
  return ns;
}
function sorted(c, s) {
  const P = {}, k = `${c.id}/${s}`;
  for (const b of 'AB') P[b] = group(el('div', {innerHTML: c[b][s].h})).map((ns, i) => ({i, ns, sig: ns.map(n => n.outerHTML || n.textContent).join('').replace(/\s+/g, ' ').trim(), head: ns[0]?.nodeName === 'H2' ? ns[0].textContent : '', write: ns.some(isWrite)}));
  for (const b of 'AB') for (const x of P[b]) {
    x.twin = x.sig ? P[other(b)].find(y => y.sig === x.sig) : null;
    x.kind = !x.sig ? 'none' : x.twin ? (HUSH[k]?.test(x.head) ? 'secret' : 'both') : x.head && OPEN[k]?.test(x.head) ? 'own' : 'secret';
    if (x.kind === 'secret') { x.keep = keepSecret(c, s, b, x.ns); if (!x.keep.length) x.kind = 'none'; }
  }
  return P;
}
const secretMin = (P, b) => { const w = P[b].filter(x => x.kind === 'secret').map(x => words(x.keep.map(n => n.textContent).join(' '))); return w.length ? Math.max(1, Math.round(w.reduce((a, q) => a + q, 0) / 120)) : 0; };
const stepsOf = (c, s) => { const t = $('table', el('div', {innerHTML: c.T[s].h})); return [...t.rows].slice(1).map(r => { const x = r.cells[1], f = x.firstChild; let n = (f?.nodeName === 'B' ? f.textContent : x.textContent).trim().split(/[.:(;](?=\s|$)/)[0].replace(/[.:,]$/, '').trim(); if ((n.match(/"/g) || []).length % 2) n = n.replace(/"/g, ''); for (const [p, q] of CALL) if (p.test(n)) n = q; return [+r.cells[0].textContent, n[0].toUpperCase() + n.slice(1)]; }); };

// the texts were written for several screens
const oneScreen = root => { const w = document.createTreeWalker(root, 4); while (w.nextNode()) if (/Table screen/.test(w.currentNode.data)) w.currentNode.data = w.currentNode.data.replace(/Table screen/g, 'shared page'); };
const goAlone = t => { tab = t; covered = t !== 'O'; render(); scrollTo(0, 0); };
function coverOne(m) {
  const r = route(), guide = r.v === 'guide', b = guide ? 'T' : tab, box = el('section', {className: 'cover'}), go = () => { $('#dlg').close(); covered = false; if (b !== 'T') set(`seen/${r.c.id}/${r.s}/${b}`, 1); render(); };
  if (b === 'T') box.append(el('h1', {textContent: 'Only the teacher looks'}), el('p', {textContent: 'Boys: turn your chairs round. The answers are on this page.'}), btn('Show my notes', () => get('pin') ? askPin(go) : go(), 'main'));
  else {
    const n = secretMin(sorted(r.c, r.s), b), o = other(b); tint(r.c);
    box.append(el('h1', {textContent: `Only Player ${b} looks`}), el('p', {textContent: `Player ${o}, turn your chair round now. It takes about ${n} ${n === 1 ? 'minute' : 'minutes'}.`}), el('p', {className: 'job', innerHTML: `<b>Player ${o}, while you wait.</b> ${WAIT[(+r.s + +r.c.id + (b === 'B' ? 3 : 0)) % WAIT.length]}`}), btn(`I’m Player ${b}. Show me`, go, 'main'));
  }
  box.append(btn('Not now', () => { if (guide) location.hash = 'home'; else goAlone('O'); })); m.replaceChildren(box);
}
function pinBox() {
  const i = el('input', {inputMode: 'numeric', maxLength: 8, value: get('pin', ''), placeholder: 'No code yet', ariaLabel: 'Teacher code'});
  return el('div', {}, el('h3', {textContent: 'Teacher code'}), el('p', {className: 'dim', textContent: 'The site asks for it before it shows your notes. It stops a curious player, not a determined one.'}), el('div', {className: 'row'}, i, btn('Save code', () => { set('pin', i.value.trim()); toast(i.value.trim() ? 'Code saved.' : 'Code removed.'); })));
}
function afterwards(c, s) {
  const k = `done/${c.id}/${s}`, t = el('textarea', {rows: 2, id: 'best'}), b = btn('', () => set(k, get(k) ? 0 : 1)), draw = () => { b.textContent = get(k) ? 'Finished ✓' : 'Mark as finished'; b.className = get(k) ? 'on' : ''; }; draw(); on(k, draw); bind(t, `best/${c.id}/${s}`);
  return [el('h2', {textContent: 'After the session'}), el('label', {htmlFor: 'best', textContent: 'One sentence that’s worth remembering'}), t, el('div', {className: 'row'}, b)];
}

// ---------- the page for one pair of eyes ----------
function alone(body, c, s, b) {
  const d = el('div'); d.innerHTML = c[b][s].h; hydrate(d, `f/${c.id}/${s}/${b}`, {c, s, b});
  const hide = btn(b === 'T' ? 'Hide my notes' : 'I’m finished. Hide it', () => goAlone('O'), 'main');
  body.append(el('h1', {textContent: b === 'T' ? 'Teacher’s notes' : `Only for Player ${b}`}));
  if (b === 'T') { body.append(d); if (c.T['0']) { const z = el('details', {className: 'key'}); z.innerHTML = `<summary>About the whole of ${c.title}</summary>${c.T['0'].h}`; hydrate(z, `f/${c.id}/0/T`, {c, s: '0', b: 'T'}); body.append(z); } body.append(pinBox()); }
  else {
    body.append(el('p', {className: 'dim', textContent: 'Read it, hide it, and then say it from memory. You may come back as often as you like.'})); const P = sorted(c, s);
    group(d).forEach((ns, i) => { if (P[b][i]?.kind === 'secret') body.append(...keepSecret(c, s, b, ns)); });
    if (c.id === '10' && s === '4') {
      if (b === 'A') { const w = el('div'); body.append(el('p', {innerHTML: '<b>Your partner sits with his back to the screen.</b> You say where to go. He answers with one letter, the one his compass would show: N, S, E or W. Press exactly the letter that he says, even if you think it’s wrong.'}), w); W.walkB(w); }
      else body.append(el('p', {innerHTML: '<b>Next, your partner looks at a map that you can’t see.</b> Sit with your back to the screen. He tells you the real direction. You work out what <b>your compass</b> would show, and say that letter. He presses it.'}));
    }
  }
  body.append(el('div', {className: 'row end'}, hide)); oneScreen(body);
}

// ---------- one speaker at a time, in letters that everybody can read ----------
function prompter(items, k, plays) {
  const box = el('div', {className: 'prompt'}), it = x => /</.test(x) ? x : esc(x).replace(/\*(.+?)\*/g, '<i>$1</i>'); let blind = false, open = true;
  const n = () => Math.min(get(k, 0), items.length - 1), go = q => { open = !blind; set(k, Math.max(0, Math.min(items.length - 1, q))); };
  const next = btn('Next', () => { if (!open) { open = true; draw(); } else go(n() + 1); }, 'main'), back = btn('Back', () => go(n() - 1)), hid = btn('Hide the words first', () => { blind = !blind; open = !blind; hid.classList.toggle('on', blind); draw(); });
  const draw = () => { const [w, x] = items[n()], p = items[n() - 1]; box.innerHTML = `<p class="dim">${n() + 1} of ${items.length}${plays && p ? ` · before: ${it(p[1].split(' ').slice(-6).join(' '))}` : ''}</p><h3>${w}</h3><p>${open ? it(x) : '…'}</p>`; next.textContent = open ? 'Next' : 'Show the words'; next.disabled = open && n() === items.length - 1; back.disabled = !n(); }; on(k, draw); draw();
  const r = el('div', {className: 'row'}, next, back, btn('From the top', () => go(0))); if (plays) r.append(hid); return el('div', {}, box, r);
}

// ---------- one task ----------
function task(x, make, c, s) {
  const [O, A, B] = make; if (!x.write) return O;
  const k = `how/${c.id}/${s}/${x.i}`, how = () => get(k, /\b(my|partner)/i.test(x.head) ? 1 : 0), dk = `type/${c.id}/${s}/${x.i}`, out = el('section', {className: 'part'}), one = btn('One text together', () => set(k, 0), 'sm'), two = btn('One each', () => set(k, 1), 'sm'), who = el('p', {className: 'who2'}), body = el('div');
  const hand = () => { const t = get(dk, 0) ? 'B' : 'A'; who.replaceChildren(el('b', {textContent: `Player ${t} types.`}), ` Player ${other(t)} tells him what to write. `, btn('Swap', () => set(dk, get(dk, 0) ? 0 : 1), 'sm')); };
  const draw = () => {
    const h = how(); one.classList.toggle('on', !h); two.classList.toggle('on', !!h);
    if (!h) { hand(); body.replaceChildren(who, ...O); return; }
    const first = O.findIndex(isWrite), tail = O.slice(first).every(n => isWrite(n) || !n.textContent.trim()), col = (b, ns) => el('div', {}, el('b', {className: 'tag', textContent: `Player ${b}`}), ...ns);
    body.replaceChildren(...(tail ? O.slice(0, first) : []), el('div', {className: 'duo'}, col('A', tail ? A.slice(first) : A), col('B', tail ? B.slice(first) : B)));
  };
  const head = O[0]?.nodeName === 'H2' ? O.shift() : null; if (head) { A.shift(); B.shift(); out.append(head); }
  out.append(el('div', {className: 'row'}, one, two), body); on(k, draw); on(dk, () => how() || hand()); draw(); return [out];
}

function together(body, c, s) {
  const P = sorted(c, s), here1 = (b, base) => { const d = el('div'); d.innerHTML = c[b][s].h; hydrate(d, `f/${c.id}/${s}/${base}`, {c, s, b: base}); return group(d); };
  // what now
  const st = stepsOf(c, s), sk = `step/${c.id}/${s}`, sb = el('div', {className: 'steps'}), dS = () => { const n = Math.min(get(sk, 0), st.length - 1), [min, name] = st[n]; const nx = btn('Next', () => set(sk, n + 1)), bk = btn('Back', () => set(sk, n - 1)); nx.disabled = n === st.length - 1; bk.disabled = !n; sb.replaceChildren(el('div', {}, el('small', {textContent: `Now, ${n + 1} of ${st.length}`}), el('b', {textContent: name})), btn(`Start ${min} min`, () => timer.start(min * 60, name), 'main'), bk, nx, btn('Teacher’s notes', () => goAlone('T'))); }; on(sk, dS); dS(); body.append(sb);
  // the secrets
  const L = [...'AB'].filter(b => secretMin(P, b));
  if (L.length) {
    const r = el('div', {className: 'secrets'}); for (const b of L) { const q = btn('', () => goAlone(b)), n = secretMin(P, b), f = () => { q.innerHTML = `Only Player ${b} looks<small>${get(`seen/${c.id}/${s}/${b}`) ? 'Read ✓ Look again if you need to' : `About ${n} min. Player ${other(b)} turns round`}</small>`; }; f(); on(`seen/${c.id}/${s}/${b}`, f); r.append(q); }
    body.append(el('h2', {textContent: 'Secrets'}), r);
  }
  // boards and shared puzzles
  if (c.S[s]) { const d = el('div'); d.innerHTML = c.S[s].h; body.append(d); hydrate(d, `f/${c.id}/${s}/S`, {c, s, b: 'S'}); }
  const plays = {'07/2': 'lift', '07/5': 'lost'}[`${c.id}/${s}`];
  if (plays) { const X = DATA.plays[plays], nm = w => w === 'S' ? 'Sound' : `${X.cast[w].split(' (')[0]}, ${w === 'T' ? 'your teacher' : 'Player ' + w}`; body.append(el('h2', {textContent: 'The play, line by line'}), el('p', {textContent: 'Read it straight through once. The second time, hide the words first: look at the end of the line before, and try to remember yours.'}), prompter(X.lines.map(([w, x]) => [nm(w), x]), `prompt/${plays}`, true)); }
  if (c.id === '05' && s === '7') { const q = []; for (const b of 'AB') $$('p', el('div', {innerHTML: c[b][s].h})).forEach(p => { const m = /^\s*<b>(\d+) · (\w+)\.<\/b>\s*/.exec(p.innerHTML); if (m) q.push([+m[1], `${m[2]}, Player ${b}`, p.innerHTML.slice(m[0].length) + '<i></i>']); }); q.sort((a, b) => a[0] - b[0]); body.append(el('h2', {textContent: 'One scene, ten pieces'}), el('p', {textContent: 'Read aloud, in turn. Don’t stop between the pieces.'}), prompter(q.map(x => x.slice(1)), 'prompt/bell')); }
  if (c.id === '07' && s === '4') { const m = el('p', {role: 'status', style: 'font-weight:700'}), b = btn('', () => { const x = DATA.slips.find(z => !get('slip/' + z[0])); if (!x) return; set('slip/' + x[0], 1); sound.play('phone'); }, 'main'), f = () => { const n = DATA.slips.filter(z => get('slip/' + z[0])).length, l = DATA.slips[n - 1]; b.textContent = n === 6 ? 'No more calls tonight' : 'Let the phone ring'; b.disabled = n === 6; m.textContent = l ? `${l[1]}: a slip for Player ${l[0] % 2 ? 'A' : 'B'}. He looks alone, and then he reports it.` : ''; }; DATA.slips.forEach(z => on('slip/' + z[0], f)); f(); body.append(el('h2', {textContent: 'The phone room'}), m, el('div', {className: 'row'}, b)); }
  if (c.id === '10') { const d = el('div'), z = [...'AB'].flatMap(b => $$('.sec', el('div', {innerHTML: c[b][s].h}))).sort((a, b) => a.dataset.n - b.dataset.n); if (z.length) { z.forEach(x => $('h4', x).append(el('small', {textContent: `Player ${x.dataset.n % 2 ? 'A' : 'B'} reads aloud`}))); d.append(...z); body.append(el('h2', {textContent: 'The road'}), d); gamebook(d, {c, s, b: 'O'}); } }
  if (c.always?.[1] === 'sheet') { const d = el('div'); body.append(d); W.sheet(d); }
  // the tasks
  const G = {O: here1('A', 'O'), A: here1('A', 'A'), B: here1('B', 'B')}, ownB = P.B.filter(x => x.kind === 'own');
  const duo = (a, b) => el('div', {className: 'duo'}, ...[['A', a], ['B', b]].filter(q => q[1]).map(([n, x]) => el('div', {}, el('b', {className: 'tag', textContent: `Player ${n}`}), ...G[n][x.i])));
  for (const x of P.A) { if (x.kind === 'both') body.append(...task(x, [G.O[x.i], G.A[x.i], G.B[x.twin.i]], c, s)); else if (x.kind === 'own') body.append(duo(x, ownB.shift())); }
  ownB.forEach(x => body.append(duo(null, x)));
  if (c.always && c.always[1] !== s && c.always[1] !== 'sheet') { const [name, key] = c.always, d = el('div'); body.append(el('h2', {textContent: name}), d); d.innerHTML = c.S[key].h; hydrate(d, `f/${c.id}/${key}/S`, {c, s: key, b: 'S'}); }
  if (c.words[s]) { const w = el('details', {className: 'key'}); w.innerHTML = `<summary>Words of today</summary><div class="words">${c.words[s].map(q => `<div><b>${q[0]}</b>${q[1] || ''}</div>`).join('')}</div>`; body.append(w); }
  body.append(...afterwards(c, s)); oneScreen(body);
}
