// BIRGA — rules and level makers of the puzzles, without any drawing. Every level is built backwards or solved
// by the machine first, so there is always a way to win. Tested by tools/leveltest.mjs.
export const rng = seed => { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];

// ---- lambs: each one runs straight ahead and off the meadow when nobody stands in its way ----
// The grid is turned by 45°, so the flock looks scattered. U, V = half of the meadow in cells, measured on the screen.
export const place = (x, y) => [(x - y) * Math.SQRT1_2, (x + y) * Math.SQRT1_2];
export const flock = level => Math.min(7 + level * 3, 42);
export function lambs(level, r = Math.random, U = 4.5, V = 6, want = flock(level)) {
  const g = {}, list = [], K = Math.ceil((U + V) * Math.SQRT1_2) + 1, ok = (x, y) => { const [u, v] = place(x, y); return Math.abs(u) <= U - 0.55 && Math.abs(v) <= V - 0.55; };
  for (let k = 0; k < 6000 && list.length < want; k++) { // the newest can always leave first
    const d = Math.floor(r() * 4), x = Math.floor(r() * (2 * K + 1)) - K, y = Math.floor(r() * (2 * K + 1)) - K, [dx, dy] = DIR[d], tx = x - dx, ty = y - dy;
    if (!ok(x, y) || !ok(tx, ty) || g[x + ',' + y] || g[tx + ',' + ty]) continue; const s = { x, y, d, tx, ty };
    if (ahead(s, list) || (k < 3500 && list.length > 3 && !list.some(o => ahead(o, [s])))) continue; g[x + ',' + y] = g[tx + ',' + ty] = 1; list.push(s);
  }
  return { U, V, list };
}
export function ahead(s, list) { const [dx, dy] = DIR[s.d]; let best = null; for (const o of list) { if (o === s) continue; for (const [a, b] of [[o.x, o.y], [o.tx, o.ty]]) { const p = a - s.x, q = b - s.y, n = p * dx + q * dy; if (n > 0 && p * dy === q * dx && (!best || n - 1 < best.n)) best = { o, n: n - 1 }; } } return best; }
export function clears(list) { let l = list.slice(); for (;;) { const o = l.find(s => !ahead(s, l)); if (!o) return !l.length; l = l.filter(s => s !== o); } }
export const turned = s => ({ ...s, x: s.tx, y: s.ty, tx: s.x, ty: s.y, d: (s.d + 2) % 4 });

// ---- blocks on 8×8: the three pieces dealt always fit in some order ----
const B = s => s.split('/').flatMap((l, y) => [...l].map((c, x) => c === '#' ? [x, y] : null).filter(Boolean));
export const SHAPES = ['#', '##', '#/#', '###', '#/#/#', '####', '#/#/#/#', '#####', '#/#/#/#/#', '##/##', '###/###', '##/##/##', '###/###/###', '#./##', '.#/##', '##/#.', '##/.#', '#../###', '..#/###', '###/#..', '###/..#', '##/#./#.', '##/.#/.#', '#./#./##', '.#/.#/##', '.#./###', '###/.#.', '#./##/#.', '.#/##/.#', '##./.##', '.##/##.', '#../#../###', '###/..#/..#'].map(B);
export const fits = (b, s, x, y) => s.every(([a, c]) => x + a >= 0 && x + a < 8 && y + c >= 0 && y + c < 8 && !b[(y + c) * 8 + x + a]);
export const anyFit = (b, s) => { for (let i = 0; i < 64; i++) if (fits(b, s, i % 8, i >> 3)) return true; return false; };
export function drop(b, s, x, y, v = 1) { const n = b.slice(); for (const [a, c] of s) n[(y + c) * 8 + x + a] = v; const rows = [], cols = []; for (let i = 0; i < 8; i++) { let R = true, C = true; for (let j = 0; j < 8; j++) { if (!n[i * 8 + j]) R = false; if (!n[j * 8 + i]) C = false; } if (R) rows.push(i); if (C) cols.push(i); } for (const i of rows) for (let j = 0; j < 8; j++) n[i * 8 + j] = 0; for (const i of cols) for (let j = 0; j < 8; j++) n[j * 8 + i] = 0; return { b: n, rows, cols }; }
function seq(b, L, r) { if (!L.length) return true; for (let i = 0; i < L.length; i++) { const at = shuffle([...Array(64).keys()].filter(k => fits(b, L[i], k % 8, k >> 3)), r).slice(0, 7); for (const k of at) if (seq(drop(b, L[i], k % 8, k >> 3).b, L.filter((_, j) => j !== i), r)) return true; } return false; }
export function deal(b, r = Math.random) { for (let t = 0; t < 80; t++) { const L = [0, 0, 0].map(() => SHAPES[Math.floor(r() * (t > 50 ? 6 : SHAPES.length))]); if (seq(b, L, r)) return L; } return [SHAPES[0], SHAPES[0], SHAPES[0]]; }

