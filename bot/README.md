# BIRGA boti
Bitta bot: shaxsiy chatda BIRGA ilovasini ochadi (taklif havolasi `?start=pair_KOD`), guruhda «Tortni kim yedi?» o‘yinini olib boradi.
Node 20+, hech qanday paket kerak emas. Ma’lumot bitta JSON faylda (volume ichida).

- `src/game.js` qoidalar · `src/ai.js` hayvon o‘yinchilar · `src/texts.js` hamma matnlar · `src/bot.js` bosqichlar va tugmalar · `src/tg.js` Telegram · `src/store.js` saqlash
- Vaqtlar: `TIMES` (`bot.js`). Tort hajmi: `CAKE` (`game.js`), o‘zgartirsangiz `node test/balance.mjs` bilan tekshiring.
- Testlar: `node test/play.mjs` (yuzlab to‘liq o‘yin), `node test/e2e.mjs` (haqiqiy jarayon + qayta ishga tushish)

## Railway
Repo `quyon/birga`, Root Directory `/bot`, watch `/bot/**`, start `node src/index.js`, volume `/data`. Variables: `BOT_TOKEN`; olmos sotilganda `PAY_URL` va `WEBHOOK_SECRET` (bot tinglab turgani uchun `pay` funksiyasiga webhook o‘rnatilmaydi). Tokenlar repoga yozilmaydi.
