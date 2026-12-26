// ---------- small helpers ----------
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const plain = h => { const t = document.createElement('template'); t.innerHTML = h; return t.content.textContent; };
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const btn = (text, fn, cls = '') => el('button', {type: 'button', textContent: text, className: cls, onclick: fn});
const shuffled = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const words = s => (s.trim().match(/\S+/g) || []).length;
let toastT; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); };

// ---------- memory: every value is one key; it goes to this browser and, if linked, to the other screens ----------
const mem = {}, here = new Map(), always = new Map(), PRE = 'tlg:';
let LS = null; try { LS = window.localStorage; LS.setItem(PRE + '?', '1'); LS.removeItem(PRE + '?'); } catch { LS = null; }
if (LS) for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (k.startsWith(PRE)) try { mem[k.slice(PRE.length)] = JSON.parse(LS.getItem(k)); } catch {} }
const get = (k, d) => mem[k]?.v ?? d;
const keep = k => { try { LS?.setItem(PRE + k, JSON.stringify(mem[k])); } catch { toast('This browser is full. Use “Save a copy” now.'); } };
const emit = (k, remote) => { for (const m of [here, always]) for (const f of m.get(k) || []) f(get(k), remote); };
const add = (m, k, f) => { if (!m.has(k)) m.set(k, []); m.get(k).push(f); };
const on = (k, f) => add(here, k, f), onAlways = (k, f) => add(always, k, f);
const set = (k, v) => { mem[k] = {v, t: Math.max(Date.now(), (mem[k]?.t || 0) + 1)}; keep(k); link.send(k); emit(k, false); };
const take = (k, x) => { if (!x || !(x.t > (mem[k]?.t || 0))) return; mem[k] = x; keep(k); emit(k, true); };
addEventListener('storage', e => { if (e.key?.startsWith(PRE) && e.newValue) try { const x = JSON.parse(e.newValue), k = e.key.slice(PRE.length); if (x.t > (mem[k]?.t || 0)) { mem[k] = x; emit(k, true); } } catch {} });
const link = {
  on: false, screens: 0, q: {}, t: 0, id: Math.random().toString(36).slice(2),
  can: /^http:$/.test(location.protocol) && /^\/[a-z0-9]{5}\/$/.test(location.pathname),
  send(k) { if (!this.can) return; this.q[k] = 1; clearTimeout(this.t); this.t = setTimeout(() => this.flush(), 200); },
  async flush() {
    const ks = Object.keys(this.q); if (!ks.length) return; this.q = {};
    try { const r = await fetch('set', {method: 'POST', body: JSON.stringify({id: this.id, kv: Object.fromEntries(ks.map(k => [k, mem[k]]))})}); if (!r.ok) throw 0; }
    catch { ks.forEach(k => this.q[k] = 1); this.t = setTimeout(() => this.flush(), 2000); }
  },
  start() {
    if (!this.can) return; const es = new EventSource('events?' + this.id);
    es.onopen = async () => { try { const s = await (await fetch('state')).json(); for (const k in s) take(k, s[k]); for (const k in mem) if (!((s[k]?.t || 0) >= mem[k].t)) this.q[k] = 1; this.on = true; this.flush(); bar(); } catch {} };
    es.onerror = () => { this.on = false; bar(); };
    es.onmessage = e => { const m = JSON.parse(e.data); if (m.screens) { this.screens = m.screens; bar(); } for (const k in m.kv || {}) take(k, m.kv[k]); };
  }
};