export function advice(b, L) { let best = null; L.forEach((s, i) => { if (s) for (let k = 0; k < 64; k++) { const x = k % 8, y = k >> 3; if (!fits(b, s, x, y)) continue; const o = drop(b, s, x, y); let v = (o.rows.length + o.cols.length) * 40; for (const [a, c] of s) for (const [p, q] of DIR) { const X = x + a + p, Y = y + c + q; if (X < 0 || Y < 0 || X > 7 || Y > 7 || b[Y * 8 + X]) v += 2; } if (!best || v > best.v) best = { v, i, x, y }; } }); return best; }

// ---- triple tiles: kinds are given out while taking the pile apart, so taking it apart works ----
export function tiles(level, r = Math.random) {
  const n = Math.min(5 + level * 2, 28) * 3, kinds = Math.min(4 + Math.floor(level * 0.8), 14), cols = level < 4 ? 5 : 6, rows = level < 4 ? 5 : 7, list = []; let z = 0;
  while (list.length < n) { const o = (z % 2) / 2, c = cols - (z % 2), w = rows - (z % 2), half = shuffle([...Array(c * w).keys()].filter(k => k % c <= (c - 1) / 2), r).slice(0, Math.ceil(c * w * Math.max(0.35, 0.86 - z * 0.13) / 2)), at = half.flatMap(k => { const m = Math.floor(k / c) * c + (c - 1 - k % c); return m === k ? [k] : [k, m]; }).slice(0, n - list.length); for (const k of at) list.push({ x: k % c + o, y: Math.floor(k / c) + o, z, id: list.length }); z++; }
  let left = list.slice(); const pool = []; for (let i = 0; i < n / 3; i++) pool.push(i % kinds); shuffle(pool, r);
  for (const k of pool) for (let i = 0; i < 3; i++) { const f = left.filter(t => free(t, left)), t = f[Math.floor(r() * f.length)]; t.k = k; left = left.filter(o => o !== t); }
  return { cols, rows, list };
}
export const free = (t, left) => !left.some(o => o.z > t.z && Math.abs(o.x - t.x) < 1 && Math.abs(o.y - t.y) < 1);

