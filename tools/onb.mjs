import puppeteer from 'puppeteer-core';
import { chromePath } from './chrome.mjs';
const [base, out] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: chromePath(), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion,IntensiveWakeUpThrottling'] });
const p = await b.newPage(); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (['error','warning','warn'].includes(m.type())) errs.push(m.type() + ' ' + m.text()); });
const W = ms => new Promise(r => setTimeout(r, ms));
await p.goto(base + '?hour=11', { waitUntil: 'networkidle0' }); await W(1500);
await p.screenshot({ path: out + '-onb1.png' });
await p.click('.onb [data-d="1"]'); await W(900); await p.screenshot({ path: out + '-onb2.png' });
await p.click('.onb #go'); await W(400); await p.mouse.move(120, 420); await p.mouse.down(); for (let i = 0; i < 4; i++) { await p.mouse.move(280, 440, { steps: 4 }); await p.mouse.move(120, 430, { steps: 4 }); } await p.screenshot({ path: out + '-nest.png' }); for (let i = 0; i < 4; i++) { await p.mouse.move(280, 440, { steps: 4 }); await p.mouse.move(120, 430, { steps: 4 }); } await p.mouse.up(); await W(900); for (let i = 0; i < 3; i++) { await p.click('.egg'); await W(350); } await p.screenshot({ path: out + '-egg.png' }); await p.click('.egg'); await W(350); await p.click('.egg'); await W(900); await p.screenshot({ path: out + '-hatch.png' }); await W(2600);
await W(600); await p.screenshot({ path: out + '-house.png' });
await p.click('#house [data-x="photo"]'); await W(2500); console.log('photo', await p.evaluate(() => { const i = document.querySelector('.photo img'); return i ? i.naturalWidth + 'x' + i.naturalHeight : 'none'; })); await p.click('#card .x'); await W(300);
await p.click('#house [data-x="shop"]'); await W(500); await p.click('#card .x'); await W(300); await p.click('#house [data-x="gift"]'); await W(500); await p.click('#card .x'); await W(300);
await p.setViewport({ width: 360, height: 580 }); await p.evaluate(() => { BIRGA.S.lang = 'ru'; }); for (const r of ['home', 'kitchen', 'bath', 'bed', 'garden']) { await p.evaluate(r => { BIRGA.house.room = ''; BIRGA.house.go(r); }, r); await W(1100); await p.screenshot({ path: out + '-s-' + r + '.png' }); }
await p.click('#house [data-x="games"]'); await W(500); await p.click('#card [data-g="catch"]'); await W(2000); await p.screenshot({ path: out + '-game.png' });
console.log(errs.filter(e => !/favicon|404/.test(e)).join('\n') || 'no errors');
await b.close();
