// Deploy with "Verify JWT" OFF. Secrets: BOT_TOKEN, WEBHOOK_SECRET (any long random text), ADMIN_ID (your Telegram id), APP_URL.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';
import { handle } from './core.js';
const env = (k: string) => Deno.env.get(k) || '', sb = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'));
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'content-type': 'application/json' };
const must = (r: { data: unknown; error: unknown }) => { if (r.error) throw r.error; return r.data; };
const d = {
  token: env('BOT_TOKEN'), secret: env('WEBHOOK_SECRET'), admin: Number(env('ADMIN_ID')) || 0, app: env('APP_URL'),
  tg: async (m: string, p: unknown) => { const o = await (await fetch(`https://api.telegram.org/bot${env('BOT_TOKEN')}/${m}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(p) })).json(); if (!o.ok) throw new Error(m + ': ' + o.description); return o.result; },
  db: {
    wallet: async (id: number) => (must(await sb.from('wallets').select('gems,items').eq('tg_id', id).maybeSingle())) || { gems: 0, items: [] },
    add: async (c: string, id: number, pack: string, stars: number, gems: number) => must(await sb.rpc('gems_add', { p_charge: c, p_tg: id, p_pack: pack, p_stars: stars, p_gems: gems })),
    buy: async (id: number, item: string, price: number) => must(await sb.rpc('gems_buy', { p_tg: id, p_item: item, p_price: price })),
  },
};
Deno.serve(async (r: Request) => {
  if (r.method === 'OPTIONS') return new Response(null, { headers: cors }); if (r.method !== 'POST') return new Response('BIRGA');
  try { if (!d.token || !d.secret) throw new Error('secrets are not set'); const h = r.headers.get('x-telegram-bot-api-secret-token'), [status, out] = await handle({ body: await r.json(), ...(h === null ? {} : { telegram: h }) }, d); return new Response(JSON.stringify(out), { status, headers: cors }); }
  catch (e) { console.error(e); return new Response('{"error":"server"}', { status: 500, headers: cors }); } // Telegram repeats a failed delivery
});