// ---------- who is holding this screen ----------
const ROLES = {O: ['One screen', 'We all look at it together. Secrets come up for one player at a time'], T: ['Teacher', 'Plans, answers, everybody you play'], A: ['Player A', 'Secret pages, only for you'], B: ['Player B', 'Secret pages, only for you'], S: ['Table', 'Maps and boards for everybody']};
let role = null, covered = false, tab = null;
try { role = sessionStorage.getItem('tlg-screen') || LS?.getItem('tlg-screen'); } catch {} if (!ROLES[role]) role = link.can ? null : 'O';
const pick = r => {
  const go = () => { role = r; tab = null; covered = r === 'A' || r === 'B'; try { sessionStorage.setItem('tlg-screen', r); LS?.setItem('tlg-screen', r); } catch {} $('#dlg').close(); render(); };
  if (r === 'T' && get('pin') && role !== 'T') askPin(go); else go();
};
function openDlg(cls, ...kids) { const d = $('#dlg'); d.className = cls || ''; d.onclose = null; d.replaceChildren(...kids); if (!d.open) d.showModal(); return d; }
function askPin(ok) {
  const i = el('input', {type: 'password', inputMode: 'numeric', autocomplete: 'off', ariaLabel: 'Teacher code'}), f = el('form', {className: 'row'}, i, el('button', {className: 'main', textContent: 'Open'}));
  f.onsubmit = e => { e.preventDefault(); if (i.value === get('pin')) ok(); else { i.value = ''; toast('That isn’t the code.'); } };
  openDlg('', el('h2', {textContent: 'Teacher code'}), f, btn('Cancel', () => $('#dlg').close())); i.focus();
}
function roleDlg() {
  const g = el('div', {className: 'roles'}); for (const r in ROLES) { const b = btn('', () => pick(r), r === role ? 'on' : ''); b.innerHTML = `${ROLES[r][0]}<small>${ROLES[r][1]}</small>`; g.append(b); }
  const kids = [el('h2', {textContent: 'Who’s holding this screen?'}), g];
  if (role === 'T') {
    kids.push(pinBox());
  }
  kids.push(el('div', {className: 'row'}, btn('Close', () => $('#dlg').close()))); openDlg('', ...kids);
}

// ---------- content ----------
const CAMPS = DATA.camps.filter(c => !c.pages), GUIDE = DATA.camps.find(c => c.id === '00'), DRAWER = DATA.camps.find(c => c.id === '11');
const camp = id => CAMPS.find(c => c.id === id);
const route = () => { const h = location.hash.slice(1); let m; if (m = /^c(\d\d)(?:-s(\d))?$/.exec(h)) if (camp(m[1])) return {v: 'camp', c: camp(m[1]), s: m[2] ?? (role === 'T' ? '0' : role === 'O' ? String([1, 2, 3, 4, 5, 6, 7, 8].find(n => !get(`done/${m[1]}/${n}`)) || 1) : '1')}; if (m = /^(guide|drawer)(?:-(\d+))?$/.exec(h)) return {v: m[1], n: +(m[2] || 0)}; return {v: 'home'}; };
const isOpen = (c, s) => +s <= 1 || get(`open/${c.id}/${s}`);

