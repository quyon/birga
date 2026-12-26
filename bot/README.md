# BIRGA boti
Bitta bot: shaxsiy chatda BIRGA ilovasini ochadi (taklif havolasi `?start=pair_KOD`), guruhda «Tortni kim yedi?» o‘yinini olib boradi.
Node 20+, hech qanday paket kerak emas. Ma’lumot bitta JSON faylda (volume ichida).

- `src/game.js` qoidalar · `src/texts.js` hamma matnlar · `src/bot.js` bosqichlar, tugmalar, jimlik · `src/tg.js` Telegram · `src/store.js` saqlash
- Tartib True Mafia'dagidek: rol va tungi tanlov shaxsiy chatda, muhokama va ovoz guruhda. O'g'ri tort yeydi va bir kishini o'ldiradi. Muhokamadan boshqa paytda va o'lganlarning xabarlari o'chadi (admin huquqi kerak).
- `media/*.mp4` sahnalar, `tools/media.html` + `node bot/tools/film.mjs` bilan qayta chiziladi (keyin `MEDIA_V` ni oshiring).
- Vaqtlar: `TIMES` (`bot.js`). Rollar soni: `thieves`, `roles`, `cake` (`game.js`).
- Testlar: `node test/play.mjs` (yuzlab to'liq o'yin), `node test/e2e.mjs` (haqiqiy jarayon + qayta ishga tushish)

## Railway
Repo `quyon/birga`, Root Directory `/bot`, watch `/bot/**`, start `node src/index.js`, volume `/data`. Variables: `BOT_TOKEN`; olmos sotilganda `PAY_URL` va `WEBHOOK_SECRET` (bot tinglab turgani uchun `pay` funksiyasiga webhook o‘rnatilmaydi). Tokenlar repoga yozilmaydi.
