// BIRGA — rules and level makers of the puzzles, without any drawing. Every level is built backwards or solved
// by the machine first, so there is always a way to win. Tested by tools/leveltest.mjs.
export const rng = seed => { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];

// ---- lambs: each one runs straight ahead and off the meadow when nobody stands in its way ----
export function lambs(level, r = Math.random) {
  const cols = Math.min(5 + Math.floor(level / 3), 8), rows = cols + 2, want = Math.min(5 + level * 2, Math.floor(cols * rows * 0.36)), g = {}, list = [];
  for (let k = 0; k < 4000 && list.length < want; k++) { // the newest can always leave first
    const d = Math.floor(r() * 4), x = Math.floor(r() * cols), y = Math.floor(r() * rows), [dx, dy] = DIR[d], tx = x - dx, ty = y - dy;
    if (tx < 0 || ty < 0 || tx >= cols || ty >= rows || g[x + ',' + y] || g[tx + ',' + ty]) continue; const s = { x, y, d, tx, ty };
    if (ahead(s, list) || (k < 2500 && list.length > 3 && !list.some(o => ahead(o, [s])))) continue; g[x + ',' + y] = g[tx + ',' + ty] = 1; list.push(s);
  }
  return { cols, rows, list };
}
export function ahead(s, list, cols = 20) { const [dx, dy] = DIR[s.d]; for (let i = 1; i < cols; i++) { const x = s.x + dx * i, y = s.y + dy * i, o = list.find(o => o !== s && ((o.x === x && o.y === y) || (o.tx === x && o.ty === y))); if (o) return { o, n: i - 1 }; } return null; }

// ---- blocks on 8×8: the three pieces dealt always fit in some order ----
const B = s => s.split('/').flatMap((l, y) => [...l].map((c, x) => c === '#' ? [x, y] : null).filter(Boolean));
export const SHAPES = ['#', '##', '#/#', '###', '#/#/#', '####', '#/#/#/#', '#####', '#/#/#/#/#', '##/##', '###/###', '##/##/##', '###/###/###', '#./##', '.#/##', '##/#.', '##/.#', '#../###', '..#/###', '###/#..', '###/..#', '##/#./#.', '##/.#/.#', '#./#./##', '.#/.#/##', '.#./###', '###/.#.', '#./##/#.', '.#/##/.#', '##./.##', '.##/##.', '#../#../###', '###/..#/..#'].map(B);
export const fits = (b, s, x, y) => s.every(([a, c]) => x + a >= 0 && x + a < 8 && y + c >= 0 && y + c < 8 && !b[(y + c) * 8 + x + a]);
export const anyFit = (b, s) => { for (let i = 0; i < 64; i++) if (fits(b, s, i % 8, i >> 3)) return true; return false; };
export function drop(b, s, x, y, v = 1) { const n = b.slice(); for (const [a, c] of s) n[(y + c) * 8 + x + a] = v; const rows = [], cols = []; for (let i = 0; i < 8; i++) { let R = true, C = true; for (let j = 0; j < 8; j++) { if (!n[i * 8 + j]) R = false; if (!n[j * 8 + i]) C = false; } if (R) rows.push(i); if (C) cols.push(i); } for (const i of rows) for (let j = 0; j < 8; j++) n[i * 8 + j] = 0; for (const i of cols) for (let j = 0; j < 8; j++) n[j * 8 + i] = 0; return { b: n, rows, cols }; }
function seq(b, L, r) { if (!L.length) return true; for (let i = 0; i < L.length; i++) { const at = shuffle([...Array(64).keys()].filter(k => fits(b, L[i], k % 8, k >> 3)), r).slice(0, 7); for (const k of at) if (seq(drop(b, L[i], k % 8, k >> 3).b, L.filter((_, j) => j !== i), r)) return true; } return false; }
export function deal(b, r = Math.random) { for (let t = 0; t < 80; t++) { const L = [0, 0, 0].map(() => SHAPES[Math.floor(r() * (t > 50 ? 6 : SHAPES.length))]); if (seq(b, L, r)) return L; } return [SHAPES[0], SHAPES[0], SHAPES[0]]; }

