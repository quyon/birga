// Garden through the year (?month=): snow and snowman, leaves, butterflies; sky follows the clock.
// node seasons.mjs http://localhost:8765/index.html /tmp/s
import puppeteer from 'puppeteer-core';
import { chromePath } from './chrome.mjs';
const [base, out = 'season'] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: chromePath(), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion,IntensiveWakeUpThrottling'] });
const W = ms => new Promise(r => setTimeout(r, ms)), fails = [], errs = [];
const check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) fails.push(what); };
const p = await b.newPage(); await p.setViewport({ width: 390, height: 844 }); p.on('pageerror', e => errs.push(e.message));
await p.evaluateOnNewDocument(() => localStorage.setItem('birga.save.v1', JSON.stringify({ animal: 'fox', petName: 'Tulki', last: Date.now(), daily: { last: Date.now(), streak: 1 } })));
const seen = {};
for (const [name, m, hour] of [['winter', 1, 13], ['spring', 4, 13], ['summer', 7, 13], ['autumn', 10, 13], ['winternight', 12, 23]]) {
  await p.goto(`${base}?view=pet&month=${m}&hour=${hour}`, { waitUntil: 'networkidle0' }); await W(500);
  await p.evaluate(() => window.BIRGA.goRoom('garden')); await W(1100);
  seen[name] = await p.evaluate(() => ({ snow: document.querySelectorAll('circle.fall').length, leaves: document.querySelectorAll('image.fall').length, man: !!document.querySelector('#snowman'), bugs: window.BIRGA.scene.ambient.length }));
  await p.screenshot({ path: `${out}-${name}.png` });
  if (name === 'winter') {
    const y1 = await p.evaluate(() => window.BIRGA.scene.falling.map(f => f.y)); await W(400); const y2 = await p.evaluate(() => window.BIRGA.scene.falling.map(f => f.y));
    check(y2.filter((y, i) => y > y1[i]).length > 25, 'snow falls');
    await p.evaluate(() => window.BIRGA.brain.interrupt(100));
    const r = await p.$eval('#snowman', e => { const q = e.getBoundingClientRect(); return { x: q.right - 24, y: q.top + q.height * 0.6 }; });
    await p.mouse.click(r.x, r.y); await W(100);
    check(await p.evaluate(() => window.BIRGA.pet.has('laugh')), 'tapping the snowman makes the pet laugh');
    await p.evaluate(() => { const { scene, brain } = window.BIRGA; scene.forceHour = 23; brain.cool = 100; });
    check(await p.evaluate(() => window.BIRGA.scene.stale()), 'nightfall is noticed');
    check(await p.waitForFunction(() => !window.BIRGA.scene.stale() && !!window.BIRGA.scene.sky.moon, { timeout: 12000 }).then(() => true, () => false), 'the open garden turns to night by itself');
  }
}
check(seen.winter.snow > 20 && seen.winter.man && !seen.winter.leaves && !seen.winter.bugs, 'winter: snow and snowman, no butterflies');
check(seen.autumn.leaves > 5 && !seen.autumn.man && !seen.autumn.snow, 'autumn: falling leaves');
check(!seen.summer.snow && !seen.summer.leaves && !seen.summer.man && seen.summer.bugs === 3, 'summer: unchanged, butterflies');
check(!seen.spring.snow && seen.spring.bugs === 3 && seen.winternight.snow > 20, 'spring has butterflies, winter night has snow');
console.log(errs.join('\n') || 'no page errors'); console.log(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
await b.close(); process.exit(fails.length ? 1 : 0);
