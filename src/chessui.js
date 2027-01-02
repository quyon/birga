// BIRGA — the chess board. Our own pieces: plain shapes that read at a glance, with small faces.
import { at, sq } from './duel.js?v=30';
const K = '#4a2c22', base = '<rect x="20" y="80" width="60" height="13" rx="6.5"/>', eyes = (x, y, d = 9) => `<g class="fc"><circle cx="${x - d}" cy="${y}" r="3.4"/><circle cx="${x + d}" cy="${y}" r="3.4"/><path d="M${x - 4.5} ${y + 5.5} q4.5 4.5 9 0"/></g>`;
const SHAPE = {
  p: `<path d="M31 81 Q34 62 41 53 H59 Q66 62 69 81z"/>${base}<circle cx="50" cy="38" r="19"/>${eyes(50, 37, 7.5)}`,
  r: `<path d="M29 81 L33 44 H67 L71 81z"/><path d="M24 46 V18 H37 V27 H44 V18 H56 V27 H63 V18 H76 V46 Q50 52 24 46z"/>${base}${eyes(50, 61)}`,
  n: `<path d="M27 81 C27 64 44 62 45 50 C37 55 27 57 21 50 C17 42 27 34 33 25 L34 9 L46 17 C68 17 77 42 73 81z"/>${base}<path d="M52 19 C64 28 69 48 65 72" fill="none"/><g class="fc"><circle cx="43" cy="33" r="3.8"/><circle cx="25" cy="47" r="1.8"/></g>`,
  b: `<path d="M31 81 Q34 66 41 58 H59 Q66 66 69 81z"/>${base}<path d="M50 15 C70 29 72 49 62 60 H38 C28 49 30 29 50 15z"/><circle cx="50" cy="12" r="6"/><path d="M57 25 L50 35" fill="none"/>${eyes(50, 45)}`,
  q: `<path d="M29 81 L34 58 H66 L71 81z"/>${base}<path d="M29 62 L17 30 L35 44 L50 19 L65 44 L83 30 L71 62 Q50 68 29 62z"/><circle cx="17" cy="27" r="5.5"/><circle cx="50" cy="15" r="6"/><circle cx="83" cy="27" r="5.5"/>${eyes(50, 51)}`,
  k: `<path d="M50 34 V6 M40 15 H60" fill="none" stroke-width="7.5"/><path d="M29 81 L33 62 H67 L71 81z"/>${base}<path d="M50 38 C58 24 86 30 80 48 C77 57 72 61 69 65 Q50 70 31 65 C28 61 23 57 20 48 C14 30 42 24 50 38z"/>${eyes(50, 53)}`,
};
const PAINT = { w: ['#fffaf0', K], b: ['#7463a6', '#241a3d'] };
export const piece = p => { const w = p < 'a', [f, l] = PAINT[w ? 'w' : 'b'], face = w ? K : '#fff'; return `<g fill="${f}" stroke="${l}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${SHAPE[p.toLowerCase()].replace(/<g class="fc">(.*?)<\/g>/g, (_, x) => `<g fill="${face}" stroke="none">${x.replace(/<path /g, `<path fill="none" stroke="${face}" stroke-width="3" `)}</g>`)}</g>`; };
export const CHESS_PIC = `<svg viewBox="0 0 110 100"><rect x="8" y="52" width="94" height="42" rx="10" fill="#fff3dc" stroke="${K}" stroke-width="3.5"/><path d="M31 54h24v19H31zM79 54h21v19H79zM10 73h21v19H10zM55 73h24v19H55z" fill="#e39a5a"/><g transform="translate(2 4) scale(.72)">${piece('N')}</g><g transform="translate(44 -2) scale(.76)">${piece('q')}</g></svg>`;

