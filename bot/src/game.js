// "Kim tort yedi?" — pure rules, no Telegram here. A game is a plain JSON object, so it survives a restart.
export const V = 3, MIN = 4, MAX = 30, RULES = { bossAfkEndsGame: true, misses: 2, clues: 3, luck: 2 / 3 };
// team; night: has something to do at night; self: may choose oneself ('once'); again: false = never the same person two nights running; once: a single use
export const ROLES = {
  boss: { e: '🦝', team: 'thief', night: 1 }, helper: { e: '🐭', team: 'thief', night: 1 }, cleaner: { e: '🧽', team: 'thief', night: 1 },
  jester: { e: '🤡', team: 'solo' }, glutton: { e: '🐺', team: 'solo', night: 1 },
  guest: { e: '🐰', team: 'guest' }, healer: { e: '🐼', team: 'guest', night: 1, self: 'once', again: false }, detective: { e: '🐶', team: 'guest', night: 1 }, assistant: { e: '🐕', team: 'guest' },
  owl: { e: '🦉', team: 'guest', night: 1, again: false }, sore: { e: '🦔', team: 'guest' }, distractor: { e: '🦊', team: 'guest', night: 1, again: false }, bodyguard: { e: '🐻', team: 'guest', night: 1, again: false },
  host: { e: '👑', team: 'guest' }, lucky: { e: '🍀', team: 'guest' }, sniffer: { e: '🐾', team: 'guest', night: 1 }, squirrel: { e: '🐿', team: 'guest', night: 1, once: true }, elephant: { e: '🐘', team: 'guest', night: 1, once: true },
};
export const SINCE = { boss: 4, guest: 4, healer: 4, detective: 6, helper: 8, jester: 9, owl: 10, sore: 11, distractor: 12, assistant: 14, glutton: 16, cleaner: 18, bodyguard: 20, host: 22, lucky: 24, sniffer: 26, squirrel: 28, elephant: 30 };
export function cast(n) { // how many of each role play when n people are in
  const c = { boss: 1, helper: Math.max(0, Math.floor(n / 4) - 1), guest: 0 }; for (const [r, k] of Object.entries(SINCE)) if (!(r in c) && n >= k) c[r] = 1;
  c.guest = n - Object.values(c).reduce((a, b) => a + b, 0); return c;
}
const pick = (a, r) => a[Math.floor(r() * a.length)];
export const team = p => ROLES[p.role].team, isThief = p => p.role === 'boss' || p.role === 'helper', alive = g => g.players.filter(p => !p.dead), by = (g, id) => g.players.find(p => p.id === id);
const has = (g, role) => alive(g).find(p => p.role === role);