// ---- triple tiles: kinds are given out while taking the pile apart, so taking it apart works ----
export function tiles(level, r = Math.random) {
  const n = Math.min(5 + level * 2, 28) * 3, kinds = Math.min(4 + Math.floor(level * 0.8), 14), cols = level < 4 ? 5 : 6, rows = level < 4 ? 5 : 7, list = []; let z = 0;
  while (list.length < n) { const o = (z % 2) / 2, c = cols - (z % 2), w = rows - (z % 2), at = shuffle([...Array(c * w).keys()], r).slice(0, Math.min(n - list.length, Math.ceil(c * w * Math.max(0.35, 0.86 - z * 0.13)))); for (const k of at) list.push({ x: k % c + o, y: Math.floor(k / c) + o, z, id: list.length }); z++; }
  let left = list.slice(); const pool = []; for (let i = 0; i < n / 3; i++) pool.push(i % kinds); shuffle(pool, r);
  for (const k of pool) for (let i = 0; i < 3; i++) { const f = left.filter(t => free(t, left)), t = f[Math.floor(r() * f.length)]; t.k = k; left = left.filter(o => o !== t); }
  return { cols, rows, list };
}
export const free = (t, left) => !left.some(o => o.z > t.z && Math.abs(o.x - t.x) < 1 && Math.abs(o.y - t.y) < 1);

// ---- buttons on patches: a patch falls when all its buttons are off ----
export const BUF = 5;
export function patches(level, r = Math.random) {
  for (let t = 0; ; t++) {
    const P = [], n = Math.min(4 + Math.floor(level * 0.9), 13); // a 100 × 116 field
    for (let i = 0; i < n; i++) { const w = 30 + r() * 26, h = 22 + r() * 26; P.push({ id: i, x: 3 + r() * (94 - w), y: 3 + r() * (110 - h), w, h, c: i }); }
    let S = P.flatMap(p => { const m = 9, a = [[p.x + m, p.y + m], [p.x + p.w - m, p.y + p.h - m], [p.x + p.w - m, p.y + m], [p.x + m, p.y + p.h - m]]; return a.slice(0, r() < 0.45 ? 2 : r() < 0.6 ? 3 : 4).map(([x, y]) => ({ p: p.id, x, y })); });
    while (S.length % 3) { const o = S.findIndex(s => S.filter(q => q.p === s.p).length > 1); S.splice(o, 1); } S.forEach((s, i) => { s.id = i; });
    const order = [], left = S.slice(); while (left.length) { const f = left.filter(s => open(s, P, left)); if (!f.length) break; const s = f[Math.floor(r() * f.length)]; order.push(s); left.splice(left.indexOf(s), 1); } if (left.length) continue;
    const K = Math.min(3 + Math.floor(level / 2), 7), queue = []; for (let i = 0; i < order.length / 3; i++) { let c; do c = Math.floor(r() * K); while (c === queue[i - 1] && K > 1); queue.push(c); order.slice(i * 3, i * 3 + 3).forEach(s => { s.c = c; }); }
    for (let i = 0; i < order.length * Math.min(0.9, 0.2 + level * 0.06); i++) { const a = Math.floor(r() * order.length), b = Math.min(order.length - 1, a + 1 + Math.floor(r() * 5)); [order[a].c, order[b].c] = [order[b].c, order[a].c]; }
    const L = { P, S, queue }; for (let i = 0; i < 40; i++) if (playPatches(L, r)) return L; if (t > 60) level = Math.max(1, level - 1);
  }
}
export const open = (s, P, left) => !P.some(p => p.id > s.p && left.some(q => q.p === p.id) && s.x > p.x - 3 && s.x < p.x + p.w + 3 && s.y > p.y - 3 && s.y < p.y + p.h + 3);
export function boxes(queue) { return { boxes: [{ c: queue[0], n: 0 }, queue.length > 1 ? { c: queue[1], n: 0 } : null], q: queue.slice(2), buf: [] }; }
export function take(st, c) { // puts one button away; false when there is no room. moves lists what went where
  const i = st.boxes.findIndex(b => b && b.c === c); if (i >= 0) st.boxes[i].n++; else { if (st.buf.length >= BUF) return false; st.buf.push(c); }
  for (let go = true; go;) { go = false; st.boxes.forEach((b, k) => { if (b && b.n === 3) { st.boxes[k] = st.q.length ? { c: st.q.shift(), n: 0 } : null; go = true; } }); for (let j = 0; j < st.buf.length; j++) { const b = st.boxes.find(b => b && b.c === st.buf[j] && b.n < 3); if (b) { b.n++; st.buf.splice(j--, 1); go = true; } } }
  return true;
}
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

// ---- friend bubbles: round friends fall, two of a kind become the next one ----
export const SIZE = [0.056, 0.075, 0.098, 0.124, 0.153, 0.186, 0.222, 0.262];
export class Jar { // width 1, height h; position based, so piles stay calm
  constructor(h = 1.25) { this.h = h; this.b = []; this.n = 0; this.score = 0; this.over = 0; }
  add(x, t, y = -0.02) { const r = SIZE[t], o = { id: this.n++, t, r, x: Math.max(r, Math.min(1 - r, x)), y, a: 0, age: 0, pop: 0 }; o.px = o.x; o.py = o.y; this.b.push(o); return o; }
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
