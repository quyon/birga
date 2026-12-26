# «Tortni kim yedi?» — Telegram guruh o‘yini
Node 20+, hech qanday paket kerak emas. Ma’lumot bitta JSON faylda (volume ichida).

- `src/game.js` qoidalar · `src/ai.js` hayvon o‘yinchilar · `src/texts.js` hamma matnlar · `src/bot.js` bosqichlar va tugmalar · `src/tg.js` Telegram · `src/store.js` saqlash
- Vaqtlar: `TIMES` (`bot.js`). Tort hajmi: `CAKE` (`game.js`), o‘zgartirsangiz `node test/balance.mjs` bilan tekshiring.
- Testlar: `node test/play.mjs` (yuzlab to‘liq o‘yin), `node test/e2e.mjs` (haqiqiy jarayon + qayta ishga tushish)

## Railway
Repo `quyon/birga`, Root Directory `/bot`, config `/bot/railway.json`, volume `/data`, Variables: `BOT_TOKEN`. Token hech qachon repoga yozilmaydi.
