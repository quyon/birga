# BIRGA — Claude Code uchun yo'riqnoma

Juftliklar va do'stlar uchun virtual jonivor o'yini (Widgetable / Talking Tom uslubi), Telegram Mini App.
Foydalanuvchi: Bunyod. **U bilan o'zbekcha (lotin) gaplash.**

## Egasining talablari
- Har yangi funksiyadan oldin internetda professionallar buni qanday qilishini o'rgan.
- Grafika 2D qoladi. 3D ga qaytma: egasi 3D hayvonlarni yomon deb topgan.
- "Realistik" = jonli xatti-harakat: jonivor o'zi yuradi, o'ynaydi, reaksiya beradi.
- Reklama yo'q, o'yin bepul. Faqat bezak (kiyim, xona uslubi) olmosga sotiladi (egasining qarori, 2026-12-25). O'yin uz/ru/en tillarida, asosiysi o'zbekcha.

## Tuzilishi
Build yo'q: oddiy ES modullar. `main` branch = jonli sayt https://quyon.github.io/birga/ (GitHub Pages, root).
**Tayyor va sinalgan bo'lmaguncha `main` ga qo'shma.** Ish branchi: `v3-chat`.

| Fayl | Vazifasi |
|---|---|
| `src/main.js` | holat `S`, saqlash (localStorage + Telegram CloudStorage), HUD, xonalar, panellar |
| `src/pet.js` | SVG jonivor, `ACTIONS` (harakatlar), `MOOD_POSE` |
| `src/scene.js` | 5 xona (viewBox 400x800), Birga TV, zarrachalar, `SPOTS` |
| `src/data.js` | ovqat, mebel, kiyim, matnlar `T` (uz/ru/en), jonivor gaplari `LINES` |
| `src/brain.js` | jonivorning o'z xatti-harakati: ehtiyoj va fe'lga qarab tanlov (utility AI) |
| `src/net.js` | sherik aloqasi: `SupabaseNet` va sinov uchun `LocalNet` (`?net=local`) |
| `src/hub.js` | "Biz" ekrani: umumiy vidjetlar |
| `src/chat.js` | chat oynasi, juftlashish, stikerlar |
| `src/config.js` | Supabase URL va public (publishable) kalit |
| `supabase/schema.sql` | jadvallar, RLS, funksiyalar |

