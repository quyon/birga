// "Tortni kim yedi?" — pure rules, no Telegram here. A game is a plain JSON object, so it survives a restart.
export const V = 2, MIN = 4, MAX = 20;
export const thieves = n => Math.max(1, Math.floor(n / 4));
export const cake = n => Math.ceil(n / 2) + 1; // one slice a night: the game cannot go on for ever
export const roles = n => [...Array(thieves(n)).fill('ogri'), 'izquvar', ...(n >= 5 ? ['qoriqchi'] : []), ...(n >= 7 ? ['uyqusiz'] : [])];
const pick = (a, r) => a[Math.floor(r() * a.length)];
export const isThief = p => p.role === 'ogri', alive = g => g.players.filter(p => !p.dead), by = (g, id) => g.players.find(p => p.id === id);
export const actors = g => alive(g).filter(p => p.role !== 'mehmon');

export const create = (id, owner) => ({ v: V, id, by: owner, phase: 'lobby', round: 0, players: [], slices: 0, total: 0 });
export function join(g, p) { if (by(g, p.id)) return 'already'; if (g.players.length >= MAX) return 'full'; g.players.push({ id: p.id, name: p.name }); return 'ok'; }
export function quit(g, id) { const i = g.players.findIndex(p => p.id === id); if (i < 0 || g.players[i].dead) return false; if (g.phase === 'lobby') g.players.splice(i, 1); else g.players[i].dead = 'left'; return true; }
// lately: {playerId: 1} — a thief in the last game here is less likely to be one again
export function deal(g, r = Math.random, lately = {}) {
  const n = g.players.length, free = g.players.slice(); g.total = g.slices = cake(n); for (const p of g.players) p.role = 'mehmon';
  for (const role of roles(n)) { const w = free.map(p => (role === 'ogri' && lately[p.id] ? 0.35 : 1)); let x = r() * w.reduce((a, b) => a + b, 0), i = 0; while (i < free.length - 1 && (x -= w[i]) > 0) i++; free.splice(i, 1)[0].role = role; }
}
export function night(g) { g.phase = 'night'; g.round++; g.told = {}; for (const p of g.players) { delete p.act; delete p.vote; delete p.ok; delete p.skip; } }

// a choice made at night in the private chat; to = null: do nothing
export function act(g, me, to) {
  if (g.phase !== 'night') return { k: 'late' }; if (!me) return { k: 'notin' }; if (me.dead) return { k: 'dead' }; if (me.role === 'mehmon') return { k: 'sleep' };
  if (me.role === 'izquvar' && me.act !== undefined) return { k: 'checked' };
  if (!to) { me.act = 0; return { k: 'rest' }; } if (to.dead) return { k: 'gone' };
  if (me.role === 'qoriqchi') { if (to.id === me.id && me.selfed && me.act !== me.id) return { k: 'selfed' }; if (to.id !== me.id && me.last === to.id) return { k: 'again' }; me.act = to.id; return { k: 'guard', t: to }; }
  if (to.id === me.id) return { k: 'self' };
  if (isThief(me)) { if (isThief(to)) return { k: 'friend' }; me.act = to.id; return { k: 'kill', t: to }; }
  me.act = to.id; if (me.role === 'izquvar') return { k: isThief(to) ? 'dirty' : 'washed', t: to }; return { k: 'watch', t: to };
}
export const nightDone = g => actors(g).every(p => p.act !== undefined);

export function dawn(g, r = Math.random) {
  const A = alive(g), T = A.filter(isThief), c = new Map(); for (const p of T) if (p.act) c.set(p.act, (c.get(p.act) || 0) + 1);
  const max = Math.max(0, ...c.values()), target = max ? by(g, pick([...c].filter(([, k]) => k === max).map(([id]) => id), r)) : null, hand = target && pick(T.filter(p => p.act === target.id), r);
  const guard = A.find(p => p.role === 'qoriqchi'), saved = !!(target && guard?.act === target.id); if (guard) { guard.last = guard.act || null; if (guard.act === guard.id) guard.selfed = true; }
  const seen = A.filter(p => p.role === 'uyqusiz' && p.act).map(p => ({ to: p.id, at: p.act, who: A.filter(q => q !== p && (isThief(q) ? q === hand : q.act !== q.id) && q.act === p.act).map(q => q.id) }));
  if (target && !saved) target.dead = 'killed'; if (!saved) g.slices--;
  const slept = []; for (const p of A) { if (p.role === 'mehmon' || p.dead) continue; if (p.act === undefined) { p.miss = (p.miss || 0) + 1; if (p.miss >= 2) { p.dead = 'slept'; slept.push(p.id); } } else p.miss = 0; }
  g.phase = 'day'; g.victim = target && !saved ? target.id : null; g.saved = saved; g.slept = slept; return { seen };
}
export const skips = g => alive(g).filter(p => p.skip).length, skipNeed = g => Math.floor(alive(g).length / 2) + 1;
export function vote(g, me, to) { // to = null: nobody
  if (g.phase !== 'vote') return { k: 'late' }; if (!me) return { k: 'notin' }; if (me.dead) return { k: 'dead' }; if (to && to.id === me.id) return { k: 'self' }; if (to?.dead) return { k: 'gone' };
  me.vote = to ? to.id : 0; return { k: to ? 'voted' : 'nobody', t: to };
}
export const voteDone = g => alive(g).every(p => p.vote !== undefined);
export function count(g) {
  const c = new Map(), A = alive(g); for (const p of A) if (p.vote) c.set(p.vote, (c.get(p.vote) || 0) + 1); const s = [...c].filter(([id]) => !by(g, id).dead).sort((a, b) => b[1] - a[1]), none = A.filter(p => p.vote === 0).length;
  if (!s.length || s[1]?.[1] === s[0][1] || none >= s[0][1]) return null; g.phase = 'confirm'; g.accused = s[0][0]; return by(g, g.accused);
}
export function confirm(g, me, yes) { if (g.phase !== 'confirm') return { k: 'late' }; if (!me) return { k: 'notin' }; if (me.dead) return { k: 'dead' }; if (me.id === g.accused) return { k: 'you' }; me.ok = yes; return { k: yes ? 'yes' : 'no' }; }
export const tally = g => { const a = alive(g).filter(p => p.id !== g.accused); return { yes: a.filter(p => p.ok === true).length, no: a.filter(p => p.ok === false).length, all: a.length }; };
export function judge(g) { const { yes, no } = tally(g), p = by(g, g.accused); g.accused = null; if (p.dead || yes <= no) return { p, k: 'spared' }; p.dead = 'hung'; return { p, k: isThief(p) ? 'caught' : 'innocent' }; }
export function verdict(g) { const T = alive(g).filter(isThief).length, O = alive(g).length - T; return !T ? 'mehmon' : T >= O || g.slices <= 0 ? 'ogri' : null; }
export const won = (p, side) => p.dead !== 'left' && p.dead !== 'slept' && (side === 'ogri') === isThief(p);
