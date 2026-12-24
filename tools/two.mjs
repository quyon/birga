// Two players in one headless browser (shared localStorage + BroadcastChannel = the ?net=local "server").
import puppeteer from 'puppeteer-core';
import { chromePath } from './chrome.mjs';
export const W = ms => new Promise(r => setTimeout(r, ms));
export async function twoPlayers(base, saves, query = 'hour=13') {
  const browser = await puppeteer.launch({ executablePath: chromePath(), args: ['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion,IntensiveWakeUpThrottling'], protocolTimeout: 30000 });
  const errs = [], fails = [];
  const check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) fails.push(what); };
  let front = null;
  async function player(profile) {
    const p = await browser.newPage(); await p.setViewport({ width: 390, height: 844 });
    p.on('pageerror', e => errs.push(profile + ' PAGEERR ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errs.push(profile + ' ' + m.text()); });
    await p.evaluateOnNewDocument((k, v) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, 'birga.save.v1.' + profile, JSON.stringify({ last: Date.now(), daily: { last: Date.now(), streak: 1 }, ...(saves[profile] || {}) }));
    await p.goto(`${base}?view=pet&net=local&profile=${profile}&${query}`, { waitUntil: 'networkidle0' }); await W(1200);
    // headless Chrome freezes background tabs: bring a page to the front before touching it
    for (const m of ['click', 'type', '$eval', '$$eval', '$', 'evaluate', 'screenshot', 'reload']) {
      const f = p[m].bind(p); p[m] = async (...a) => { if (front !== p) { await p.bringToFront(); front = p; await W(150); } return f(...a); };
    }
    front = p; return p;
  }
  const A = await player('a');
  await A.evaluate(() => localStorage.removeItem('birga.net.db'));
  const B = await player('b');
  const pair = async () => {
    await A.click('#chatbtn'); await W(400); await A.click('#mkcode'); await W(500);
    const code = await A.$eval('.bigcode', e => e.textContent.trim());
    await B.click('#chatbtn'); await W(400); await B.type('#jcode', code); await B.click('#join'); await W(1000);
    await A.click('.chead .cx'); await B.click('.chead .cx'); await W(400);
    return code;
  };
  const done = async () => {
    console.log(errs.filter(e => !/favicon|404/.test(e)).join('\n') || 'no page errors');
    console.log(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
    await browser.close(); process.exit(fails.length ? 1 : 0);
  };
  return { browser, player, A, B, check, pair, done };
}