function bar() {
  const r = route(), b = $('#bar'); b.replaceChildren(el('a', {href: '#home', textContent: 'The Long Game'}));
  if (link.can) b.append(el('span', {className: 'st', textContent: link.on ? `Linked: ${link.screens} ${link.screens === 1 ? 'screen' : 'screens'}` : 'Looking for the other screens…'}));
  if (!role) return;
  if (role === 'A' || role === 'B') b.append(btn('Hide my page', () => { covered = true; render(); }));
  if (role === 'O' && !covered && (tab && tab !== 'O' || r.v === 'guide')) b.append(btn('Hide this page', () => r.v === 'guide' ? location.hash = 'home' : goAlone('O')));
  b.append(btn('Tools', () => tools()), btn(ROLES[role][0], roleDlg, 'who'));
}
function render() {
  here.clear(); const m = $('#main'), r = route(); document.documentElement.style.cssText = ''; bar();
  if (role && covered) return role === 'O' ? coverOne(m) : cover(m);
  if (r.v === 'home' || !role) home(m);
  else if (r.v === 'camp') session(m, r.c, r.s);
  else if (role === 'T' || role === 'O') book(m, r.v === 'guide' ? GUIDE : DRAWER, r.n);
  else home(m);
}
function cover(m) {
  m.replaceChildren(el('section', {className: 'cover'}, el('h1', {textContent: `This is ${ROLES[role][0]}’s screen`}), el('p', {textContent: 'Everybody else: look away now.'}), btn(`I’m ${ROLES[role][0]}`, () => { covered = false; render(); }, 'who')));
}
function home(m) {
  m.innerHTML = `<section class="hero"><div><h1>The Long Game</h1><p>Two players, one teacher, ten long stories. Each player knows half of everything. Talk, or nobody gets anywhere.</p></div>${role === 'O' ? '<div class="col" id="start"></div>' : '<div class="roles" id="roles"><h2>Who’s holding this screen?</h2></div>'}</section>
  <section class="wall">${CAMPS.map(c => `<a href="#c${c.id}" style="color:${ART[c.id].fg}">${pic(c.id)}<div><b>${c.title}</b><small>${HOOK[c.id]}</small></div><i ${[1,2,3,4,5,6,7,8].some(s => get(`done/${c.id}/${s}`)) ? '' : 'hidden'}>${[1,2,3,4,5,6,7,8].map(s => `<u class="${get(`done/${c.id}/${s}`) ? 'd' : ''}"></u>`).join('')}</i></a>`).join('')}</section>
  ${role === 'T' || role === 'O' ? '<section class="pair"><a href="#guide"><b>Teacher’s guide</b>How it works, which one first, when to correct</a><a href="#drawer"><b>The Drawer</b>Twenty quick games for tired days</a></section>' : ''}`;
  if (role === 'O') { let l; try { l = LS?.getItem('tlg-last'); } catch {} const [i, s] = (/^\d\d-\d$/.test(l) && camp(l.slice(0, 2)) ? l : '01-1').split('-'), b = btn('', () => location.hash = `c${i}-s${s}`, 'go big'); b.innerHTML = `${l ? 'Go on with' : 'Begin with'} ${camp(i).title}<small>${NOUN[i] || 'Session'} ${s}: ${camp(i).T[s].t}</small>`; $('#start').append(b, el('p', {textContent: 'Sit together at one screen. When something is secret, it tells one of you to turn round.'}), el('div', {className: 'row'}, btn('We have more than one screen', roleDlg))); }
  else for (const r in ROLES) { const b = btn('', () => pick(r), r === role ? 'on' : ''); b.innerHTML = `${ROLES[r][0]}<small>${ROLES[r][1]}</small>`; $('#roles').append(b); }
  $$('.wall a').forEach(a => a.onclick = e => { if (!role) { e.preventDefault(); roleDlg(); } });
  for (const c of CAMPS) for (let s = 1; s < 9; s++) on(`done/${c.id}/${s}`, () => { const u = $$('.wall a')[CAMPS.indexOf(c)]?.querySelectorAll('u')[s - 1]; if (u) { u.classList.toggle('d', !!get(`done/${c.id}/${s}`)); u.parentElement.hidden = false; } });
}
const HOOK = {'01': 'A clock is stolen at sea', '02': 'Rule a nation, trust nobody', '03': 'Read a language nobody speaks', '04': 'Invent a game that works', '05': 'One winter, two halves of the truth', '06': 'Eight cases, no right answers', '07': 'The radio that never sleeps', '08': 'Three labels are lying', '09': 'Prove that he’s wrong', '10': 'Eight days across the ice'};
const NOUN = {'05': 'Chapter', '06': 'Case', '07': 'Night', '10': 'Stage'};
function tint(c) { const st = document.documentElement.style, h = c.color.slice(1).match(/../g).map(x => parseInt(x, 16)); st.setProperty('--c1', c.color); st.setProperty('--c2', `rgb(${h.map(x => Math.round(x + (255 - x) * .6))})`); st.setProperty('--b', ART[c.id].bg); st.setProperty('--bf', ART[c.id].fg); }
function session(m, c, s) {
  tint(c); if (role !== 'T' && s === '0') s = '1';
  const title = (c.T[s] || c.T['1']).t, noun = NOUN[c.id] || 'Session', from = role === 'T' ? 0 : 1;
  m.innerHTML = `<section class="band">${pic(c.id)}<h1>${s === '0' ? c.title : title}</h1><p>${s === '0' ? c.tag : `${c.title}, ${noun.toLowerCase()} ${s}`}</p><nav class="nums" aria-label="Sessions">${Array.from({length: 9 - from}, (_, i) => i + from).map(n => `<a href="#c${c.id}-s${n}" class="${n == s ? 'on ' : ''}${n && get(`done/${c.id}/${n}`) ? 'd' : ''}" ${n == s ? 'aria-current="page"' : ''}>${n || 'Overview'}</a>`).join('')}</nav></section>`;
  $('.nums .on')?.scrollIntoView({block: 'nearest', inline: 'center'});
  if ((role === 'A' || role === 'B') && !isOpen(c, s)) {
    on(`open/${c.id}/${s}`, () => render());
    m.append(el('section', {className: 'page'}, el('div', {className: 'closed'}, el('h2', {textContent: `${noun} ${s} is sealed`}), el('p', {textContent: 'It gives away things from the one before. Open it when your teacher tells you to.'}), btn('My teacher said yes. Break the seal', () => set(`open/${c.id}/${s}`, 1), 'main')))); return;
  }
  if (role === 'O') {
    if (!'ABT'.includes(tab || '-')) tab = 'O'; try { LS?.setItem('tlg-last', `${c.id}-${s}`); } catch {}
    const w = el('section', {className: 'page wide one' + (tab === 'O' ? '' : ' alone')}), b = el('div', {className: 'read'}); w.append(b); m.append(w); return tab === 'O' ? together(b, c, s) : alone(b, c, s, tab);
  }
  const T = role === 'T' ? {T: 'Plan', A: 'A’s page', B: 'B’s page', S: 'Table'} : role === 'S' ? {S: 'Table'} : {[role]: 'My page', S: 'Table'};
  if (s === '0') for (const k in T) if (k !== 'T') delete T[k];
  if (!T[tab]) tab = Object.keys(T)[0];
  const wrap = el('section', {className: 'page' + (tab === 'S' ? ' wide' : '') + (c.id === '05' && 'AB'.includes(tab) ? ' B2' : '')}); m.append(wrap);
  if (Object.keys(T).length > 1) { const n = el('div', {className: 'tabs'}); for (const k in T) n.append(btn(T[k], () => { tab = k; render(); scrollTo(0, Math.min(scrollY, m.querySelector('.band').offsetHeight)); }, k === tab ? 'on' : '')); wrap.append(n); }
  const body = el('div', {className: 'read'}); wrap.append(body);
  if (tab === 'T' && s !== '0') {
    const r = el('div', {className: 'row'}, btn(`Take the boys to ${noun.toLowerCase()} ${s}`, () => { set(`open/${c.id}/${s}`, 1); set('goto', {h: `c${c.id}-s${s}`, n: Date.now()}); toast(link.on ? 'Opened on every linked screen.' : 'Unsealed. Other screens that aren’t linked must open it themselves.'); }, 'main'));
    body.append(r);
  }
  const page = c[tab][s];
  if (page) { const d = el('div'); d.innerHTML = page.h; body.append(d); hydrate(d, `f/${c.id}/${s}/${tab}`, {c, s, b: tab}); }
  else body.append(el('h2', {textContent: 'The table is empty today'}), el('p', {textContent: 'Everything you need is in your heads and on the players’ screens. The timer and the dice are in Tools.'}));
  if (tab === 'S' && c.always && c.always[1] !== s) {
    const [name, key] = c.always, d = el('div'); body.append(el('h2', {textContent: name}), d);
    if (key === 'sheet') W.sheet(d); else { d.innerHTML = c.S[key].h; hydrate(d, `f/${c.id}/${key}/S`, {c, s: key, b: 'S'}); }
  } else if (tab === 'S' && c.always?.[1] === 'sheet') { const d = el('div'); body.append(d); W.sheet(d); }
  if (tab === 'T' && s !== '0') body.append(...afterwards(c, s));
}
function book(m, c, n) {
  const list = c.id === '11'; n = Math.min(n, c.pages.length - 1); document.documentElement.style.setProperty('--c1', list ? '#6b4a1f' : '#17181c'); document.documentElement.style.setProperty('--c2', list ? '#e2bd8a' : '#f1f0ec');
  const w = el('section', {className: 'page'}); m.replaceChildren(w); const d = el('div', {className: 'read'});
  if (list) { const s = el('select', {id: 'game', ariaLabel: 'Choose a game'}); c.pages.forEach((p, i) => s.append(el('option', {value: i, textContent: plain(p.t), selected: i === n}))); s.onchange = () => location.hash = 'drawer-' + s.value; w.append(el('div', {className: 'row'}, s, btn('Surprise me', () => location.hash = 'drawer-' + (1 + Math.floor(Math.random() * (c.pages.length - 1))), 'main'))); }
  w.append(d); d.innerHTML = `<h1>${c.pages[n].t}</h1><br>` + c.pages[n].h; hydrate(d, `f/${c.id}/${n}/P`, {c, s: String(n), b: 'P'});
}