## Holat (v4, 2026-12-23)
Bosh ekran endi **"Biz"** (`src/hub.js`): Widgetable uslubidagi umumiy vidjetlar. Holat, kayfiyat bankasi, xatcha va rasm, uyqu,
hisoblagichlar, masofa, muhim kun. Har vidjet `{"w":...}` hodisasi bo'lib `messages` ga `act` sifatida yoziladi (sxema o'zgarmagan),
chat ularni ko'rsatmaydi (`isWidget`). Xonali o'yin "Jonivor" bo'limida, `?view=pet` uni to'g'ridan-to'g'ri ochadi.
Jonivor va mebel: tekis rang + qalin `#4a2c22` kontur (original dizayn; Widgetable qahramonlari va logotipini ko'chirma).
Har chiqarishda `tools/release.sh <raqam>` ni yurit (kesh). Sinov: `node tools/hub2.mjs <url> /tmp/h`.
**Yo'q:** kunlik suratlar (Supabase Storage kerak), guruhlar, telefon bosh ekrani vidjeti (alohida Android/iOS ilova kerak).

## Holat (v3-chat)
Vazifalar 1-7 bajarildi: `?net=local`, PGlite va haqiqiy Supabase da (`birga`, Frankfurt; uchta alohida brauzer) sinaldi.
**Hali qilinmagan:** 8-vazifa (egasining roziligi kerak).
Anonim akkaunt faqat juftlashishda ochiladi (`signIn()`), o'yin ochilganda emas: Supabase bitta IP dan soatiga 30 ta ruxsat beradi.
`schema.sql` o'zgarsa, uni SQL Editor da qayta ishga tushirish kerak.

## Vazifalar
1. **Matnlar.** `T` ga uch tilda qo'sh: `cancel chat chatSoon chatSoonD codeDesc codeReady connecting copied copy enterCode
   joinCode leaveConfirm makeCode online or pairDesc pairTitle partner partnerLeft sayHi share shareText({code}) stickers
   typeMsg typing waiting yourName`, `love_{hug,kiss,heart}`, `lovemsg_{hug,kiss,heart}` ({n} = ism),
   `e_{net,not_found,own_code,full,already_paired,rate_limit}`.
2. **Chatni ulash.** `main.js` da `createNet()` + `new Chat(ctx)`. ctx: `app net S t tg icon sound toast haptic save myName
   setMyName startCode shareUrl netError refreshBadge(n) onPairChanged onPartnerPet onLove onActivity onIncoming afterSend actText`.
   HUD ga o'qilmaganlar soni bilan chat tugmasi, `index.html` ga CSS (`.chat .chead .msgs .msg .sys .lovebar .stk .inp .pairbox`),
   Telegram BackButton chatni yopsin. `net.init()` xatosi o'yinni to'xtatmasin.
3. **Birgalikdagi jonivor.** Ehtiyojlar, ism, tur, kiyim, uyqu `pairs.pet` da (`by: uid`, vaqt tamg'asi). Tangalar va muzlatkich shaxsiy.
   Ikki kishi bir vaqtda boqsa ma'lumot yo'qolmasin: hozirgi `putPet` butun JSON ni ustidan yozadi, delta/RPC ni o'yla.
   Boqish, cho'miltirish, uxlatish chatda `act` xabari bo'lib chiqsin.
4. **Taklif havolasi.** `?pair=KOD` va Telegram `start_param` -> `startCode`.
5. **Jonli xatti-harakat.** Ehtiyojga asoslangan (The Sims uslubidagi utility) tanlov: yurish, to'p, hidlash, yalanish, mudrash;
   har turning o'z fe'li. Barmoq bilan ko'tarish (`dangle`), tashlash (`land`, `dizzy`). Foydalanuvchi teginsa darhol to'xtasin.
6. **Fasl va vaqt.** Bog'da qishda qor va qor odam, kuzda barglar.
7. **Tekshiruv.** Ikki oynada `?net=local`; keyin haqiqiy Supabase da ikki alohida brauzer profili bilan. RLS ni alohida sina:
   uchinchi foydalanuvchi begona juftlik xabari va jonivorini o'qiy olmasligi kerak.
8. Egasining roziligi bilan `main` ga qo'sh, jonli saytni tekshir.

## Ehtiyot bo'l
- `leave_pair` juftlikni **va barcha xabarlarni** o'chiradi: tasdiq oynasida aniq yoz.
- `join_pair` xato kodlarni `join_tries` da sanaydi: o'yinchiga 15 daqiqada 8 ta, kuniga 20 ta, bitta IP ga soatiga 40 ta.
  Xatoni `raise` qilma, `{"error": ...}` qaytar: `raise` tranzaksiyani, u bilan birga sanoqni ham bekor qiladi.
- Eski saqlangan o'yinlar buzilmasin (`normalize()`).
- Supabase bepul loyihasi bir hafta ishlatilmasa pauzaga tushadi.
- `service_role` kaliti yoki baza parolini hech qachon repoga yozma (repo ochiq). Faqat public anon/publishable key.

## Egasi qiladigan qadam (Supabase)
Ro'yxatdan o'tish -> `birga` loyihasi (Frankfurt) -> Authentication: Allow anonymous sign-ins ON -> SQL Editor da `supabase/schema.sql`
-> Project URL va anon/publishable key `src/config.js` ga.

## Sinov
```
cd tools && npm i
node serve.mjs 8765          # alohida terminalda; python http.server parallel sinovlarni ko'tarmaydi
node chat2.mjs   http://localhost:8765/index.html /tmp/c   # ikki o'yinchi: juftlashish, chat, uzish
node pet2.mjs    http://localhost:8765/index.html /tmp/p   # birgalikdagi jonivor
node invite2.mjs http://localhost:8765/index.html /tmp/i   # taklif havolasi, start_param
node life.mjs    http://localhost:8765/index.html /tmp/l   # xatti-harakat, ko'tarish va tashlash
node newcomer.mjs http://localhost:8765/ /tmp/n 60          # yangi odam uch tilda + minglab tasodifiy bosish
node cloudtest.mjs http://localhost:8765/                  # Telegram bulutiga saqlash va yangi telefonda tiklash
node realpoor.mjs http://localhost:8765/                   # haqiqiy server, jonli kanal uzilgan
node seasons.mjs http://localhost:8765/index.html /tmp/s   # fasllar
node sqltest.mjs                                           # schema.sql va RLS (server kerak emas)
node real.mjs    http://localhost:8765/index.html /tmp/real # haqiqiy Supabase: 3 ta anonim akkaunt ochadi, soatiga 10 martadan kam
node rooms.mjs   http://localhost:8765/index.html /tmp/r cat 13
```
URL parametrlari: `?net=local`, `?profile=x` (alohida saqlash), `?hour=0..23`, `?month=1..12`, `?pair=KOD`.
`tools/*.mjs`: xonalar, o'zaro ta'sir, onboarding, soxta Telegram SDK. Chrome yo'lini `tools/chrome.mjs` topadi, topmasa `CHROME` muhit
o'zgaruvchisida ber. `window.BIRGA` = debug hook.

Rasmlar: Microsoft Fluent Emoji (MIT); yangisi uchun npm `@lobehub/fluent-emoji-3d`.

## v6: the house (src/house.js, src/art.js)
- The app opens in the house. Full-screen rooms: home (walk, play, TV), kitchen (table close-up, food shelf), bath (rub with the soap; toilet), bed, garden (three pots, markup from hub.js gardenCard). Structure follows Widgetable; every character, room and icon is our own drawing in art.js — never copy Widgetable's art or logo.
- `run()` guards one care scene at a time; `wait()`/`walk()` reject with 'left' when the room changes, so book rewards before the show or in `finally`.
- The door button opens the "Biz" board (hub.js). The old room view stays only behind `?view=pet` for tests.
- Tests: `node tools/house2.mjs <url> <out-prefix>`, `node tools/onb.mjs <url> <out-prefix>`.

## v7: private rooms, media, talking pet, garden, diamonds
- **Rooms** (`src/rooms.js`): `S.rooms.list`; `ROOM_KEYS` live in the current state and are swapped with `room.snap`, then the page reloads. Coins, fridge, owned items are the player's. One room = one `pairs` row (`S.pairId`, `net.want`). Nothing about a room may ever appear in another (rooms7.mjs checks it).
- **Server**: `supabase/v7.sql` after `schema.sql` (test: `node tools/sql7test.mjs`; installed on the live project on 27 Dec 2026; live test `node tools/realjoin.mjs`). Without it the client falls back to the old functions: one room, no media (`net.old`).
- **Media** (`src/media.js`): private bucket `media`, path `<room>/<sender>/<file>`, 15 MB, 120 files a day. Photos are redrawn at 1280 px (drops location data).
- **Talk** (`src/talk.js`): on-device patterns, no AI service; `brain()` is pure (`node tools/talktest.mjs`). The self-harm intent must stay first.
- **Garden** (`src/garden.js`): nine beds, shared through hidden `{"w":"gp"}` rows, newest wins.
- **Diamonds** (`src/pay.js`): see "Diamonds" below. Prices are in data.js, then `node tools/payitems.mjs`.
- Outfits are drawn in `src/wear.js`. Three-player test: `node tools/rooms7.mjs <url> <out>`.

## v8: lifting by hand, walk-in kitchen and bathroom, dressing room
- Rooms `dine` and `wash` (src/interior.js) are walked in; `kitchen` (table) and `bath` (tub) are their close-ups. `FULL`/`CLOSE` in house.js map between them; furniture and needs use the close-up names.
- Lifting: `canLift/lift/carry/zone/drop` in house.js. `DROP` holds the target boxes per room (wc, tub, table, bed, sofa), `AREA` the floor. Tapping a target still works as a second way.
- Dirty pet: `.grime` shading in pet.js plus `dust()` puffs in house.js. Full bladder: `holdIt`.
- src/dress.js: the dressing room. Trying on is free, unpaid pieces come off on closing. `price` = coins (diamond price from `gemOf`), `gem` = diamonds only. SETS cost 15% less. New slots `skin` (SKINS) and `hand` (HAND) in wear.js; both are in `petFields` and v7.sql. Run `node tools/payitems.mjs` after changing any price.
- First start: sweep the nest (`hatch`), then the egg (`crack`).
- No fake discounts, countdowns or popularity labels.

## v9: the daily ritual and the furniture shop
Why: reviews of similar apps praise caring together and complain about ads, long waits and pushy selling. So: two minutes a day for two, no ads, no wheel of fortune, no fake timers.
- src/us.js (`Us`, state in `S.us`, per room): shared streak (`streak()` is pure; one missed day a week is forgiven for free), one question a day (`questionOf(pairId, day)`, texts in src/questions.js; the partner's answer opens after your own), a kind word delivered by the pet, +60 coins when both did all three, and the signed promise (finger signature as a path).
- Board rows: `in` (cared today), `qa`, `co`, `oath`, and `fn` (furniture of one room, newest wins, `S.furnAt`). No SQL changes.
- src/decor.js: full-screen furniture shop with the real room on top (`house.decor(room, on)`). Coins, or diamonds via `furnGem`; items are `furn:room:id` in the payment list, so run `node tools/payitems.mjs` after price changes.
- New furniture kinds: stove, counter, plant (kitchen, bath), curtain, sink, washer, closet; New Year pieces and the `bayram` style.
- Test: `node tools/day9.mjs http://localhost:8765/ /tmp/x`. Only push at most one reminder a day once the bot exists.

## v10: six puzzles, sitting on the toilet
- src/levels.js: rules and level makers without drawing (lambs, blocks, buttons on patches, triple tiles, friend bubbles, juices). Levels are built backwards or solved first, so every one can be won: `node tools/leveltest.mjs` after any change.
- src/puzzles.js: canvas drawing and touch, `runPuzzle(id, host, ctx)`, `PUZZLES`, `ICON`. Levels live in `S.lv`, records in `S.best`; results go to the partner as board rows `gs` (`S.us.gm`). Own drawings only; the bubbles use our eight pets.
- Test: `node tools/games10.mjs http://localhost:8765/ /tmp/x` plays every puzzle to a win.
- Toilet: `toilet` action sits (`P.sit`, `.soles`), strains, then relief; `holdIt` shows tremble lines and the toilet icon.

## Opening screen
The scene between the `<!--splash-->` marks in index.html is written by `node tools/splash.mjs http://localhost:8765/` (never edit it by hand). `window.splash.go(0..1)` moves the two pets together, `done(quick)` ends it; the full scene plays once a visit, `?splash=1` forces it in tests.

## v12 — better puzzles, names
- `src/levels.js` holds the rules (tested by `tools/leveltest.mjs`), `src/puzzles.js` only draws. Frame around every puzzle: points road (`mile`, `mileCoins`), coins of this visit, three helpers (`tools`, one free use a level, then `PRICE` coins), next level starts by itself, one `revive` a level/run.
- A game object gives `draw, down, move, up, tool(k), can(k), revive, fit`. `tool` returns `'pick'` when the player has to point at something; the game then calls `A.used()`.
- Lambs stand on a grid turned 45° (`L.place`), felts are shapes with a signed distance (`L.edge`). A turned or mixed board must stay winnable (`L.clears`, `L.remix`).
- Names: `openNames()` in main.js. Pet name is shared (`sharedSet`), own name goes to the partner as board row `{w:'nm',v}` (`us.d.nm`), home name is local only.
- Tests: `games10.mjs` (real taps, all helpers, names), `small10.mjs` (320–820 px wide).

## bot/ — the one BIRGA bot (Railway): opens the app, takes invites, hosts the group game «Kim tort yedi?»
`NET_CONFIG.bot` (username) switches on Telegram invite links and the group game's card in the games menu. see `bot/README.md`. No packages, long polling, one JSON file on a volume. The token lives only in Railway variables.

## Accounts and people
- Inside Telegram an account belongs to the Telegram user, not to the device: `Desk` in net.js sends the signed initData to `NET_CONFIG.auth` (bot/src/accounts.js), which keeps the Supabase refresh token and returns one-hour passes. Local keys carry the Telegram id (`birga.save.v1.tg<id>`, `birga.pass.<id>`). Outside Telegram the old anonymous session is used.
- `node tools/accounts.mjs http://localhost:8765/ /tmp/o/acc` checks it all: two people on one phone, one person on two phones, a forged signature, an old save.
- People are drawn by src/face.js (Telegram picture or first letter); names and pictures travel as board row `{w:'nm',v,p}`.
- `lookForNew()` in main.js reloads an open app when index.html carries a higher `?v=`.

## Diamonds
One wallet for the app, the clothes, the group game and the bot's shop: `bot/src/wallet.js`, keyed by Telegram id, address `/shop`. Packs, item prices and the prize are in `bot/src/catalog.js`; clothes in data.js → `node tools/payitems.mjs`. Every movement goes through `move()` (history of the last 60 in the wallet, everything in `ledger.jsonl` on the volume) and is saved with the whole file in one write.
- Sold for Telegram Stars in the private chat (`sendInvoice`) and in the app (`createInvoiceLink`). Diamonds are given only in `paid()`, after `successful_payment`, once for each `telegram_payment_charge_id`. `catchUp()` asks Telegram for missed payments and refunds at the start and every hour. `SALES=off` (Railway variable) closes the sale.
- The owner (Railway variable `OWNERS`): `/olmos ID 500`, `/tolov`, `/qaytar ORDER`, `/javob ID text`. `GRANTS="<id>=<n>#<mark>"` sets a balance once.
- App test: `node tools/shoptest.mjs http://localhost:8765/ /tmp/o/shop`. Never test with real payments.

## v23: games for two (chess, sea battle, the big jigsaw)
- `src/duel.js` = rules without drawing (`node tools/dueltest.mjs`: perft numbers, 300 battles, odd events). `src/duels.js` = one home's games in step between two phones, menu tiles, frame, prizes. Boards: `chessui.js`, `seaui.js`, `jigui.js`.
- A game is a list of board rows: `{"w":"du","k":"new","g":…,"i":…}` opens it, `{"w":"du","i":…}` rows follow (`m` moves with number `n`, `f` fleet, `p` placed pieces, `x` give up / draw). Both phones replay them with `fold()`, which skips anything not allowed at its place. The newest opening of a kind is the current game; it carries the score. No SQL changes.
- These rows are read apart (`net.duel`), never inside `widgets()`: the board keeps only the newest 400 rows. The bodies must start exactly as `DUEL`/`openDuel` in net.js.
- `flush()` keeps under the server's 30 rows a minute and joins quick shots and pieces into one row; unsent moves stay in localStorage.
- The fleet is only shuffled (`hide`), not secret from somebody who reads the database rows of their own home. Do not give diamonds for these games.
- Jigsaw pictures: `node tools/jigpics.mjs http://localhost:8765/ [p1..p6]`; an own photo goes to the `media` bucket. Loose pieces are each player's own, live `h` messages show the piece in the partner's hand.
- "Your turn" in Telegram: `POST /turn` → bot/src/turns.js; the bot checks the shared home with the sender's pass; one message in ten minutes per game, ten a day, can be switched off. Button: `?duel=<kind>&room=<pair id>`.
- Tests: `node tools/duel2.mjs http://localhost:8765/ /tmp/o/du`, live: `node tools/realduel.mjs http://localhost:8765/ /tmp/o/rd` (two anonymous accounts).

## v24: before the public launch
- The page needs no other site except telegram.org: supabase-js is `src/vendor/`, the font `assets/font/` (see tools/vendor.md).
- net.js reads the board once (`fill()`), then only later rows (`later()`); without the live channel it asks every 8–40 s. `widgets` is emitted with the whole known list, `synced` after every successful sync.
- Telegram's cloud gets changed pieces only, every 20 s and when the app is hidden.
- `supabase/v8.sql` (index for the rate limit, server time, 60 MB a day per person, 900 MB in all; `node tools/sql8test.mjs`). Install it after v7.sql; the app works without it too.
- `privacy.html` (uz/ru/en), linked from the settings and the bot's /privacy. Keep it true when something new is stored.

## v25: our own server instead of Supabase
- `server/` (Node 22, `node:sqlite`, the only package is `ws`) runs on Railway as the service `birga`: root `/server`, volume `/data` (`birga.db`, `media/`, `backup/` with five daily copies), https://birga-production.up.railway.app. It deploys on a push that touches `server/**`, with a few seconds of break (a volume allows one copy); the app tries again by itself.
- Questions are `POST /api` `{m, token, …}` as text/plain (no preflight); `/ws` only tells what is new; `/up` takes files, `/f/…` gives them by signed links. All rules (rooms, codes, limits, who may read) are in `src/db.js` and `src/app.js`. New rows are numbered from 10,000,000, the ones from Supabase keep their old numbers.
- In the app it is `HomeNet` in net.js, chosen by `API` in config.js. **Back to Supabase:** `const API = ''` and a release; what was written on the new server since then stays there.
- Accounts: Telegram's signed initData → the same uid as on Supabase; the server asks the bot's `/session` for it at the first visit and never makes an empty account while the old one cannot be asked. A browser without Telegram shows its old Supabase pass once (`birga.auth`).
- The bot and the server know each other by `x-inner` (a key made from BOT_TOKEN): `/in/seen`, `/in/turn` at the bot, `/in/old`, `/in/stats` at the server. The bot's variable `SERVER_URL` makes it bring everybody's homes over at the start and every two hours until `MOVE_UNTIL` (15 January 2027). A home already used on the new server keeps its own pet; late rows are added in their place. After that date set `OLD=off` on `birga`. **Nothing is deleted on Supabase.**
- `note()` in HomeNet moves `last` only while `caught` is true; otherwise rows written by the partner during a break would be skipped.
- Tests: `node server/test/rules.mjs`, `old.mjs`, `load.mjs`. A local server: `OLD=off DATA_DIR=/tmp/sv PORT=9000 node server/src/index.js`, then `API=http://localhost:9000 node tools/serve.mjs 8766` and the real*.mjs tests with that address. `tools/movetest.mjs` plays the whole move with the real Supabase. `tools/accounts.mjs` needs `API= node tools/serve.mjs 8765` (the old way).

## v26: how far people get
- Owner's `/stat` → «Yo‘l»: bot → app → pet → code → partner → back on another day, and the same by source. The server keeps `visits` (days) and `marks` (`pet`, `share`), gives them to the bot as yes/no bits at `/in/steps`; the numbers also go to the log at the start and every six hours (`new people …`). People brought from Supabase and the owner are left out.
- `/havola NAME` gives `?start=k_NAME`; the first source of a new person stays in `users[id].src` (`+pair` an invitation, `+guruh` the group game).

## v27: calling a partner in one tap
Why: of the first 13 new people 4 made a code and 1 got a partner. The way was chat → name → code → share, and the friend had to hatch an egg of their own first.
- `src/first.js` (`First`, state in `S.first`, per person): `ask()` once after the egg, `offer()` from every "invite" button, `call()` makes the home and opens Telegram's share window with a ready picture (`shareMessage`, Telegram 8.0+), older ones get the usual link. Three jobs for somebody alone (`did('feed'|'wash'|'game')`, the pill `.hjob` on top of the house), `paired()` gives both 300 coins once per person.
- The friend: `accept(code)` shows who calls and which pet (`net.peek`), one tap and they are home, no egg. An invitation opened while the room is full still goes through rooms.js (`S.autoJoin`).
- Server: `pairs.card` is the inviter's pet; `join()` gives it to the home at once, so the friend does not wait for the inviter's phone. `peek` works without an account and counts wrong codes as guessing. `invite` → bot `/in/invite` → `savePreparedInlineMessage`.
- Bot `src/invite.js`: the picture (`assets/invite/<pet>.jpg`, made by `node tools/invitepics.mjs`), "your partner came", and ONE reminder in a lifetime (17:00–21:00 Tashkent, a later day, still alone, `users[id].call`).
- Test: `tools/first.mjs` (bot, server and app together, see its head).

## v28 — every animal has its own voice
- `assets/voice/<animal>.mp3`: 3-5 happy cries and one sad one (the fox also laughs), made with ElevenLabs sound effects (our own account, commercial licence). `VOX` in src/audio.js says where each piece is; `CRY` says how a feeling is played (recording, speed, glide, how many). Only the voice of one's own animal is loaded.
- `sound.pet(id)` chooses the voice, `sound.play('happy' …)` cries, `sound.babble(text)` talks with one syllable of the same recording. One cry at a time (`hush`).
- In the house the pet is heard when something happens to it; what it does out of boredom stays silent (`idling`).
- The panda coos instead of bleating: real cubs bleat, but the owner heard a goat.

## v29 — tickling
- A tap on the belly (or the 😂 button, then a feather does it) plays `pet.tickle()`: `TICKLE` in src/pet.js holds one laugh for each animal (movement, length, `beat` = time between two "ha" in the recording, `late` for the koala). A tap on the head is still a pat. More than eight taps in a row: dizzy, "stop, my tummy hurts".
- Laughs are the `lol` pieces in assets/voice (`VOX.lol`, the first take fits the movement). Changed recordings need a new `?v=` in `Sound.load`.

## Bot: the first minute (2 January 2027)
- `/start`, «▶️ O‘ynash» under the field and words like "play" / "qanaqa o‘yin bor" / "как играть" (`wantsPlay` in bot/src/bot.js) all lead to the same two buttons (`ways`): with a friend (the app) and in a group (`pl|g`: three steps, `L.how`).
- Free words in the private chat always get an answer (once a minute); before, they were dropped unless «Yordam» was pressed. Anything about trouble or money still goes to the owners.
- The one reminder of a lifetime (`Invites.remind`) now also goes to people of the last week who opened nothing (`egg`), never if the app's server is away.

## Who plays with whom (2 January 2027)
- `/juftlar` (also a tab of `/stat`) shows the owner which two people share a home: names and the date only (`Db.couples`, `/in/couples`). The privacy page says "who your partner is" since 2 January 2027; homes opened before `COUPLES` stay "has a partner" without the other name, because their people were promised "only yes or no".
- The privacy page was rewritten short and warm with Bunyod that day. It says "we do not read" the talk: so never open it, for support either, without changing the page first. Ask him before any change of that page.
- If the line "sherigingiz kimligi" ever leaves the page, set `COUPLES` far ahead (names off) the same day.

## The Telegram channel @BirgaWorld (2 January 2027)
- `bot/src/channel.js`: 50 diamonds once in a lifetime for following the channel (`users[id].ch`), from the shop, `?start=sovga` and the announcement. The bot must be an admin of the channel, otherwise Telegram does not say who follows it. Following is never a condition for playing.
- `/kanal` (owner): preview, then the first post (pinned), the picture and the description, only where they are empty. `/elon` (owner): preview, then the announcement to everybody once (`users[id].el`). Nothing goes out to people or the channel without the owner's press.
- `Channel.auto()` does both by itself once, as Bunyod asked on 2 January 2027 (until the 5th, 9:00–22:00, `d.kauto`); the result is in the log as `kanal …`.
- Pictures: `node tools/channelpics.mjs http://localhost:8765/` → `assets/channel/`.
- v30: the gift is offered where newcomers are: `/start` (a line and a button, `ways(L, id)`), once after the first group game (`after()`, `users[id].og`), in the evening reminder, and in the app (`.hplus` chip under the diamonds and the diamond sheet → `Pay.present()`, `/shop {a:'gift'}` → `Channel.claim`).
- `Channel.talk()`: the first post with comments goes out by itself once a group is connected to the channel (`getChat().linked_chat_id`), once (`d.ktalk`). Comments under channel posts are never deleted during a game (`c.th` in bot.js).
- Lobby: with 1–3 players the list stays open up to five minutes and comes down again twice; at three players one call "one more needed"; the group's first game has a line saying what it is like.
