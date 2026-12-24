// BIRGA — voice notes, photos and short videos for the chat.
export const MAX_FILE = 15 * 1024 * 1024, MAX_VOICE = 120; // bytes, seconds
const EXT = { 'image/jpeg': 'jpg', 'audio/webm': 'webm', 'audio/mp4': 'm4a', 'audio/ogg': 'ogg', 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov' };
export const extOf = b => EXT[(b.type || '').split(';')[0]] || null;
export const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// AAC plays on every phone, so it comes first; Opus is what older Chrome and Firefox can record
const TYPES = ['audio/mp4;codecs=mp4a.40.2', 'audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'];
export const canRecord = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

export class Recorder {
  async start() {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    const type = TYPES.find(t => MediaRecorder.isTypeSupported(t)); this.rec = new MediaRecorder(this.stream, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 32000 }); this.parts = []; this.levels = [];
    this.rec.ondataavailable = e => { if (e.data.size) this.parts.push(e.data); };
    try { const C = window.AudioContext || window.webkitAudioContext; this.ac = new C(); this.an = this.ac.createAnalyser(); this.an.fftSize = 512; this.ac.createMediaStreamSource(this.stream).connect(this.an); this.buf = new Uint8Array(512); } catch { /* no level meter */ }
    this.rec.start(500); this.t0 = performance.now();
  }
  get seconds() { return (performance.now() - this.t0) / 1000; }
  level() { if (!this.an) return 0.4; this.an.getByteTimeDomainData(this.buf); let m = 0; for (const v of this.buf) m = Math.max(m, Math.abs(v - 128) / 128); this.levels.push(m); return m; }
  async stop() {
    const d = Math.round(this.seconds * 10) / 10; await new Promise(r => { this.rec.onstop = r; this.rec.stop(); }); this.close();
    const type = (this.rec.mimeType || this.parts[0]?.type || 'audio/webm').split(';')[0], blob = new Blob(this.parts, { type }), n = 28, L = this.levels, top = Math.max(0.05, ...L);
    const wave = Array.from({ length: n }, (_, i) => { const a = L.slice(Math.floor(i * L.length / n), Math.floor((i + 1) * L.length / n) + 1); return Math.min(9, Math.round(Math.max(0, ...a) / top * 9)); }).join('');
    return { blob, d, wave };
  }
  cancel() { try { this.rec.stop(); } catch { /* not started */ } this.close(); }
  close() { this.stream?.getTracks().forEach(t => t.stop()); this.ac?.close().catch(() => {}); }
}

// photos are drawn again at 1280 px: about 150 KB, and the place where they were taken is dropped
export async function shrink(file) {
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('media')); i.src = URL.createObjectURL(file); }));
  const w0 = img.width, h0 = img.height, k = Math.min(1, 1280 / Math.max(w0, h0)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.8)); if (!blob) throw new Error('media'); return { blob, w: c.width, h: c.height };
}
export function probe(file) { // size and length of a video, null when this browser cannot read it
  return new Promise(r => { const v = document.createElement('video'), url = URL.createObjectURL(file), end = o => { URL.revokeObjectURL(url); r(o); }; v.preload = 'metadata'; v.muted = true; v.onloadedmetadata = () => end({ w: v.videoWidth, h: v.videoHeight, d: isFinite(v.duration) ? Math.round(v.duration) : 0 }); v.onerror = () => end(null); setTimeout(() => end(null), 6000); v.src = url; });
}
// body of a media row; anything odd is shown as an unreadable message instead of breaking the chat
export function parse(m) { try { const o = JSON.parse(m.body); if (typeof o.p !== 'string' || !o.p.startsWith(`${m.pair_id}/${m.sender}/`) || !/^[\w/.-]+$/.test(o.p)) return null; const n = (v, a) => Math.min(a, Math.max(0, +v || 0)); return { p: o.p, d: n(o.d, 6000), w: n(o.w, 9000), h: n(o.h, 9000), wave: /^\d{1,40}$/.test(o.v || '') ? o.v : '3456543456543456' }; } catch { return null; } }
