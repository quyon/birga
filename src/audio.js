// BIRGA — synthesized sound (Web Audio API). No external audio files.
export class Sound {
  constructor() { this.ctx = null; this.sfx = true; this.music = true; this.voice = 1; this.loop = null; }
  unlock() { this.unlocked = true; this.ensure(); }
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
  // made-up pet speech: one short syllable for every few letters
  babble(text, voice = 1) {
    const w = [...String(text).toLowerCase()].filter(c => /[a-zа-яўқғҳё' ]/.test(c)), n = Math.min(26, Math.ceil(w.length / 2.6));
    for (let i = 0; i < n; i++) { const c = w[Math.floor(i * w.length / n)]; if (c === ' ') continue; const f = (330 + (c.charCodeAt(0) * 37) % 260) * voice; this.tone(f, 0.075, { type: 'triangle', vol: 0.13, at: i * 0.085, slide: /[aeiouаеиоуя]/.test(c) ? 1.25 : 0.85 }); }
    return n * 85;
  }
  // cute animal voice: formant-ish chirp with random variation
  meow(pitch = 1, kind = 'meow') {
    const c = this.ensure(); if (!c || !this.sfx) return;
    const p = pitch * this.voice * (0.92 + Math.random() * 0.16);
    const t = c.currentTime, o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(), f2 = c.createBiquadFilter();
    o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 6; f2.type = 'bandpass'; f2.Q.value = 8;
    const shapes = {
      meow: [[520, 0], [760, 0.12], [480, 0.38]], happy: [[600, 0], [900, 0.1], [700, 0.22]], sad: [[520, 0], [420, 0.25], [330, 0.55]],
      question: [[480, 0], [520, 0.15], [820, 0.32]], love: [[500, 0], [680, 0.2], [560, 0.45]], annoyed: [[380, 0], [300, 0.18]], laugh: [[700, 0], [520, 0.07], [720, 0.14], [520, 0.21], [720, 0.28], [500, 0.36]],
    };
    const pts = shapes[kind] || shapes.meow; const end = pts[pts.length - 1][1] + 0.12;
    pts.forEach(([fr, at]) => { o.frequency.linearRampToValueAtTime(fr * p * 0.5, t + at); f.frequency.linearRampToValueAtTime(fr * p * 1.6, t + at); f2.frequency.linearRampToValueAtTime(fr * p * 3.2, t + at); });
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.04); g.gain.setValueAtTime(0.3, t + end - 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + end);
    o.connect(f); o.connect(f2); f.connect(g); f2.connect(g); g.connect(this.master); o.start(t); o.stop(t + end + 0.05);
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
      case 'ahh': this.meow(1.1, 'happy'); break;
      case 'burp': this.tone(140, 0.35, { type: 'sawtooth', vol: 0.12, slide: 0.7 }); break;
      case 'splash': this.noise(0.4, { vol: 0.28, freq: 2500, q: 0.6, sweep: 0.4 }); break;
      case 'water': this.noise(0.25, { vol: 0.08, freq: 3000, q: 0.4 }); break;
      case 'scrub': this.noise(0.12, { vol: 0.12, freq: 1600 + r * 800, q: 3 }); break;
      case 'flush': this.noise(1.4, { vol: 0.3, freq: 800, q: 0.7, sweep: 0.3 }); this.tone(300, 1.2, { vol: 0.05, slide: 0.4 }); break;
      case 'kick': this.tone(140, 0.12, { vol: 0.35, slide: 0.5 }); this.noise(0.05, { vol: 0.2, freq: 3000 }); break;
      case 'bounce': this.tone(220, 0.08, { vol: 0.2, slide: 0.6 }); break;
      case 'jump': this.tone(330, 0.2, { type: 'triangle', vol: 0.12, slide: 2.5 }); break;
      case 'yay': this.meow(1.2, 'happy'); [784, 988, 1175].forEach((f, i) => this.tone(f, 0.12, { type: 'triangle', vol: 0.08, at: 0.25 + i * 0.07 })); break;
      case 'sneeze': this.noise(0.08, { vol: 0.15, freq: 2000 }); this.noise(0.3, { vol: 0.4, at: 0.06, freq: 2600, q: 0.8, sweep: 0.5 }); break;
      case 'purr': for (let i = 0; i < 10; i++) this.tone(55 + (i % 2) * 6, 0.1, { type: 'sawtooth', vol: 0.06, at: i * 0.11 }); break;
      case 'snore': this.noise(0.9, { vol: 0.12, freq: 300, q: 2, sweep: 0.7 }); break;
      case 'yawn': this.meow(0.7, 'sad'); break;
      case 'sour': this.meow(1.3, 'annoyed'); break;
      case 'spicy': this.meow(1.4, 'laugh'); this.noise(0.5, { vol: 0.12, at: 0.2, freq: 4000, q: 0.5 }); break;
      case 'brr': for (let i = 0; i < 6; i++) this.tone(300 + (i % 2) * 40, 0.05, { type: 'triangle', vol: 0.1, at: i * 0.05 }); break;
      case 'shake': this.noise(0.6, { vol: 0.18, freq: 1800, q: 0.6 }); break;
      case 'lamp': this.tone(1500, 0.03, { type: 'square', vol: 0.08 }); break;
      case 'grow': [523, 784, 1046].forEach((f, i) => this.tone(f, 0.18, { vol: 0.1, at: i * 0.08 })); break;
      case 'meow': case 'happy': case 'sad': case 'love': case 'annoyed': case 'laugh': case 'question': this.meow(1, name === 'meow' ? 'meow' : name); break;
      case 'cry': this.meow(0.9, 'sad'); this.meow(0.85, 'sad'); break;
      case 'yum': this.meow(1.15, 'love'); break;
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