export const create = (id, owner) => ({ v: V, id, by: owner, phase: 'lobby', round: 0, players: [] });
export function join(g, p) { if (by(g, p.id)) return 'already'; if (g.players.length >= MAX) return 'full'; g.players.push({ id: p.id, name: p.name }); return 'joined'; }
export function quit(g, id) { const i = g.players.findIndex(p => p.id === id); if (i < 0 || g.players[i].dead) return false; if (g.phase === 'lobby') g.players.splice(i, 1); else g.players[i].dead = 'left'; return true; }
// lately: {playerId: 1} — a thief in the last game here is less likely to be one again
export function deal(g, r = Math.random, lately = {}) {
  const free = g.players.slice(), list = Object.entries(cast(g.players.length)).flatMap(([role, k]) => Array(k).fill(role));
  for (const role of list) { const w = free.map(p => ((role === 'boss' || role === 'helper') && lately[p.id] ? 0.35 : 1)); let x = r() * w.reduce((a, b) => a + b, 0), i = 0; while (i < free.length - 1 && (x -= w[i]) > 0) i++; free.splice(i, 1)[0].role = role; }
}
// who takes an empty chair: a helper becomes the boss, the assistant the detective. Missed rounds stay with the person.
export function heirs(g, r = Math.random) {
  const out = [], up = (p, role) => { p.was ||= p.role; p.role = role; for (const k of ['last', 'selfed']) delete p[k]; out.push(p); };
  if (!has(g, 'boss')) { const h = alive(g).filter(p => p.role === 'helper'); if (h.length) up(pick(h, r), 'boss'); } if (!has(g, 'detective') && has(g, 'assistant')) up(has(g, 'assistant'), 'detective'); return out;
}
export function night(g, r = Math.random) {
  g.phase = 'night'; g.round++; g.accused = null; g.void = 0; const up = heirs(g, r);
  for (const p of g.players) for (const k of ['act', 'pair', 'vote', 'ok', 'skip', 'on', 'void', 'asked']) delete p[k];
  g.can = alive(g).filter(p => ROLES[p.role].night && (p.role === 'squirrel' ? !p.told : p.role === 'elephant' ? !p.told && g.players.some(q => q.dead && q.did) : p.role === 'sniffer' ? alive(g).length > 2 : true)).map(p => p.id); return up;
}
export function refuse(g, me, to) { // why this person cannot be chosen, or null
  if (me.role === 'elephant') return to.dead && to.did ? null : 'gone'; if (to.dead) return 'gone';
  if (to === me) return ROLES[me.role].self ? (me.selfed ? 'selfed' : null) : 'self'; if (isThief(me) && isThief(to)) return 'friend'; if (ROLES[me.role].again === false && me.last === to.id) return 'again'; return null;
}
export const targets = (g, me) => (me.role === 'squirrel' ? [] : g.players.filter(q => !refuse(g, me, q)));
// a choice in the private chat. to: a player; null: rest on purpose; 'go': the squirrel gathers clues. The last choice counts.
export function act(g, me, to, round = g.round) {
  if (g.phase !== 'night' || round !== g.round) return { k: 'late' }; if (!me) return { k: 'notin' }; if (me.dead) return { k: 'dead' }; if (!g.can.includes(me.id)) return { k: 'sleep' };
  if (to === null) { me.act = 0; delete me.pair; me.on = 1; return { k: 'rest' }; } if (to === undefined || (to === 'go') !== (me.role === 'squirrel')) return { k: 'late' };
  if (to === 'go') { me.act = 'go'; me.on = 1; return { k: 'set' }; } const no = refuse(g, me, to); if (no) return { k: no }; me.on = 1;
  if (me.role === 'sniffer') { const L = me.pair || []; me.pair = L.includes(to.id) ? L.filter(x => x !== to.id) : [...L, to.id].slice(-2); if (me.pair.length === 2) me.act = 'pair'; else delete me.act; return { k: me.act ? 'set' : 'half', t: to }; }
  me.act = to.id; return { k: 'set', t: to };
}
export const nightDone = g => g.can.every(id => by(g, id).dead || by(g, id).act !== undefined);

