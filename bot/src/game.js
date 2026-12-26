// "Tortni kim yedi?" — pure rules, no Telegram here. A game is a plain JSON object, so it survives a restart.
export const MIN = 5, MAX = 20;
export const thieves = n => (n <= 6 ? 1 : n <= 13 ? 2 : 3);
// slices by number of players, balanced with test/balance.mjs
export const CAKE = { 5: 3, 6: 3, 7: 4, 8: 5, 9: 6, 10: 6, 11: 6, 12: 7, 13: 7, 14: 9, 15: 9, 16: 9, 17: 9, 18: 9, 19: 9, 20: 9 };
export const cake = n => CAKE[n];
export const HINT = n => (n <= 6 ? 2 : 3), HINTS = n => (n < 10 ? 1 : n < 16 ? 2 : 3); // names in a hint; guests who get one each night
const pick = (a, r) => a[Math.floor(r() * a.length)];
export const isThief = p => p.role === 'ogri';
export const active = g => g.players.filter(p => !p.left && !p.caught); // may act and vote
export const loose = g => active(g).filter(isThief); // thieves still eating
export const suspects = g => active(g).filter(p => !p.clean); // may be accused

export function create(id, by) { return { id, by, phase: 'lobby', round: 0, players: [], slices: 0, total: 0, log: { wrong: {} } }; }
export function join(g, p) { if (g.players.some(q => q.id === p.id)) return 'already'; if (g.players.length >= MAX) return 'full'; g.players.push({ id: p.id, name: p.name, ...(p.ai ? { ai: p.ai } : {}) }); return 'ok'; }
export function quit(g, id) {
  const i = g.players.findIndex(p => p.id === id); if (i < 0) return false;
  if (g.phase === 'lobby') g.players.splice(i, 1); else g.players[i].left = true;
  return true;
}
// lately: {playerId: true} — was a thief in the previous game here, so less likely now
export function deal(g, r = Math.random, lately = {}) {
  const n = g.players.length, free = g.players.slice(); g.total = g.slices = cake(n);
  for (const p of g.players) p.role = 'mehmon';
  for (let k = thieves(n); k > 0; k--) {
    const w = free.map(p => (lately[p.id] ? 0.35 : 1)); let x = r() * w.reduce((a, b) => a + b, 0), i = 0;
    while (i < free.length - 1 && (x -= w[i]) > 0) i++;
    free.splice(i, 1)[0].role = 'ogri';
  }
  for (const role of ['izquvar', 'qoriqchi']) free.splice(Math.floor(r() * free.length), 1)[0].role = role;
}
export function night(g) { g.phase = 'night'; g.round++; g.hints = []; for (const p of g.players) { delete p.act; delete p.vote; delete p.ok; delete p.skip; } }

// a name pressed at night -> what the presser is told: {k, t}
export function act(g, me, to) {
  if (g.phase !== 'night') return { k: 'late' };
  if (!me || me.left) return { k: 'notin' }; if (me.caught) return { k: 'caught' };
  if (me.id === to.id) return { k: 'self' }; if (to.left || to.caught) return { k: 'gone' };
  if (me.role === 'izquvar') {
    if (me.act !== undefined) return { k: 'checked' };
    me.act = to.id; (me.known ||= {})[to.id] = isThief(to); return { k: isThief(to) ? 'dirty' : 'washed', t: to };
  }
  if (me.role === 'qoriqchi') { if (me.last === to.id) return { k: 'again' }; me.act = to.id; return { k: 'guard', t: to }; }
  if (isThief(me)) { if (isThief(to)) return { k: 'friend' }; me.act = to.id; return { k: 'frame', t: to }; }
  me.act = to.id; return { k: 'guess', t: to };
}
export const nightDone = g => active(g).every(p => p.act !== undefined);