// ---- buttons on felt shapes: a shape falls when all its buttons are off ----
export const BUF = 5;
const c = (x, y, r) => [x, y, x, y, r], l = (...a) => a; // every shape is a union of round-ended lines: x1, y1, x2, y2, radius
export const FELT = {
  heart: { p: [c(-0.2, -0.17, 0.27), c(0.2, -0.17, 0.27), l(-0.2, -0.06, 0, 0.27, 0.19), l(0.2, -0.06, 0, 0.27, 0.19), c(0, 0, 0.2)], b: [[-0.22, -0.18], [0.22, -0.18], [0, 0.22]] },
  cloud: { p: [c(-0.27, 0.1, 0.22), c(0.27, 0.1, 0.22), c(0, -0.1, 0.31), l(-0.2, 0.14, 0.2, 0.14, 0.2)], b: [[-0.27, 0.1], [0.27, 0.1], [0, -0.16]] },
  star: { p: [c(0, 0, 0.27), ...[0, 1, 2, 3, 4].map(i => l(0, 0, Math.sin(i * 1.2566) * 0.37, -Math.cos(i * 1.2566) * 0.37, 0.135))], b: [[0, -0.33], [0.3, 0.27], [-0.3, 0.27]].map(([x, y]) => [x * 0.85, y * 0.92]) },
  flower: { p: [c(0, 0, 0.25), ...[0, 1, 2, 3, 4, 5].map(i => c(Math.sin(i * 1.0472) * 0.29, -Math.cos(i * 1.0472) * 0.29, 0.19))], b: [[0, -0.28], [0.25, 0.15], [-0.25, 0.15]] },
  bear: { p: [c(0, 0.06, 0.4), c(-0.29, -0.28, 0.17), c(0.29, -0.28, 0.17)], b: [[-0.22, -0.04], [0.22, -0.04], [0, 0.27]] },
  square: { p: [l(-0.27, -0.27, 0.27, -0.27, 0.17), l(-0.27, 0.27, 0.27, 0.27, 0.17), l(-0.2, 0, 0.2, 0, 0.24), l(-0.27, -0.27, -0.27, 0.27, 0.17), l(0.27, -0.27, 0.27, 0.27, 0.17)], b: [[-0.25, -0.25], [0.25, 0.25], [0.25, -0.25], [-0.25, 0.25]] },
  tent: { p: [l(0, -0.28, -0.29, 0.24, 0.16), l(0, -0.28, 0.29, 0.24, 0.16), l(-0.29, 0.24, 0.29, 0.24, 0.16), c(0, 0.08, 0.2)], b: [[0, -0.24], [-0.27, 0.23], [0.27, 0.23]] },
  pill: { p: [l(-0.26, 0, 0.26, 0, 0.24)], b: [[-0.24, 0], [0.24, 0]] },
};
export const edge = (sh, x, y) => Math.min(...FELT[sh].p.map(([a, b, e, f, r]) => { const w = e - a, h = f - b, t = w || h ? Math.max(0, Math.min(1, ((x - a) * w + (y - b) * h) / (w * w + h * h))) : 0; return Math.hypot(x - a - w * t, y - b - h * t) - r; }));
export function patches(level, r = Math.random) { // a 100 × 116 field, the same on the left and on the right
  const names = Object.keys(FELT); for (let t = 0; ; t++) {
    const P = [], n = Math.min(4 + Math.floor(level * 0.8), 13); while (P.length < n) { const sh = names[Math.floor(r() * names.length)], w = 34 + r() * 12, y = 20 + r() * 76, col = Math.floor(r() * 6); if (P.length === n - 1 || r() < 0.3) P.push({ id: P.length, sh, x: 50, y, w: w + 4, c: col }); else { const dx = 16 + r() * 15; P.push({ id: P.length, sh, x: 50 - dx, y, w, c: col }, { id: P.length + 1, sh, x: 50 + dx, y, w, c: col }); } }
    let S = P.flatMap(p => FELT[p.sh].b.map(([x, y]) => ({ p: p.id, x: p.x + x * p.w, y: p.y + y * p.w })));
    while (S.length % 3) { const o = S.findIndex(s => S.filter(q => q.p === s.p).length > 1); S.splice(o, 1); } S.forEach((s, i) => { s.id = i; });
    const order = [], left = S.slice(); while (left.length) { const f = left.filter(s => open(s, P, left)); if (!f.length) break; const s = f[Math.floor(r() * f.length)]; order.push(s); left.splice(left.indexOf(s), 1); } if (left.length) continue;
    const K = Math.min(3 + Math.floor(level / 2), 7), queue = []; for (let i = 0; i < order.length / 3; i++) { let c; do c = Math.floor(r() * K); while (c === queue[i - 1] && K > 1); queue.push(c); order.slice(i * 3, i * 3 + 3).forEach(s => { s.c = c; }); }
    for (let i = 0; i < order.length * Math.min(0.9, 0.2 + level * 0.06); i++) { const a = Math.floor(r() * order.length), b = Math.min(order.length - 1, a + 1 + Math.floor(r() * 5)); [order[a].c, order[b].c] = [order[b].c, order[a].c]; }
    const L = { P, S, queue }; for (let i = 0; i < 40; i++) if (playPatches(L, r)) return L; if (t > 60) level = Math.max(1, level - 1);
  }
}
export const open = (s, P, left) => !P.some(p => p.id > s.p && left.some(q => q.p === p.id) && edge(p.sh, (s.x - p.x) / p.w, (s.y - p.y) / p.w) * p.w < 2.5);
export function boxes(queue) { return { boxes: [{ c: queue[0], n: 0 }, queue.length > 1 ? { c: queue[1], n: 0 } : null], q: queue.slice(2), buf: [], cap: BUF, bag: [], full: 0 }; }
export function settle(st) { // full boxes leave, new ones come, waiting buttons (row and bag) hop in
  for (let go = true; go;) { go = false; st.boxes.forEach((b, k) => { if (b && b.n === 3) { st.full++; st.boxes[k] = st.q.length ? { c: st.q.shift(), n: 0 } : null; go = true; } }); for (const W of [st.buf, st.bag]) for (let j = 0; j < W.length; j++) { const b = st.boxes.find(b => b && b.c === W[j] && b.n < 3); if (b) { b.n++; W.splice(j--, 1); go = true; } } }
}
export function take(st, c) { const i = st.boxes.findIndex(b => b && b.c === c); if (i >= 0) st.boxes[i].n++; else { if (st.buf.length >= st.cap) return false; st.buf.push(c); } settle(st); return true; } // false when there is no room
function playPatches({ P, S, queue }, r) { const st = boxes(queue); let left = S.slice(); while (left.length) { const f = left.filter(s => open(s, P, left)), m = f.filter(s => st.boxes.some(b => b?.c === s.c)), s = m.length ? m[Math.floor(r() * m.length)] : f[Math.floor(r() * f.length)]; if (!take(st, s.c)) return false; left = left.filter(q => q !== s); } return true; }