// ---------- make a page alive ----------
function grow(t) { if (!t.classList.contains('cell')) return; t.style.height = 'auto'; t.style.height = Math.max(42, t.scrollHeight) + 'px'; }
function bind(t, k, after) {
  t.value = get(k, ''); grow(t); after?.();
  t.addEventListener('input', () => { set(k, t.value); grow(t); after?.(); });
  on(k, (v, remote) => { if (remote && document.activeElement !== t) { t.value = v ?? ''; grow(t); after?.(); } });
}
function hydrate(root, base, ctx) {
  $$('textarea,input.blank', root).forEach((t, i) => {
    t.id = (base + '-' + i).replace(/\W/g, '-');
    if (t.classList.contains('lines')) {
      const w = el('div', {className: 'lw'}), n = el('small'); t.before(w); w.append(t, n); let h = w.previousElementSibling; while (h && !/^H[2-4]$/.test(h.tagName)) h = h.previousElementSibling; t.setAttribute('aria-label', h?.textContent || 'Write here');
      bind(t, `${base}/${i}`, () => { const c = words(t.value); n.textContent = c ? `${c} ${c === 1 ? 'word' : 'words'}, saved` : ''; });
    } else bind(t, `${base}/${i}`);
  });
  $$('[data-w]', root).forEach((e, i) => W[e.dataset.w](e, JSON.parse(e.dataset.d || '{}'), {...ctx, key: `w/${ctx.c.id}/${ctx.s}/${ctx.b}/${i}`}));
  $$('.cards', root).forEach((g, i) => cards(g, i, base, ctx));
  $$('table', root).forEach(t => { const n = t.rows[0]?.cells.length || 0; if (n > 4 && ctx.b !== 'T') t.style.minWidth = n * 92 + 'px'; if (t.rows[0]?.cells[0]?.textContent === 'Minutes' && ctx.b === 'T') [...t.rows].slice(1).forEach(r => { const min = +r.cells[0].textContent, what = r.cells[1].textContent; if (min) r.cells[0].replaceChildren(btn(`${min} min`, () => timer.start(min * 60, what), 'sm')); }); });
  if ($('.sec', root)) gamebook(root, ctx);
}
function cards(g, gi, base, ctx) {
  const all = [...g.children], live = g.querySelector('input,textarea'), ok = `${base}/order${gi}`;
  if (g.classList.contains('stamp')) all.forEach((c, i) => {
    const k = `${base}/stamp${gi}-${i}`, y = btn('Let in', () => set(k, get(k) === 1 ? 0 : 1), 'sm'), n = btn('Keep out', () => set(k, get(k) === 2 ? 0 : 2), 'sm'), t = el('textarea', {rows: 2, placeholder: 'Because…', ariaLabel: 'Reason'}); const d = () => { y.classList.toggle('on', get(k) === 1); n.classList.toggle('on', get(k) === 2); }; d(); on(k, d); bind(t, k + 'r'); c.append(el('div', {className: 'row'}, y, n), t);
  });
  else if (!live && ctx.b === 'S' && all.length > 2) {
    let sel = null; g.classList.add('mv'); const order = () => { const o = get(ok); if (o?.length === all.length) g.append(...o.map(i => all[i])); }; order(); on(ok, order);
    const move = c => { if (!sel) { sel = c; c.classList.add('pick'); return; } sel.classList.remove('pick'); if (sel !== c) { const L = [...g.children]; L.indexOf(sel) < L.indexOf(c) ? c.after(sel) : c.before(sel); set(ok, [...g.children].map(x => all.indexOf(x))); } sel = null; };
    all.forEach(c => { c.tabIndex = 0; c.setAttribute('role', 'button'); c.onclick = () => move(c); c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); move(c); } }; });
  }
  if (live || all.length < 3) return;
  const r = el('div', {className: 'row'}, btn('Deal one at a time', () => deal(all.map((c, i) => [c.innerHTML, i]), {src: ctx.b === 'P' ? `P/${ctx.c.id}/${ctx.s}` : `${ctx.b}/${ctx.c.id}/${ctx.s}`, gi}), 'sm'));
  if (g.classList.contains('mv')) r.append(btn('Mix them up', () => { set(ok, shuffled(all.map((_, i) => i))); }, 'sm'));
  g.before(r);
}
function deal(list, src) {
  let q = shuffled(list), n = 0; const box = el('div', {className: 'deal'}), info = el('span', {className: 'dim'});
  const show = () => { box.innerHTML = `<div class="card">${q[n][0]}</div>`; info.textContent = `${n + 1} of ${q.length}`; }; show();
  const r = el('div', {className: 'row'}, btn('Next card', () => { n = (n + 1) % q.length; if (!n) q = shuffled(list); show(); }, 'main'), btn('Back', () => { n = (n + q.length - 1) % q.length; show(); }), info);
  if (role === 'T' && link.on) r.append(btn('Show it on the Table', () => { set('show', {...src, i: q[n][1], n: Date.now()}); toast('Sent to the Table screen.'); }));
  r.append(btn('Close', () => $('#dlg').close())); openDlg('big', box, r);
}
function gamebook(root, ctx) {
  const mine = ctx.b, all = mine === 'O', first = Math.min(...Object.values({...$$('.sec', el('div', {innerHTML: ctx.c.A[ctx.s].h})).map(x => +x.dataset.n)})), secs = $$('.sec', root), key = n => `sec/${n}`;
  const f = el('form', {className: 'closed'}), i = el('input', {id: 'secno', inputMode: 'numeric', size: 4, ariaLabel: 'Section number'}); f.innerHTML = all ? '<p><b>Did a puzzle give you a number?</b> Open it here.</p>' : '<p><b>Your partner reads a number to you?</b> Open it here, and read it aloud.</p>'; f.append(el('div', {className: 'row'}, i, el('button', {textContent: 'Open this section', className: 'main'})));
  f.onsubmit = e => { e.preventDefault(); const n = +i.value; i.value = ''; if (!secs.some(s => +s.dataset.n === n)) toast(all ? `Number ${n || '?'} isn’t in this stage.` : `Number ${n || '?'} isn’t in your book${n % 2 === (mine === 'A' ? 0 : 1) ? '. It’s in his' : ' today'}.`); else { set(key(n), 1); jump(n); } };
  const jump = n => secs.find(s => +s.dataset.n === n)?.scrollIntoView({behavior: 'smooth', block: 'center'});
  const draw = () => secs.forEach(s => s.hidden = !(+s.dataset.n === first || get(key(s.dataset.n)) || role === 'T'));
  secs.forEach(s => on(key(s.dataset.n), draw)); draw(); secs[secs.length - 1].after(f);
  $$('.to', root).forEach(b => b.onclick = () => { const n = +b.dataset.to; set(key(n), 1); if (all || n % 2 === (mine === 'A' ? 1 : 0)) jump(n); else toast(`Tell your partner: “Open ${n}.”`); });
}
