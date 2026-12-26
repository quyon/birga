// Films the four scenes of media.html into bot/media: node bot/tools/film.mjs http://localhost:8765/ [stills folder or ''] [scenes]
import { execFileSync } from 'node:child_process'; import { mkdirSync, writeFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { chromePath } from '../../tools/chrome.mjs';
const puppeteer = (await import(createRequire(new URL('../../tools/x.js', import.meta.url)).resolve('puppeteer-core'))).default, [base, still] = process.argv.slice(2), FPS = 20, N = 80, out = new URL('../media/', import.meta.url).pathname;
const b = await puppeteer.launch({ executablePath: chromePath(), args: ['--no-sandbox'] }), p = await b.newPage(); p.on('pageerror', e => console.error(e.message)); await p.setViewport({ width: 960, height: 540 }); await p.goto(base + 'bot/tools/media.html', { waitUntil: 'networkidle0' }); await p.waitForFunction(() => window.make);
for (const k of (process.argv[4] || 'night,day,dead,safe,win,lose,hello').split(',')) {
  await p.evaluate(k => { make(k); for (let i = 0; i < 40; i++) for (const q of pets) q.update(0.05); }, k); const dir = `/tmp/film/${k}`; mkdirSync(dir, { recursive: true });
  for (let i = 0; i < N; i++) { if (still && ![0, 25, 44, 60].includes(i)) continue; await p.evaluate((k, t) => frame(k, t, 0.05), k, i / FPS); const f = await p.screenshot({ type: 'jpeg', quality: 95 }); writeFileSync(still ? `${still}/${k}-${i}.jpg` : `${dir}/${String(i).padStart(3, '0')}.jpg`, f); }
  if (!still) execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', `${dir}/%03d.jpg`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-preset', 'slow', '-movflags', '+faststart', `${out}${k}.mp4`]);
}
await b.close();
