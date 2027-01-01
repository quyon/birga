// BIRGA — sound (Web Audio API). Effects and music are made here; every animal has its own voice in assets/voice/<animal>.mp3.
// VOX says where the cries are in that file, [start, length] in seconds: hap (happy), sad, lol (laugh), syl (one syllable for talking), say: [seconds between syllables, lowest, highest speed]
const VOX = {
  cat: { hap: [[0.12, 0.78], [1.1, 0.61], [1.91, 0.69]], sad: [[2.8, 0.8]], lol: [[3.8, 2.13], [6.13, 2.05]], syl: [2.2, 0.13], say: [0.1, 0.92, 1.3] },
  puppy: { hap: [[0.12, 0.15], [0.47, 0.15], [0.82, 0.16], [1.18, 0.17]], sad: [[1.55, 0.78]], lol: [[2.53, 2.13], [4.86, 2.2]], syl: [0.83, 0.13], say: [0.12, 0.85, 1.15] },
  chick: { hap: [[0.12, 0.16], [0.48, 0.21], [0.89, 0.21], [1.3, 0.24], [1.74, 0.23]], sad: [[2.17, 1.16]], lol: [[3.53, 1.64], [5.37, 1.92]], syl: [0.9, 0.13], say: [0.085, 0.85, 1.2] },
  bunny: { hap: [[0.12, 0.59], [0.91, 0.5], [1.61, 0.45]], sad: [[2.26, 1.03]], lol: [[3.49, 1.9], [5.59, 1.85]], syl: [1.69, 0.13], say: [0.085, 0.95, 1.35] },
  panda: { hap: [[0.12, 0.8], [1.12, 0.8], [2.12, 0.75]], sad: [[3.07, 1.35]], lol: [[4.62, 2.4], [7.22, 1.05]], syl: [1.28, 0.13], say: [0.13, 0.85, 1.15] },
  bear: { hap: [[0.12, 0.72], [1.04, 0.67], [1.91, 0.63]], sad: [[2.74, 1.3]], lol: [[4.24, 2.23], [6.67, 2.08]], syl: [1.14, 0.13], say: [0.15, 0.85, 1.2] },
  fox: { hap: [[0.12, 0.33], [0.65, 0.22]], sad: [[1.07, 1.13]], lol: [[2.4, 1.92], [4.52, 2]], syl: [0.66, 0.13], say: [0.09, 0.75, 1.05] },
  koala: { hap: [[0.12, 0.5], [0.82, 0.55], [1.57, 0.5]], sad: [[2.27, 0.85]], lol: [[3.32, 2], [5.52, 2.26]], syl: [1.82, 0.13], say: [0.155, 0.8, 1.1] },
};
// kind of cry: which recordings, speed, where the pitch goes by the end, how many in a row
const CRY = { meow: ['hap', 1], happy: ['hap', 1.06], love: ['hap', 0.94, 0.96], question: ['hap', 0.94, 1.28], annoyed: ['hap', 0.86, 0.8], laugh: ['lol', 1.03], tickle: ['lol', 1], sad: ['sad', 1], yawn: ['sad', 0.84, 0.8], cry: ['sad', 1.05, 0.94, 2], yum: ['hap', 1, 1.08, 2], sour: ['hap', 1.18, 0.86], spicy: ['hap', 1.24, 1.1, 3], ahh: ['hap', 0.96, 0.84] };
export class Sound {
  constructor() { this.ctx = null; this.sfx = true; this.music = true; this.who = 'cat'; this.loop = null; }
  unlock() { const first = !this.unlocked; this.unlocked = true; this.ensure(); if (first && this.sfx) this.load(this.who); }
  ensure() {
    if (!this.unlocked) return null;
    if (!this.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; this.ctx = new C(); this.master = this.ctx.createGain(); this.master.gain.value = 0.7; this.master.connect(this.ctx.destination); }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  tone(freq, dur, { type = 'sine', vol = 0.2, at = 0, slide = 0, attack = 0.01 } = {}) {
    const c = this.ensure(); if (!c || !this.sfx) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  }
  noise(dur, { vol = 0.2, at = 0, freq = 1200, q = 1, type = 'bandpass', sweep = 0 } = {}) {
    const c = this.ensure(); if (!c || !this.sfx) return;
    const t = c.currentTime + at, n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); if (sweep) f.frequency.exponentialRampToValueAtTime(freq * sweep, t + dur); f.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t);
  }
  // ---- the animal's own voice
  pet(id) { if (VOX[id]) { this.who = id; if (this.sfx) this.load(id); } }
  async load(id) { // the file comes at once, it is opened after the first touch (phones allow no sound before that)
    const B = this.bank ||= {}, b = B[id] ||= {}; if (b.buf) return b.buf;
    try { b.raw ||= fetch(`assets/voice/${id}.mp3?v=2`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }); const raw = await b.raw; if (!this.ctx || b.buf) return b.buf; return await (b.dec ||= new Promise((ok, no) => this.ctx.decodeAudioData(raw.slice(0), ok, no)).then(x => (b.buf = x))); } catch (e) { delete B[id]; console.warn('voice', id, e?.message); return null; }
  }
  clip(buf, [s, d], { at = 0, rate = 1, to = rate, vol = 1, cut = 0, tail = 0.03 } = {}) { // one piece of the recording
    const c = this.ctx, t = c.currentTime + at, n = c.createBufferSource(), g = c.createGain(), len = (d + 0.05) / ((rate + to) / 2); n.buffer = buf; n.playbackRate.setValueAtTime(rate, t); if (to !== rate) n.playbackRate.linearRampToValueAtTime(to, t + len);
    const end = cut ? Math.min(cut, len) : len; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.setValueAtTime(vol, t + Math.max(0.01, end - tail)); g.gain.linearRampToValueAtTime(0.0001, t + end); n.connect(g); g.connect(this.master); n.start(t, Math.max(0, s - 0.005)); n.stop(t + end + 0.02); return len;
  }
  cry(kind = 'meow') {
    if (!this.ensure() || !this.sfx) return; const now = Date.now(); if (now < (this.hush || 0) && kind !== 'tickle') return; const id = this.who || 'cat', buf = this.bank?.[id]?.buf; // one cry at a time
    if (!buf) { this.load(id).then(b => { if (b && Date.now() - now < 700) this.cry(kind); }); return; }
    const V = VOX[id], [set, r, bend = 1, n = 1] = CRY[kind] || CRY.meow, L = V[set] || V.hap, j = 0.96 + Math.random() * 0.08; let at = 0, last = -1;
    if (set === 'lol') { const k = Math.random() < 0.65 ? 0 : 1, c = L[k] || L[0]; at = this.clip(buf, c, { rate: r * (0.98 + Math.random() * 0.04), cut: kind === 'laugh' ? 1.5 : 0, tail: 0.14 }); } // its real laugh; the first take fits the movements best
    else { const many = n > 1 ? n : L[0][1] < 0.25 && kind !== 'question' ? 2 : 1; for (let i = 0; i < many; i++) { let k = Math.floor(Math.random() * L.length); if (k === last) k = (k + 1) % L.length; last = k; const short = many > 1 && set === 'hap' && L[k][1] > 0.4 ? 0.36 : 0, v = this.clip(buf, L[k], { at, rate: r * j, to: r * j * bend, vol: 1 - i * 0.12, cut: short }); at += (short || v) + 0.04; } }
    this.hush = now + Math.min(set === 'lol' ? 2200 : 900, at * 1000 * 0.8);
  }
  // talking: one syllable of the animal's own voice for every few letters; a question goes up at the end
  babble(text) {
    const w = [...String(text).toLowerCase()].filter(c => /[a-zа-яўқғҳё' ]/.test(c)), id = this.who || 'cat', V = VOX[id], [gap, lo, hi] = V.say, n = Math.min(Math.round(2.3 / gap), Math.ceil(w.length / 2.6)), ms = n * gap * 1000; if (!this.ensure() || !this.sfx || !n) return ms;
    const buf = this.bank?.[id]?.buf; if (!buf) { this.load(id); return ms; } this.hush = Date.now() + ms; const ask = /\?\s*$/.test(text);
    for (let i = 0; i < n; i++) { const c = w[Math.floor(i * w.length / n)]; if (c === ' ') continue; const up = ask && i > n - 4 ? 0.1 * (i - n + 4) : 0, r = lo + (hi - lo) * ((c.charCodeAt(0) * 37) % 100) / 100 + up; this.clip(buf, V.syl, { at: i * gap, rate: r, to: r * (/[aeiouаеиоуяўё]/.test(c) ? 1.1 : 0.94), vol: 0.6, cut: gap * 1.15 }); }
    return ms;
  }
  play(name) {
    const r = Math.random();
    switch (name) {
      case 'click': this.tone(880, 0.06, { type: 'triangle', vol: 0.12 }); break;
      case 'tab': this.tone(660, 0.05, { type: 'triangle', vol: 0.1 }); this.tone(990, 0.06, { type: 'triangle', vol: 0.08, at: 0.04 }); break;
      case 'coin': this.tone(1318, 0.08, { type: 'square', vol: 0.07 }); this.tone(1760, 0.18, { type: 'square', vol: 0.07, at: 0.07 }); break;
      case 'buy': [784, 988, 1318].forEach((f, i) => this.tone(f, 0.14, { type: 'triangle', vol: 0.14, at: i * 0.07 })); break;
      case 'error': this.tone(220, 0.18, { type: 'square', vol: 0.08 }); this.tone(180, 0.2, { type: 'square', vol: 0.08, at: 0.12 }); break;
      case 'levelup': [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.22, { type: 'triangle', vol: 0.16, at: i * 0.09 })); break;
      case 'pop': this.tone(500 + r * 500, 0.08, { vol: 0.2, slide: 2.2 }); break;
      case 'chew': for (let i = 0; i < 4; i++) this.noise(0.06, { vol: 0.25, at: i * 0.16, freq: 900 + r * 400, q: 2 }); break;
      case 'gulp': this.tone(260, 0.16, { vol: 0.3, slide: 0.5 }); break;
      case 'drink': for (let i = 0; i < 5; i++) this.tone(380 + Math.random() * 80, 0.09, { vol: 0.16, at: i * 0.18, slide: 1.6 }); break;
            case 'burp': this.tone(140, 0.35, { type: 'sawtooth', vol: 0.12, slide: 0.7 }); break;
      case 'splash': this.noise(0.4, { vol: 0.28, freq: 2500, q: 0.6, sweep: 0.4 }); break;
      case 'water': this.noise(0.25, { vol: 0.08, freq: 3000, q: 0.4 }); break;
      case 'scrub': this.noise(0.12, { vol: 0.12, freq: 1600 + r * 800, q: 3 }); break;
      case 'flush': this.noise(1.4, { vol: 0.3, freq: 800, q: 0.7, sweep: 0.3 }); this.tone(300, 1.2, { vol: 0.05, slide: 0.4 }); break;
      case 'kick': this.tone(140, 0.12, { vol: 0.35, slide: 0.5 }); this.noise(0.05, { vol: 0.2, freq: 3000 }); break;
      case 'bounce': this.tone(220, 0.08, { vol: 0.2, slide: 0.6 }); break;
      case 'jump': this.tone(330, 0.2, { type: 'triangle', vol: 0.12, slide: 2.5 }); break;
      case 'yay': this.cry('happy'); [784, 988, 1175].forEach((f, i) => this.tone(f, 0.12, { type: 'triangle', vol: 0.08, at: 0.25 + i * 0.07 })); break;
      case 'sneeze': this.noise(0.08, { vol: 0.15, freq: 2000 }); this.noise(0.3, { vol: 0.4, at: 0.06, freq: 2600, q: 0.8, sweep: 0.5 }); break;
      case 'purr': for (let i = 0; i < 10; i++) this.tone(55 + (i % 2) * 6, 0.1, { type: 'sawtooth', vol: 0.06, at: i * 0.11 }); break;
      case 'snore': this.noise(0.9, { vol: 0.12, freq: 300, q: 2, sweep: 0.7 }); break;
      case 'spicy': this.cry('spicy'); this.noise(0.5, { vol: 0.12, at: 0.2, freq: 4000, q: 0.5 }); break;
      case 'brr': for (let i = 0; i < 6; i++) this.tone(300 + (i % 2) * 40, 0.05, { type: 'triangle', vol: 0.1, at: i * 0.05 }); break;
      case 'shake': this.noise(0.6, { vol: 0.18, freq: 1800, q: 0.6 }); break;
      case 'lamp': this.tone(1500, 0.03, { type: 'square', vol: 0.08 }); break;
      case 'grow': [523, 784, 1046].forEach((f, i) => this.tone(f, 0.18, { vol: 0.1, at: i * 0.08 })); break;
      case 'meow': case 'happy': case 'sad': case 'love': case 'annoyed': case 'laugh': case 'question': case 'cry': case 'yum': case 'yawn': case 'sour': case 'ahh': case 'tickle': this.cry(name); break;
      case 'gift': [659, 880, 1046, 1318, 1760].forEach((f, i) => this.tone(f, 0.15, { type: 'triangle', vol: 0.12, at: i * 0.06 })); break;
    }
  }
  // simple generated music loops
  startMusic(kind = 'dance') {
    this.stopMusic(); const c = this.ensure(); if (!c || !this.music) return;
    const bpm = kind === 'dance' ? 124 : 72, beat = 60 / bpm;
    const scale = kind === 'dance' ? [523, 587, 659, 784, 880, 1046] : [392, 440, 523, 587, 659, 784];
    let step = 0; const next = () => {
      const t0 = c.currentTime;
      for (let i = 0; i < 8; i++) {
        const at = i * beat / 2;
        if (kind === 'dance') { if (i % 2 === 0) this.tone(110, 0.14, { vol: 0.22, at, slide: 0.5 }); if (i % 4 === 2) this.noise(0.08, { vol: 0.08, at, freq: 6000, type: 'highpass' }); }
        const n = scale[(step * 3 + [0, 2, 4, 2, 5, 3, 1, 3][i]) % scale.length] * (kind === 'dance' ? 1 : 0.5);
        if (kind === 'dance' || i % 2 === 0) this.tone(n, beat * (kind === 'dance' ? 0.45 : 0.9), { type: kind === 'dance' ? 'square' : 'sine', vol: kind === 'dance' ? 0.04 : 0.08, at });
      }
      step++; void t0;
    };
    next(); this.loop = setInterval(next, beat * 4 * 1000);
  }
  stopMusic() { if (this.loop) clearInterval(this.loop); this.loop = null; }
}
