// BIRGA — living behaviour (utility AI, as in The Sims' "motives").
// Every few seconds the idle pet scores each thing it could do from its needs, its species'
// personality and the room, then picks one with a weighted random choice (Boltzmann: a pet in
// need is decisive, a content pet is varied). A choice is a short plan of steps: walk, act, wait.
// Any touch interrupts the plan at once; the brain pauses while the player is busy with the pet.

// personality: how much each species likes to play, laze and explore; verb = its own habit
const SPECIES = {
  cat: { verb: 'groom', play: 1.2, lazy: 0.9, curious: 1.2 },
  bunny: { verb: 'hop', play: 1.0, lazy: 0.8, curious: 1.0 },
  panda: { verb: 'roll', play: 0.7, lazy: 1.6, curious: 0.7 },
  puppy: { verb: 'sniff', play: 1.5, lazy: 0.7, curious: 1.3 },
  bear: { verb: 'stretch', play: 0.9, lazy: 1.2, curious: 0.8 },
  fox: { verb: 'pounce', play: 1.3, lazy: 0.8, curious: 1.4 },
  koala: { verb: 'doze', play: 0.6, lazy: 1.8, curious: 0.6 },
  chick: { verb: 'chirp', play: 1.3, lazy: 0.7, curious: 1.1 },
};
// where the pet may walk in each room (scene x)
const BOUNDS = { home: [70, 300], kitchen: [80, 250], bath: [110, 300], bed: [90, 300], garden: [70, 330] };

const VERB = {
  groom: () => [{ act: 'groom' }, { wait: 0.5 }, { act: 'groom' }],
  hop: rx => [{ act: 'hop' }, { walk: rx(), speed: 170 }, { act: 'hop' }],
  roll: () => [{ act: 'stretch' }, { act: 'nap', hold: 4 }, { act: 'stretch' }],
  sniff: rx => [{ walk: rx(), speed: 140 }, { act: 'sniff' }, { walk: rx(), speed: 140 }, { act: 'sniff' }],
  stretch: () => [{ act: 'stretch' }, { act: 'lookAround' }],
  pounce: rx => [{ act: 'sniff' }, { act: 'lookAround' }, { walk: rx(), speed: 260 }, { act: 'jump' }],
  doze: () => [{ act: 'yawn' }, { act: 'nap', hold: 6 }],
  chirp: () => [{ act: 'chirp' }, { wait: 0.3 }, { act: 'chirp' }, { act: 'hop' }],
};