export function chessView(kit, st) {
  const { el, me, sound } = kit, mine = st.o.a === me; // mine: I play white
  el.innerHTML = `<div class="chl c-t"></div><svg class="chb" viewBox="-14 -14 828 828"><rect x="-14" y="-14" width="828" height="828" rx="34" fill="#8a5232"/><g class="cq"></g><g class="cm"></g><g class="cp"></g><g class="ct"></g></svg><div class="chl c-b"></div>`;
  if (!document.getElementById('chstyle')) { const s = document.createElement('style'); s.id = 'chstyle'; s.textContent = `.chb{display:block;width:min(100% - 12px,calc(100dvh - 256px - var(--safe-t) - var(--safe-b)),620px);aspect-ratio:1;touch-action:none;filter:drop-shadow(0 7px 0 rgba(110,60,30,.35));flex:none;stroke:none}.chb .pc{transition:transform .26s cubic-bezier(.3,.9,.4,1);cursor:pointer}.chb .pc.up{transition:none}.chb .pc.gone{opacity:0;transition:opacity .2s .12s}.chb text{font:900 20px Nunito,sans-serif}.chl{width:min(100% - 24px,600px);height:34px;display:flex;align-items:center;gap:0;flex:none}.chl svg{width:27px;height:30px;margin-right:-9px;stroke:none}.chl b{margin-left:16px;font-weight:900;font-size:15px}.cdot{animation:cdot .2s}@keyframes cdot{0%{opacity:0}}.chk{animation:chk .8s infinite alternate}@keyframes chk{to{opacity:.45}}`; document.head.appendChild(s); }
  const svg = el.querySelector('svg.chb'), P = svg.querySelector('.cp'), M = svg.querySelector('.cm'), T = svg.querySelector('.ct'), xy = s => (mine ? [(s & 7) * 100, (7 - (s >> 3)) * 100] : [(7 - (s & 7)) * 100, (s >> 3) * 100]);
  let cells = ''; for (let s = 0; s < 64; s++) { const [x, y] = xy(s), dark = ((s & 7) + (s >> 3)) % 2 === 0; cells += `<rect x="${x}" y="${y}" width="100" height="100" fill="${dark ? '#dd9a5f' : '#fff0d6'}"/>`; const c = dark ? '#fff0d6' : '#c58148'; if (x === 0) cells += `<text x="6" y="${y + 22}" fill="${c}">${(s >> 3) + 1}</text>`; if (y === 700) cells += `<text x="${x + 86}" y="794" fill="${c}">${'abcdefgh'[s & 7]}</text>`; } svg.querySelector('.cq').innerHTML = cells;
  let G = st.game, over = !!st.over, seen = -1, on = new Map(), sel = -1, drag = null, NS = svg.namespaceURI;
  const pos = (g, s, dy = 0) => { const [x, y] = xy(s); g.style.transform = `translate(${x}px,${y + dy}px)`; };
  const make = (p, s) => { const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'pc'); g.innerHTML = `<rect width="100" height="100" fill="transparent"/>${piece(p)}`; g._p = p; pos(g, s); P.appendChild(g); on.set(s, g); return g; };
  const all = () => { P.innerHTML = ''; on = new Map(); G.b.forEach((p, s) => p && make(p, s)); };
  const slide = ({ m, took }, quiet) => { // one move on the drawn board
    const s = at(m.slice(0, 2)), t = at(m.slice(2, 4)), g = on.get(s); if (!g) return all(); let z = t; if (g._p.toLowerCase() === 'p' && (s & 7) !== (t & 7) && !on.get(t)) z = t + (g._p === 'P' ? -8 : 8);
    const old = on.get(z); if (took && old) { old.classList.add('gone'); on.delete(z); setTimeout(() => old.remove(), 420); } on.delete(s); on.set(t, g); P.appendChild(g); g.classList.remove('up'); pos(g, t);
    if (g._p.toLowerCase() === 'k' && Math.abs(t - s) === 2) { const a = t > s ? t + 1 : t - 2, b = t > s ? t - 1 : t + 1, r = on.get(a); if (r) { on.delete(a); on.set(b, r); pos(r, b); } }
    if (m[4]) setTimeout(() => { if (on.get(t) === g) { g.remove(); make(G.b[t] || g._p, t); } }, 240); if (!quiet) { took ? sound.play('kick') : sound.play('bounce'); }
  };
  const lost = () => { const V = { p: 1, n: 3, b: 3, r: 5, q: 9 }, row = w => G.lost.filter(p => (p < 'a') === w).sort((a, b) => V[a.toLowerCase()] - V[b.toLowerCase()]), sum = L => L.reduce((a, p) => a + (V[p.toLowerCase()] || 0), 0), W = row(true), B = row(false), d = sum(B) - sum(W); for (const [q, L, k] of [['.c-b', mine ? B : W, mine ? d : -d], ['.c-t', mine ? W : B, mine ? -d : d]]) el.querySelector(q).innerHTML = L.map(p => `<svg viewBox="0 0 100 100">${piece(p)}</svg>`).join('') + (k > 0 ? `<b>+${k}</b>` : ''); };
  const can = () => !over && G.w === mine;
  function marks() {
    let h = ''; const l = G.log.at(-1), box = (s, c, x = '') => { const [a, b] = xy(s); return `<rect x="${a}" y="${b}" width="100" height="100" fill="${c}" ${x}/>`; }; if (l) h += box(at(l.m.slice(0, 2)), 'rgba(255,205,40,.42)') + box(at(l.m.slice(2, 4)), 'rgba(255,205,40,.6)'); if (G.check) h += box(G.king(G.w), '#ff4d4d', 'class="chk"');
    if (sel >= 0) { h += box(sel, 'rgba(70,190,110,.65)'); } M.innerHTML = h; T.innerHTML = sel < 0 ? '' : [...new Set(G.moves(sel).map(m => m[1]))].map(t => { const [a, b] = xy(t); return G.b[t] ? `<circle class="cdot" cx="${a + 50}" cy="${b + 50}" r="43" fill="none" stroke="rgba(40,160,90,.8)" stroke-width="9" pointer-events="none"/>` : `<circle class="cdot" cx="${a + 50}" cy="${b + 50}" r="15" fill="rgba(40,160,90,.75)" pointer-events="none"/>`; }).join('');
  }
  const square = e => { const r = svg.getBoundingClientRect(), k = 828 / r.width, x = Math.floor(((e.clientX - r.left) * k - 14) / 100), y = Math.floor(((e.clientY - r.top) * k - 14) / 100); return x < 0 || x > 7 || y < 0 || y > 7 ? -1 : mine ? (7 - y) * 8 + x : y * 8 + 7 - x; };
  function go(s, t) { // promotion asks first
    const L = G.moves(s).filter(m => m[1] === t); if (!L.length) return false; sel = -1; const code = sq(s) + sq(t); if (L.length === 1) { kit.send({ n: G.log.length, m: [code] }); return true; }
    const n = G.log.length, q = document.createElement('div'); q.className = 'dend'; q.innerHTML = `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:16px">${['q', 'r', 'b', 'n'].map(p => `<button data-q="${p}" style="background:#ffe2b8;border-radius:16px;padding:4px"><svg viewBox="0 0 100 100" style="width:100%;stroke:none;display:block">${piece(mine ? p.toUpperCase() : p)}</svg></button>`).join('')}</div>`; kit.root.appendChild(q); marks();
    q.onclick = e => { const b = e.target.closest('[data-q]'); q.remove(); if (b && can() && G.log.length === n) kit.send({ n, m: [code + b.dataset.q] }); else all(); }; return true;
  }
  svg.addEventListener('pointerdown', e => {
    if (!can() || drag) return; const s = square(e); if (s < 0) return; if (sel >= 0 && s !== sel && go(sel, s)) return; const p = G.b[s]; if (!p || (p < 'a') !== mine) { sel = -1; return marks(); }
    const again = sel === s; sel = s; sound.play('click'); kit.haptic('light'); marks(); drag = { id: e.pointerId, s, x: e.clientX, y: e.clientY, again }; try { svg.setPointerCapture(e.pointerId); } catch { /* fine */ }
  });
  svg.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const g = on.get(drag.s); if (!g) return; if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; if (!drag.on) { drag.on = true; g.classList.add('up'); P.appendChild(g); } const r = svg.getBoundingClientRect(), k = 828 / r.width, lift = e.pointerType === 'mouse' ? 50 : 95; g.style.transform = `translate(${(e.clientX - r.left) * k - 64}px,${(e.clientY - r.top) * k - 14 - lift}px)`; });
  const up = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; const g = on.get(d.s); if (d.on) { const t = e.type === 'pointerup' ? square(e) : -1; g?.classList.remove('up'); if (!(t >= 0 && t !== d.s && can() && go(d.s, t)) && g) { pos(g, d.s); sel = -1; } marks(); } else if (d.again) { sel = -1; marks(); } };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  const api = {
    update(st2) {
      G = st2.game; over = !!st2.over; const n = G.log.length; if (n !== seen) { if (drag) { on.get(drag.s)?.classList.remove('up'); drag = null; } if (seen < 0 || n < seen || n > seen + 3) all(); else { for (let i = seen; i < n; i++) slide(G.log[i], i < n - 1); const ok = G.b.every((p, s) => (p ? on.has(s) : !on.has(s))); if (!ok) all(); } if (seen >= 0 && G.check && !G.end) { kit.haptic('heavy'); setTimeout(() => sound.play('error'), 180); } seen = n; sel = -1; lost(); }
      if (over) sel = -1; marks();
    }, get G() { return G; }, xy: s => { const r = svg.getBoundingClientRect(), k = r.width / 828, [x, y] = xy(at(s)); return [r.left + (x + 64) * k, r.top + (y + 64) * k]; },
  }; api.update(st); return api;
}