// The whole night at once, by who was alive when it began: distractor → cleaner and bodyguard → poisons → detective and other clues → protections → night owl
export function dawn(g, r = Math.random) {
  const A = alive(g), P = id => by(g, id), news = [], went = [], tell = (p, k, x = {}) => news.push({ to: p.id, k, ...x }), at = p => (typeof p.act === 'number' && p.act ? P(p.act) : null);
  const goes = p => (p.role === 'sniffer' ? p.act === 'pair' && p.pair.every(id => !P(id).dead) : p.act === 'go' || (at(p) && (p.role === 'elephant' || !at(p).dead)));
  const d = A.find(p => p.role === 'distractor' && goes(p)), blocked = d ? d.act : null, ok = p => goes(p) && p.id !== blocked, one = role => A.find(p => p.role === role && ok(p)), walk = (p, ...to) => { for (const t of to) went.push([p, t]); };
  if (d) walk(d, at(d)); const B = P(blocked); if (B && goes(B)) tell(B, 'blocked');
  const cl = one('cleaner'), bg = one('bodyguard'); for (const p of [cl, bg]) if (p) walk(p, at(p));
  // the thieves' one slice: the boss weighs 2; a tie is broken only by the boss's own choice among the leaders
  const T = A.filter(p => isThief(p) && ok(p)), boss = T.find(p => p.role === 'boss'), W = new Map(); for (const p of T) W.set(p.act, (W.get(p.act) || 0) + (p === boss ? 2 : 1));
  const top = [...W].filter(([, k]) => k === Math.max(...W.values())).map(([id]) => id), hit = top.length === 1 ? P(top[0]) : boss && top.includes(boss.act) ? at(boss) : null;
  const hand = hit && (boss || pick(T.filter(p => p.act === hit.id), r)); if (hand) walk(hand, hit);
  const poison = hit ? [hit] : [], gl = one('glutton'); if (gl) { poison.push(at(gl)); walk(gl, at(gl)); }
  // clues
  const det = one('detective'); if (det) {
    const t = at(det); walk(det, t); let cream = t.role === 'jester' || isThief(t); if (isThief(t)) { if (cl && at(cl) === t) cream = false; else if (t.item === 'napkin' && !t.used) { t.used = 1; cream = false; } }
    for (const p of [det, A.find(p => p.role === 'assistant')]) if (p) tell(p, cream ? 'cream' : 'clean', { t: t.id });
  }
  const sn = one('sniffer'); if (sn) { const [a, b] = sn.pair.map(P); walk(sn, a, b); tell(sn, team(a) === team(b) && team(a) !== 'solo' ? 'same' : 'other', { t: a.id, t2: b.id }); }
  const el = one('elephant'); if (el) { el.told = 1; tell(el, 'recall', { t: el.act, did: at(el).did }); }
  // protections: the bodyguard takes the poison first, then the last target may have medicine, an antidote or luck
  const he = one('healer'); if (he && at(he) !== he) walk(he, at(he)); const eaten = new Set(poison.map(t => (bg && at(bg) === t ? bg : t))), dead = []; g.saved = false;
  for (const t of eaten) {
    if (he && at(he) === t) g.saved = true; else if (t.item === 'antidote' && !t.used) { t.used = 1; g.saved = true; tell(t, 'antidote'); }
    else if (t.role === 'lucky' && !t.tried && (t.tried = 1) && r() < RULES.luck) { g.saved = true; tell(t, 'lucky'); } else dead.push(t);
  }
  const owl = one('owl'); if (owl) { const t = at(owl), seen = [...new Set(went.filter(([p, q]) => q === t && p !== owl).map(([p]) => p))].filter(p => { if (p.item === 'cloak' && !p.used && !dead.includes(owl)) { p.used = 1; return false; } return true; }); tell(owl, 'seen', { t: t.id, who: seen.map(p => p.id).sort((a, b) => a - b) }); }
  for (const t of dead) { t.dead = 'killed'; t.out = g.round; }
  const sq = one('squirrel'); if (sq && !sq.dead) {
    sq.clues = (sq.clues || 0) + 1; if (sq.clues < RULES.clues) tell(sq, 'clue', { n: sq.clues, all: RULES.clues }); else { sq.told = 1; const L = alive(g).filter(p => p !== sq), th = L.filter(isThief), gu = L.filter(p => team(p) === 'guest'); const a = pick(gu, r), b = pick(gu.filter(p => p !== a), r); if (!th.length || !b) tell(sq, 'nolist'); else tell(sq, 'list', { who: [pick(th, r), a, b].map(p => p.id).map(id => [r(), id]).sort((x, y) => x[0] - y[0]).map(x => x[1]) }); }
  }
  for (const p of A) { if (ok(p)) p.did = { role: p.role, to: p.act === 'go' ? [] : p.act === 'pair' ? p.pair.slice() : [p.act] }; if (g.can.includes(p.id) && ROLES[p.role].again === false) p.last = at(p) ? p.act : null; if (p.role === 'healer' && p.act === p.id) p.selfed = 1; }
  g.phase = 'dawn'; return { dead, news: news.filter(x => !P(x.to).dead), blocked };
}
export const skips = g => alive(g).filter(p => p.skip).length, skipNeed = g => Math.floor(alive(g).length / 2) + 1;
const weight = p => (p.role === 'host' ? 2 : 1);
export function vote(g, me, to, round = g.round) { // to = null: abstains on purpose
  if (g.phase !== 'vote' || round !== g.round) return { k: 'late' }; if (!me) return { k: 'notin' }; if (me.dead) return { k: 'dead' }; if (to && to.id === me.id) return { k: 'self' }; if (to?.dead) return { k: 'gone' };
  me.vote = to ? to.id : 0; me.on = 1; return { k: to ? 'voted' : 'nobody', t: to };
}
export const voteDone = g => alive(g).every(p => p.vote !== undefined);
// closes the vote: totals for the card, then the link between a person and a vote is gone (only "was active" stays)
export function count(g) {
  const c = new Map(), A = alive(g), who = []; let none = 0; for (const p of A) { if (p.vote === 0) none++; if (p.vote !== undefined && !g.anon) who.push([p.id, p.vote]); if (p.vote && !by(g, p.vote).dead) c.set(p.vote, (c.get(p.vote) || 0) + weight(p)); }
  for (const p of g.players) delete p.vote; const list = [...c].sort((a, b) => b[1] - a[1] || a[0] - b[0]), top = list.length && list[1]?.[1] !== list[0][1] ? list[0][0] : null; if (top) { g.phase = 'confirm'; g.accused = top; } return { top: top && by(g, top), list, none, who };
}
export function confirm(g, me, yes, round = g.round) { if (g.phase !== 'confirm' || round !== g.round) return { k: 'late' }; if (!me) return { k: 'notin' }; if (me.dead) return { k: 'dead' }; if (me.id === g.accused) return { k: 'you' }; me.ok = yes; me.on = 1; return { k: yes ? 'yes' : 'no' }; }
export const tally = g => { const a = alive(g).filter(p => p.id !== g.accused), sum = v => a.filter(p => p.ok === v).reduce((s, p) => s + weight(p), 0); return { yes: sum(true), no: sum(false), done: a.every(p => p.ok !== undefined) }; };
export function judge(g) {
  const { yes, no } = tally(g), p = by(g, g.accused); g.accused = null; for (const q of g.players) delete q.ok; if (p.dead || yes <= no) return { p, k: 'spared', yes, no };
  p.dead = 'hung'; p.out = g.round; if (p.role === 'jester') p.jest = 1; if (p.role === 'sore' && alive(g).length) { g.phase = 'revenge'; g.sore = p.id; } return { p, k: 'out', yes, no };
}
export function revenge(g, me, to, round = g.round) { // no chain: whoever goes along takes nobody
  if (g.phase !== 'revenge' || round !== g.round || !me || me.id !== g.sore || g.took !== undefined) return { k: 'late' }; if (to?.dead) return { k: 'gone' }; g.took = to ? to.id : 0; if (to) { to.dead = 'revenge'; to.out = g.round; } return { k: to ? 'took' : 'pass', t: to };
}
// The end of a round (a night and its day): who has slept through two in a row leaves. Nobody is blamed when buttons did not arrive.
export function sleepers(g) {
  const warned = [], out = []; delete g.sore; delete g.took;
  for (const p of alive(g)) { if (p.on) p.miss = 0; else if (g.void || p.void) continue; else if ((p.miss = (p.miss || 0) + 1) >= RULES.misses) out.push(p); else warned.push(p); }
  for (const p of out) { p.dead = 'slept'; p.out = g.round; if (p.role === 'boss' && RULES.bossAfkEndsGame) g.bossSlept = 1; } return { out, warned };
}
export function verdict(g) {
  const A = alive(g), n = A.length, glut = A.some(p => p.role === 'glutton'), T = A.filter(isThief).length; if (!n) return 'draw'; if (g.bossSlept) return 'guest'; if (glut) return n <= 2 ? 'glutton' : null; if (!T) return 'guest'; const all = A.filter(p => team(p) === 'thief').length; return all >= n - all ? 'thief' : null;
}
export const won = (p, side) => p.dead !== 'left' && p.dead !== 'slept' && (!!p.jest || (side === 'glutton' ? p.role === 'glutton' && !p.dead : side !== 'draw' && team(p) === side));
