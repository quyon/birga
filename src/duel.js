// BIRGA — rules of the games for two (chess, sea battle, the big jigsaw). No drawing, no network: tools/dueltest.mjs checks it.
// A game is a list of events in the order the server stored them. Both phones replay the same list through fold(), and an event
// that is not allowed at its place is skipped, so the two always see the same game. Sides: 0 = pairs.a, 1 = pairs.b.

// ---------- chess: squares 0..63 (a1 = 0, h8 = 63), white pieces are capital letters ----------
const KN = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], DG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], ST = [[1, 0], [-1, 0], [0, 1], [0, -1]], AL = [...DG, ...ST];
const white = p => p < 'a', own = (p, w) => p !== '' && white(p) === w; export const sq = i => 'abcdefgh'[i & 7] + ((i >> 3) + 1), at = s => 'abcdefgh'.indexOf(s[0]) + 8 * (s[1] - 1);
export class Chess {
  constructor(fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1') {
    const [b, t, c, e, h] = fen.split(' '); this.b = Array(64).fill(''); b.split('/').forEach((row, r) => { let f = 0; for (const x of row) if (x > '0' && x < '9') f += +x; else this.b[(7 - r) * 8 + f++] = x; });
    this.w = t === 'w'; this.c = c === '-' ? '' : c; this.ep = e === '-' ? -1 : at(e); this.half = +h || 0; this.log = []; this.lost = []; this.keys = {}; this.note();
  }
  note() { const k = this.b.map(x => x || '.').join('') + this.w + this.c + (this.epReal() ? this.ep : ''); this.same = this.keys[k] = (this.keys[k] || 0) + 1; }
  epReal() { return this.ep >= 0 && this.pseudo().some(m => m[1] === this.ep && this.b[m[0]].toLowerCase() === 'p' && this.safe(m)); } // the right to take counts only when it can be used
  hit(s, w) { // is square s attacked by side w
    const x = s & 7, y = s >> 3, B = this.b, is = (f, r, p) => f >= 0 && f < 8 && r >= 0 && r < 8 && B[r * 8 + f] === (w ? p.toUpperCase() : p);
    for (const [a, b] of KN) if (is(x + a, y + b, 'n')) return true; for (const [a, b] of AL) if (is(x + a, y + b, 'k')) return true;
    const d = w ? -1 : 1; if (is(x - 1, y + d, 'p') || is(x + 1, y + d, 'p')) return true;
    for (const [D, p] of [[DG, 'b'], [ST, 'r']]) for (const [a, b] of D) for (let f = x + a, r = y + b; f >= 0 && f < 8 && r >= 0 && r < 8; f += a, r += b) { const q = B[r * 8 + f]; if (!q) continue; if (white(q) === w && (q.toLowerCase() === p || q.toLowerCase() === 'q')) return true; break; }
    return false;
  }
  king(w) { return this.b.indexOf(w ? 'K' : 'k'); }
  get check() { return this.hit(this.king(this.w), !this.w); }
  pseudo() {
    const B = this.b, w = this.w, M = []; for (let s = 0; s < 64; s++) {
      const p = B[s]; if (!own(p, w)) continue; const x = s & 7, y = s >> 3, k = p.toLowerCase();
      if (k === 'p') {
        const d = w ? 1 : -1, r = y + d, put = t => { if (r === 0 || r === 7) for (const q of 'qrbn') M.push([s, t, q]); else M.push([s, t, '']); };
        if (!B[r * 8 + x]) { put(r * 8 + x); if (y === (w ? 1 : 6) && !B[(y + 2 * d) * 8 + x]) M.push([s, (y + 2 * d) * 8 + x, '']); }
        for (const f of [x - 1, x + 1]) if (f >= 0 && f < 8) { const t = r * 8 + f; if ((B[t] && !own(B[t], w)) || t === this.ep) put(t); } continue;
      }
      const one = k === 'n' || k === 'k'; for (const [a, b] of k === 'n' ? KN : k === 'b' ? DG : k === 'r' ? ST : AL) for (let f = x + a, r = y + b; f >= 0 && f < 8 && r >= 0 && r < 8; f += a, r += b) { const t = r * 8 + f; if (own(B[t], w)) break; M.push([s, t, '']); if (B[t] || one) break; }
      if (k === 'k') { const h = w ? 0 : 56, K = w ? 'K' : 'k', Q = w ? 'Q' : 'q'; if (s === h + 4 && !this.hit(s, !w)) { if (this.c.includes(K) && !B[h + 5] && !B[h + 6] && !this.hit(h + 5, !w)) M.push([s, h + 6, '']); if (this.c.includes(Q) && !B[h + 3] && !B[h + 2] && !B[h + 1] && !this.hit(h + 3, !w)) M.push([s, h + 2, '']); } }
    } return M;
  }
  put([s, t, q]) { // the board after a move; returns what was taken
    const B = this.b, p = B[s], k = p.toLowerCase(); let took = B[t]; B[t] = q ? (white(p) ? q.toUpperCase() : q) : p; B[s] = '';
    if (k === 'p' && t === this.ep) { const z = t + (white(p) ? -8 : 8); took = B[z]; B[z] = ''; } if (k === 'k' && Math.abs(t - s) === 2) { const a = t > s ? t + 1 : t - 2, b = t > s ? t - 1 : t + 1; B[b] = B[a]; B[a] = ''; } return took;
  }
  safe(m) { const keep = this.b, w = this.w; this.b = keep.slice(); this.put(m); const ok = !this.hit(this.king(w), !w); this.b = keep; return ok; }
  moves(from) { return this.pseudo().filter(m => (from === undefined || m[0] === from) && this.safe(m)); }
  play(code) { // 'e2e4', 'e7e8q'; false when it is not allowed
    if (this.end || typeof code !== 'string') return false; const m = this.moves().find(x => sq(x[0]) + sq(x[1]) + x[2] === code); if (!m) return false;
    const [s, t] = m, k = this.b[s].toLowerCase(), took = this.put(m); if (took) this.lost.push(took); this.half = took || k === 'p' ? 0 : this.half + 1; this.ep = k === 'p' && Math.abs(t - s) === 16 ? (s + t) / 2 : -1;
    for (const [z, f] of [[0, 'Q'], [7, 'K'], [56, 'q'], [63, 'k'], [4, 'KQ'], [60, 'kq']]) if (s === z || t === z) for (const x of f) this.c = this.c.replace(x, '');
    this.w = !this.w; this.log.push({ m: code, took }); this.note(); this.end = this.finish(); return true;
  }
  finish() {
    if (!this.moves().length) return this.check ? { win: !this.w, why: 'mate' } : { win: null, why: 'stale' }; if (this.same >= 3) return { win: null, why: 'rep' }; if (this.half >= 100) return { win: null, why: 'fifty' };
    const L = this.b.map((p, i) => [p.toLowerCase(), i]).filter(x => x[0] && x[0] !== 'k'); if (!L.length || (L.length === 1 && 'bn'.includes(L[0][0])) || (L.every(x => x[0] === 'b') && new Set(L.map(([, i]) => ((i & 7) + (i >> 3)) % 2)).size === 1)) return { win: null, why: 'few' }; return null;
  }
}

