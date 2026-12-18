// BIRGA — 3D world: renderer, rooms, lighting, cameras, models, particles, thumbnails.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { FOOD, FURNITURE, WALL_COLORS } from './data.js';
import { heartShape } from './pet.js';

const TAU = Math.PI * 2;
export const ROOMS = ['home', 'kitchen', 'bath', 'bed', 'garden'];
const ROOM_X = { home: 0, kitchen: 40, bath: 80, bed: 120, garden: 160 };
const BASE = './assets/';

// camera presets: pos/target relative to room origin; half = half-width that must stay visible at pet depth
const CAMS = {
  home: { pos: [0, 2.3, 6.6], target: [0, 1.05, 0], fov: 42, half: 1.6 },
  kitchen: { pos: [0, 2.35, 4.6], target: [0, 1.3, 0.2], fov: 42, half: 1.35 },
  bath: { pos: [0, 2.4, 6.6], target: [0, 1.15, 0], fov: 42, half: 1.65 },
  bed: { pos: [0, 3.9, 6.6], target: [0, 0.85, -0.6], fov: 42, half: 1.95 },
  garden: { pos: [0, 3.3, 7.6], target: [0, 0.75, 0], fov: 42, half: 1.9 },
};
export const SPOTS = {
  home: { x: 0, z: 0.55 }, kitchen: { x: 0, z: 0.05 }, bath: { x: 0, z: 0.6 }, bed: { x: -0.75, z: 1.5 }, garden: { x: 0, z: -0.6 },
};

