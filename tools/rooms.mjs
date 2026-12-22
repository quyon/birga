import puppeteer from 'puppeteer-core';
import { chromePath } from './chrome.mjs';
const [base, outPrefix, animal='cat', hour='13'] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: chromePath(), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion,IntensiveWakeUpThrottling'] });
const p = await b.newPage(); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ' ' + m.text()); });
await p.evaluateOnNewDocument((animal) => { if (!localStorage.getItem('birga.save.v1')) localStorage.setItem('birga.save.v1', JSON.stringify({ animal, petName: 'Momiq', last: Date.now(), daily: { last: Date.now(), streak: 1 } })); }, animal);
await p.goto(base + '?view=pet&hour=' + hour, { waitUntil: 'networkidle0' });
await new Promise(r => setTimeout(r, 1500));
for (const room of ['home', 'kitchen', 'bath', 'bed', 'garden']) {
  if (room !== 'home') { await p.click(`.navb[data-r="${room}"]`); await new Promise(r => setTimeout(r, 1200)); }
  await p.screenshot({ path: `${outPrefix}-${room}.png` });
}
console.log(errs.filter(e => !/favicon/.test(e)).join('\n') || 'no errors');
await b.close();
