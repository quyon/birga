import { createServer } from 'node:http'; import { Tg } from './tg.js'; import { Store } from './store.js'; import { Bot, TIMES } from './bot.js'; import { Accounts } from './accounts.js'; import { Wallet } from './wallet.js';
const token = (process.env.BOT_TOKEN || '').trim(); if (!token) { console.error('BOT_TOKEN yo‘q. Railway → Variables bo‘limiga qo‘shing, bot o‘zi ishga tushadi.'); setInterval(() => {}, 1e9); await new Promise(() => {}); }
const dir = process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || './data'; if (process.env.RAILWAY_PROJECT_ID && !process.env.RAILWAY_VOLUME_MOUNT_PATH) console.warn('Diqqat: volume ulanmagan, qayta ishga tushganda natijalar o‘chadi.');
// Diamonds are sold by the Supabase function "pay": one bot has one listener, so payments are handed over from here.
const { PAY_URL, WEBHOOK_SECRET, APP_URL, FAST } = process.env, pay = PAY_URL && WEBHOOK_SECRET ? async u => { for (let i = 0; i < 4; i++) { try { const r = await fetch(PAY_URL, { method: 'POST', headers: { 'content-type': 'application/json', 'x-telegram-bot-api-secret-token': WEBHOOK_SECRET }, body: JSON.stringify(u), signal: AbortSignal.timeout(8000) }); if (r.ok) return; console.error('pay', r.status); } catch (e) { console.error('pay', e.name); } await new Promise(r => setTimeout(r, 1500 * (i + 1))); } } : null;
const store = new Store(dir), tg = new Tg(token, process.env.TG_API), bot = new Bot(tg, store, { pay, ...(APP_URL ? { app: APP_URL } : {}), ...(FAST ? { times: Object.fromEntries(Object.entries(TIMES).map(([k, v]) => [k, v / +FAST])) } : {}) });
const me = await bot.start(); console.log(`@${me.username} ishga tushdi, davom etayotgan o‘yinlar: ${Object.keys(store.d.games).length}`);
let live = true; const timer = setInterval(() => bot.tick(), 500);
const acc = new Accounts(store, { token, url: process.env.SUPABASE_URL || 'https://ugffacnrnonivsppwlrq.supabase.co', key: process.env.SUPABASE_KEY || 'sb_publishable_PTly-YCmY6hbz-DBCZoyKA_-ZKJGs9i' }); // the public key
const wallet = new Wallet(store, { token }), given = wallet.grants(process.env.GRANTS); bot.wallet = wallet; bot.owners = new Set(String(process.env.OWNERS || '').split(',').map(Number).filter(Boolean)); if (given) console.log(`olmos qo‘yildi: ${given} ta hisob`);
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', 'content-type': 'application/json', 'cache-control': 'no-store' };
if (process.env.PORT) createServer(async (q, s) => {
  const end = (c, o) => { s.writeHead(c, cors); s.end(JSON.stringify(o)); }; if (q.method === 'OPTIONS') return end(204, {}); const path = q.url.split('?')[0]; if (q.method !== 'POST' || !['/session', '/shop'].includes(path)) return end(200, { ok: true, games: Object.values(store.d.games).filter(g => g.phase !== 'lobby').length });
  try { let b = ''; for await (const c of q) { b += c; if (b.length > 12000) return end(413, { error: 'big' }); } const o = JSON.parse(b); end(...(path === '/shop' ? wallet.ask(o) : await acc.session(o))); } catch { if (!s.headersSent) end(400, { error: 'bad' }); }
}).listen(process.env.PORT);
setInterval(() => bot.latest().catch(() => {}), 300e3); const stop = () => { if (!live) return; live = false; clearInterval(timer); store.flush(); setTimeout(() => process.exit(0), 300); }; process.on('SIGTERM', stop); process.on('SIGINT', stop);
process.on('unhandledRejection', e => console.error('unhandled', e));
while (live) {
  let j; try { j = await tg.raw('getUpdates', { offset: store.d.offset, timeout: 25, allowed_updates: ['message', 'callback_query', 'my_chat_member', 'pre_checkout_query'] }, 40000); } catch { await new Promise(r => setTimeout(r, 1500)); continue; }
  if (!j.ok) { console.error('getUpdates', j.error_code, j.description); if (j.error_code === 401) process.exit(1); await new Promise(r => setTimeout(r, j.error_code === 409 ? 4000 : 2000)); continue; }
  for (const u of j.result) { store.d.offset = u.update_id + 1; bot.handle(u); } if (j.result.length) store.touch();
}