// ---------- canvas textures ----------
function cnv(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, rx = 1, ry = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
const lighten = (hex, a) => '#' + new THREE.Color(hex).lerp(new THREE.Color('#fff'), a).getHexString();
const darken = (hex, a) => '#' + new THREE.Color(hex).lerp(new THREE.Color('#000'), a).getHexString();

export function wallpaperTexture(pattern, color) {
  const [c, g] = cnv(512);
  g.fillStyle = color; g.fillRect(0, 0, 512, 512);
  const ink = lighten(color, 0.35), ink2 = darken(color, 0.12);
  const grid = (n, fn) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) fn((x + (y % 2) * 0.5) * 512 / n, (y + 0.5) * 512 / n, x, y); };
  switch (pattern) {
    case 'paws': g.fillStyle = ink; grid(4, (x, y, i, j) => { g.save(); g.translate(x, y); g.rotate((i + j) % 2 ? 0.4 : -0.3); g.beginPath(); g.ellipse(0, 10, 22, 18, 0, 0, TAU); g.fill(); [[-20, -16], [-7, -26], [7, -26], [20, -16]].forEach(([a, b]) => { g.beginPath(); g.ellipse(a, b, 8, 10, 0, 0, TAU); g.fill(); }); g.restore(); }); break;
    case 'stripes': for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? ink : color; g.fillRect(i * 64, 0, 64, 512); } g.fillStyle = ink2; for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 30, 0, 4, 512); break;
    case 'dots': g.fillStyle = ink; grid(6, (x, y) => { g.beginPath(); g.arc(x, y, 14, 0, TAU); g.fill(); }); break;
    case 'hearts': g.fillStyle = ink; grid(5, (x, y) => { g.save(); g.translate(x, y); g.scale(1.2, 1.2); g.beginPath(); g.moveTo(0, 12); g.bezierCurveTo(-26, -6, -12, -24, 0, -10); g.bezierCurveTo(12, -24, 26, -6, 0, 12); g.fill(); g.restore(); }); break;
    case 'stars': g.fillStyle = ink; grid(5, (x, y, i) => { star(g, x, y, i % 2 ? 16 : 22); }); break;
    case 'atlas': { const cols = [color, lighten(color, 0.4), darken(color, 0.25), '#fff6dc']; for (let i = 0; i < 16; i++) { g.fillStyle = cols[i % 4]; g.beginPath(); for (let y = 0; y <= 512; y += 8) g.lineTo(i * 32 + Math.sin(y / 30 + i) * 10, y); for (let y = 512; y >= 0; y -= 8) g.lineTo(i * 32 + 18 + Math.sin(y / 30 + i) * 10, y); g.fill(); } break; }
    case 'clouds': g.fillStyle = ink; grid(3, (x, y) => { [[0, 0, 40], [-36, 10, 28], [36, 10, 30], [16, -20, 28]].forEach(([a, b, r]) => { g.beginPath(); g.arc(x + a, y + b, r, 0, TAU); g.fill(); }); }); break;
    case 'checks': for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? ink : color; g.fillRect(x * 64, y * 64, 64, 64); } break;
    case 'tiles': g.fillStyle = color; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const gr = g.createLinearGradient(x * 64, y * 64, x * 64 + 64, y * 64 + 64); gr.addColorStop(0, lighten(color, 0.25)); gr.addColorStop(1, color); g.fillStyle = gr; g.fillRect(x * 64 + 3, y * 64 + 3, 58, 58); } break;
  }
  // subtle paper noise
  const id = g.getImageData(0, 0, 512, 512), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 6; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0);
  return tex(c, 3, 2);
}
function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
export function floorTexture(kind) {
  const [c, g] = cnv(512);
  if (kind === 'tiles') { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#f4efe6' : '#e3d9c8'; g.fillRect(x * 128, y * 128, 128, 128); } g.strokeStyle = '#cfc4b0'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); } return tex(c, 3, 3); }
  if (kind === 'carpet') { g.fillStyle = '#c99ad1'; g.fillRect(0, 0, 512, 512); const id = g.getImageData(0, 0, 512, 512), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 30; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0); return tex(c, 4, 4); }
  const dark = kind === 'darkwood';
  const base = dark ? ['#7a4a2c', '#8a5634', '#6e4126', '#82502f'] : ['#d9a46a', '#e2b077', '#cf9a60', '#dcaa70'];
  if (kind === 'herring') { for (let y = -2; y < 12; y++) for (let x = -2; x < 12; x++) { g.save(); g.translate(x * 64 + (y % 2) * 32, y * 48); g.rotate(((x + y) % 2 ? 1 : -1) * Math.PI / 4); g.fillStyle = base[(x * 3 + y) % 4]; g.fillRect(-48, -12, 96, 24); g.strokeStyle = 'rgba(0,0,0,0.15)'; g.strokeRect(-48, -12, 96, 24); g.restore(); } return tex(c, 3, 3); }
  for (let i = 0; i < 8; i++) { g.fillStyle = base[i % 4]; g.fillRect(0, i * 64, 512, 64); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, i * 64, 512, 3); const off = (i * 173) % 512; g.fillRect(off, i * 64, 3, 64); for (let k = 0; k < 6; k++) { g.strokeStyle = 'rgba(0,0,0,0.06)'; g.beginPath(); g.moveTo(0, i * 64 + 10 + k * 9); g.bezierCurveTo(170, i * 64 + 4 + k * 9, 340, i * 64 + 16 + k * 9, 512, i * 64 + 10 + k * 9); g.stroke(); } }
  return tex(c, 3, 3);
}
function skyTexture(night) {
  const [c, g] = cnv(256);
  const gr = g.createLinearGradient(0, 0, 0, 256);
  if (night) { gr.addColorStop(0, '#0d1640'); gr.addColorStop(1, '#2c3f86'); } else { gr.addColorStop(0, '#5fb6ff'); gr.addColorStop(1, '#c9ecff'); }
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  if (night) { g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { g.globalAlpha = Math.random(); g.fillRect(Math.random() * 256, Math.random() * 200, 2, 2); } g.globalAlpha = 1; g.fillStyle = '#fff6cf'; g.beginPath(); g.arc(190, 60, 22, 0, TAU); g.fill(); g.fillStyle = '#2c3f86'; g.beginPath(); g.arc(200, 54, 20, 0, TAU); g.fill(); }
  else { g.fillStyle = 'rgba(255,255,255,0.9)'; [[60, 90], [180, 60], [130, 160]].forEach(([x, y]) => [[0, 0, 22], [-22, 6, 16], [22, 6, 18]].forEach(([a, b, r]) => { g.beginPath(); g.arc(x + a, y + b, r, 0, TAU); g.fill(); })); g.fillStyle = '#7cc46b'; g.beginPath(); g.ellipse(80, 270, 160, 70, 0, 0, TAU); g.fill(); g.fillStyle = '#5fae58'; g.beginPath(); g.ellipse(230, 280, 140, 80, 0, 0, TAU); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function gingham(color) { const [c, g] = cnv(256); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); g.globalAlpha = 0.55; g.fillStyle = color; for (let i = 0; i < 8; i++) { g.fillRect(i * 32, 0, 16, 256); g.fillRect(0, i * 32, 256, 16); } g.globalAlpha = 1; return tex(c, 4, 4); }
function spriteTex(kind) {
  const [c, g] = cnv(128);
  g.translate(64, 64);
  switch (kind) {
    case 'heart': g.fillStyle = '#ff4f7b'; g.beginPath(); g.moveTo(0, 40); g.bezierCurveTo(-70, -10, -34, -62, 0, -24); g.bezierCurveTo(34, -62, 70, -10, 0, 40); g.fill(); g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(-22, -18, 10, 6, -0.6, 0, TAU); g.fill(); break;
    case 'star': g.fillStyle = '#ffd34d'; star(g, 0, 0, 52); g.fillStyle = 'rgba(255,255,255,0.6)'; star(g, -6, -8, 14); break;
    case 'sparkle': { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 60); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,240,180,0.8)'); gr.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gr; g.fillRect(-64, -64, 128, 128); g.fillStyle = '#fff'; g.fillRect(-3, -56, 6, 112); g.fillRect(-56, -3, 112, 6); break; }
    case 'note': g.fillStyle = '#7b5cff'; g.beginPath(); g.ellipse(-14, 30, 22, 16, -0.4, 0, TAU); g.fill(); g.fillRect(2, -50, 10, 80); g.beginPath(); g.moveTo(12, -50); g.quadraticCurveTo(48, -36, 40, 0); g.quadraticCurveTo(36, -24, 12, -26); g.fill(); break;
    case 'z': g.fillStyle = '#9fb8ff'; g.font = 'bold 96px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Z', 0, 4); break;
    case 'bubble': { const gr = g.createRadialGradient(-16, -16, 4, 0, 0, 58); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.5, 'rgba(220,240,255,0.35)'); gr.addColorStop(0.9, 'rgba(160,210,255,0.5)'); gr.addColorStop(1, 'rgba(160,210,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 58, 0, TAU); g.fill(); break; }
    case 'drop': g.fillStyle = '#7fd0ff'; g.beginPath(); g.moveTo(0, -50); g.quadraticCurveTo(36, 10, 0, 44); g.quadraticCurveTo(-36, 10, 0, -50); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(-8, 10, 6, 12, 0.3, 0, TAU); g.fill(); break;
    case 'crumb': g.fillStyle = '#e0a45a'; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.fill(); break;
    case 'puff': { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 60); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(-64, -64, 128, 128); break; }
    case 'fire': { const gr = g.createRadialGradient(0, 10, 0, 0, 0, 60); gr.addColorStop(0, '#fff4a0'); gr.addColorStop(0.4, '#ff9a2a'); gr.addColorStop(1, 'rgba(255,60,20,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, -60); g.quadraticCurveTo(50, 0, 30, 40); g.quadraticCurveTo(0, 60, -30, 40); g.quadraticCurveTo(-50, 0, 0, -60); g.fill(); break; }
    case 'dust': g.fillStyle = 'rgba(120,100,80,0.8)'; g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.fill(); break;
    case 'coin': { const gr = g.createRadialGradient(-12, -12, 4, 0, 0, 56); gr.addColorStop(0, '#fff6b0'); gr.addColorStop(0.6, '#ffc928'); gr.addColorStop(1, '#d98a00'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 54, 0, TAU); g.fill(); g.strokeStyle = '#b86e00'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 38, 0, TAU); g.stroke(); break; }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- procedural foods ----------
function pm(color, o = {}) { return new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o }); }
function plateMesh(r = 0.3, color = '#ffffff') {
  const pts = [[0, 0], [r * 0.6, 0], [r * 0.7, 0.02], [r, 0.06], [r * 1.02, 0.07], [r * 0.95, 0.065], [r * 0.68, 0.035], [0, 0.035]].map(([x, y]) => new THREE.Vector2(x, y));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), new THREE.MeshPhysicalMaterial({ color, roughness: 0.2, clearcoat: 0.8 })); m.castShadow = m.receiveShadow = true; return m;
}
function bowlMesh(r = 0.2, color = '#3a6fc4') {
  const pts = [[0, 0], [r * 0.5, 0], [r * 0.55, 0.02], [r * 0.9, 0.08], [r, 0.16], [r * 0.95, 0.16], [r * 0.85, 0.09], [r * 0.5, 0.035], [0, 0.035]].map(([x, y]) => new THREE.Vector2(x, y));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 0.6, side: THREE.DoubleSide })); m.castShadow = true;
  // Uzbek "paxta" (cotton) pattern lip: white band
  const band = new THREE.Mesh(new THREE.TorusGeometry(r * 0.975, 0.008, 6, 40), pm('#ffffff')); band.rotation.x = Math.PI / 2; band.position.y = 0.16; m.add(band);
  return m;
}
export function proceduralFood(id) {
  const g = new THREE.Group();
  const add = (m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  switch (id) {
    case 'osh': {
      add(plateMesh(0.3, '#2f5fb3'));
      const rice = add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 16, 0, TAU, 0, Math.PI / 2), pm('#f3c66a', { roughness: 0.9 })), 0, 0.03); rice.scale.y = 0.55;
      for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, r = Math.random() * 0.17; const c = add(new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.06), pm('#ee7a1f')), Math.cos(a) * r, 0.04 + (0.22 - r) * 0.5, Math.sin(a) * r); c.rotation.set(Math.random() * 3, Math.random() * 3, 0); }
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.035), pm('#7a3f22', { roughness: 0.7 })), Math.cos(a) * 0.07, 0.14, Math.sin(a) * 0.07); }
      add(new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), pm('#fffaf0')), 0, 0.17, 0); break;
    }
    case 'non': case 'patir': {
      const r = id === 'patir' ? 0.25 : 0.22;
      const rim = add(new THREE.Mesh(new THREE.TorusGeometry(r * 0.78, r * 0.22, 16, 40), pm(id === 'patir' ? '#c97a32' : '#d98f3e', { roughness: 0.8 })), 0, 0.05); rim.rotation.x = Math.PI / 2; rim.scale.z = 0.7;
      const ctr = add(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.72, r * 0.75, 0.03, 40), pm('#e8b56c', { roughness: 0.85 })), 0, 0.03);
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU * 3, rr = (i % 8) / 8 * r * 0.6; add(new THREE.Mesh(new THREE.SphereGeometry(0.007, 6, 6), pm('#8a5a2a')), Math.cos(a) * rr, 0.047, Math.sin(a) * rr); }
      for (let i = 0; i < 30; i++) { const a = Math.random() * TAU, rr = r * (0.72 + Math.random() * 0.15); add(new THREE.Mesh(new THREE.SphereGeometry(0.006, 5, 5), pm('#fff3d8')), Math.cos(a) * rr, 0.09, Math.sin(a) * rr); }
      void ctr; break;
    }
    case 'somsa': {
      const s = add(new THREE.Mesh(new THREE.TetrahedronGeometry(0.17, 1), pm('#d9913f', { roughness: 0.7 })), 0, 0.09); s.scale.set(1.15, 0.65, 1.15); s.rotation.set(0.6, 0.4, 0.2);
      for (let i = 0; i < 14; i++) add(new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), pm('#fff6e0')), (Math.random() - 0.5) * 0.12, 0.15 + Math.random() * 0.03, (Math.random() - 0.5) * 0.12);
      add(plateMesh(0.2, '#ffffff'), 0, -0.01); break;
    }
    case 'manti': case 'chuchvara': {
      add(plateMesh(0.28, id === 'manti' ? '#2f5fb3' : '#ffffff'));
      const n = id === 'manti' ? 5 : 9, sz = id === 'manti' ? 0.08 : 0.045;
      for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = i === 0 && id === 'manti' ? 0 : 0.12; const m = add(new THREE.Mesh(new THREE.SphereGeometry(sz, 20, 14), pm('#f6ecd9', { roughness: 0.5 })), Math.cos(a) * rr, sz * 0.75, Math.sin(a) * rr); m.scale.set(1, 0.8, 1); const tip = new THREE.Mesh(new THREE.ConeGeometry(sz * 0.35, sz * 0.5, 8), m.material); tip.position.y = sz * 0.85; m.add(tip); }
      if (id === 'chuchvara') add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.01, 32), pm('#e9d9a6', { transparent: true, opacity: 0.6 })), 0, 0.04);
      break;
    }
    case 'lagmon': {
      add(bowlMesh(0.22));
      for (let i = 0; i < 14; i++) { const pts = []; for (let k = 0; k < 8; k++) pts.push(new THREE.Vector3((Math.random() - 0.5) * 0.3, 0.12 + Math.random() * 0.04, (Math.random() - 0.5) * 0.3)); add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.01, 5), pm('#f2dc9a', { roughness: 0.5 }))); }
      for (let i = 0; i < 10; i++) add(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 0.04), pm(['#d33a2c', '#3fae4a', '#7a3f22'][i % 3])), (Math.random() - 0.5) * 0.24, 0.16, (Math.random() - 0.5) * 0.24);
      break;
    }
    case 'sumalak': case 'nisholda': {
      add(bowlMesh(0.2, id === 'sumalak' ? '#2f5fb3' : '#ffffff'));
      const f = add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 16, 0, TAU, 0, Math.PI / 2), pm(id === 'sumalak' ? '#6b3a1e' : '#fffaf2', { roughness: id === 'sumalak' ? 0.3 : 0.95 })), 0, 0.09); f.scale.y = 0.4; break;
    }
    case 'qurt': { add(plateMesh(0.2, '#2f5fb3')); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; add(new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), pm('#f7f3e9', { roughness: 0.95 })), i ? Math.cos(a) * 0.09 : 0, 0.05, i ? Math.sin(a) * 0.09 : 0); } break; }
    case 'ayran': case 'kompot': {
      const glass = add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.24, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: 0.9, roughness: 0.05, thickness: 0.02, transparent: true, opacity: 0.35, side: THREE.DoubleSide })), 0, 0.12); void glass;
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.062, 0.19, 24), pm(id === 'ayran' ? '#f8f6f0' : '#c4314f', { roughness: 0.2 })), 0, 0.1);
      if (id === 'kompot') for (let i = 0; i < 4; i++) add(new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), pm('#7a1530')), (Math.random() - 0.5) * 0.08, 0.06 + i * 0.03, (Math.random() - 0.5) * 0.08);
      break;
    }
    case 'heartcake': {
      const geo = new THREE.ExtrudeGeometry(heartShape(0.16), { depth: 0.13, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4 });
      const m = add(new THREE.Mesh(geo, pm('#ff6f91', { roughness: 0.4 })), 0, 0.03); m.rotation.x = -Math.PI / 2;
      add(new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), pm('#d6213e', { roughness: 0.2 })), 0, 0.22, 0.02);
      add(plateMesh(0.28, '#ffffff'), 0, 0); break;
    }
    case 'rainbowice': {
      const cone = add(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 20), pm('#e3a95c', { roughness: 0.8 })), 0, 0.12); cone.rotation.x = Math.PI;
      ['#ff6b8b', '#ffd34d', '#6fdc8c', '#6fb6ff'].forEach((c, i) => add(new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), pm(c, { roughness: 0.5 })), 0, 0.26 + i * 0.09, 0));
      break;
    }
    case 'goldenapple': {
      const a = add(new THREE.Mesh(new THREE.SphereGeometry(0.12, 32, 24), new THREE.MeshPhysicalMaterial({ color: '#ffcf3a', metalness: 1, roughness: 0.18 })), 0, 0.12); a.scale.set(1, 0.92, 1);
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.07, 8), pm('#6b4423')), 0, 0.25);
      const leaf = add(new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), pm('#5fc44a')), 0.04, 0.25); leaf.scale.set(1.4, 0.3, 0.7);
      break;
    }
  }
  return g;
}

