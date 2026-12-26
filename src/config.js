// Supabase project for the partner chat. The anon key is a public, browser-safe key;
// all access is limited by Row Level Security in supabase/schema.sql.
export const NET_CONFIG = {
  url: 'https://ugffacnrnonivsppwlrq.supabase.co',
  key: 'sb_publishable_PTly-YCmY6hbz-DBCZoyKA_-ZKJGs9i',
  // Telegram direct link of the Mini App (BotFather -> /newapp), e.g. 'https://t.me/birga_bot/app'.
  // When set, invite links open the game inside Telegram with startapp=pair_<code>.
  tgApp: '',
  // The bot's username without @ (bot/). When set, invites are t.me/<bot>?start=pair_<code> and the games menu offers the group game.
  bot: 'BirgaPlaybot',
  // The bot's own address (bot/src/accounts.js): inside Telegram it gives every Telegram account its own BIRGA account.
  auth: 'https://birga-bot-production.up.railway.app',
  // Diamond wallets (bot/src/wallet.js). Selling diamonds for Stars is a separate step: until the server says `sales`, the packs stay closed.
  payUrl: 'https://birga-bot-production.up.railway.app/shop',
};
