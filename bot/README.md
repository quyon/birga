# BIRGA boti
Bitta bot: shaxsiy chatda BIRGA ilovasini ochadi (taklif havolasi `?start=pair_KOD`), do‘kon va olmos hamyonini yuritadi, guruhda «Kim tort yedi?» o‘yinini olib boradi (18 rol, 4–30 kishi, uz/ru/en).
Node 20+, hech qanday paket kerak emas. Ma’lumot bitta JSON faylda (volume ichida), nusxasi `tort.bak`, olmos harakatlari `ledger.jsonl`.

- `src/game.js` sof qoidalar: `ROLES`, `SINCE` (rol nechta odamdan qo‘shiladi), `cast(n)` tarkib, `RULES` (`bossAfkEndsGame`), `dawn()` tun hisobi, `sleepers()` AFK, `verdict()` g‘alaba.
- `src/lang/uz.js, ru.js, en.js` hamma matnlar, kalitlari bir xil bo‘lishi shart (sinov tekshiradi). `src/texts.js` ularni yig‘adi. Egasining buyruqlari `src/owner.js`da, faqat o‘zbekcha (`/stat` kimlar foydalanyapti; hisob `seen()` da, guruhdagi oddiy gaplar sanalmaydi va saqlanmaydi).
- `src/bot.js` bosqichlar, huquq, jimlik, pauza, tugmalar · `src/shop.js` do‘kon va qoidalar menyusi · `src/wallet.js` olmos, buyumlar, Stars · `src/catalog.js` narxlar va mukofot.
- Shaxsiy chatda: chapda doim «BIRGA» (`setChatMenuButton: web_app`), pastda doimiy tugmalar (`keys()`, so‘zlari `KEYS` orqali buyruqqa aylanadi). Klaviatura tugmasiga `web_app` qo‘ymang: undan ochilganda Telegram `initData` bermaydi.
- Vaqtlar: `TIMES` (`bot.js`). Sahnalar: `media/*.mp4`, `tools/media.html` + `node bot/tools/film.mjs` (keyin `MEDIA_V` ni oshiring).

## Qat’iy qoidalar
- Guruhda faqat xabar o‘chiriladi. Ban, mute, cheklash chaqiruvlari hech qachon qo‘shilmasin. Huquq yo‘q bo‘lsa o‘yin ochilmaydi, yo‘qolsa pauza.
- Muhokamadan boshqa payt hamma xabar o‘chadi; muhokamada o‘yindan chiqqanlardan boshqa hamma yozadi. Chegara: botning «ochildi/yopildi» kartalari raqami (`g.win`), raqam hali yo‘q bo‘lsa vaqt.
- Asosiy buyruq `/tort` (`/game` emas: boshqa mafia botlar bilan to‘qnashmasin).
- Buyum o‘yin oxirida yechiladi (`settle`): o‘yin paytida qoldiqdan hech narsa bilinmasin, bekor bo‘lsa qaytarishga hojat qolmasin.
- Mukofot 6 kishidan boshlab: bir odam to‘rtta akkaunt bilan olmos yig‘masin.
- Kim kimga ovoz bergani hisobdan keyin o‘chiriladi va hech qachon logga yozilmaydi.

## Sinovlar
`node test/rules.mjs` qoidalar va matnlar · `node test/play.mjs [soni]` to‘liq o‘yinlar · `node test/host.mjs` huquq, jimlik, ovoz, menyular · `node test/shop.mjs` hamyon va to‘lov (soxta) · `node test/e2e.mjs` haqiqiy jarayon

## Railway
Repo `quyon/birga`, Root Directory `/bot`, watch `/bot/**`, start `node src/index.js`, volume `/data`. Variables: `BOT_TOKEN`, `PORT`, `OWNERS`, ixtiyoriy `GRANTS`, `SALES=off`. Tokenlar repoga yozilmaydi. Chiqarishdan oldin `GET /` dagi `games` 0 bo‘lsin.

`src/turns.js`: ilovadagi ikki kishilik o‘yinlarda (shaxmat, dengiz jangi, pazl) sherik yo‘q bo‘lsa, unga «navbat sizda» deb yozadi (`POST /turn`). Faqat bitta uydagi sherikka, bitta o‘yin uchun 10 daqiqada bir marta, kuniga 10 tagacha; odam o‘zi o‘chirib qo‘yishi mumkin.