// ---- juices: four layers in a jar, pour the same onto the same ----
export const CAP = 4;
export const canPour = (J, a, b) => { const A = J[a], Z = J[b]; return a !== b && A.length > 0 && Z.length < CAP && (!Z.length || Z.at(-1) === A.at(-1)); };
export function pour(J, a, b) { const n = J.map(j => j.slice()), c = n[a].at(-1); let k = 0; while (n[a].length && n[a].at(-1) === c && n[b].length < CAP) { n[b].push(n[a].pop()); k++; } return { J: n, c, k }; }
export const sorted = J => J.every(j => !j.length || (j.length === CAP && j.every(c => c === j[0])));
export function solveJuice(J, limit = 20000) { // depth first with a memory; null when nothing was found within the limit
  const seen = new Set(), path = []; let n = 0; const key = J => J.map(j => j.join('')).sort().join('|');
  const go = J => { if (sorted(J)) return true; const k = key(J); if (seen.has(k) || n++ > limit) return false; seen.add(k);
    for (let a = 0; a < J.length; a++) { if (!J[a].length || (J[a].length === CAP && J[a].every(c => c === J[a][0]))) continue; let empty = false; for (let b = 0; b < J.length; b++) { if (!canPour(J, a, b)) continue; if (!J[b].length) { if (empty || J[a].every(c => c === J[a][0])) continue; empty = true; } path.push([a, b]); if (go(pour(J, a, b).J)) return true; path.pop(); } } return false; };
  return go(J) ? path : null;
}
export function juices(level, r = Math.random) { const k = Math.min(3 + Math.floor((level + 1) / 2), 10); for (;;) { const a = shuffle(Array.from({ length: k * CAP }, (_, i) => i % k), r), J = Array.from({ length: k }, (_, i) => a.slice(i * CAP, i * CAP + CAP)); J.push([], []); if (J.some(j => j.length && j.every(c => c === j[0]))) continue; if (solveJuice(J)) return J; } }