export function dawn(g, r = Math.random) {
  const by = id => g.players.find(p => p.id === id), L = loose(g), G = active(g).find(p => p.role === 'qoriqchi'), T = G && G.act !== undefined && by(G.act);
  const saved = !!(T && isThief(T) && !T.caught && !T.left && L.length); if (G) { G.last = G.act; if (saved) (G.known ||= {})[T.id] = true; }
  if (L.length && !saved) g.slices--;
  for (const p of active(g)) if (p.role === 'mehmon' && p.act !== undefined && isThief(by(p.act))) p.hits = (p.hits || 0) + 1;
  // from the second night some guests learn two or three names: one is a thief, another is the one that thief wanted there
  const guests = active(g).filter(p => p.role === 'mehmon');
  if (g.round > 1 && guests.length && L.length) {
    for (let k = Math.min(HINTS(g.players.length), guests.length); k > 0; k--) {
      const to = guests.splice(Math.floor(r() * guests.length), 1)[0], th = pick(L, r), ok = p => p && !isThief(p) && !p.left && !p.caught && !p.clean && p.id !== to.id;
      const by = id => g.players.find(p => p.id === id), names = [th.id]; if (ok(by(th.act))) names.push(th.act);
      while (names.length < HINT(g.players.length)) { const d = pick(g.players.filter(p => ok(p) && !names.includes(p.id)), r); if (!d) break; names.push(d.id); }
      if (names.length < 2) continue; names.sort(() => r() - 0.5); g.hints.push({ to: to.id, ab: names }); (to.hints ||= []).push(names);
    }
  }
  g.phase = 'day'; idle(g, 'act'); return { saved, over: verdict(g) };
}
function idle(g, k) { for (const p of active(g)) { if (p.ai) continue; if (p[k] === undefined) { p.miss = (p.miss || 0) + 1; if (p.miss >= 4) { p.left = true; p.slept = true; } } else p.miss = 0; } }
export const skips = g => active(g).filter(p => p.skip).length, skipNeed = g => Math.floor(active(g).filter(p => !p.ai).length / 2) + 1;
export function toVote(g) { g.phase = 'vote'; }
export function vote(g, me, to) { // to = null: nobody
  if (g.phase !== 'vote') return { k: 'late' }; if (!me || me.left) return { k: 'notin' }; if (me.caught) return { k: 'caught' };
  if (to && to.id === me.id) return { k: 'self' }; if (to && (to.left || to.caught || to.clean)) return { k: 'gone' };
  me.vote = to ? to.id : 0; return { k: to ? 'voted' : 'nobody', t: to };
}
export const voteDone = g => active(g).every(p => p.vote !== undefined);
export function count(g) {
  idle(g, 'vote'); const c = new Map(); for (const p of active(g)) if (p.vote) c.set(p.vote, (c.get(p.vote) || 0) + 1);
  const s = [...c].filter(([id]) => suspects(g).some(p => p.id === id)).sort((a, b) => b[1] - a[1]), none = active(g).filter(p => p.vote === 0).length;
  if (!s.length || (s[1] && s[1][1] === s[0][1]) || none >= s[0][1]) return null;
  g.phase = 'confirm'; g.accused = s[0][0]; return g.players.find(p => p.id === g.accused);
}
export function confirm(g, me, yes) {
  if (g.phase !== 'confirm') return { k: 'late' }; if (!me || me.left) return { k: 'notin' }; if (me.caught) return { k: 'caught' };
  if (me.id === g.accused) return { k: 'you' }; me.ok = yes; return { k: yes ? 'yes' : 'no' };
}
export const tally = g => { const a = active(g).filter(p => p.id !== g.accused); return { yes: a.filter(p => p.ok === true).length, no: a.filter(p => p.ok === false).length, all: a.length }; };
export function judge(g) {
  const { yes, no } = tally(g), p = g.players.find(q => q.id === g.accused); g.accused = null;
  if (p.left || yes <= no) return { p, k: 'spared', over: verdict(g) };
  if (isThief(p)) { p.caught = true; return { p, k: 'caught', over: verdict(g) }; }
  p.clean = true; g.slices = Math.max(0, g.slices - 1); g.log.wrong[p.id] = 1; return { p, k: 'innocent', over: verdict(g) };
}
export function verdict(g) { return !loose(g).length ? 'mehmon' : g.slices <= 0 ? 'ogri' : active(g).length <= 2 ? 'ogri' : null; }
export const won = (p, side) => !p.left && (side === 'ogri') === isThief(p);