export class Brain {
  // ctx: pet() S() room() canAct() ballIdle() playBall() say(key)
  constructor(ctx) { this.c = ctx; this.q = []; this.cur = null; this.gap = 3; this.cool = 0; this.last = null; this.walking = false; this.log = []; this.epoch = 0; }
  get active() { return !!this.cur || this.q.length > 0; }
  // stop whatever the brain was doing, right now
  interrupt(cool = 4) {
    const p = this.c.pet(); this.epoch++; // epoch: lets delayed follow-ups (fetching the ball) notice they were cancelled
    if (p?.walk?.auto) p.walk = null;
    if (p && this.active) {
      if (p.has('nap')) { p.stop('nap'); p.play('earTwitch'); }
      if (this.walking) p.walk = null;
      if (this.cur?.act && this.cur.hold) p.stop(this.cur.act);
    }
    this.q = []; this.cur = null; this.walking = false; this.cool = Math.max(this.cool, cool);
  }
  update(dt) {
    const p = this.c.pet(); if (!p) return;
    if (!this.c.canAct()) { if (this.active) this.interrupt(1.5); else this.cool = Math.max(this.cool, 1.5); return; }
    if (p.walk && !this.walking) return; // someone else is walking the pet (ball, toilet)
    if (this.cool > 0) { this.cool -= dt; return; }
    if (!this.cur) {
      if (this.q.length) { this.start(this.q.shift()); return; }
      if (p.busy()) return; // let a reaction finish first
      this.gap -= dt; if (this.gap > 0) return;
      this.decide(); this.gap = 1.2 + Math.random() * 2.8; return;
    }
    const s = this.cur; s.t += dt;
    let done;
    if (s.walk != null) done = !p.walk;
    else if (s.act) done = s.hold ? s.t >= s.hold : s.t > 0.05 && !p.has(s.act);
    else if (s.wait) done = s.t >= s.wait;
    else done = true;
    if (s.t > 20) done = true;
    if (done) { if (s.act && s.hold) p.stop(s.act); if (s.walk != null) { this.walking = false; p.walk = null; } this.cur = null; }
  }
  start(s) {
    const p = this.c.pet(); this.cur = s; s.t = 0;
    if (s.walk != null) { if (Math.abs(s.walk - p.x) < 12) { this.cur = null; return; } this.walking = true; p.walkTo(s.walk, null, s.speed || 110); }
    if (s.act) p.play(s.act, s.hold ? { loop: true } : {});
    if (s.fn) s.fn();
  }
  // score every option, then choose
  options() {
    const c = this.c, p = c.pet(), N = c.S().needs, room = c.room(), sp = SPECIES[p.cfg.id] || SPECIES.cat;
    const [x0, x1] = BOUNDS[room] || [80, 320];
    const rx = () => { let x; do { x = x0 + Math.random() * (x1 - x0); } while (Math.abs(x - p.x) < 50 && x1 - x0 > 120); return x; };
    const e = N.energy / 100, h = N.happy / 100, hy = N.hygiene / 100, f = N.hunger / 100;
    return [
      { id: 'idle', s: 0.3, plan: () => [{ wait: 1.5 + Math.random() * 2.5 }] },
      { id: 'wander', s: 0.26 * sp.curious * (0.5 + 0.5 * e), plan: () => [{ walk: rx() }, { wait: 0.5 }, ...(Math.random() < 0.4 ? [{ act: 'lookAround' }] : [])] },
      { id: 'sniff', s: 0.2 * sp.curious + (f < 0.35 ? (0.35 - f) * 2 : 0), plan: () => [{ walk: rx() }, { act: 'sniff' }, ...(Math.random() < 0.5 ? [{ act: 'lookAround' }] : [])] },
      { id: 'look', s: 0.16, plan: () => [{ act: 'lookAround' }] },
      { id: 'groom', s: 0.1 + (1 - hy) * 0.5, plan: () => [{ act: 'groom' }] },
      { id: 'nap', s: Math.pow(1 - e, 2) * 1.4 * sp.lazy + 0.03 * sp.lazy, plan: () => [{ act: 'yawn' }, { act: 'nap', hold: 7 + Math.random() * 8 }, { act: 'stretch' }] },
      { id: 'stretch', s: 0.08 * sp.lazy, plan: () => [{ act: 'stretch' }] },
      { id: 'ball', s: room === 'home' && c.ballIdle() ? 0.3 * sp.play * (0.3 + e) * (h < 0.6 ? 1.5 : 1) : 0, plan: () => [{ fn: () => c.playBall() }] },
      { id: 'verb', s: 0.26 * sp.play, plan: () => VERB[sp.verb](rx) },
      { id: 'attention', s: h < 0.5 ? (0.5 - h) * 2.2 : 0, plan: () => [{ walk: 200 }, { act: 'wave' }, { fn: () => c.say('bored') }] },
    ];
  }
  decide() {
    const opts = this.options(), h = this.c.S().needs.happy / 100;
    for (const o of opts) if (o.id === this.last) o.s *= 0.35; // variety
    const T = 0.12 + (1 - h) * 0.1;
    const w = opts.map(o => (o.s > 0 ? Math.exp(o.s / T) : 0)), sum = w.reduce((a, b) => a + b, 0);
    let r = Math.random() * sum, i = 0; while (i < w.length - 1 && (r -= w[i]) > 0) i++;
    const o = opts[i]; this.last = o.id; this.q = o.plan();
    this.log.push(o.id); if (this.log.length > 50) this.log.shift();
  }
}
