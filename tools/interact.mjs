import puppeteer from 'puppeteer-core';
import { chromePath } from './chrome.mjs';
const [base, out, animal = 'cat'] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: chromePath(), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion,IntensiveWakeUpThrottling'] });
const p = await b.newPage(); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ' ' + m.text()); });
await p.evaluateOnNewDocument((animal) => { localStorage.setItem('birga.save.v1', JSON.stringify({ animal, petName: 'Momiq', last: Date.now(), coins: 2000, daily: { last: Date.now(), streak: 1 }, needs: { hunger: 40, happy: 60, hygiene: 30, energy: 50 }, fridge: { apple: 2, shrimp: 2, chili: 1, osh: 1 } })); }, animal);
const W = ms => new Promise(r => setTimeout(r, ms));
const shot = async n => p.screenshot({ path: `${out}-${n}.png` });
const scr = (x, y) => p.evaluate((x, y) => { const s = window.BIRGA.scene.toScreen(x, y); const r = document.querySelector('#app').getBoundingClientRect(); return { x: s.x + r.left, y: s.y + r.top }; }, x, y);
const petPt = n => p.evaluate(n => { const q = window.BIRGA.pet.point(n); const s = window.BIRGA.scene.toScreen(q.x, q.y); const r = document.querySelector('#app').getBoundingClientRect(); return { x: s.x + r.left, y: s.y + r.top }; }, n);
const drag = async (a, bb, steps = 20) => { await p.mouse.move(a.x, a.y); await p.mouse.down(); for (let i = 1; i <= steps; i++) { await p.mouse.move(a.x + (bb.x - a.x) * i / steps, a.y + (bb.y - a.y) * i / steps); await W(16); } await p.mouse.up(); };
await p.goto(base + '?view=pet&hour=20', { waitUntil: 'networkidle0' }); await W(1500);
// TV
await p.click('.tool[data-t="tv"]'); await W(1800); await shot('tv');
await p.click('.tool[data-t="ch"]'); await W(400); await p.click('.tool[data-t="ch"]'); await W(1200); await shot('tv2');
await p.click('.tool[data-t="big"]'); await W(1500); await shot('bigtv'); await p.click('#card .x'); await W(400);
// kitchen feed
await p.click('.navb[data-r="kitchen"]'); await W(1200);
const food = await p.evaluate(() => { const e = document.querySelector('[data-food="shrimp"]') || document.querySelector('[data-food]'); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
const mouth = await petPt('mouth');
await p.mouse.move(food.x, food.y); await p.mouse.down(); for (let i = 1; i <= 15; i++) { await p.mouse.move(food.x + (mouth.x - food.x) * i / 15, food.y + (mouth.y - food.y) * i / 15); await W(16); }
await W(200); await shot('eatopen'); await p.mouse.up(); await W(2200); await shot('eaten');
// bath
await p.click('.navb[data-r="bath"]'); await W(1200);
await p.click('.tool[data-t="sponge"]'); await W(200);
const h = await petPt('head'), bl = await petPt('neck');
await p.mouse.move(h.x - 70, h.y); await p.mouse.down(); for (let i = 0; i < 60; i++) { await p.mouse.move(h.x - 70 + (i % 10) * 16, h.y - 40 + Math.floor(i / 10) * 26); await W(16); } await p.mouse.up(); await W(300); await shot('foam');
const sh = await scr(290, 300); await p.mouse.move(sh.x, sh.y); await p.mouse.down(); for (let i = 0; i < 40; i++) { await p.mouse.move(sh.x - 40 - (i % 20) * 8, sh.y + 30); await W(30); } await shot('shower'); await p.mouse.up(); await W(300);
// bed at night
await p.click('.navb[data-r="bed"]'); await W(1200); await p.click('.tool[data-t="sleep"]'); await W(2800); await p.click('.tool[data-t="lamp"]'); await W(2500); await shot('sleep');
await p.click('.tool[data-t="wake"]'); await W(800);
// garden
await p.click('.navb[data-r="garden"]'); await W(1200); await p.click('.tool[data-t="seeds"]'); await W(500); await p.click('#card [data-p="rose"]'); await W(600);
await p.evaluate(() => { const S = window.BIRGA.S; S.plots[1] = { kind: 'sunflower', stage: 6, needsWater: false, wateredAt: 0 }; S.plots[2] = { kind: 'carrot', stage: 3, needsWater: false, wateredAt: Date.now() }; window.BIRGA.scene.setPlots(S.plots); });
await W(300); await shot('garden');
// panels
await p.click('.navb[data-r="kitchen"]'); await W(1000); await p.click('.tool[data-t="shop"]'); await W(800); await shot('shop'); await p.click('#card .x'); await W(300);
await p.click('.side.r [data-a="wear"]'); await W(500); await p.click('#card [data-o="doppi"]'); await W(600); await shot('wear'); await p.click('#card .x'); await W(300);
await p.click('.navb[data-r="home"]'); await W(1000); await p.click('.side.r [data-a="furn"]'); await W(500); await p.click('#card [data-o="sofa-pink"]'); await W(800); await shot('furn');
console.log(errs.filter(e => !/favicon/.test(e)).join('\n') || 'no errors');
await b.close();
