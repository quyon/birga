// BIRGA — mini-games (2D canvas overlay). Each ends with a score -> coins.
const TAU = Math.PI * 2;
const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

export async function runGame(id, host, { thumbs, sound, pet, onEnd, lang = 'uz' }) {
  const wrap = document.createElement('div'); wrap.className = 'mg';
  const cv = document.createElement('canvas'); wrap.appendChild(cv);
  const hud = document.createElement('div'); hud.className = 'mg-hud'; wrap.appendChild(hud);
  const quit = document.createElement('button'); quit.className = 'mg-x'; quit.setAttribute('aria-label', 'close'); quit.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'; wrap.appendChild(quit);
  host.appendChild(wrap);
  const dpr = Math.min(2, devicePixelRatio || 1);
  const W = wrap.clientWidth, H = wrap.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const g = cv.getContext('2d'); g.scale(dpr, dpr);
  const imgs = (await Promise.all(thumbs.map(loadImg))).filter(Boolean);
  let score = 0, alive = true, raf;
  const end = () => { if (!alive) return; alive = false; cancelAnimationFrame(raf); wrap.remove(); onEnd(score); };
  quit.onclick = () => { score = Math.floor(score / 2); end(); };
  const setHud = (a, b) => { hud.innerHTML = `<span>${a}</span><span>${b}</span>`; };
  const L = { uz: ['Ochko', 'Vaqt', 'Jon', 'Juftlik'], ru: ['Очки', 'Время', 'Жизни', 'Пары'], en: ['Score', 'Time', 'Lives', 'Pairs'] }[lang];

  if (id === 'catch') {
    let x = W / 2, lives = 3, t = 0, spawn = 0, items = [], last = performance.now();
    const basketY = H - 150;
    const mv = e => { const r = cv.getBoundingClientRect(); x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left; };
    cv.addEventListener('pointermove', mv); cv.addEventListener('pointerdown', mv); cv.addEventListener('touchmove', e => { e.preventDefault(); mv(e); }, { passive: false });
    const loop = now => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt; spawn -= dt;
      if (spawn < 0) { spawn = Math.max(0.35, 0.9 - t * 0.01); const rock = Math.random() < 0.18 + Math.min(0.15, t * 0.003); items.push({ x: 30 + Math.random() * (W - 60), y: -40, v: 160 + t * 6 + Math.random() * 60, rock, img: imgs[Math.floor(Math.random() * imgs.length)], r: Math.random() * TAU }); }
      g.clearRect(0, 0, W, H);
      const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#8fd6ff'); sky.addColorStop(1, '#d9f5c8'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
      g.fillStyle = '#7cc46b'; g.fillRect(0, H - 90, W, 90);
      items.forEach(it => { it.y += it.v * dt; it.r += dt * 2; g.save(); g.translate(it.x, it.y); g.rotate(it.r);
        if (it.rock) { g.fillStyle = '#8a8f99'; g.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, rr = 22 + (i % 2) * 6; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.fill(); g.fillStyle = '#a9aeb8'; g.beginPath(); g.arc(-6, -6, 7, 0, TAU); g.fill(); }
        else if (it.img) g.drawImage(it.img, -32, -32, 64, 64); g.restore();
        if (!it.done && it.y > basketY - 20 && it.y < basketY + 30 && Math.abs(it.x - x) < 60) { it.done = true; if (it.rock) { lives--; sound.play('error'); navigator.vibrate?.(80); } else { score += 1; sound.play('pop'); } }
      });
      items = items.filter(it => !it.done && it.y < H + 50);
      // basket
      g.save(); g.translate(x, basketY);
      g.fillStyle = '#c98b4e'; g.beginPath(); g.moveTo(-62, -18); g.lineTo(62, -18); g.lineTo(48, 34); g.lineTo(-48, 34); g.closePath(); g.fill();
      g.strokeStyle = '#a06a34'; g.lineWidth = 3; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 22, -18); g.lineTo(i * 18, 34); g.stroke(); }
      g.fillStyle = '#e8b06a'; g.fillRect(-66, -24, 132, 10); g.restore();
      setHud(`${L[0]}: ${score}`, `${L[2]}: ${'♥'.repeat(Math.max(0, lives))}`);
      if (lives <= 0) return end();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  if (id === 'bubble') {
    let t = 30, bubbles = [], last = performance.now(), spawn = 0, combo = 0, pops = [];
    const tap = e => { const r = cv.getBoundingClientRect(); const px = e.clientX - r.left, py = e.clientY - r.top; let hit = false;
      for (const b of bubbles) if (!b.dead && Math.hypot(b.x - px, b.y - py) < b.r + 8) { b.dead = true; hit = true; combo++; score += b.gold ? 5 : 1 + Math.min(3, Math.floor(combo / 5)); pops.push({ x: b.x, y: b.y, r: b.r, t: 0, c: b.c }); sound.play('pop'); navigator.vibrate?.(10); break; }
      if (!hit) combo = 0; };
    cv.addEventListener('pointerdown', tap);
    const cols = ['#ff8fb5', '#8fd3ff', '#ffd34d', '#9be3a3', '#c59bff'];
    const loop = now => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t -= dt; spawn -= dt;
      if (spawn < 0) { spawn = 0.28; const gold = Math.random() < 0.07; bubbles.push({ x: 30 + Math.random() * (W - 60), y: H + 40, r: gold ? 26 : 24 + Math.random() * 22, v: 90 + Math.random() * 90 + (30 - t) * 3, w: Math.random() * TAU, c: gold ? '#ffc928' : cols[Math.floor(Math.random() * cols.length)], gold }); }
      g.clearRect(0, 0, W, H); const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#a9e4ff'); bg.addColorStop(1, '#e7f7ff'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      bubbles.forEach(b => { b.y -= b.v * dt; b.w += dt * 2; const bx = b.x + Math.sin(b.w) * 10;
        const gr = g.createRadialGradient(bx - b.r * 0.35, b.y - b.r * 0.35, 2, bx, b.y, b.r); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.45, b.c + '55'); gr.addColorStop(1, b.c + 'cc');
        g.fillStyle = gr; g.beginPath(); g.arc(bx, b.y, b.r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 2; g.stroke(); b.x2 = bx; });
      bubbles.forEach(b => b.x = b.x2 !== undefined ? b.x : b.x);
      bubbles = bubbles.filter(b => !b.dead && b.y > -60);
      pops = pops.filter(p => { p.t += dt; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.fillStyle = p.c; g.beginPath(); g.arc(p.x + Math.cos(a) * p.r * (1 + p.t * 4), p.y + Math.sin(a) * p.r * (1 + p.t * 4), 4 * (1 - p.t * 3), 0, TAU); g.fill(); } return p.t < 0.3; });
      setHud(`${L[0]}: ${score}`, `${L[1]}: ${Math.max(0, Math.ceil(t))}`);
      if (t <= 0) return end();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  if (id === 'memory') {
    const N = 8, pool = imgs.slice(0, N);
    let cards = [...pool, ...pool].map((img, i) => ({ img, k: i % N, open: false, done: false, flip: 0 })).sort(() => Math.random() - 0.5);
    let first = null, lock = false, moves = 0, found = 0, t0 = performance.now(), last = t0;
    const cols = 4, rows = 4, pad = 12, top = 90; const cw = (W - pad * (cols + 1)) / cols, ch = Math.min(cw * 1.2, (H - top - 140 - pad * (rows + 1)) / rows);
    const rect = i => ({ x: pad + (i % cols) * (cw + pad), y: top + pad + Math.floor(i / cols) * (ch + pad) });
    cv.addEventListener('pointerdown', e => { if (lock) return; const r = cv.getBoundingClientRect(); const px = e.clientX - r.left, py = e.clientY - r.top;
      cards.forEach((c, i) => { const p = rect(i); if (px > p.x && px < p.x + cw && py > p.y && py < p.y + ch && !c.open && !c.done) {
        c.open = true; sound.play('click');
        if (!first) first = c; else { moves++; const a = first, b = c; first = null; lock = true;
          setTimeout(() => { if (a.k === b.k) { a.done = b.done = true; found++; score += 3; sound.play('coin'); } else { a.open = b.open = false; } lock = false; if (found === N) { score += Math.max(0, 20 - moves); setTimeout(end, 500); } }, 650); }
      } }); });
    const loop = now => {
      const dt = (now - last) / 1000; last = now;
      g.clearRect(0, 0, W, H); const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#ffe7c2'); bg.addColorStop(1, '#ffd0e0'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      cards.forEach((c, i) => { c.flip += ((c.open || c.done ? 1 : 0) - c.flip) * Math.min(1, dt * 12); const p = rect(i), sx = Math.abs(Math.cos(c.flip * Math.PI)); g.save(); g.translate(p.x + cw / 2, p.y + ch / 2); g.scale(sx, 1);
        const showFace = c.flip > 0.5; rr(g, -cw / 2, -ch / 2, cw, ch, 14); g.fillStyle = showFace ? (c.done ? '#e9ffe9' : '#ffffff') : '#ff8fb5'; g.fill();
        if (showFace) { c.img && g.drawImage(c.img, -cw * 0.4, -cw * 0.4, cw * 0.8, cw * 0.8); } else { g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-30, -6, -14, -28, 0, -10); g.bezierCurveTo(14, -28, 30, -6, 0, 14); g.fill(); }
        g.restore(); });
      setHud(`${L[3]}: ${found}/${N}`, `${L[1]}: ${Math.floor((now - t0) / 1000)}s`);
      if (alive) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }
  void pet;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