export function remix(J, r = Math.random) { const keep = j => j.length === CAP && j.every(c => c === j[0]), at = J.map((j, i) => keep(j) ? -1 : i).filter(i => i >= 0), all = at.flatMap(i => J[i]); for (let t = 0; t < 200; t++) { const a = shuffle(all.slice(), r), n = J.map(j => j.slice()); at.forEach((i, k) => { n[i] = a.slice(k * CAP, k * CAP + CAP); }); if (solveJuice(n)) return n; } return null; }

// ---- friend bubbles: round friends fall, two of a kind become the next one ----
export const SIZE = [0.056, 0.075, 0.098, 0.124, 0.153, 0.186, 0.222, 0.262];
export class Jar { // width 1, height h; position based, so piles stay calm
  constructor(h = 1.25) { this.h = h; this.b = []; this.n = 0; this.score = 0; this.over = 0; }
  add(x, t, y = -0.02) { const r = SIZE[t], o = { id: this.n++, t, r, x: Math.max(r, Math.min(1 - r, x)), y, a: 0, age: 0, pop: 0 }; o.px = o.x; o.py = o.y; this.b.push(o); return o; }
  shake(r = Math.random) { for (const o of this.b) { o.px = o.x - (r() - 0.5) * 0.034; o.py = o.y + 0.008 + r() * 0.011; o.age = 0; } this.over = 0; }
  step(dt) {
    const ev = [], N = 6, h = dt / N; for (let s = 0; s < N; s++) {
      for (const o of this.b) { let vx = (o.x - o.px) * 0.996, vy = (o.y - o.py) * 0.998; const m = 0.02; vx = Math.max(-m, Math.min(m, vx)); vy = Math.max(-m, Math.min(m, vy)); o.px = o.x; o.py = o.y; o.x += vx; o.y += vy + 2.6 * h * h; o.age += h; }
      for (let k = 0; k < 4; k++) {
        for (let i = 0; i < this.b.length; i++) for (let j = i + 1; j < this.b.length; j++) { const A = this.b[i], Z = this.b[j], dx = Z.x - A.x, dy = Z.y - A.y, d = Math.hypot(dx, dy) || 1e-6, o = A.r + Z.r - d; if (o <= -0.002) continue; if (A.t === Z.t && !A.dead && !Z.dead) { A.dead = Z.dead = true; ev.push([A, Z]); continue; } if (o <= 0) continue; const ma = A.r * A.r, mz = Z.r * Z.r, q = o / d / (ma + mz); A.x -= dx * q * mz; A.y -= dy * q * mz; Z.x += dx * q * ma; Z.y += dy * q * ma; }
        for (const o of this.b) { if (o.x < o.r) o.x = o.r; if (o.x > 1 - o.r) o.x = 1 - o.r; if (o.y > this.h - o.r) { o.y = this.h - o.r; o.px += (o.x - o.px) * 0.12; } }
      }
      if (ev.length) { for (const [A, Z] of ev) { if (A.done) continue; A.done = Z.done = true; this.b = this.b.filter(o => o !== A && o !== Z); const t = A.t + 1; this.score += (t * (t + 1)) / 2; if (t < SIZE.length) { const o = this.add((A.x + Z.x) / 2, t, (A.y + Z.y) / 2); o.pop = 1; o.age = 1; } else this.score += 60; } }
    }
    for (const o of this.b) { o.a += (o.x - o.px) * N / o.r; o.pop = Math.max(0, o.pop - dt * 4); }
    const high = this.b.some(o => o.age > 1 && o.y - o.r < 0 && Math.hypot(o.x - o.px, o.y - o.py) < 0.002); this.over = high ? this.over + dt : 0; return ev;
  }
}
