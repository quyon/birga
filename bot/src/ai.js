// Animals who fill the empty seats: enough sense to make a small game fun, and the same players balance the cake.
import * as G from './game.js';
const pick = (a, r) => a[Math.floor(r() * a.length)];
export const PETS = [['🦊', 'Tulki'], ['🐰', 'Quyon'], ['🐼', 'Panda'], ['🐻', 'Ayiq'], ['🐱', 'Mushuk'], ['🐨', 'Koala'], ['🐥', 'Jo‘ja']];
export const fill = (g, to = G.MIN + 1) => { for (const [e, n] of PETS) { if (g.players.length >= to) break; if (!g.players.some(p => p.ai === e)) G.join(g, { id: -1 - PETS.findIndex(q => q[0] === e), name: n, ai: e }); } };
const by = (g, id) => g.players.find(p => p.id === id);

export function nights(g, r = Math.random) {
  for (const p of G.active(g)) {
    if (!p.ai || p.act !== undefined) continue;
    let c = G.active(g).filter(q => q.id !== p.id && !(G.isThief(p) && G.isThief(q)) && q.id !== p.last);
    const un = c.filter(q => !q.clean && p.known?.[q.id] === undefined); if (un.length) c = un;
    if (p.role === 'qoriqchi') { const s = c.filter(q => (g.sus?.[q.id] || 0) > 0); if (s.length && r() < 0.6) c = s; }
    if (c.length) G.act(g, p, pick(c, r));
  }
}
// what the animals say in the morning; every claim moves the others' suspicion
export function talk(g, r = Math.random) {
  const out = []; g.sus ||= {}; const add = (id, v) => { g.sus[id] = (g.sus[id] || 0) + v; };
  for (const p of G.active(g)) {
    if (!p.ai) continue;
    const bad = Object.keys(p.known || {}).map(Number).find(id => p.known[id] && G.suspects(g).some(q => q.id === id));
    if (!G.isThief(p) && bad !== undefined) { if (r() < 0.85) { add(bad, 3); out.push([p, p.role === 'izquvar' ? 'found' : 'guarded', by(g, bad)]); } continue; }
    const h = g.hints?.find(h => h.to === p.id); if (h && r() < 0.8) { const L = h.ab.map(i => by(g, i)); for (const q of L) add(q.id, 2.4 / L.length); out.push([p, 'hint', ...L]); continue; }
    if (G.isThief(p)) { const c = G.suspects(g).filter(q => !G.isThief(q)); if (!c.length) continue; const x = r(), t = pick(c, r), t2 = pick(c, r); if (x < 0.28) { add(t.id, 2.4); out.push([p, 'found', t]); } else if (x < 0.45 && t !== t2) { add(t.id, 1.1); add(t2.id, 1.1); out.push([p, 'hint', t, t2]); } else if (x < 0.7) { add(t.id, 0.5); out.push([p, 'maybe', t]); } continue; }
    if (r() < 0.3) { const c = G.suspects(g).filter(q => q.id !== p.id); if (!c.length) continue; const t = pick(c, r); add(t.id, 0.4); out.push([p, 'maybe', t]); } else if (r() < 0.15) out.push([p, 'joke']);
  }
  return out;
}
export function votes(g, r = Math.random) {
  for (const p of G.active(g)) {
    if (!p.ai || p.vote !== undefined) continue;
    const c = G.suspects(g).filter(q => q.id !== p.id && !(G.isThief(p) && G.isThief(q))); if (!c.length) { G.vote(g, p, null); continue; }
    const score = q => (g.sus?.[q.id] || 0) + (p.known?.[q.id] === true ? 9 : p.known?.[q.id] === false ? -9 : 0) + ((p.hints || []).some(ab => ab.includes(q.id)) ? 1.5 : 0) + r() * 1.6;
    const s = c.map(q => [score(q), q]).sort((a, b) => b[0] - a[0])[0]; G.vote(g, p, s[0] > 0.9 ? s[1] : null);
  }
}
export function confirms(g, r = Math.random) {
  const a = by(g, g.accused);
  for (const p of G.active(g)) {
    if (!p.ai || p.ok !== undefined || p.id === a.id) continue;
    const yes = G.isThief(p) ? (G.isThief(a) ? r() < 0.25 : r() < 0.9) : p.known?.[a.id] !== undefined ? p.known[a.id] : p.vote === a.id ? r() < 0.92 : r() < 0.55;
    G.confirm(g, p, yes);
  }
}
// one whole game of animals, for the balance test
export function simulate(n, r = Math.random) {
  const g = G.create('sim', 0); for (let i = 0; i < n; i++) G.join(g, { id: i + 1, name: 'P' + i, ai: '🐾' }); G.deal(g, r); let over = null, wrong = 0;
  for (let k = 0; k < 60 && !over; k++) {
    G.night(g); nights(g, r); over = G.dawn(g, r).over; if (over) break; talk(g, r); G.toVote(g); votes(g, r);
    if (G.count(g)) { confirms(g, r); const j = G.judge(g); over = j.over; if (j.k === 'innocent') wrong++; }
  }
  return { over, rounds: g.round, wrong, g };
}