// ---------- World ----------
export class World {
  constructor(container, opts = {}) {
    this.quality = opts.quality || 'high';
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: this.quality !== 'low', powerPreference: 'high-performance', preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(devicePixelRatio, this.quality === 'high' ? 2 : this.quality === 'medium' ? 1.5 : 1));
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.92;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = this.quality !== 'low'; r.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(r.domElement);
    this.canvas = r.domElement;
    const sc = this.scene = new THREE.Scene();
    sc.background = new THREE.Color('#f6e7d4');
    const pmrem = new THREE.PMREMGenerator(r);
    sc.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; sc.environmentIntensity = 0.45;
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    this.hemi = new THREE.HemisphereLight('#fff6ea', '#b08868', 1.15); sc.add(this.hemi);
    this.sun = new THREE.DirectionalLight('#fff0db', 2.4);
    this.sun.castShadow = true;
    const ss = this.quality === 'high' ? 2048 : 1024; this.sun.shadow.mapSize.set(ss, ss);
    Object.assign(this.sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 30 });
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02; this.sun.shadow.radius = 4;
    sc.add(this.sun, this.sun.target);
    this.loader = new GLTFLoader();
    this.cache = {};
    this.rooms = {};
    this.roomId = 'home';
    this.camAnim = null;
    this.particles = [];
    this.spriteTex = {};
    this.night = false; this.lampOn = true;
    this.clock = 0;
    this.furn = {};
    this.thumbCache = {};
  }

  // ---------- models ----------
  async model(kind, name) {
    const key = kind + '/' + name;
    if (!this.cache[key]) this.cache[key] = fetch(BASE + key + '.json').then(r => { if (!r.ok) throw new Error('model ' + key); return r.text(); }).then(txt => this.loader.parseAsync(txt, BASE + kind + '/')).then(g => { g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g.scene; });
    const src = await this.cache[key];
    const c = src.clone(true);
    c.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
    return c;
  }
  // normalize: bottom-center at origin, uniform scale
  fit(obj, scale = 1, { center = true } = {}) {
    obj.scale.setScalar(scale);
    obj.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(obj);
    const wrap = new THREE.Group();
    obj.position.set(center ? -(b.min.x + b.max.x) / 2 : 0, -b.min.y, center ? -(b.min.z + b.max.z) / 2 : 0);
    wrap.add(obj); wrap.userData.size = b.getSize(new THREE.Vector3());
    return wrap;
  }
  async furniture(name, scale, opts = {}) {
    const kind = opts.kind || 'furn';
    const m = await this.model(kind, name);
    if (opts.tint) m.traverse(o => { if (o.isMesh && /carpet|fabric|cushion/i.test(o.material.name)) o.material.color.set(opts.tint); });
    if (opts.tintAll) m.traverse(o => { if (o.isMesh && /metalLight|carpetWhite|metal$|white/i.test(o.material.name)) o.material.color.set(opts.tintAll); });
    const w = this.fit(m, scale);
    if (opts.rotY) w.rotation.y = opts.rotY;
    w.name = name;
    return w;
  }
  async food(id, size = 0.42) {
    const f = FOOD[id];
    let obj;
    if (f.model.startsWith('k:')) obj = await this.model('food', f.model.slice(2));
    else obj = proceduralFood(f.model.slice(2));
    obj.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
    obj.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(obj), s = b.getSize(new THREE.Vector3());
    const k = size / Math.max(s.x, s.z, s.y * 0.9);
    const w = this.fit(obj, k);
    w.userData.foodId = id;
    return w;
  }
  async thumb(foodId) {
    if (this.thumbCache[foodId]) return this.thumbCache[foodId];
    const p = (async () => {
      if (!this.tr) {
        this.tr = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
        this.tr.setSize(160, 160); this.tr.toneMapping = THREE.ACESFilmicToneMapping; this.tr.outputColorSpace = THREE.SRGBColorSpace;
        this.ts = new THREE.Scene(); this.ts.environment = this.scene.environment; this.ts.environmentIntensity = 0.7;
        this.ts.add(new THREE.HemisphereLight('#ffffff', '#c9a98a', 1.6)); const d = new THREE.DirectionalLight('#fff3e0', 2.2); d.position.set(1, 2, 2); this.ts.add(d);
        this.tc = new THREE.PerspectiveCamera(30, 1, 0.01, 20);
      }
      const o = await this.food(foodId, 1);
      this.ts.add(o);
      const b = new THREE.Box3().setFromObject(o), sph = b.getBoundingSphere(new THREE.Sphere());
      const d = sph.radius / Math.sin(THREE.MathUtils.degToRad(15)) * 0.95;
      this.tc.position.set(sph.center.x, sph.center.y + d * 0.55, sph.center.z + d * 0.83); this.tc.lookAt(sph.center);
      this.tr.render(this.ts, this.tc);
      const url = this.tr.domElement.toDataURL('image/png');
      this.ts.remove(o);
      return url;
    })();
    this.thumbCache[foodId] = p;
    return p;
  }

  // ---------- room shell ----------
  shell(room, { w = 5.6, d = 5, h = 7 } = {}) {
    const g = room.group;
    const floorMat = new THREE.MeshStandardMaterial({ roughness: 0.75 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d + 3), floorMat); floor.rotation.x = -Math.PI / 2; floor.position.z = 0.5; floor.receiveShadow = true; g.add(floor);
    const wallMat = new THREE.MeshStandardMaterial({ roughness: 0.95 });
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat); back.position.set(0, h / 2, -d / 2); back.receiveShadow = true; g.add(back);
    const sideMat = wallMat.clone();
    [-1, 1].forEach(s => { const side = new THREE.Mesh(new THREE.PlaneGeometry(d + 3, h), sideMat); side.rotation.y = -s * Math.PI / 2; side.position.set(s * w / 2, h / 2, 0.5); side.receiveShadow = true; g.add(side); });
    // skirting
    const sk = pm('#ffffff', { roughness: 0.5 });
    const kb = new THREE.Mesh(new RoundedBoxGeometry(w, 0.16, 0.05, 2, 0.02), sk); kb.position.set(0, 0.08, -d / 2 + 0.025); kb.receiveShadow = true; g.add(kb);
    [-1, 1].forEach(s => { const m = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.16, d + 3, 2, 0.02), sk); m.position.set(s * (w / 2 - 0.025), 0.08, 0.5); g.add(m); });
    room.floorMat = floorMat; room.wallMat = wallMat; room.sideMat = sideMat; room.dims = { w, d, h };
  }
  setWall(roomId, value) {
    const room = this.rooms[roomId]; if (!room || !room.wallMat) return;
    const [pattern, color] = value.split('|');
    const t = wallpaperTexture(pattern, color);
    room.wallMat.map?.dispose(); room.wallMat.map = t; room.wallMat.needsUpdate = true;
    const t2 = t.clone(); t2.repeat.set(3.5, 2); room.sideMat.map = t2; room.sideMat.color.set('#e9e9e9'); room.sideMat.needsUpdate = true;
  }
  setFloor(roomId, kind) { const room = this.rooms[roomId]; if (!room?.floorMat) return; room.floorMat.map?.dispose(); room.floorMat.map = floorTexture(kind); room.floorMat.needsUpdate = true; }
  window3d(room, { x = 0, y = 2.1, w = 1.5, h = 1.3, z, curtain = '#ff8f7a' }) {
    const g = new THREE.Group(); const zz = z ?? -room.dims.d / 2 + 0.02; g.position.set(x, y, zz);
    const frameM = pm('#ffffff', { roughness: 0.4 });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: skyTexture(false), toneMapped: false })); glass.position.z = 0.01; g.add(glass); room.glass = room.glass || []; room.glass.push(glass);
    [[0, h / 2, w + 0.16, 0.1], [0, -h / 2, w + 0.3, 0.12], [-w / 2, 0, 0.1, h], [w / 2, 0, 0.1, h], [0, 0, 0.06, h], [0, 0.1, w, 0.06]].forEach(([fx, fy, fw, fh], i) => { const b = new THREE.Mesh(new RoundedBoxGeometry(fw, fh, i === 1 ? 0.2 : 0.1, 2, 0.02), frameM); b.position.set(fx, fy, i === 1 ? 0.08 : 0.05); b.castShadow = true; g.add(b); });
    // curtains with folds
    const cm = new THREE.MeshStandardMaterial({ color: curtain, roughness: 0.9, side: THREE.DoubleSide });
    [-1, 1].forEach(s => { const geo = new THREE.PlaneGeometry(0.55, h + 0.5, 24, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 28) * 0.035); geo.computeVertexNormals(); const c = new THREE.Mesh(geo, cm); c.position.set(s * (w / 2 + 0.12), -0.12, 0.14); c.castShadow = true; g.add(c); });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, w + 1.4, 12), pm('#b07a45')); rod.rotation.z = Math.PI / 2; rod.position.set(0, h / 2 + 0.16, 0.16); g.add(rod);
    room.group.add(g);
    return g;
  }
  frame(room, x, y, w, h, draw) {
    const [c, g] = cnv(256, Math.round(256 * h / w)); draw(g, c.width, c.height);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const grp = new THREE.Group(); grp.position.set(x, y, -room.dims.d / 2 + 0.03);
    const f = new THREE.Mesh(new RoundedBoxGeometry(w + 0.1, h + 0.1, 0.05, 2, 0.02), pm('#c98b4e')); f.castShadow = true; grp.add(f);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); p.position.z = 0.03; grp.add(p);
    room.group.add(grp); return grp;
  }
  async place(room, slot, name, scale, pos, opts = {}) {
    const old = room.slots[slot]; if (old) room.group.remove(old);
    const m = await this.furniture(name, scale, opts);
    m.position.set(...pos); if (opts.rotY !== undefined) m.rotation.y = opts.rotY;
    m.userData.slot = slot;
    room.group.add(m); room.slots[slot] = m;
    return m;
  }

  // ---------- build all rooms ----------
  async build(furn) {
    this.furn = furn;
    for (const id of ROOMS) {
      const g = new THREE.Group(); g.position.x = ROOM_X[id]; g.visible = id === this.roomId; this.scene.add(g);
      this.rooms[id] = { id, group: g, slots: {}, hot: [] };
    }
    await Promise.all([this.buildHome(), this.buildKitchen(), this.buildBath(), this.buildBed(), this.buildGarden()]);
    for (const id of ROOMS) for (const slot in furn[id]) await this.applyFurn(id, slot, furn[id][slot]);
    this.setTimeOfDay();
  }
  slotDef(roomId, slot) { return FURNITURE[roomId]?.find(s => s.slot === slot); }
  async applyFurn(roomId, slot, value) {
    const room = this.rooms[roomId]; if (!room) return;
    if (slot === 'wall') return this.setWall(roomId, value);
    if (slot === 'floor') return this.setFloor(roomId, value);
    if (slot === 'cloth') { room.cloth && room.cloth.material.map && (room.cloth.material.map = gingham(value), room.cloth.material.needsUpdate = true); return; }
    const def = this.slotDef(roomId, slot); const item = def?.items.find(i => i.id === value); if (!item) return;
    const L = room.layout?.[slot]; if (!L) return;
    const m = await this.place(room, slot, item.model, L.scale, L.pos, { rotY: L.rotY, tint: item.tint, tintAll: item.tintAll, kind: L.kind });
    if (L.after) L.after(m);
  }

  async buildHome() {
    const room = this.rooms.home; this.shell(room, { w: 5.6, d: 5 });
    const K = 2.3;
    room.layout = {
      sofa: { scale: K, pos: [0, 0, -1.95] },
      chair: { scale: K, pos: [-2.0, 0, -0.5], rotY: 0.9 },
      tv: { scale: K * 0.9, pos: [1.75, 0.72, -2.1], rotY: -0.35 },
      rug: { scale: K * 1.05, pos: [0, 0.005, 0.3] },
      plant: { scale: K * 1.4, pos: [-2.25, 0, -2.0] },
      lamp: { scale: K, pos: [2.25, 0, -0.9] },
      shelf: { scale: K * 0.9, pos: [-1.7, 0, -2.3], after: async m => { if (m.name !== 'bookcaseOpen') return; const h = m.userData.size.y; for (const f of [0.06, 0.38, 0.69]) { const b = await this.furniture('books', 2.0); b.position.set(0, h * f + 0.02, 0); m.add(b); } } },
    };
    const tvCab = await this.furniture('cabinetTelevision', K * 0.9); tvCab.position.set(1.75, 0, -2.05); tvCab.rotation.y = -0.35; room.group.add(tvCab);
    this.window3d(room, { x: 0.2, y: 2.25, w: 1.5, h: 1.2, curtain: '#ffb36b' });
    this.frame(room, -1.0, 2.5, 0.55, 0.45, (g, w, h) => { g.fillStyle = '#ffe8a3'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff8f5a'; g.beginPath(); g.arc(w / 2, h * 0.55, w * 0.25, 0, TAU); g.fill(); g.fillStyle = '#4caf50'; g.fillRect(0, h * 0.8, w, h); });
    this.frame(room, 1.5, 2.55, 0.45, 0.55, (g, w, h) => { g.fillStyle = '#bfe3ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff6f91'; g.beginPath(); g.moveTo(w / 2, h * 0.75); g.bezierCurveTo(w * 0.05, h * 0.45, w * 0.25, h * 0.15, w / 2, h * 0.35); g.bezierCurveTo(w * 0.75, h * 0.15, w * 0.95, h * 0.45, w / 2, h * 0.75); g.fill(); });
    // TV screen (animated canvas)
    const [sc, sg] = cnv(256, 160); this.tvCtx = sg; this.tvTex = new THREE.CanvasTexture(sc); this.tvTex.colorSpace = THREE.SRGBColorSpace;
    room.tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.38), new THREE.MeshBasicMaterial({ map: this.tvTex, toneMapped: false }));
    room.tvScreen.visible = false;
    room.layout.tv.after = m => { const s = room.tvScreen; s.position.set(0, 0.5, 0.09); m.add(s); s.scale.setScalar(1 / 1); };
    // ball
    const [bc, bg] = cnv(256, 128); ['#ff5f57', '#ffffff', '#3d8bff', '#ffffff', '#ffd34d', '#ffffff'].forEach((c, i) => { bg.fillStyle = c; bg.fillRect(i * 256 / 6, 0, 256 / 6 + 1, 128); });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 24), new THREE.MeshPhysicalMaterial({ map: new THREE.CanvasTexture(bc), roughness: 0.3, clearcoat: 1 }));
    ball.material.map.colorSpace = THREE.SRGBColorSpace; ball.position.set(1.15, 0.2, 0.9); ball.castShadow = true; ball.userData.hot = 'ball'; room.group.add(ball); room.ball = ball; room.ballVel = new THREE.Vector3(); room.hot.push(ball);
    // toy teddy on sofa
    const bear = await this.furniture('bear', 1.6); bear.position.set(-0.75, 0.55, -1.8); bear.rotation.y = 0.3; room.group.add(bear);
  }

  async buildKitchen() {
    const room = this.rooms.kitchen; this.shell(room, { w: 5.2, d: 4.4 });
    const K = 2.3;
    room.layout = { fridge: { scale: K, pos: [-1.95, 0, -1.75], rotY: 0.25, after: m => { m.userData.hot = 'fridge'; room.hot.push(m); m.traverse(o => o.userData.hot = 'fridge'); } } };
    const items = [['kitchenCabinet', -0.85], ['kitchenSink', 0.15], ['kitchenStove', 1.15], ['kitchenCabinetDrawer', 2.1]];
    for (const [n, x] of items) { const m = await this.furniture(n, K); m.position.set(x, 0, -1.8); room.group.add(m); }
    for (const x of [-0.85, 1.15, 2.1]) { const u = await this.furniture('kitchenCabinetUpper', K); u.position.set(x, 1.95, -2.0); room.group.add(u); }
    const mw = await this.furniture('kitchenMicrowave', K * 0.9); mw.position.set(2.1, 1.08, -1.95); room.group.add(mw);
    const toaster = await this.furniture('toaster', K); toaster.position.set(-0.85, 1.04, -1.85); room.group.add(toaster);
    this.window3d(room, { x: 0.15, y: 2.35, w: 1.0, h: 0.85, curtain: '#ff8c8c' });
    // dining table with tablecloth
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.08, 48), pm('#c98b4e')); top.position.set(0, 0.92, 0.95); top.castShadow = top.receiveShadow = true; room.group.add(top);
    const clothGeo = new THREE.CylinderGeometry(1.32, 1.5, 0.55, 64, 6, true); const cp = clothGeo.attributes.position;
    for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), z = cp.getZ(i), y = cp.getY(i); const a = Math.atan2(z, x); const k = (0.275 - y) / 0.55; const r = 1 + Math.sin(a * 18) * 0.03 * k; cp.setX(i, x * r); cp.setZ(i, z * r); }
    clothGeo.computeVertexNormals();
    const clothMat = new THREE.MeshStandardMaterial({ map: gingham('#f07a3c'), roughness: 0.85, side: THREE.DoubleSide });
    const cloth = new THREE.Mesh(clothGeo, clothMat); cloth.position.set(0, 0.69, 0.95); cloth.castShadow = true; cloth.receiveShadow = true; room.group.add(cloth);
    const clothTop = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.02, 64), clothMat); clothTop.position.set(0, 0.965, 0.95); clothTop.receiveShadow = true; room.group.add(clothTop);
    room.cloth = cloth;
    // plates
    room.plates = [-0.68, 0, 0.68].map((x, i) => { const p = plateMesh(0.27, '#ffffff'); p.position.set(x, 0.976, 1.38 - Math.abs(x) * 0.18); p.receiveShadow = true; room.group.add(p); p.userData.plate = i; return p; });
    // pet chair behind table
    const chair = await this.furniture('chairCushion', K); chair.position.set(0, 0, -0.35); room.group.add(chair);
  }

  async buildBath() {
    const room = this.rooms.bath; this.shell(room, { w: 5.4, d: 4.8 });
    const K = 2.2;
    room.layout = {
      tub: { scale: K, pos: [0.95, 0, -1.75] },
      toilet: { scale: K * 0.95, pos: [-1.9, 0, -1.6], rotY: 0.35, after: m => { m.traverse(o => o.userData.hot = 'toilet'); room.hot.push(m); } },
    };
    const sink = await this.furniture('bathroomSink', K); sink.position.set(2.35, 0.95, -0.4); sink.rotation.y = -Math.PI / 2; room.group.add(sink);
    const mirror = await this.furniture('bathroomMirror', K * 1.1); mirror.position.set(2.62, 1.7, -0.4); mirror.rotation.y = -Math.PI / 2; room.group.add(mirror);
    const mat = await this.furniture('rugRounded', K * 0.8, { tint: '#ffffff' }); mat.position.set(0, 0.005, 0.6); room.group.add(mat);
    mat.traverse(o => { if (o.isMesh) o.material.color.set('#ffb3c9'); });
    // shelf with bottles
    const shelf = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.06, 0.28, 2, 0.02), pm('#ffffff')); shelf.position.set(-0.9, 1.75, -2.25); shelf.castShadow = true; room.group.add(shelf);
    ['#ff7fa8', '#6fc3ff', '#ffd34d', '#7ddc8a'].forEach((c, i) => { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.14 + (i % 2) * 0.06, 6, 16), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.2, clearcoat: 1 })); b.position.set(-1.3 + i * 0.26, 1.9 + (i % 2) * 0.03, -2.25); b.castShadow = true; room.group.add(b); const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 12), pm('#ffffff')); cap.position.y = 0.17 + (i % 2) * 0.03; b.add(cap); });
    // duck on tub
    const duck = new THREE.Group(); const yb = new THREE.MeshPhysicalMaterial({ color: '#ffd23a', roughness: 0.3, clearcoat: 0.8 });
    const db = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 18), yb); db.scale.set(1.2, 0.8, 1); duck.add(db);
    const dh = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 16), yb); dh.position.set(0.1, 0.13, 0); duck.add(dh);
    const beak = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), pm('#ff8a2a')); beak.scale.set(1.5, 0.5, 1); beak.position.set(0.19, 0.12, 0); duck.add(beak);
    [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), pm('#111')); e.position.set(0.16, 0.16, s * 0.05); duck.add(e); });
    duck.position.set(0.3, 1.0, -1.45); duck.rotation.y = -0.8; duck.traverse(o => { o.castShadow = true; o.userData.hot = 'duck'; }); room.group.add(duck); room.duck = duck; room.hot.push(duck);
    // shower head on pipe (draggable head)
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.6, 12), new THREE.MeshPhysicalMaterial({ color: '#cfd8e0', metalness: 1, roughness: 0.2 })); pipe.rotation.z = Math.PI / 2; pipe.position.set(0, 3.25, -0.2); room.group.add(pipe);
    const head = new THREE.Group(); const hm = new THREE.MeshPhysicalMaterial({ color: '#dfe6ee', metalness: 1, roughness: 0.15 });
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.12, 0.12, 28), hm); head.add(hd);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.2, 28), pm('#9fb0bf')); face.rotation.x = Math.PI / 2; face.position.y = -0.061; head.add(face);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.25, 10), hm); neck.position.y = 0.17; head.add(neck);
    head.position.set(0, 3.0, -0.2); head.traverse(o => { o.userData.hot = 'showerHead'; o.castShadow = true; }); room.group.add(head); room.showerHead = head; room.hot.push(head);
    this.window3d(room, { x: -0.9, y: 2.6, w: 0.8, h: 0.6, curtain: '#a7e0ff' });
  }

  async buildBed() {
    const room = this.rooms.bed; this.shell(room, { w: 5.6, d: 5.2 });
    const K = 2.1;
    room.layout = {
      bed: { scale: K, pos: [0, 0, -0.9], after: m => { m.traverse(o => o.userData.hot = 'bed'); room.hot.push(m); } },
      rug: { scale: K * 1.1, pos: [0, 0.005, 1.6] },
      lamp: { scale: K * 1.4, pos: [1.45, 0.82, -2.15], after: m => { m.traverse(o => o.userData.hot = 'lamp'); room.hot.push(m); m.add(room.lampLight); room.lampLight.position.set(0, 0.45, 0); room.lampModel = m; } },
    };
    room.lampLight = new THREE.PointLight('#ffc77a', 3.5, 6, 1.6); room.lampLight.castShadow = false;
    const st = await this.furniture('sideTableDrawers', K); st.position.set(1.45, 0, -2.2); room.group.add(st);
    const st2 = await this.furniture('sideTableDrawers', K); st2.position.set(-1.45, 0, -2.2); room.group.add(st2);
    const bear = await this.furniture('bear', K * 0.8); bear.position.set(-1.45, 0.82, -2.2); bear.rotation.y = 0.4; room.group.add(bear);
    const books = await this.furniture('bookcaseOpenLow', K); books.position.set(-2.4, 0, 0.2); books.rotation.y = Math.PI / 2; room.group.add(books);
    this.window3d(room, { x: 0, y: 2.55, w: 1.3, h: 1.0, curtain: '#9b8cff' });
    // glow stars on wall
    room.stars = [];
    const starMat = new THREE.MeshStandardMaterial({ color: '#fff3a8', emissive: '#ffe066', emissiveIntensity: 0.2 });
    for (let i = 0; i < 9; i++) { const sh = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.045 : 0.1; sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); } const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.015, bevelEnabled: false }), starMat); m.position.set(-2.4 + Math.random() * 4.8, 2.0 + Math.random() * 1.3, -2.58); if (Math.abs(m.position.x) < 1) m.position.y += 0.5; room.group.add(m); room.stars.push(m); }
    room.starMat = starMat;
    // blanket (covers pet when sleeping)
    const bl = new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.18, 1.9, 4, 0.08), new THREE.MeshStandardMaterial({ map: wallpaperTexture('hearts', '#ffb3c9'), roughness: 0.95 }));
    bl.material.map.repeat.set(1.5, 1.5); bl.castShadow = true; bl.receiveShadow = true; bl.visible = false; room.group.add(bl); room.blanket = bl;
    const pillow = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.22, 0.5, 4, 0.1), pm('#ffffff', { roughness: 0.95 })); pillow.position.set(0, 0.86, -2.3); pillow.castShadow = true; room.group.add(pillow); room.pillow = pillow;
  }

  async buildGarden() {
    const room = this.rooms.garden; const g = room.group;
    // sky dome
    this.skyU = { top: { value: new THREE.Color('#4aa8ff') }, bot: { value: new THREE.Color('#d8f1ff') } };
    const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.ShaderMaterial({ uniforms: this.skyU, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }', fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying vec3 vP; void main(){ float h = clamp(normalize(vP).y*1.6+0.1,0.0,1.0); gl_FragColor = vec4(mix(bot, top, h),1.0); }' }));
    g.add(sky); room.sky = sky;
    // ground
    const [c, gg] = cnv(512); gg.fillStyle = '#7ccf5a'; gg.fillRect(0, 0, 512, 512); for (let i = 0; i < 4000; i++) { gg.fillStyle = Math.random() > 0.5 ? 'rgba(60,140,40,0.35)' : 'rgba(170,230,120,0.35)'; gg.fillRect(Math.random() * 512, Math.random() * 512, 2, 6); }
    const ground = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshStandardMaterial({ map: tex(c, 18, 18), roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
    room.layout = {
      tree: { scale: 3.2, kind: 'nature', pos: [-2.6, 0, -2.6], after: async () => { const t2 = await this.furniture(room.slots.tree.name, 3.6, { kind: 'nature' }); t2.position.set(3.0, 0, -3.2); room.extraTree && g.remove(room.extraTree); room.extraTree = t2; g.add(t2); } },
      fence: { scale: 2.2, kind: 'nature', pos: [0, 0, -4.4], after: async m => { room.fenceExtra?.forEach(f => g.remove(f)); room.fenceExtra = []; const w = m.userData.size.x; for (let i = -4; i <= 4; i++) { if (!i) continue; const f = await this.furniture(m.name, 2.2, { kind: 'nature' }); f.position.set(i * w, 0, -4.4); g.add(f); room.fenceExtra.push(f); } } },
    };
    const decor = [['plant_bushLarge', 2.5, -1.9, -3.6], ['plant_bushDetailed', 2.5, 2.2, -3.9], ['flower_redA', 2.5, -1.5, -1.6], ['flower_yellowB', 2.5, 1.8, -1.8], ['flower_purpleB', 2.5, -2.2, 0.6], ['flower_redC', 2.5, 2.4, 0.9], ['grass_large', 2.5, -0.9, -2.3], ['grass_leafsLarge', 2.5, 1.2, -2.6], ['mushroom_redGroup', 2.5, -2.4, 1.8], ['rock_smallA', 2.5, 2.6, 2.4], ['stump_round', 2.5, -3.2, -0.6]];
    for (const [n, s, x, z] of decor) { const m = await this.furniture(n, s, { kind: 'nature' }); m.position.set(x, 0, z); m.rotation.y = Math.random() * TAU; g.add(m); }
    for (let i = 0; i < 4; i++) { const p = await this.furniture('path_stone', 1.3, { kind: 'nature' }); p.position.set(0.15 * Math.sin(i * 2), 0.005, -0.7 - i * 0.85); g.add(p); }
    // pond
    const pond = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshPhysicalMaterial({ color: '#4fb8e8', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.9 })); pond.rotation.x = -Math.PI / 2; pond.scale.set(1.3, 0.75, 1); pond.position.set(-2.5, 0.02, -1.0); g.add(pond);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.09, 8, 40), pm('#b7b0a6')); rim.rotation.x = Math.PI / 2; rim.scale.set(1.3, 0.75, 1); rim.position.copy(pond.position); g.add(rim);
    const lily = await this.furniture('lily_large', 2.4, { kind: 'nature' }); lily.position.set(-2.3, 0.03, -1.0); g.add(lily);
    // clouds
    room.clouds = [];
    for (let i = 0; i < 5; i++) { const cl = new THREE.Group(); [[0, 0, 0.9], [-0.9, -0.2, 0.65], [0.9, -0.15, 0.7], [0.3, 0.4, 0.6]].forEach(([x, y, r]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.25 })); s.position.set(x, y, 0); cl.add(s); }); cl.position.set(-14 + i * 7, 8 + Math.random() * 3, -18 - Math.random() * 6); cl.scale.setScalar(1 + Math.random()); g.add(cl); room.clouds.push(cl); }
    // butterflies
    room.butterflies = [];
    for (let i = 0; i < 4; i++) { const b = new THREE.Group(); const col = ['#ff8fb5', '#ffd34d', '#8fd3ff', '#c59bff'][i]; [-1, 1].forEach(s => { const wing = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide, roughness: 0.6 })); wing.scale.set(1, 1.3, 1); wing.position.x = s * 0.09; const piv = new THREE.Group(); piv.add(wing); piv.userData.s = s; b.add(piv); }); const bd = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.12, 4, 8), pm('#3a2a2a')); bd.rotation.x = Math.PI / 2; b.add(bd); b.userData.ph = Math.random() * 10; b.userData.c = new THREE.Vector3(-2 + i * 1.4, 1.5 + Math.random(), -1 + Math.random() * 2); g.add(b); room.butterflies.push(b); }
    // garden plots
    room.plots = [-1.45, 0, 1.45].map((x, i) => {
      const pg = new THREE.Group(); pg.position.set(x, 0, 1.25 - (i === 1 ? 0.25 : 0));
      const box = new THREE.Mesh(new RoundedBoxGeometry(1.05, 0.22, 0.78, 3, 0.06), pm('#a8703f')); box.position.y = 0.11; box.castShadow = box.receiveShadow = true; pg.add(box);
      const soil = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.06, 0.64, 2, 0.03), pm('#5a3a22', { roughness: 1 })); soil.position.y = 0.21; soil.receiveShadow = true; pg.add(soil);
      const plant = new THREE.Group(); plant.position.y = 0.24; pg.add(plant);
      pg.traverse(o => o.userData.hot = 'plot' + i); pg.userData.plot = i;
      g.add(pg); room.hot.push(pg);
      return { g: pg, plant, stage: -1, kind: null };
    });
    // watering can
    const can = new THREE.Group(); const cm = new THREE.MeshPhysicalMaterial({ color: '#3fb4ff', roughness: 0.3, clearcoat: 0.6 });
    const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.3, 24), cm); can.add(cb);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.4, 12), cm); sp.rotation.z = -1.0; sp.position.set(0.26, 0.08, 0); can.add(sp);
    const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.03, 0.05, 12), cm); rose.rotation.z = -1.0; rose.position.set(0.43, 0.2, 0); can.add(rose);
    const hdl = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 8, 20, Math.PI), cm); hdl.position.set(-0.05, 0.18, 0); hdl.rotation.z = 0.3; can.add(hdl);
    can.position.set(1.7, 0.15, 2.3); can.traverse(o => { o.castShadow = true; o.userData.hot = 'can'; }); g.add(can); room.can = can; room.hot.push(can);
    const tree = room.layout.tree; void tree;
  }

  // ---------- plots ----------
  async setPlot(i, kind, stage, plants) {
    const room = this.rooms.garden, p = room.plots[i];
    if (p.kind === kind && p.stage === stage) return;
    p.kind = kind; p.stage = stage;
    const g = p.plant; while (g.children.length) g.remove(g.children[0]);
    if (!kind || stage < 0) return;
    const def = plants.find(x => x.id === kind);
    const leafM = pm('#5fc44a');
    if (stage === 0) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 8, 0, TAU, 0, Math.PI / 2), pm('#6b4528', { roughness: 1 })); m.scale.y = 0.5; g.add(m); const s = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), pm('#d9b37a')); s.position.y = 0.06; g.add(s); }
    else if (stage === 1) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.12, 6), leafM); st.position.y = 0.06; g.add(st); [-1, 1].forEach(s => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), leafM); l.scale.set(1.5, 0.3, 0.8); l.position.set(s * 0.05, 0.12, 0); l.rotation.z = s * 0.4; g.add(l); }); }
    else if (stage === 2 || stage === 3) { const m = await this.furniture(stage === 2 ? 'plant_flatShort' : 'plant_bushSmall', stage === 2 ? 1.4 : 1.6, { kind: 'nature' }); g.add(m); }
    else if (stage === 4) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.45, 8), leafM); st.position.y = 0.22; g.add(st); const bud = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), pm('#7bd66a')); bud.scale.y = 1.4; bud.position.y = 0.47; g.add(bud); const leaf = await this.furniture('plant_flatShort', 1.2, { kind: 'nature' }); g.add(leaf); }
    else { const m = await this.furniture(def.model, stage === 5 ? 2.4 : 3.0, { kind: 'nature' }); g.add(m); }
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; } o.userData.hot = 'plot' + i; });
  }

  // ---------- time of day ----------
  hour() { return this.forceHour ?? new Date().getHours(); }
  setTimeOfDay(hour = this.hour()) {
    this.night = hour < 6 || hour >= 20;
    const evening = hour >= 18 && hour < 20;
    this.applyLighting(evening);
    Object.values(this.rooms).forEach(r => r.glass?.forEach(gl => { gl.material.map = skyTexture(this.night); gl.material.needsUpdate = true; }));
  }
  applyLighting(evening) {
    const id = this.roomId, dark = id === 'bed' && !this.lampOn;
    let hemi = 1.15, sun = 2.4, sunC = '#fff0db', sky = ['#4aa8ff', '#d8f1ff'], bg = '#f6e7d4';
    if (evening) { hemi = 0.95; sun = 1.6; sunC = '#ffb36b'; sky = ['#6a6fd6', '#ffb58a']; }
    if (this.night) { hemi = 0.55; sun = 0.6; sunC = '#9fb5ff'; sky = ['#0b1240', '#2b3a80']; bg = '#2a2f4a'; }
    if (dark) { hemi = 0.38; sun = 0.7; sunC = '#8fa0ff'; }
    this.hemi.intensity = hemi; this.hemi.color.set(dark ? '#8a9cff' : '#fff6ea');
    this.sun.intensity = sun; this.sun.color.set(sunC);
    this.scene.environmentIntensity = dark ? 0.06 : this.night ? 0.25 : 0.45;
    if (this.skyU) { this.skyU.top.value.set(sky[0]); this.skyU.bot.value.set(sky[1]); }
    this.scene.background.set(bg);
    const bed = this.rooms.bed; if (bed?.lampLight) { bed.lampLight.intensity = this.lampOn ? (this.night ? 6 : 3.5) : 0; bed.starMat.emissiveIntensity = dark ? 2.2 : 0.2; }
    this.dark = dark;
  }
  setLamp(on) { this.lampOn = on; this.applyLighting(this.hour() >= 18 && this.hour() < 20); }

  // ---------- camera ----------
  resize(w, h) {
    this.renderer.setSize(w, h, false); this.canvas.style.width = w + 'px'; this.canvas.style.height = h + 'px';
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.w = w; this.h = h;
    this.snapCamera();
  }
  camFor(id) {
    const c = CAMS[id], ox = ROOM_X[id];
    const target = new THREE.Vector3(c.target[0] + ox, c.target[1], c.target[2]);
    const pos = new THREE.Vector3(c.pos[0] + ox, c.pos[1], c.pos[2]);
    const aspect = this.camera.aspect || 0.5;
    const dir = pos.clone().sub(target); const dist0 = dir.length();
    const need = c.half / (Math.tan(THREE.MathUtils.degToRad(c.fov / 2)) * Math.min(aspect, 0.75));
    const dist = Math.max(dist0 * 0.85, need);
    pos.copy(target).add(dir.normalize().multiplyScalar(dist));
    return { pos, target, fov: c.fov };
  }
  snapCamera() { const c = this.camFor(this.roomId); this.camera.position.copy(c.pos); this.camera.fov = c.fov; this.camera.updateProjectionMatrix(); this.camLook = c.target.clone(); this.camera.lookAt(this.camLook); this.updateSunFor(this.roomId); }
  updateSunFor(id) { const ox = ROOM_X[id]; this.sun.position.set(ox - 3, 8, 6); this.sun.target.position.set(ox, 0, -0.5); }
  setRoom(id, instant) {
    const prev = this.roomId; this.roomId = id;
    Object.values(this.rooms).forEach(r => r.group.visible = r.id === id || (!instant && r.id === prev));
    this.updateSunFor(id);
    const to = this.camFor(id);
    if (instant) { this.snapCamera(); Object.values(this.rooms).forEach(r => r.group.visible = r.id === id); }
    else {
      const from = { pos: this.camera.position.clone(), target: this.camLook.clone() };
      // offset start so it glides in
      from.pos.copy(to.pos).add(new THREE.Vector3(0, 0.5, 1.6)); from.target.copy(to.target).add(new THREE.Vector3(0, 0.2, 0));
      Object.values(this.rooms).forEach(r => r.group.visible = r.id === id);
      this.camAnim = { from, to, t: 0, dur: 0.7 };
    }
    this.applyLighting(this.hour() >= 18 && this.hour() < 20);
  }
  roomOrigin(id = this.roomId) { return new THREE.Vector3(ROOM_X[id], 0, 0); }

  // ---------- particles ----------
  sprite(kind) { return this.spriteTex[kind] ||= spriteTex(kind); }
  emit(kind, pos, n = 6, o = {}) {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.sprite(kind), transparent: true, depthWrite: false, color: o.color || '#ffffff' }));
      m.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * (o.spread ?? 0.4), (Math.random() - 0.5) * (o.spread ?? 0.4) * 0.5, (Math.random() - 0.5) * (o.spread ?? 0.4) * 0.5));
      const s = (o.size || 0.18) * (0.7 + Math.random() * 0.6); m.scale.setScalar(s);
      m.renderOrder = 10;
      const v = o.vel ? o.vel.clone() : new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.8 + Math.random() * 0.8, (Math.random() - 0.5) * 0.4);
      if (o.vel) v.add(new THREE.Vector3((Math.random() - 0.5) * (o.jitter ?? 0.3), (Math.random() - 0.5) * (o.jitter ?? 0.3), (Math.random() - 0.5) * (o.jitter ?? 0.3)));
      this.scene.add(m);
      this.particles.push({ m, v, life: o.life || (1 + Math.random() * 0.6), t: 0, g: o.gravity ?? 0, s, grow: o.grow ?? 0.3, spin: (Math.random() - 0.5) * (o.spin ?? 0), onDie: o.onDie, floor: o.floor });
    }
  }
  updateParticles(dt) {
    this.particles = this.particles.filter(p => {
      p.t += dt; const k = p.t / p.life;
      if (k >= 1) { this.scene.remove(p.m); p.m.material.dispose(); p.onDie && p.onDie(p); return false; }
      p.v.y -= p.g * dt; p.m.position.addScaledVector(p.v, dt);
      if (p.floor !== undefined && p.m.position.y < p.floor) { p.t = p.life; }
      p.m.material.opacity = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, p.t * 8);
      p.m.scale.setScalar(p.s * (1 + p.grow * k)); p.m.material.rotation += p.spin * dt;
      return true;
    });
  }

  // ---------- per-frame ----------
  update(dt, ctx = {}) {
    this.clock += dt;
    if (this.camAnim) {
      const a = this.camAnim; a.t += dt; const k = Math.min(1, a.t / a.dur), e = 1 - Math.pow(1 - k, 3);
      this.camera.position.lerpVectors(a.from.pos, a.to.pos, e); this.camLook = a.from.target.clone().lerp(a.to.target, e); this.camera.fov = a.to.fov; this.camera.updateProjectionMatrix();
      if (k >= 1) this.camAnim = null;
    }
    // gentle idle camera sway (parallax)
    const sway = ctx.sway || 0;
    const c = this.camFor(this.roomId);
    if (!this.camAnim) { const tgt = c.pos.clone().add(new THREE.Vector3(sway * 0.25, 0, 0)); this.camera.position.lerp(tgt, 1 - Math.exp(-3 * dt)); this.camLook.lerp(c.target, 1 - Math.exp(-3 * dt)); }
    this.camera.lookAt(this.camLook);
    const room = this.rooms[this.roomId];
    if (this.roomId === 'home') {
      const b = room.ball, v = room.ballVel;
      if (v.lengthSq() > 1e-5 || b.position.y > 0.2) {
        v.y -= 9.8 * dt; b.position.addScaledVector(v, dt);
        if (b.position.y < 0.2) { b.position.y = 0.2; v.y = Math.abs(v.y) > 0.6 ? -v.y * 0.55 : 0; v.x *= 0.8; v.z *= 0.8; if (Math.abs(v.y) > 0.6) ctx.onBounce && ctx.onBounce(); }
        if (Math.abs(b.position.x) > 2.4) { v.x *= -0.7; b.position.x = Math.sign(b.position.x) * 2.4; }
        if (b.position.z < -1.4 || b.position.z > 1.6) { v.z *= -0.7; b.position.z = THREE.MathUtils.clamp(b.position.z, -1.4, 1.6); }
        v.x *= Math.exp(-0.6 * dt); v.z *= Math.exp(-0.6 * dt);
        b.rotation.x += v.z * dt * 5; b.rotation.z -= v.x * dt * 5;
        if (Math.abs(v.x) + Math.abs(v.z) < 0.05 && b.position.y <= 0.2 && Math.abs(v.y) < 0.01) v.set(0, 0, 0);
      }
      if (room.tvScreen.visible) this.drawTv();
    }
    if (this.roomId === 'garden') {
      room.clouds.forEach(cl => { cl.position.x += dt * 0.25; if (cl.position.x > 20) cl.position.x = -20; });
      room.butterflies.forEach((b, i) => { const t = this.clock + b.userData.ph; b.position.set(b.userData.c.x + Math.sin(t * 0.6) * 1.2, b.userData.c.y + Math.sin(t * 1.3) * 0.3, b.userData.c.z + Math.cos(t * 0.5) * 0.8); b.rotation.y = Math.atan2(Math.cos(t * 0.6), -Math.sin(t * 0.5)); b.children.forEach(w => { if (w.userData.s) w.rotation.y = w.userData.s * Math.sin(t * 18) * 0.9; }); void i; });
      room.can.rotation.z = THREE.MathUtils.lerp(room.can.rotation.z, ctx.canTilt || 0, 1 - Math.exp(-8 * dt));
    }
    this.updateParticles(dt);
  }
  drawTv() {
    const g = this.tvCtx, t = this.clock; const W = 256, H = 160;
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `hsl(${(t * 40) % 360},70%,65%)`); gr.addColorStop(1, `hsl(${(t * 40 + 60) % 360},70%,55%)`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = '#5fc46a'; g.fillRect(0, H * 0.75, W, H);
    const x = (t * 60) % (W + 80) - 40; g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(x, H * 0.75 - 18 - Math.abs(Math.sin(t * 6)) * 30, 18, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 6, H * 0.75 - 24 - Math.abs(Math.sin(t * 6)) * 30, 5, 0, TAU); g.fill();
    this.tvTex.needsUpdate = true;
  }
  render() { this.renderer.render(this.scene, this.camera); }
  pick(ndc, objects) { const rc = this.rc ||= new THREE.Raycaster(); rc.setFromCamera(ndc, this.camera); return rc.intersectObjects(objects, true); }
}
export { WALL_COLORS };
