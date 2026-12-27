import { start } from './app.js';
const { env } = process, dir = env.DATA_DIR || env.RAILWAY_VOLUME_MOUNT_PATH || './data', token = (env.BOT_TOKEN || '').trim(); if (env.RAILWAY_PROJECT_ID && !env.RAILWAY_VOLUME_MOUNT_PATH) { console.error('No volume: nothing may be written here.'); process.exit(1); }
if (!token) console.error('BOT_TOKEN is missing: people from Telegram cannot sign in.');
const s = await start({ dir, token, port: +env.PORT || 8080, bot: env.BOT_URL || 'https://birga-bot-production.up.railway.app', oldUntil: env.OLD_UNTIL ? Date.parse(env.OLD_UNTIL) : Infinity, old: env.OLD === 'off' ? null : { url: 'https://ugffacnrnonivsppwlrq.supabase.co', key: 'sb_publishable_PTly-YCmY6hbz-DBCZoyKA_-ZKJGs9i' } }); // the public key
try { s.db.backup(); } catch (e) { console.error('backup', e.message); }
console.log('BIRGA server is up', JSON.stringify(s.db.stats())); let off = false; const stop = async () => { if (off) return; off = true; await s.stop(); process.exit(0); }; process.on('SIGTERM', stop); process.on('SIGINT', stop); process.on('unhandledRejection', e => console.error('unhandled', e));
