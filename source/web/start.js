// ---------- begin ----------
onAlways('goto', (v, remote) => { if (remote && v && role && role !== 'T') { location.hash = v.h; render(); toast('Your teacher opened this session.'); } });
onAlways('show', (v, remote) => { if (!remote || !v || role !== 'S') return; const [b, id, s] = v.src.split('/'), c = DATA.camps.find(x => x.id === id), p = b === 'P' ? c?.pages?.[s] : c?.[b]?.[s]; if (!p) return; const t = document.createElement('template'); t.innerHTML = p.h; const card = t.content.querySelectorAll('.cards')[v.gi]?.children[v.i]; if (!card) return; const d = el('div', {className: 'deal'}); d.innerHTML = `<div class="card">${card.innerHTML}</div>`; openDlg('big', d, btn('Close', () => $('#dlg').close())); });
onAlways('auc', (v, remote) => { if (role === 'T' && !remote && link.on && link.screens > 1) return toast('It’s on the Table screen now.'); auction(v); });
onAlways('lamp', (v, remote) => flashScreen(v, remote));
const guard = () => { if (role === 'O') covered = route().v === 'guide'; };
addEventListener('hashchange', () => { tab = null; guard(); sound.hush(); render(); scrollTo(0, 0); });
timer.take(get('timer')); guard(); render(); link.start();