// ---------- sea battle: 10×10, one ship of 4, two of 3, three of 2, four of 1; ships never touch, a hit shoots again ----------
export const FLEET = [4, 3, 3, 2, 2, 2, 1, 1, 1, 1];
export const deck = ([c, d], n) => Array.from({ length: n }, (_, i) => c + i * (d ? 10 : 1));
export const around = cells => { const S = new Set(cells), o = new Set(); for (const c of cells) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const x = c % 10 + a, y = Math.floor(c / 10) + b, t = y * 10 + x; if (x >= 0 && x < 10 && y >= 0 && y < 10 && !S.has(t)) o.add(t); } return [...o]; };
export const inside = ([c, d], n) => Number.isInteger(c) && c >= 0 && c < 100 && (d ? Math.floor(c / 10) + n <= 10 : c % 10 + n <= 10);
export function fits(ships, i, s) { if (!inside(s, FLEET[i])) return false; const me = deck(s, FLEET[i]), no = new Set([...me, ...around(me)]); return ships.every((x, j) => j === i || !x || deck(x, FLEET[j]).every(c => !no.has(c))); }
export const good = ships => Array.isArray(ships) && ships.length === 10 && ships.every((s, i) => s && fits(ships, i, s));
export function scatter(rnd = Math.random) { for (;;) { const S = []; for (let i = 0; i < 10; i++) { let ok = false; for (let k = 0; k < 200 && !ok; k++) { const s = [Math.floor(rnd() * 100), rnd() < 0.5 ? 1 : 0]; if (fits(S, i, s)) { S.push(s); ok = true; } } if (!ok) break; } if (S.length === 10) return S; } }
const seed = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const dice = s => { let a = seed(s); return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
// the ships travel shuffled with the game's number, so they are not readable at a glance; between two friends that is enough
export const hide = (ships, id, side) => { const r = dice(id + '|' + side); return ships.map(([c, d]) => ((c * 2 + d + Math.floor(r() * 200)) % 200).toString(36).padStart(2, '0')).join(''); };
export const show = (str, id, side) => { if (typeof str !== 'string' || !/^[0-9a-z]{20}$/.test(str)) return null; const r = dice(id + '|' + side), S = Array.from({ length: 10 }, (_, i) => { const v = (parseInt(str.slice(i * 2, i * 2 + 2), 36) - Math.floor(r() * 200) + 400) % 200; return [v >> 1, v & 1]; }); return good(S) ? S : null; };
export class Sea {
  constructor(id, first = 0) { this.id = id; this.turn = first; this.ships = [null, null]; this.shots = [[], []]; this.log = []; this.end = null; }
  get ready() { return !!(this.ships[0] && this.ships[1]); }
  fleet(side, str) { if (this.ships[side] || this.end) return false; const S = show(str, this.id, side); if (!S) return false; this.ships[side] = S; return true; }
  // what side `by` knows about the other's water: '' unknown, 'o' miss, 'x' hit, '#' sunk, '.' surely empty around a sunk ship
  water(by) { const W = Array(100).fill(''), E = this.ships[1 - by]; if (!E) return W; const S = new Set(this.shots[by]); for (const c of S) W[c] = 'o'; E.forEach((s, i) => { const D = deck(s, FLEET[i]), dead = D.every(c => S.has(c)); for (const c of D) if (S.has(c)) W[c] = dead ? '#' : 'x'; if (dead) for (const c of around(D)) if (!W[c]) W[c] = '.'; }); return W; }
  sunk(by) { const S = new Set(this.shots[by]); return (this.ships[1 - by] || []).map((s, i) => deck(s, FLEET[i]).every(c => S.has(c))); }
  shoot(by, c) {
    if (this.end || !this.ready || this.turn !== by || !Number.isInteger(c) || c < 0 || c > 99 || this.water(by)[c]) return null; this.shots[by].push(c);
    const i = this.ships[1 - by].findIndex((s, j) => deck(s, FLEET[j]).includes(c)), hit = i >= 0, dead = hit && this.sunk(by)[i]; this.log.push({ by, c, hit, ship: dead ? i : -1 }); if (!hit) this.turn = 1 - by; else if (this.sunk(by).every(Boolean)) this.end = { win: by, why: 'fleet' }; return { hit, dead, ship: i };
  }
}

// ---------- the big jigsaw: one picture for two, a piece that sits in its place stays there for both ----------
export const SIZES = [[6, 8], [9, 12], [12, 16], [15, 20]]; export const pieces = z => SIZES[z][0] * SIZES[z][1];
export const pack = L => L.map(p => p.toString(36).padStart(2, '0')).join(''), unpack = s => (typeof s === 'string' && /^([0-9a-z]{2})+$/.test(s) ? s.match(/../g).map(x => parseInt(x, 36)) : []);
// the cut: for every inner edge which side the tab is on and how it leans (wide: a photo lying on its side); the same on both phones because it comes from the game's number
export function cut(id, z, wide) { const [C, R] = wide ? [...SIZES[z]].reverse() : SIZES[z], r = dice('cut' + id), e = () => ({ d: r() < 0.5 ? 1 : -1, s: 0.5 + (r() - 0.5) * 0.16, h: 0.2 + r() * 0.05, w: 0.1 + r() * 0.025 }); return { C, R, v: Array.from({ length: R * (C - 1) }, e), h: Array.from({ length: (R - 1) * C }, e) }; }
export class Jig { constructor(z) { this.n = pieces(z); this.at = new Map(); this.end = null; } put(side, list) { let k = 0; for (const p of list) if (p < this.n && !this.at.has(p)) { this.at.set(p, side); k++; } if (this.at.size === this.n) this.end = { win: null, why: 'whole' }; return k > 0; } count(side) { let k = 0; for (const s of this.at.values()) if (s === side) k++; return k; } }

// ---------- replaying ----------
export const KINDS = ['chess', 'sea', 'jig'], OWN = /^p[1-8]$/;
// the first row of a game: {"w":"du","k":"new","g":kind,"i":number, a: who starts, s: [wins of a, wins of b], z, q}
export function opening(e, room, side) {
  if (!e || e.w !== 'du' || e.k !== 'new' || !KINDS.includes(e.g) || !/^[0-9a-z]{6,12}$/.test(e.i)) return null; const n = v => (Number.isInteger(v) && v >= 0 && v < 1e5 ? v : 0), o = { id: e.i, g: e.g, by: side, a: e.a === 1 ? 1 : 0, s: [n(e.s?.[0]), n(e.s?.[1])] };
  if (e.g === 'jig') { if (!SIZES[e.z]) return null; o.z = e.z; if (OWN.test(e.q)) o.q = e.q; else if (typeof e.q === 'string' && e.q.startsWith(room + '/') && /^[\w/-]+\.jpg$/.test(e.q)) { o.q = e.q; o.r = e.r === 1 ? 1 : 0; } else return null; } return o;
}
export function fold(o, events) {
  const st = { o, over: null, offer: -1, count: 0, turn: o.g === 'jig' ? -1 : o.a }; const G = st.game = o.g === 'chess' ? new Chess() : o.g === 'sea' ? new Sea(o.id, o.a) : new Jig(o.z);
  for (const { s, e } of events) {
    if (st.over) break;
    if (o.g === 'chess' && Array.isArray(e.m)) { let k = e.n; for (const m of e.m) { if (k === G.log.length && G.w === (s === o.a) && G.play(m)) st.offer = -1; k++; } if (G.end) st.over = { ...G.end, win: G.end.win === null ? null : G.end.win ? o.a : 1 - o.a }; }
    else if (o.g === 'sea') { if (e.f) G.fleet(s, e.f); if (Array.isArray(e.m)) { let k = e.n; for (const c of e.m) { if (k === G.log.length) G.shoot(s, c); k++; } } st.over = G.end; }
    else if (o.g === 'jig' && e.p) { G.put(s, unpack(e.p)); st.over = G.end; }
    if (o.g !== 'jig' && !st.over) { if (e.x === 'r') st.over = { win: 1 - s, why: 'resign' }; else if (o.g === 'chess') { if (e.x === 'd' && G.log.length > 1) st.offer = s; else if (e.x === 'n' && st.offer === 1 - s) st.offer = -1; else if (e.x === 'a' && st.offer === 1 - s) st.over = { win: null, why: 'agree' }; } }
  }
  st.count = o.g === 'jig' ? G.at.size : G.log.length; if (o.g === 'chess') st.turn = G.w ? o.a : 1 - o.a; if (o.g === 'sea') st.turn = G.turn; if (st.over) st.turn = -1;
  st.score = o.g === 'jig' ? [o.s[0] + (st.over ? 1 : 0), 0] : [0, 1].map(k => o.s[k] + (st.over?.win === k ? 1 : 0)); return st;
}
// must side s do something now
export const awaits = (st, s) => !st.over && (st.o.g === 'chess' ? st.turn === s || st.offer === 1 - s : st.o.g === 'sea' ? !st.game.ships[s] || (st.game.ready && st.turn === s) : false);
