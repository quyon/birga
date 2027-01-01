// BIRGA — game data: foods, furniture, wardrobe, animals, plants, strings.
// 3D models: Kenney Food / Furniture / Nature kits (CC0, kenney.nl).

// ---------- FOOD ----------
// Art: Microsoft Fluent Emoji 3D (MIT). [id, fluent codepoint, category, price, hunger, react, uz, ru, en]
// react: drink | sour | spicy | cold | sweet | big | veg | yum
const F = [
  // drinks
  ['water','1fad7','drink',4,6,'drink','Suv','Вода','Water'],
  ['milk','1f95b','drink',10,10,'drink','Sut','Молоко','Milk'],
  ['juice','1f9c3','drink',12,10,'drink','Sharbat','Сок','Juice'],
  ['lemonade','1f379','drink',14,8,'sour','Limonad','Лимонад','Lemonade'],
  ['cola','1f964','drink',14,8,'drink','Gazli ichimlik','Газировка','Soda'],
  ['cocoa','2615','drink',16,10,'sweet','Kakao','Какао','Hot cocoa'],
  ['bubbletea','1f9cb','drink',22,12,'sweet','Bubble choy','Бабл-ти','Bubble tea'],
  // fast food
  ['burger','1f354','fast',40,32,'big','Burger','Бургер','Burger'],
  ['fries','1f35f','fast',22,18,'yum','Kartoshka fri','Картошка фри','French fries'],
  ['pizza','1f355','fast',35,26,'yum','Pitsa','Пицца','Pizza'],
  ['sandwich','1f96a','fast',26,22,'yum','Sendvich','Сэндвич','Sandwich'],
  ['taco','1f32e','fast',30,24,'spicy','Tako','Тако','Taco'],
  ['burrito','1f32f','fast',34,28,'yum','Burrito','Буррито','Burrito'],
  ['sushi','1f363','fast',34,18,'yum','Sushi','Суши','Sushi'],
  ['onigiri','1f359','fast',18,14,'yum','Onigiri','Онигири','Rice ball'],
  ['bento','1f371','fast',50,36,'big','Bento','Бенто','Bento box'],
  ['spaghetti','1f35d','fast',36,30,'yum','Spagetti','Спагетти','Spaghetti'],
  ['chicken','1f357','fast',38,30,'big','Tovuq oyoqcha','Куриная ножка','Chicken leg'],
  ['steak','1f969','fast',55,40,'big','Bifshteks','Стейк','Steak'],
  ['ribs','1f356','fast',50,38,'big','Suyakli go‘sht','Мясо на косточке','Meat on bone'],
  ['shrimp','1f364','fast',40,22,'yum','Krevetka','Креветка','Fried shrimp'],
  ['egg','1f373','fast',14,12,'yum','Quymoq tuxum','Яичница','Fried egg'],
  ['pancakes','1f95e','fast',24,18,'sweet','Quymoq','Блинчики','Pancakes'],
  ['falafel','1f9c6','fast',22,16,'yum','Falafel','Фалафель','Falafel'],
  ['cheese','1f9c0','fast',16,10,'yum','Pishloq','Сыр','Cheese'],
  ['popcorn','1f37f','fast',14,8,'yum','Popkorn','Попкорн','Popcorn'],
  // desserts
  ['cake','1f370','dessert',30,14,'sweet','Tort bo‘lagi','Кусок торта','Cake slice'],
  ['cupcake','1f9c1','dessert',22,12,'sweet','Kapkeyk','Капкейк','Cupcake'],
  ['donut','1f369','dessert',20,12,'sweet','Donat','Пончик','Donut'],
  ['cookie','1f36a','dessert',10,6,'sweet','Pechenye','Печенье','Cookie'],
  ['chocolate','1f36b','dessert',16,8,'sweet','Shokolad','Шоколад','Chocolate'],
  ['candy','1f36c','dessert',6,3,'sweet','Konfet','Конфета','Candy'],
  ['lollipop','1f36d','dessert',8,4,'sweet','Ledenets','Леденец','Lollipop'],
  ['icecream','1f366','dessert',18,10,'cold','Muzqaymoq','Мороженое','Ice cream'],
  ['icecup','1f368','dessert',22,10,'cold','Plombir','Пломбир','Ice cream cup'],
  ['shavedice','1f367','dessert',20,8,'cold','Muz desert','Фруктовый лёд','Shaved ice'],
  ['pudding','1f36e','dessert',22,12,'sweet','Puding','Пудинг','Pudding'],
  ['honey','1f36f','dessert',20,8,'sweet','Asal','Мёд','Honey'],
  ['croissant','1f950','dessert',18,12,'yum','Kruassan','Круассан','Croissant'],
  ['waffle','1f9c7','dessert',20,12,'sweet','Vafli','Вафли','Waffle'],
  ['mooncake','1f96e','dessert',24,12,'sweet','Oy keks','Лунный пряник','Moon cake'],
  ['dango','1f361','dessert',16,8,'sweet','Dango','Данго','Dango'],
  // fruits
  ['apple','1f34e','fruit',8,10,'yum','Olma','Яблоко','Apple'],
  ['greenapple','1f34f','fruit',8,10,'sour','Yashil olma','Зелёное яблоко','Green apple'],
  ['banana','1f34c','fruit',10,12,'yum','Banan','Банан','Banana'],
  ['cherries','1f352','fruit',12,8,'sweet','Gilos','Черешня','Cherries'],
  ['grapes','1f347','fruit',14,10,'sweet','Uzum','Виноград','Grapes'],
  ['lemon','1f34b','fruit',6,4,'sour','Limon','Лимон','Lemon'],
  ['orange','1f34a','fruit',10,10,'yum','Apelsin','Апельсин','Orange'],
  ['pear','1f350','fruit',10,10,'yum','Nok','Груша','Pear'],
  ['peach','1f351','fruit',12,10,'sweet','Shaftoli','Персик','Peach'],
  ['pineapple','1f34d','fruit',22,14,'sour','Ananas','Ананас','Pineapple'],
  ['strawberry','1f353','fruit',10,6,'sweet','Qulupnay','Клубника','Strawberry'],
  ['watermelon','1f349','fruit',24,20,'yum','Tarvuz','Арбуз','Watermelon'],
  ['melon','1f348','fruit',22,18,'sweet','Qovun','Дыня','Melon'],
  ['mango','1f96d','fruit',18,12,'sweet','Mango','Манго','Mango'],
  ['kiwi','1f95d','fruit',10,8,'sour','Kivi','Киви','Kiwi'],
  ['blueberry','1fad0','fruit',12,6,'sweet','Ko‘k rezavor','Черника','Blueberries'],
  ['coconut','1f965','fruit',18,10,'yum','Kokos','Кокос','Coconut'],
  ['avocado','1f951','fruit',16,12,'veg','Avokado','Авокадо','Avocado'],
  // vegetables
  ['carrot','1f955','veg',6,8,'veg','Sabzi','Морковь','Carrot'],
  ['broccoli','1f966','veg',8,8,'veg','Brokkoli','Брокколи','Broccoli'],
  ['cabbage','1f96c','veg',8,10,'veg','Ko‘k barg','Листья салата','Leafy greens'],
  ['corn','1f33d','veg',8,10,'yum','Makkajo‘xori','Кукуруза','Corn'],
  ['tomato','1f345','veg',6,6,'yum','Pomidor','Помидор','Tomato'],
  ['cucumber','1f952','veg',6,6,'veg','Bodring','Огурец','Cucumber'],
  ['potato','1f954','veg',6,10,'veg','Kartoshka','Картофель','Potato'],
  ['eggplant','1f346','veg',8,8,'veg','Baqlajon','Баклажан','Eggplant'],
  ['mushroom','1f344','veg',8,6,'veg','Qo‘ziqorin','Гриб','Mushroom'],
  ['onion','1f9c5','veg',4,4,'sour','Piyoz','Лук','Onion'],
  ['paprika','1fad1','veg',8,6,'veg','Bulg‘or qalampiri','Болгарский перец','Bell pepper'],
  ['chili','1f336-fe0f','veg',8,4,'spicy','Achchiq qalampir','Острый перец','Chili'],
  ['garlic','1f9c4','veg',4,3,'spicy','Sarimsoq','Чеснок','Garlic'],
  ['peas','1fadb','veg',6,6,'veg','No‘xat','Горошек','Peas'],
  ['peanuts','1f95c','veg',8,6,'yum','Yeryong‘oq','Арахис','Peanuts'],
  ['salad','1f957','veg',20,14,'veg','Salat','Салат','Salad'],
  ['bread','1f35e','veg',10,14,'yum','Buxanka','Хлеб','Bread'],
  // uzbek national
  ['osh','1f35b','uzbek',60,50,'big','Osh','Плов','Plov'],
  ['non','1fad3','uzbek',12,16,'yum','Non','Лепёшка','Non bread'],
  ['somsa','1f967','uzbek',20,18,'yum','Somsa','Самса','Somsa'],
  ['manti','1f95f','uzbek',40,34,'big','Manti','Манты','Manti'],
  ['lagmon','1f35c','uzbek',45,36,'spicy','Lag‘mon','Лагман','Lagman'],
  ['chuchvara','1f963','uzbek',36,30,'yum','Chuchvara','Чучвара','Chuchvara'],
  ['mastava','1f372','uzbek',38,32,'yum','Mastava','Мастава','Mastava'],
  ['dimlama','1f958','uzbek',45,38,'big','Dimlama','Димлама','Dimlama'],
  ['shashlik','1f362','uzbek',40,28,'big','Shashlik','Шашлык','Shashlik'],
  ['choy','1f375','uzbek',6,6,'drink','Ko‘k choy','Зелёный чай','Green tea'],
  ['kompot','1fad9','uzbek',12,10,'sweet','Kompot','Компот','Compote'],
  // special
  ['birthdaycake','1f382','special',150,40,'sweet','Tug‘ilgan kun torti','Праздничный торт','Birthday cake'],
  ['goldenapple','1f34e','special',250,40,'yum','Oltin olma','Золотое яблоко','Golden apple'],
];
export const FOODS = F.map(([id, img, cat, price, food, react, uz, ru, en]) => ({ id, img, cat, price, food, react, name: { uz, ru, en } }));
FOODS.find(f => f.id === 'goldenapple').filter = 'sepia(1) saturate(4) hue-rotate(5deg) brightness(1.15)';
export const FOOD = Object.fromEntries(FOODS.map(f => [f.id, f]));
export const foodImg = id => `assets/food/${FOOD[id]?.img || '1f34e'}.webp`;
export const FOOD_CATS = [
  { id: 'fruit', color: '#e8505b', name: { uz: 'Mevalar', ru: 'Фрукты', en: 'Fruits' } },
  { id: 'veg', color: '#4caf50', name: { uz: 'Sabzavotlar', ru: 'Овощи', en: 'Veggies' } },
  { id: 'uzbek', color: '#d98a1c', name: { uz: 'Milliy taomlar', ru: 'Узбекская кухня', en: 'Uzbek food' } },
  { id: 'fast', color: '#ef6c2f', name: { uz: 'Taomlar', ru: 'Блюда', en: 'Meals' } },
  { id: 'dessert', color: '#e2609d', name: { uz: 'Shirinliklar', ru: 'Десерты', en: 'Desserts' } },
  { id: 'drink', color: '#2a9fd6', name: { uz: 'Ichimliklar', ru: 'Напитки', en: 'Drinks' } },
  { id: 'special', color: '#8a5cf0', name: { uz: 'Maxsus', ru: 'Особые', en: 'Special' } },
];

// ---------- ANIMALS ----------
// Procedural chibi animals. Colors: fur, belly/muzzle, ear inner, eye iris, nose
export const ANIMALS = [
  { id: 'cat', name: 'Momiq', label: { uz: 'Mushukcha', ru: 'Котёнок', en: 'Kitten' }, fur: '#ffa94d', fur2: '#fff3df', stripe: '#e07a1f', inner: '#ff9fae', iris: '#1fa86e', nose: '#4a2c22', ears: 'cat', tail: 'cat', whiskers: true, outfit: { neck: 'bell' }, fav: ['shrimp', 'milk', 'sushi'], lashes: true, voice: 1.0, personality: { uz: 'Qiziquvchan va o‘ynoqi', ru: 'Любопытный и игривый', en: 'Curious and playful' } },
  { id: 'bunny', name: 'Oppoq', label: { uz: 'Quyoncha', ru: 'Зайчик', en: 'Bunny' }, fur: '#fbf7f4', fur2: '#ffffff', inner: '#ffb3c4', iris: '#4a3fb8', nose: '#e8718c', ears: 'bunny', tail: 'puff', whiskers: true, outfit: { neck: 'bigbow' }, fav: ['carrot', 'cabbage', 'strawberry'], lashes: true, voice: 1.25, personality: { uz: 'Uyatchan va mehribon', ru: 'Застенчивый и нежный', en: 'Shy and gentle' } },
  { id: 'panda', name: 'Pandi', label: { uz: 'Panda', ru: 'Панда', en: 'Panda' }, fur: '#f8f6f2', fur2: '#ffffff', limbs: '#4a4452', patch: '#5a5262', inner: '#2e2a33', iris: '#8a4a22', nose: '#2e2a33', ears: 'round', earColor: '#4a4452', tail: 'puff', outfit: { neck: 'bandana', hat: 'leaf' }, fav: ['manti', 'cucumber', 'peach'], voice: 0.8, personality: { uz: 'Dangasa va yeyimli', ru: 'Ленивый обжора', en: 'Lazy foodie' } },
  { id: 'puppy', name: 'Kuchuk', label: { uz: 'Kuchukcha', ru: 'Щенок', en: 'Puppy' }, fur: '#fff3de', fur2: '#ffffff', inner: '#c98a3a', iris: '#6b3f1f', nose: '#3a2a2a', ears: 'floppy', earColor: '#c98a4b', tail: 'dog', outfit: { neck: 'bandana' }, fav: ['steak', 'chicken', 'ribs'], voice: 0.95, personality: { uz: 'Sadoqatli va quvnoq', ru: 'Верный и весёлый', en: 'Loyal and cheerful' } },
  { id: 'bear', name: 'Ayiqcha', label: { uz: 'Ayiqcha', ru: 'Медвежонок', en: 'Bear cub' }, fur: '#b87d50', fur2: '#e9c9a3', inner: '#e9c9a3', iris: '#3d2415', nose: '#3a2420', ears: 'round', tail: 'puff', outfit: { neck: 'bow' }, fav: ['honey', 'blueberry', 'shrimp'], voice: 0.75, personality: { uz: 'Quchoqlashni yaxshi ko‘radi', ru: 'Обожает обниматься', en: 'Loves hugs' } },
  { id: 'fox', name: 'Tulki', label: { uz: 'Tulkicha', ru: 'Лисёнок', en: 'Fox kit' }, fur: '#f58a3c', fur2: '#ffffff', inner: '#3a2a2a', iris: '#e0a020', nose: '#2e2226', ears: 'fox', tail: 'fox', limbs: '#4a3330', whiskers: true, outfit: { neck: 'scarf' }, fav: ['chicken', 'grapes', 'pudding'], lashes: true, voice: 1.1, personality: { uz: 'Ayyor va hazilkash', ru: 'Хитрый шутник', en: 'Clever prankster' } },
  { id: 'koala', name: 'Koala', label: { uz: 'Koala', ru: 'Коала', en: 'Koala' }, fur: '#aeb7c4', fur2: '#eef0f2', inner: '#f2f2f2', iris: '#3b3030', nose: '#3a3438', ears: 'koala', tail: 'none', bigNose: true, outfit: { hat: 'leaf' }, fav: ['cabbage', 'kiwi', 'choy'], voice: 0.85, personality: { uz: 'Xotirjam va uyquchi', ru: 'Спокойный соня', en: 'Calm sleepyhead' } },
  { id: 'chick', name: 'Jo‘ja', label: { uz: 'Jo‘ja', ru: 'Цыплёнок', en: 'Chick' }, fur: '#ffd84a', fur2: '#fff4b8', inner: '#ffd84a', iris: '#2e2a33', nose: '#ff9a2a', ears: 'none', tail: 'none', beak: true, tuft: true, outfit: { hat: 'flower' }, fav: ['corn', 'peas', 'watermelon'], voice: 1.45, personality: { uz: 'Shovqinli va baxtli', ru: 'Шумный и счастливый', en: 'Loud and happy' } },
];

export const FUR_COLORS = ['#f2933e', '#f7f3f0', '#e7b25a', '#a26a42', '#9aa0a8', '#ffd84a', '#c9c2ff', '#ffb3c9', '#8fd3c7', '#5a5560'];

// ---------- MOODS ----------
export const MOODS = [
  { id: 'happy', uz: 'Xursand', ru: 'Радость', en: 'Happy', c: '#ffc928' },
  { id: 'sad', uz: 'Xafa', ru: 'Грусть', en: 'Sad', c: '#6aa8ff' },
  { id: 'tired', uz: 'Charchagan', ru: 'Устал', en: 'Tired', c: '#a99bc9' },
  { id: 'angry', uz: 'Jahli chiqqan', ru: 'Злюсь', en: 'Angry', c: '#ff5a4a' },
  { id: 'missing', uz: 'Sog‘ingan', ru: 'Скучаю', en: 'Missing you', c: '#ff7fb0' },
  { id: 'sleepy', uz: 'Uyqusi kelgan', ru: 'Сонный', en: 'Sleepy', c: '#7d86d9' },
  { id: 'lonely', uz: 'Yolg‘iz', ru: 'Одиноко', en: 'Lonely', c: '#8fa3b8' },
  { id: 'excited', uz: 'Hayajonlangan', ru: 'Восторг', en: 'Excited', c: '#ff9b2e' },
  { id: 'love', uz: 'Sevib qolgan', ru: 'Влюблён', en: 'In love', c: '#ff4f7b' },
  { id: 'bored', uz: 'Zerikkan', ru: 'Скучно', en: 'Bored', c: '#b3a58f' },
  { id: 'shy', uz: 'Uyalgan', ru: 'Стесняюсь', en: 'Shy', c: '#ffa3a3' },
  { id: 'worried', uz: 'Xavotirda', ru: 'Тревожно', en: 'Worried', c: '#9ac46a' },
];

// ---------- FURNITURE (2D) ----------
// kind 'item': Fluent 3D image (fx codepoint, optional hue shift); 'color': drawn piece in a colour; 'wall'; 'floor'
export const WALLPAPERS = [
  { id: 'qor', price: 260 },
  { id: 'paws', price: 0 }, { id: 'stripes', price: 120 }, { id: 'dots', price: 120 }, { id: 'hearts', price: 180 },
  { id: 'stars', price: 180 }, { id: 'atlas', price: 250 }, { id: 'clouds', price: 200 }, { id: 'checks', price: 150 },
  { id: 'bricks', price: 220 }, { id: 'forest', price: 220 },
];
export const WALL_COLORS = ['#ffe0b5', '#7fd0c8', '#ffd59e', '#c6b5ff', '#ffb8c9', '#a9d8ff', '#cfe8a8', '#f5efe4', '#ffcf7a'];
export const FLOORS = [{ id: 'wood', price: 0 }, { id: 'darkwood', price: 150 }, { id: 'tiles', price: 150 }, { id: 'carpet', price: 200 }, { id: 'herring', price: 250 }, { id: 'marble', price: 320 }, { id: 'pinkcheck', price: 0, theme: 'sakura' }, { id: 'night', price: 0, theme: 'space' }, { id: 'sand', price: 0, theme: 'ocean' }];
const L = (uz, ru, en) => ({ uz, ru, en });
const hues = (base, fx, list, price) => list.map(([n, h], i) => ({ id: `${base}-${n}`, fx, hue: h, price: i ? price : 0 }));
const NY = [{ id: 'yolka', draw: 'yolka', c: '#4fae74', price: 350, n: 1 }, { id: 'snowman', draw: 'snowman', c: '#ffffff', price: 260, n: 1 }];
const PLANT2 = [{ id: 'leaf', draw: 'plant', c: '#ff9f6b', price: 0 }, ...NY, { id: 'monstera', draw: 'monstera', c: '#ffcf7a', price: 240 }, { id: 'cactus', fx: '1f335', price: 80 }, { id: 'tulips', fx: '1f337', price: 100 }];
export const FURNITURE = {
  home: [
    { slot: 'sofa', label: L('Divan', 'Диван', 'Sofa'), items: [{ id: 'sofa2-pink', draw: 'sofa2', c: '#ff9ac1', price: 420 }, { id: 'sofa2-blue', draw: 'sofa2', c: '#7fb4ff', price: 420 }, { id: 'sofa2-violet', draw: 'sofa2', c: '#a98bf0', price: 420 }, { id: 'sofa2-red', draw: 'sofa2', c: '#e8434b', price: 420 }, { id: 'bean-mint', draw: 'bean', c: '#7fdcc0', price: 280 }, { id: 'bean-yellow', draw: 'bean', c: '#ffd36b', price: 280 }, { id: 'sofa-orange', draw: 'sofa', c: '#ff9f5a', price: 0 }, { id: 'sofa-blue', draw: 'sofa', c: '#7fb4ff', price: 250 }, { id: 'sofa-pink', draw: 'sofa', c: '#ff9ac1', price: 250 }, { id: 'sofa-green', draw: 'sofa', c: '#8fd08a', price: 0 }, { id: 'sofa-purple', draw: 'sofa', c: '#b79bf0', price: 250 }, { id: 'sofa-teal', draw: 'sofa', c: '#6fcfc4', price: 250 }, { id: 'sofa-red', draw: 'sofa', c: '#f27d6b', price: 250 }, { id: 'sofa-yellow', draw: 'sofa', c: '#ffd35c', price: 250 }] },
    { slot: 'tv', label: L('Televizor', 'Телевизор', 'TV'), items: [{ id: 'tv-flat', draw: 'flat', c: '#4a4452', price: 500 }, { id: 'tv-white', draw: 'flat', c: '#ffffff', price: 500 }, { id: 'tv-retro', draw: 'tv', c: '#ffb35c', price: 0 }, { id: 'tv-pink', draw: 'tv', c: '#ff9ac1', price: 200 }, { id: 'tv-mint', draw: 'tv', c: '#7fd6c2', price: 200 }] },
    { slot: 'rug', label: L('Gilam', 'Ковёр', 'Rug'), kind: 'color', colors: ['#ffb347', '#7fd0c8', '#ff9ab8', '#b9a8ff', '#ffe066', '#8fd36a', '#ef6b6b', '#6fa8ff'], price: 120 },
    { slot: 'plant', label: L('Gul', 'Растение', 'Plant'), items: [...NY, { id: 'monstera', draw: 'monstera', c: '#ffcf7a', price: 240 }, { id: 'plant', draw: 'plant', c: '#ff9a7a', price: 0 }, { id: 'cactus', fx: '1f335', price: 80 }, { id: 'palm', fx: '1f334', price: 140 }, { id: 'tulips', fx: '1f337', price: 100 }, { id: 'sunflower', fx: '1f33b', price: 100 }] },
    { slot: 'decor', label: L('Devor bezagi', 'Декор', 'Wall decor'), items: [{ id: 'wreath', draw: 'wreath', c: '#4fae74', price: 240, n: 1 }, { id: 'neon', draw: 'neon', c: '#ff5f91', price: 320 }, { id: 'shelf', draw: 'shelf', c: '#d9a06a', price: 260 }, { id: 'guitar', draw: 'guitar', c: '#e79a4c', price: 300 }, { id: 'picture', draw: 'picture', c: '#ffcf7a', price: 0 }, { id: 'clock', fx: '1f570-fe0f', price: 90 }, { id: 'mirror', fx: '1fa9e', price: 120 }, { id: 'rainbow', fx: '1f308', price: 150 }] },
    { slot: 'toy', label: L('O‘yinchoq', 'Игрушка', 'Toy'), items: [{ id: 'castle', draw: 'castle', c: '#ffc2d4', price: 280 }, { id: 'car', draw: 'car', c: '#ef5d57', price: 200 }, { id: 'teddy', draw: 'teddy', c: '#c98f5e', price: 0 }, { id: 'balloon', fx: '1f388', price: 60 }, { id: 'gift', fx: '1f381', price: 80 }, { id: 'books', fx: '1f4da', price: 70 }, { id: 'trophy', fx: '1f3c6', price: 200 }] },
    { slot: 'wall', label: L('Gulqog‘oz', 'Обои', 'Wallpaper'), kind: 'wall' },
    { slot: 'floor', label: L('Pol', 'Пол', 'Floor'), kind: 'floor' },
  ],
  kitchen: [
    { slot: 'fridge', label: L('Muzlatkich', 'Холодильник', 'Fridge'), kind: 'color', colors: ['#9be3c8', '#ffb3c9', '#ffe08a', '#a9d0ff', '#f4f4f4', '#ff8a7a', '#c9b5ff'], price: 200 },
    { slot: 'stove', label: L('Plita', 'Плита', 'Stove'), kind: 'color', colors: ['#fff4e2', '#ffb3c9', '#a9d0ff', '#b9ead0', '#5c5568', '#e8434b'], price: 220 },
    { slot: 'counter', label: L('Shkaflar', 'Шкафы', 'Cabinets'), kind: 'color', colors: ['#fff4e2', '#ffd3e0', '#cfe3ff', '#d3f2df', '#ffe08a', '#d9c8ff'], price: 240 },
    { slot: 'plant', label: L('Gul', 'Растение', 'Plant'), items: PLANT2 },
    { slot: 'cloth', label: L('Dasturxon', 'Скатерть', 'Tablecloth'), kind: 'color', colors: ['#f07a3c', '#e94f6b', '#4f8fe8', '#4fbf7a', '#9b7be6', '#f5c542'], price: 100 },
    { slot: 'wall', label: L('Gulqog‘oz', 'Обои', 'Wallpaper'), kind: 'wall' },
    { slot: 'floor', label: L('Pol', 'Пол', 'Floor'), kind: 'floor' },
  ],
  bath: [
    { slot: 'tub', label: L('Vanna', 'Ванна', 'Bathtub'), kind: 'color', colors: ['#ffffff', '#ffc2d4', '#b8dcff', '#c8f0d8', '#ffe9a8', '#d9c8ff'], price: 200 },
    { slot: 'curtain', label: L('Parda', 'Шторка', 'Curtain'), kind: 'color', colors: ['#ffb3c9', '#a9d8ff', '#bfe8a8', '#ffe08a', '#d9c8ff', '#ff9f8a'], price: 140 },
    { slot: 'sink', label: L('Rakovina', 'Раковина', 'Sink'), kind: 'color', colors: ['#f7b878', '#ffb3c9', '#9fd0f5', '#a9e0c0', '#c9b5ff', '#ffffff'], price: 220 },
    { slot: 'washer', label: L('Kir mashina', 'Стиралка', 'Washer'), kind: 'color', colors: ['#ffffff', '#ffe9a8', '#ffc2d4', '#b8dcff', '#c8f0d8'], price: 260 },
    { slot: 'plant', label: L('Gul', 'Растение', 'Plant'), items: PLANT2 },
    { slot: 'wall', label: L('Kafel', 'Плитка', 'Tiles'), kind: 'wall' },
    { slot: 'floor', label: L('Pol', 'Пол', 'Floor'), kind: 'floor' },
  ],
  bed: [
    { slot: 'bed', label: L('Karavot', 'Кровать', 'Bed'), kind: 'color', colors: ['#ff9f5a', '#6fa8ff', '#ff8fb5', '#a98bf0', '#6cc98a', '#ffd04a'], price: 300 },
    { slot: 'rug', label: L('Gilam', 'Ковёр', 'Rug'), kind: 'color', colors: ['#b9a8ff', '#ff9ab8', '#7fd0c8', '#ffe066', '#6fa8ff'], price: 120 },
    { slot: 'closet', label: L('Shkaf', 'Шкаф', 'Wardrobe'), kind: 'color', colors: ['#8fc9c0', '#ffb3c9', '#a9c8ff', '#f0c890', '#c9b5ff', '#ef8a8a'], price: 280 },
    { slot: 'lamp', label: L('Tungi chiroq', 'Ночник', 'Night lamp'), items: [{ id: 'lampA', price: 0 }, { id: 'moon', fx: '1f315', price: 150 }, { id: 'candle', fx: '1f56f-fe0f', price: 60 }] },
    { slot: 'wall', label: L('Gulqog‘oz', 'Обои', 'Wallpaper'), kind: 'wall' },
    { slot: 'floor', label: L('Pol', 'Пол', 'Floor'), kind: 'floor' },
  ],
  garden: [
    { slot: 'tree', label: L('Daraxt', 'Дерево', 'Tree'), items: [{ id: 'tree', draw: 'tree', c: '#7fce78', price: 0 }, { id: 'pine', fx: '1f332', price: 120 }, { id: 'palm', fx: '1f334', price: 150 }, { id: 'cactus', fx: '1f335', price: 100 }] },
    { slot: 'fence', label: L('Devor', 'Забор', 'Fence'), kind: 'color', colors: ['#ffffff', '#d9a46a', '#ffb3c9', '#8fd3c7', '#ffe08a'], price: 120 },
  ],
};
// room styles: walls, floor and colours for the whole house at once
export const THEMES = [
  { id: 'bayram', gem: 130, c: ['#c9404f', '#4fae74'], name: { uz: 'Yangi yil', ru: 'Новый год', en: 'New Year' }, wall: 'qor|#cf4a58', floor: 'darkwood', set: { home: { sofa: 'sofa2-red', rug: '#ef6b6b', plant: 'yolka', decor: 'wreath', toy: 'gift' }, kitchen: { cloth: '#e94f6b', fridge: '#ff8a7a', stove: '#e8434b', counter: '#d3f2df', plant: 'yolka' }, bath: { tub: '#c8f0d8', curtain: '#ff9f8a', sink: '#a9e0c0', washer: '#ffc2d4', plant: 'snowman' }, bed: { bed: '#6cc98a', rug: '#ff9ab8', closet: '#ef8a8a', lamp: 'candle' } } },
  { id: 'sakura', gem: 120, c: ['#ffd7e4', '#ff8fb5'], name: { uz: 'Sakura', ru: 'Сакура', en: 'Sakura' }, wall: 'sakura|#ffc9da', floor: 'pinkcheck', set: { home: { sofa: 'sofa2-pink', rug: '#ff9ab8', decor: 'neon' }, kitchen: { cloth: '#e94f6b', fridge: '#ffb3c9' }, bath: { tub: '#ffc2d4' }, bed: { bed: '#ff8fb5', rug: '#ff9ab8' } } },
  { id: 'space', gem: 140, c: ['#2f2b63', '#ff9f6b'], name: { uz: 'Kosmos', ru: 'Космос', en: 'Space' }, wall: 'space|#3a3577', floor: 'night', set: { home: { sofa: 'sofa2-violet', rug: '#b9a8ff', tv: 'tv-flat' }, kitchen: { cloth: '#9b7be6', fridge: '#c9b5ff' }, bath: { tub: '#d9c8ff' }, bed: { bed: '#a98bf0', rug: '#b9a8ff', lamp: 'moon' } } },
  { id: 'milliy', gem: 150, c: ['#2f9e8f', '#e8434b'], name: { uz: 'Milliy', ru: 'Национальный', en: 'Uzbek' }, wall: 'milliy|#fff1d2', floor: 'herring', set: { home: { sofa: 'sofa2-red', rug: '#ef6b6b' }, kitchen: { cloth: '#4fbf7a', fridge: '#ff8a7a' }, bath: { tub: '#ffe9a8' }, bed: { bed: '#6cc98a', rug: '#7fd0c8' } } },
  { id: 'ocean', gem: 120, c: ['#8fd6f5', '#ffd36b'], name: { uz: 'Dengiz', ru: 'Море', en: 'Ocean' }, wall: 'ocean|#a5def5', floor: 'sand', set: { home: { sofa: 'sofa2-blue', rug: '#6fa8ff' }, kitchen: { cloth: '#4f8fe8', fridge: '#a9d0ff' }, bath: { tub: '#b8dcff' }, bed: { bed: '#6fa8ff', rug: '#7fd0c8' } } },
];
export const furnGem = p => Math.ceil(p / 20);
// every choice for one kind of furniture; owns = a check for bought themes
export function furnOptions(room, def, owns) {
  if (def.kind === 'wall') return WALLPAPERS.flatMap(w => WALL_COLORS.slice(0, 4).map((c, i) => ({ id: `${w.id}|${c}`, price: w.price + (i ? 40 : 0), swatch: ['wall', w.id, c] }))).concat(room === 'bath' ? WALL_COLORS.map(c => ({ id: `tiles|${c}`, price: 120, swatch: ['wall', 'tiles', c] })) : []);
  if (def.kind === 'floor') return FLOORS.filter(f => !f.theme || owns?.('theme:' + f.theme)).map(f => ({ id: f.id, price: f.price, swatch: ['floor', f.id] }));
  if (def.kind === 'color') return def.colors.map((c, i) => ({ id: c, price: i ? def.price : 0, color: c }));
  return def.items;
}
export const DEFAULT_FURN = {
  home: { sofa: 'sofa-green', tv: 'tv-retro', rug: '#ff9ab8', plant: 'plant', decor: 'picture', toy: 'teddy', wall: 'dots|#ffe0b5', floor: 'wood' },
  kitchen: { fridge: '#9be3c8', stove: '#fff4e2', counter: '#fff4e2', plant: 'leaf', cloth: '#f07a3c', wall: 'checks|#ffd59e', floor: 'tiles' },
  bath: { tub: '#ffffff', curtain: '#ffb3c9', sink: '#f7b878', washer: '#ffffff', plant: 'leaf', wall: 'tiles|#a9d8ff', floor: 'tiles' },
  bed: { bed: '#ff9f5a', rug: '#b9a8ff', closet: '#8fc9c0', lamp: 'lampA', wall: 'stars|#c6b5ff', floor: 'wood' },
  garden: { tree: 'tree', fence: '#ffffff' },
};

// ---------- WARDROBE ----------
export const WARDROBE = [
  { slot: 'hat', label: { uz: 'Bosh kiyim', ru: 'Головной убор', en: 'Hats' }, items: [
    { id: 'none', price: 0 }, { id: 'doppi', price: 250, name: { uz: 'Do‘ppi', ru: 'Тюбетейка', en: 'Doppi' } },
    { id: 'party', price: 120, name: { uz: 'Bayram qalpoq', ru: 'Колпак', en: 'Party hat' } }, { id: 'crown', price: 400, name: { uz: 'Toj', ru: 'Корона', en: 'Crown' } },
    { id: 'beanie', price: 150, name: { uz: 'Shapka', ru: 'Шапка', en: 'Beanie' } }, { id: 'flower', price: 100, name: { uz: 'Gul', ru: 'Цветок', en: 'Flower' } },
    { id: 'cap', price: 180, name: { uz: 'Kepka', ru: 'Кепка', en: 'Cap' } }, { id: 'leaf', price: 60, name: { uz: 'Barg', ru: 'Листик', en: 'Leaf' } },
    { id: 'tiara', price: 0, gem: 45, name: { uz: 'Malika toji', ru: 'Тиара', en: 'Tiara' } },
    { id: 'wizard', price: 0, gem: 45, name: { uz: 'Sehrgar', ru: 'Волшебник', en: 'Wizard' } },
    { id: 'berry', price: 0, gem: 35, name: { uz: 'Qulupnay', ru: 'Клубничка', en: 'Berry hat' } },
    { id: 'frog', price: 0, gem: 40, name: { uz: 'Qurbaqa', ru: 'Лягушка', en: 'Frog hat' } },
    { id: 'phones', price: 0, gem: 40, name: { uz: 'Quloqchin', ru: 'Наушники', en: 'Headphones' } },
    { id: 'halo', price: 0, gem: 30, name: { uz: 'Farishta', ru: 'Нимб', en: 'Halo' } },
    { id: 'space', price: 0, gem: 70, name: { uz: 'Skafandr', ru: 'Шлем', en: 'Space helmet' } },
    { id: 'ducky', price: 260, name: { uz: 'O‘rdakcha', ru: 'Уточка', en: 'Ducky' } },
    { id: 'chef', price: 220, name: { uz: 'Oshpaz', ru: 'Повар', en: 'Chef' } },
    { id: 'santa', price: 180, name: { uz: 'Qorbobo', ru: 'Дед Мороз', en: 'Santa hat' } },
    { id: 'bow', price: 240, n: 1, name: { uz: 'Bantik', ru: 'Бант', en: 'Bow' } },
    { id: 'snow', price: 0, gem: 40, n: 1, name: { uz: 'Qor shapkasi', ru: 'Снежная шапка', en: 'Snow hat' } } ] },
  { slot: 'glasses', label: { uz: 'Ko‘zoynak', ru: 'Очки', en: 'Glasses' }, items: [
    { id: 'none', price: 0 }, { id: 'round', price: 120, name: { uz: 'Dumaloq', ru: 'Круглые', en: 'Round' } },
    { id: 'heart', price: 200, name: { uz: 'Yurakcha', ru: 'Сердечки', en: 'Hearts' } }, { id: 'sun', price: 180, name: { uz: 'Quyosh', ru: 'Солнечные', en: 'Sunglasses' } },
    { id: 'star', price: 0, gem: 25, name: { uz: 'Yulduz', ru: 'Звёзды', en: 'Stars' } },
    { id: 'pixel', price: 0, gem: 30, name: { uz: 'Zo‘r bola', ru: 'Пиксели', en: 'Deal with it' } },
    { id: 'monocle', price: 220, name: { uz: 'Monokl', ru: 'Монокль', en: 'Monocle' } } ] },
  { slot: 'shirt', label: { uz: 'Kiyim', ru: 'Одежда', en: 'Clothes' }, items: [
    { id: 'none', price: 0 }, { id: 'tee-red', color: '#ef5d57', price: 120, name: { uz: 'Qizil futbolka', ru: 'Красная футболка', en: 'Red tee' } },
    { id: 'tee-blue', color: '#4f8fe8', price: 120, name: { uz: 'Ko‘k futbolka', ru: 'Синяя футболка', en: 'Blue tee' } },
    { id: 'hoodie-mint', color: '#7fdcc0', hood: true, price: 260, name: { uz: 'Xudi', ru: 'Худи', en: 'Hoodie' } },
    { id: 'pajama', color: '#b9a8ff', dots: true, price: 220, name: { uz: 'Pijama', ru: 'Пижама', en: 'Pajamas' } },
    { id: 'chapan', color: '#2f4fa8', atlas: true, price: 450, name: { uz: 'Chopon', ru: 'Чапан', en: 'Chapan' } },
    { id: 'princess', price: 0, gem: 90, name: { uz: 'Malika', ru: 'Принцесса', en: 'Princess' } },
    { id: 'adras', price: 0, gem: 90, name: { uz: 'Atlas ko‘ylak', ru: 'Атласное платье', en: 'Atlas dress' } },
    { id: 'wedding', price: 0, gem: 120, name: { uz: 'Kelin libosi', ru: 'Свадебное', en: 'Wedding dress' } },
    { id: 'tux', price: 0, gem: 80, name: { uz: 'Kostyum', ru: 'Смокинг', en: 'Tuxedo' } },
    { id: 'sailor', price: 0, gem: 60, name: { uz: 'Dengizchi', ru: 'Матроска', en: 'Sailor' } },
    { id: 'dino', price: 0, gem: 80, name: { uz: 'Dinozavr', ru: 'Динозавр', en: 'Dino' } },
    { id: 'hero', price: 0, gem: 70, name: { uz: 'Qahramon', ru: 'Супергерой', en: 'Hero' } },
    { id: 'suit', price: 0, gem: 80, name: { uz: 'Kosmonavt', ru: 'Космонавт', en: 'Astronaut' } },
    { id: 'sweater', price: 240, name: { uz: 'Sviter', ru: 'Свитер', en: 'Sweater' } },
    { id: 'sport', price: 280, name: { uz: 'Futbolchi', ru: 'Футболист', en: 'Footballer' } },
    { id: 'santac', price: 260, name: { uz: 'Qorbobo to‘ni', ru: 'Шуба Мороза', en: 'Santa coat' } },
    { id: 'snowq', price: 0, gem: 90, n: 1, name: { uz: 'Qor malikasi', ru: 'Снежная королева', en: 'Snow queen' } },
    { id: 'knit', price: 320, n: 1, name: { uz: 'Bayram sviteri', ru: 'Праздничный свитер', en: 'Festive sweater' } } ] },
  { slot: 'neck', label: { uz: 'Aksessuar', ru: 'Аксессуар', en: 'Accessory' }, items: [
    { id: 'none', price: 0 }, { id: 'bow', price: 90, name: { uz: 'Kapalak bog‘ich', ru: 'Бабочка', en: 'Bow tie' } },
    { id: 'scarf', price: 140, name: { uz: 'Sharf', ru: 'Шарф', en: 'Scarf' } }, { id: 'bell', price: 110, name: { uz: 'Qo‘ng‘iroqcha', ru: 'Колокольчик', en: 'Bell' } }, { id: 'bigbow', price: 120, name: { uz: 'Katta bant', ru: 'Большой бант', en: 'Big bow' } }, { id: 'bandana', price: 100, name: { uz: 'Ro‘mol', ru: 'Бандана', en: 'Bandana' } },
    { id: 'pearls', price: 0, gem: 35, name: { uz: 'Marvarid', ru: 'Жемчуг', en: 'Pearls' } },
    { id: 'chain', price: 0, gem: 40, name: { uz: 'Oltin zanjir', ru: 'Золотая цепь', en: 'Gold chain' } },
    { id: 'lei', price: 160, name: { uz: 'Gulchambar', ru: 'Гирлянда', en: 'Flower lei' } } ] },
  { slot: 'back', label: { uz: 'Orqa', ru: 'За спиной', en: 'Back' }, items: [
    { id: 'none', price: 0 },
    { id: 'angel', price: 0, gem: 80, name: { uz: 'Farishta qanoti', ru: 'Крылья ангела', en: 'Angel wings' } },
    { id: 'butterfly', price: 0, gem: 90, name: { uz: 'Kapalak', ru: 'Бабочка', en: 'Butterfly wings' } },
    { id: 'rocket', price: 0, gem: 90, name: { uz: 'Raketa', ru: 'Ракета', en: 'Jetpack' } },
    { id: 'fairy', price: 0, gem: 60, name: { uz: 'Pari qanoti', ru: 'Крылья феи', en: 'Fairy wings' } },
    { id: 'cape', price: 300, name: { uz: 'Plash', ru: 'Плащ', en: 'Cape' } },
    { id: 'pack', price: 240, name: { uz: 'Ryukzak', ru: 'Рюкзак', en: 'Backpack' } } ] },
  { slot: 'hand', label: { uz: 'Qo‘lga', ru: 'В лапку', en: 'In paw' }, items: [
    { id: 'none', price: 0 },
    { id: 'candy', price: 180, n: 1, name: { uz: 'Yangi yil konfeti', ru: 'Карамельная трость', en: 'Candy cane' } },
    { id: 'bouquet', price: 260, n: 1, name: { uz: 'Guldasta', ru: 'Букет', en: 'Bouquet' } },
    { id: 'balloon', price: 0, gem: 35, n: 1, name: { uz: 'Yurak shar', ru: 'Шарик-сердце', en: 'Heart balloon' } },
    { id: 'wand', price: 0, gem: 30, n: 1, name: { uz: 'Sehrli tayoqcha', ru: 'Волшебная палочка', en: 'Magic wand' } },
    { id: 'ice', price: 160, n: 1, name: { uz: 'Muzqaymoq', ru: 'Мороженое', en: 'Ice cream' } },
    { id: 'non', price: 140, n: 1, name: { uz: 'Issiq non', ru: 'Лепёшка', en: 'Hot non' } },
    { id: 'choy', price: 140, n: 1, name: { uz: 'Piyola choy', ru: 'Пиала чая', en: 'Bowl of tea' } },
    { id: 'teddyb', price: 300, n: 1, name: { uz: 'Ayiqcha', ru: 'Мишка', en: 'Teddy' } },
    { id: 'giftb', price: 220, n: 1, name: { uz: 'Sovg‘a', ru: 'Подарок', en: 'Present' } } ] },
  { slot: 'skin', label: { uz: 'Rang', ru: 'Окрас', en: 'Colour' }, items: [
    { id: 'none', price: 0, name: { uz: 'O‘z rangi', ru: 'Свой', en: 'Own' } },
    { id: 'snow', price: 500, n: 1, name: { uz: 'Qordek', ru: 'Снежный', en: 'Snow' } },
    { id: 'honey', price: 500, n: 1, name: { uz: 'Asal', ru: 'Медовый', en: 'Honey' } },
    { id: 'choco', price: 500, n: 1, name: { uz: 'Shokolad', ru: 'Шоколад', en: 'Chocolate' } },
    { id: 'sky', price: 0, gem: 50, n: 1, name: { uz: 'Osmon', ru: 'Небесный', en: 'Sky' } },
    { id: 'rose', price: 0, gem: 50, n: 1, name: { uz: 'Pushti', ru: 'Розовый', en: 'Rose' } },
    { id: 'mint', price: 0, gem: 50, n: 1, name: { uz: 'Yalpiz', ru: 'Мятный', en: 'Mint' } },
    { id: 'lilac', price: 0, gem: 50, n: 1, name: { uz: 'Siren', ru: 'Сиреневый', en: 'Lilac' } } ] },
];

// whole looks, 15% cheaper than the pieces
export const SETS = [
  { id: 'snowq', n: 1, name: { uz: 'Qor malikasi', ru: 'Снежная королева', en: 'Snow queen' }, bg: '#dff1fc', w: { hat: 'snow', shirt: 'snowq', hand: 'wand', back: 'fairy' } },
  { id: 'santa', n: 1, name: { uz: 'Qorbobo', ru: 'Дед Мороз', en: 'Santa' }, bg: '#ffe3e3', w: { hat: 'santa', shirt: 'santac', neck: 'scarf', hand: 'candy' } },
  { id: 'malika', n: 1, name: { uz: 'Malika', ru: 'Принцесса', en: 'Princess' }, bg: '#ffe6f1', w: { hat: 'tiara', shirt: 'princess', neck: 'pearls', hand: 'balloon' } },
  { id: 'milliy', n: 1, name: { uz: 'Milliy libos', ru: 'Национальный', en: 'Uzbek look' }, bg: '#fff1d2', w: { hat: 'doppi', shirt: 'chapan', hand: 'non' } },
  { id: 'space', n: 1, name: { uz: 'Kosmonavt', ru: 'Космонавт', en: 'Astronaut' }, bg: '#e3e0fb', w: { hat: 'space', shirt: 'suit', back: 'rocket' } },
  { id: 'cozy', n: 1, name: { uz: 'Qishki kecha', ru: 'Зимний вечер', en: 'Winter evening' }, bg: '#e2f5e8', w: { hat: 'bow', shirt: 'knit', hand: 'choy' } },
  { id: 'angel', n: 1, name: { uz: 'Farishta', ru: 'Ангел', en: 'Angel' }, bg: '#eef6ff', w: { hat: 'halo', shirt: 'wedding', back: 'angel', hand: 'bouquet' } },
  { id: 'hero', n: 1, name: { uz: 'Super qahramon', ru: 'Супергерой', en: 'Superhero' }, bg: '#ffeccc', w: { glasses: 'star', shirt: 'hero', back: 'cape' } },
];
// what a piece costs: diamonds for the special ones, coins or diamonds for the rest
export const gemOf = i => i.gem || (i.price ? Math.ceil(i.price / 20) : 0);
export const piece2 = (slot, id) => WARDROBE.find(w => w.slot === slot)?.items.find(i => i.id === id);
export const setGem = s => Math.floor(Object.entries(s.w).reduce((a, [k, id]) => a + gemOf(piece2(k, id)), 0) * 0.85);

// ---------- GARDEN ----------
export const PLANTS = [ // ms: time of one growth step after watering
  { id: 'rose', fx: '1f339', price: 20, reward: 34, ms: 60e3, name: { uz: 'Atirgul', ru: 'Роза', en: 'Rose' } },
  { id: 'tulip', fx: '1f337', price: 20, reward: 34, ms: 60e3, name: { uz: 'Lola', ru: 'Тюльпан', en: 'Tulip' } },
  { id: 'carrot', fx: '1f955', price: 15, reward: 12, ms: 60e3, food: 'carrot', yield: 3, kind: 'bush', name: { uz: 'Sabzi', ru: 'Морковь', en: 'Carrot' } },
  { id: 'sunflower', fx: '1f33b', price: 30, reward: 60, ms: 180e3, name: { uz: 'Kungaboqar', ru: 'Подсолнух', en: 'Sunflower' } },
  { id: 'corn', fx: '1f33d', price: 25, reward: 18, ms: 180e3, food: 'corn', yield: 3, name: { uz: 'Makkajo‘xori', ru: 'Кукуруза', en: 'Corn' } },
  { id: 'berry', fx: '1f353', price: 35, reward: 22, ms: 300e3, food: 'strawberry', yield: 5, kind: 'bush', name: { uz: 'Qulupnay', ru: 'Клубника', en: 'Strawberry' } },
  { id: 'eggplant', fx: '1f346', price: 30, reward: 24, ms: 300e3, food: 'eggplant', yield: 4, kind: 'bush', name: { uz: 'Baqlajon', ru: 'Баклажан', en: 'Eggplant' } },
  { id: 'melon', fx: '1f349', price: 60, reward: 45, ms: 900e3, food: 'watermelon', yield: 3, kind: 'bush', name: { uz: 'Tarvuz', ru: 'Арбуз', en: 'Melon' } },
  { id: 'pine', fx: '1f34d', price: 90, reward: 80, ms: 1800e3, food: 'pineapple', yield: 3, kind: 'bush', name: { uz: 'Ananas', ru: 'Ананас', en: 'Pineapple' } },
];
export const GROW_MS = 60 * 1000; // per stage after watering

// ---------- STRINGS ----------
export const T = {
  uz: {
    min: 'daq',
    newBed: 'Yangi joy ochildi! 🌱', growIn: '{n} daqiqadan keyin suv kerak', treeWait: 'Olmalar hali pishmadi', hiveWait: 'Asalarilar hali ishlayapti 🐝', hour: 'soat', styles: 'Uslublar', nothing: 'Yo‘q', talkTo: '{n}ga yozing…',
    attach: 'Rasm yoki video', voice: 'Ovozli xabar', sending: 'Yuborilmoqda…', m_voice: 'Ovozli xabar', m_photo: 'Rasm', m_video: 'Video', e_media: 'Fayl yuborilmadi yoki ochilmadi', e_too_big: 'Fayl juda katta (15 MB gacha)', e_mic: 'Mikrofonga ruxsat bering', e_media_limit: 'Bugungi fayllar chegarasiga yetdingiz', e_server: 'Server hali yangilanmagan', e_too_many: 'Xonalar soni 6 tadan oshmaydi',
    home: 'Uy', kitchen: 'Oshxona', bath: 'Hammom', bed: 'Yotoqxona', garden: 'Bog‘',
    level: 'Daraja', coins: 'Tanga', shop: 'Do‘kon', fridge: 'Muzlatkich', furniture: 'Mebel', wardrobe: 'Kiyimlar', games: 'O‘yinlar', mood: 'Kayfiyat', gift: 'Sovg‘a', settings: 'Sozlamalar', photo: 'Surat',
    buy: 'Sotib olish', apply: 'Qo‘yish', owned: 'Sizda bor', equipped: 'Kiyilgan', placed: 'Turibdi', free: 'Bepul', close: 'Yopish', back: 'Orqaga', play: 'O‘ynash', again: 'Yana', reset: 'Asliga qaytarish', undo: 'Bekor qilish',
    notEnough: 'Tanga yetmaydi — mini-o‘yin o‘ynab ishlang!', bought: 'Sotib olindi!', fridgeEmpty: 'Muzlatkich bo‘sh. Do‘kondan ovqat oling!',
    soap: 'Sovun', shower: 'Dush', towel: 'Sochiq', toilet: 'Hojatxona', sleep: 'Uxlash', wake: 'Uyg‘otish', lamp: 'Chiroq', ball: 'Koptok', music: 'Musiqa', tv: 'Televizor', water: 'Sug‘orish', seeds: 'Urug‘', harvest: 'Hosil',
    hunger: 'Ochlik', happy: 'Xursandlik', hygiene: 'Tozalik', energy: 'Energiya',
    daily: 'Kunlik sovg‘a', dailyTake: 'Olish', dailyDone: 'Ertaga yana keling!', streak: 'kun ketma-ket',
    levelUp: 'Yangi daraja!', score: 'Ochko', earned: 'Ishlandi', best: 'Rekord', time: 'Vaqt',
    g_catch: 'Meva yomg‘iri', g_catch_d: 'Savat bilan mevalarni tuting, toshlardan qoching', g_bubble: 'Pufakchalar', g_bubble_d: '30 soniyada iloji boricha ko‘p pufakcha yorasiz', g_memory: 'Xotira', g_memory_d: 'Bir xil ovqatlarni toping',
    chooseAnimal: 'Hayvoncha tanlang', petName: 'Ismi', start: 'Boshlash', welcome: 'BIRGA’ga xush kelibsiz!', tagline: 'Ikki kishi, bitta jonivor',
    language: 'Til', sound: 'Ovoz', music2: 'Musiqa', quality: 'Grafika', low: 'Past', medium: 'O‘rta', high: 'Yuqori', auto: 'Avto', changePet: 'Hayvonni almashtirish', resetGame: 'O‘yinni o‘chirish', confirmReset: 'Hammasi o‘chadi. Ishonchingiz komilmi?',
    seedsShop: 'Urug‘lar', plantHere: 'Ekish uchun urug‘ tanlang', needsWater: 'Suv kerak', growing: 'O‘syapti', ready: 'Tayyor!', dragCan: 'Leykani o‘simlikka suring',
    dragSponge: 'Sovunni hayvonchaga surting', dragShower: 'Dushni surib ko‘pikni yuving', dragTowel: 'Sochiq bilan quriting', clean: 'Toza!', wantsToilet: 'Hojatxonaga borishim kerak!',
    lightsOff: 'Chiroqni o‘chiring', sleeping: 'Uxlayapti…', tapFood: 'Ovqatni og‘ziga suring yoki bosing',
    profile: 'Profil', you: 'Siz',
    channel: 'Kanal', bigscreen: 'Katta ekran', us: 'Biz', more: 'Yana', eggTitle: 'Sizga tuxum keldi!', eggTap: 'Tuxumni bosing', eggHi: 'Salom, men {n}!', ch_aqua: 'Akvarium', ch_space: 'Koinot', ch_nature: 'Tabiat', ch_cartoon: 'Multfilm', ch_us: 'Biz kanali', fav: 'Sevimli', favNote: 'Sevimli taomi — ko‘proq xursand qiladi', together: 'Birga', days: 'kun', tvHint: 'Ekranni bosing — kanal almashadi',
    // partner chat
    chat: 'Chat', chatSoon: 'Chat tez orada', chatSoonD: 'Sherigingiz bilan yozishish uchun server hali ulanmagan. Keyingi yangilanishda ishga tushadi.',
    connecting: 'Ulanmoqda…', pairTitle: 'Sherigingiz bilan bog‘laning', pairDesc: 'Kod yarating va uni sherigingizga yuboring — yoki uning kodini kiriting. Shunda jonivoringiz ikkalangizniki bo‘ladi.',
    yourName: 'Ismingiz', invB: 'Telegram’dan chaqirish', makeCode: 'Kod yaratish', or: 'yoki', enterCode: '6 belgili kod', joinCode: 'Qo‘shilish',
    codeReady: 'Kodingiz tayyor!', codeDesc: 'Shu kodni sherigingizga yuboring. U kodni kiritishi bilan chat ochiladi.', share: 'Telegram orqali yuborish', copy: 'Nusxa olish', copied: 'Nusxa olindi!', cancel: 'Bekor qilish', waiting: 'Sherigingiz kutilmoqda…',
    shareText: 'Keling, BIRGA’da birga jonivor boqamiz! Mening kodim: {code}', partner: 'Sherik', partnerLeft: 'Sherigingiz juftlikdan chiqdi', online: 'Onlayn', typing: 'yozmoqda…', sayHi: 'Birinchi bo‘lib salom yozing!', typeMsg: 'Xabar yozing…', stickers: 'Stikerlar',
    leaveConfirm: 'Juftlikdan chiqilsinmi? Sherigingiz bilan aloqa uziladi va BARCHA xabarlar ikkalangizda ham butunlay o‘chadi. Buni qaytarib bo‘lmaydi.', leave: 'Chiqish va o‘chirish',
    love_hug: 'Quchoq', love_kiss: 'O‘pich', love_heart: 'Yurak',
    lovesent_hug: 'Siz {n}ni quchoqladingiz', lovesent_kiss: 'Siz {n}ga o‘pich yubordingiz', lovesent_heart: 'Siz {n}ga yurak yubordingiz', lovemsg_hug: '{n} sizni quchoqladi', lovemsg_kiss: '{n} sizga o‘pich yubordi', lovemsg_heart: '{n} sizga yurak yubordi',
    e_reopen: 'Hisobni tekshirib bo‘lmadi. BIRGA’ni yopib, botdan qayta oching.', e_net: 'Aloqa xatosi. Internetni tekshirib, qayta urinib ko‘ring.', e_not_found: 'Bunday kod topilmadi', e_own_code: 'Bu o‘zingizning kodingiz', e_full: 'Bu juftlik allaqachon to‘lgan', e_already_paired: 'Siz allaqachon juftlikdasiz', e_rate_limit: 'Juda ko‘p urinish. Birozdan keyin qayta urinib ko‘ring.',
    act_feed: '{n} jonivorni boqdi: {f}', act_wash: '{n} jonivorni cho‘miltirdi', act_sleep: '{n} jonivorni uxlatdi', act_wake: '{n} jonivorni uyg‘otdi', act_other: '{n} jonivor bilan o‘ynadi', sharedPet: 'Jonivoringiz endi ikkalangizniki!', inviteHint: 'Sizni BIRGA’ga taklif qilishdi! Ismingizni yozing va «Qo‘shilish»ni bosing.',
  },
  ru: {
    min: 'мин',
    newBed: 'Открыта новая грядка! 🌱', growIn: 'Полить через {n} мин', treeWait: 'Яблоки ещё не созрели', hiveWait: 'Пчёлы ещё работают 🐝', hour: 'ч', styles: 'Стили', nothing: 'Без', talkTo: 'Напишите: {n}…',
    attach: 'Фото или видео', voice: 'Голосовое', sending: 'Отправляем…', m_voice: 'Голосовое сообщение', m_photo: 'Фото', m_video: 'Видео', e_media: 'Файл не отправился или не открылся', e_too_big: 'Файл слишком большой (до 15 МБ)', e_mic: 'Разрешите доступ к микрофону', e_media_limit: 'Лимит файлов на сегодня исчерпан', e_server: 'Сервер ещё не обновлён', e_too_many: 'Не больше 6 комнат',
    home: 'Дом', kitchen: 'Кухня', bath: 'Ванная', bed: 'Спальня', garden: 'Сад',
    level: 'Уровень', coins: 'Монеты', shop: 'Магазин', fridge: 'Холодильник', furniture: 'Мебель', wardrobe: 'Гардероб', games: 'Игры', mood: 'Настроение', gift: 'Подарок', settings: 'Настройки', photo: 'Фото',
    buy: 'Купить', apply: 'Поставить', owned: 'Есть', equipped: 'Надето', placed: 'Стоит', free: 'Бесплатно', close: 'Закрыть', back: 'Назад', play: 'Играть', again: 'Ещё', reset: 'Сбросить', undo: 'Отменить',
    notEnough: 'Не хватает монет — сыграйте в мини-игру!', bought: 'Куплено!', fridgeEmpty: 'Холодильник пуст. Купите еду в магазине!',
    soap: 'Мыло', shower: 'Душ', towel: 'Полотенце', toilet: 'Туалет', sleep: 'Спать', wake: 'Разбудить', lamp: 'Лампа', ball: 'Мяч', music: 'Музыка', tv: 'Телевизор', water: 'Полить', seeds: 'Семена', harvest: 'Урожай',
    hunger: 'Сытость', happy: 'Радость', hygiene: 'Чистота', energy: 'Энергия',
    daily: 'Ежедневный подарок', dailyTake: 'Забрать', dailyDone: 'Приходите завтра!', streak: 'дней подряд',
    levelUp: 'Новый уровень!', score: 'Очки', earned: 'Заработано', best: 'Рекорд', time: 'Время',
    g_catch: 'Фруктовый дождь', g_catch_d: 'Ловите фрукты корзиной, избегайте камней', g_bubble: 'Пузыри', g_bubble_d: 'Лопайте пузыри 30 секунд', g_memory: 'Память', g_memory_d: 'Найдите одинаковые блюда',
    chooseAnimal: 'Выберите питомца', petName: 'Имя', start: 'Начать', welcome: 'Добро пожаловать в BIRGA!', tagline: 'Двое — и один питомец',
    language: 'Язык', sound: 'Звук', music2: 'Музыка', quality: 'Графика', low: 'Низкая', medium: 'Средняя', high: 'Высокая', auto: 'Авто', changePet: 'Сменить питомца', resetGame: 'Удалить игру', confirmReset: 'Всё будет удалено. Вы уверены?',
    seedsShop: 'Семена', plantHere: 'Выберите семена', needsWater: 'Нужна вода', growing: 'Растёт', ready: 'Готово!', dragCan: 'Проведите лейкой над растением',
    dragSponge: 'Потрите мылом питомца', dragShower: 'Смойте пену душем', dragTowel: 'Вытрите полотенцем', clean: 'Чисто!', wantsToilet: 'Мне нужно в туалет!',
    lightsOff: 'Выключите свет', sleeping: 'Спит…', tapFood: 'Перетащите еду ко рту или нажмите',
    profile: 'Профиль', you: 'Вы',
    channel: 'Канал', bigscreen: 'Большой экран', us: 'Мы', more: 'Ещё', eggTitle: 'Вам яйцо!', eggTap: 'Нажимайте на яйцо', eggHi: 'Привет, я {n}!', ch_aqua: 'Аквариум', ch_space: 'Космос', ch_nature: 'Природа', ch_cartoon: 'Мультик', ch_us: 'Наш канал', fav: 'Любимое', favNote: 'Любимая еда — радует сильнее', together: 'Вместе', days: 'дн.', tvHint: 'Нажмите на экран — сменится канал',
    // partner chat
    chat: 'Чат', chatSoon: 'Чат скоро', chatSoonD: 'Сервер для переписки с партнёром ещё не подключён. Он заработает в следующем обновлении.',
    connecting: 'Подключение…', pairTitle: 'Свяжитесь с партнёром', pairDesc: 'Создайте код и отправьте партнёру — или введите его код. Тогда питомец станет общим.',
    yourName: 'Ваше имя', invB: 'Позвать в Telegram', makeCode: 'Создать код', or: 'или', enterCode: 'Код из 6 символов', joinCode: 'Присоединиться',
    codeReady: 'Ваш код готов!', codeDesc: 'Отправьте этот код партнёру. Как только он его введёт, откроется чат.', share: 'Отправить в Telegram', copy: 'Копировать', copied: 'Скопировано!', cancel: 'Отмена', waiting: 'Ждём партнёра…',
    shareText: 'Давай вместе растить питомца в BIRGA! Мой код: {code}', partner: 'Партнёр', partnerLeft: 'Партнёр вышел из пары', online: 'В сети', typing: 'печатает…', sayHi: 'Напишите первым!', typeMsg: 'Сообщение…', stickers: 'Стикеры',
    leaveConfirm: 'Выйти из пары? Связь с партнёром прервётся, и ВСЕ сообщения будут навсегда удалены у вас обоих. Это нельзя отменить.', leave: 'Выйти и удалить',
    love_hug: 'Обнять', love_kiss: 'Поцелуй', love_heart: 'Сердце',
    lovesent_hug: 'Объятие для {n}', lovesent_kiss: 'Поцелуй для {n}', lovesent_heart: 'Сердце для {n}', lovemsg_hug: '{n} обнимает вас', lovemsg_kiss: '{n} посылает вам поцелуй', lovemsg_heart: '{n} посылает вам сердце',
    e_reopen: 'Не удалось проверить аккаунт. Закройте BIRGA и откройте снова из бота.', e_net: 'Ошибка связи. Проверьте интернет и попробуйте ещё раз.', e_not_found: 'Такой код не найден', e_own_code: 'Это ваш собственный код', e_full: 'Эта пара уже заполнена', e_already_paired: 'Вы уже в паре', e_rate_limit: 'Слишком много попыток. Попробуйте немного позже.',
    act_feed: '{n} покормил(а) питомца: {f}', act_wash: '{n} искупал(а) питомца', act_sleep: '{n} уложил(а) питомца спать', act_wake: '{n} разбудил(а) питомца', act_other: '{n} поиграл(а) с питомцем', sharedPet: 'Теперь питомец у вас общий!', inviteHint: 'Вас пригласили в BIRGA! Напишите своё имя и нажмите «Присоединиться».',
  },
  en: {
    min: 'min',
    newBed: 'A new bed is open! 🌱', growIn: 'Needs water in {n} min', treeWait: 'The apples aren’t ripe yet', hiveWait: 'The bees are still working 🐝', hour: 'h', styles: 'Styles', nothing: 'None', talkTo: 'Write to {n}…',
    attach: 'Photo or video', voice: 'Voice note', sending: 'Sending…', m_voice: 'Voice message', m_photo: 'Photo', m_video: 'Video', e_media: 'The file could not be sent or opened', e_too_big: 'The file is too big (15 MB at most)', e_mic: 'Please allow the microphone', e_media_limit: 'You reached today’s file limit', e_server: 'The server isn’t updated yet', e_too_many: 'Six rooms at most',
    home: 'Home', kitchen: 'Kitchen', bath: 'Bathroom', bed: 'Bedroom', garden: 'Garden',
    level: 'Level', coins: 'Coins', shop: 'Shop', fridge: 'Fridge', furniture: 'Furniture', wardrobe: 'Wardrobe', games: 'Games', mood: 'Mood', gift: 'Gift', settings: 'Settings', photo: 'Photo',
    buy: 'Buy', apply: 'Place', owned: 'Owned', equipped: 'Wearing', placed: 'Placed', free: 'Free', close: 'Close', back: 'Back', play: 'Play', again: 'Again', reset: 'Reset', undo: 'Undo',
    notEnough: 'Not enough coins — play a mini-game!', bought: 'Bought!', fridgeEmpty: 'The fridge is empty. Buy food in the shop!',
    soap: 'Soap', shower: 'Shower', towel: 'Towel', toilet: 'Toilet', sleep: 'Sleep', wake: 'Wake up', lamp: 'Lamp', ball: 'Ball', music: 'Music', tv: 'TV', water: 'Water', seeds: 'Seeds', harvest: 'Harvest',
    hunger: 'Food', happy: 'Fun', hygiene: 'Clean', energy: 'Energy',
    daily: 'Daily gift', dailyTake: 'Collect', dailyDone: 'Come back tomorrow!', streak: 'day streak',
    levelUp: 'Level up!', score: 'Score', earned: 'Earned', best: 'Best', time: 'Time',
    g_catch: 'Fruit rain', g_catch_d: 'Catch fruit in the basket, dodge the rocks', g_bubble: 'Bubbles', g_bubble_d: 'Pop as many bubbles as you can in 30 s', g_memory: 'Memory', g_memory_d: 'Match the same dishes',
    chooseAnimal: 'Choose your pet', petName: 'Name', start: 'Start', welcome: 'Welcome to BIRGA!', tagline: 'Two people, one pet',
    language: 'Language', sound: 'Sound', music2: 'Music', quality: 'Graphics', low: 'Low', medium: 'Medium', high: 'High', auto: 'Auto', changePet: 'Change pet', resetGame: 'Delete game', confirmReset: 'Everything will be deleted. Are you sure?',
    seedsShop: 'Seeds', plantHere: 'Pick seeds to plant', needsWater: 'Needs water', growing: 'Growing', ready: 'Ready!', dragCan: 'Drag the can over the plant',
    dragSponge: 'Rub the soap on your pet', dragShower: 'Rinse the foam with the shower', dragTowel: 'Dry with the towel', clean: 'Clean!', wantsToilet: 'I need the toilet!',
    lightsOff: 'Turn off the light', sleeping: 'Sleeping…', tapFood: 'Drag food to the mouth or tap it',
    profile: 'Profile', you: 'You',
    channel: 'Channel', bigscreen: 'Big screen', us: 'Us', more: 'More', eggTitle: 'An egg for you!', eggTap: 'Tap the egg', eggHi: 'Hi, I’m {n}!', ch_aqua: 'Aquarium', ch_space: 'Space', ch_nature: 'Nature', ch_cartoon: 'Cartoon', ch_us: 'Our channel', fav: 'Favourite', favNote: 'Favourite food makes your pet extra happy', together: 'Together', days: 'days', tvHint: 'Tap the screen to switch channels',
    // partner chat
    chat: 'Chat', chatSoon: 'Chat is coming soon', chatSoonD: 'The server for chatting with your partner isn’t connected yet. It will arrive in the next update.',
    connecting: 'Connecting…', pairTitle: 'Connect with your partner', pairDesc: 'Create a code and send it to your partner — or enter theirs. Then your pet belongs to both of you.',
    yourName: 'Your name', invB: 'Invite on Telegram', makeCode: 'Create code', or: 'or', enterCode: '6-character code', joinCode: 'Join',
    codeReady: 'Your code is ready!', codeDesc: 'Send this code to your partner. The chat opens as soon as they enter it.', share: 'Send via Telegram', copy: 'Copy', copied: 'Copied!', cancel: 'Cancel', waiting: 'Waiting for your partner…',
    shareText: 'Let’s raise a pet together in BIRGA! My code: {code}', partner: 'Partner', partnerLeft: 'Your partner left the pair', online: 'Online', typing: 'typing…', sayHi: 'Be the first to say hi!', typeMsg: 'Message…', stickers: 'Stickers',
    leaveConfirm: 'Leave the pair? You will be disconnected from your partner and ALL messages will be deleted for both of you forever. This cannot be undone.', leave: 'Leave and delete',
    love_hug: 'Hug', love_kiss: 'Kiss', love_heart: 'Heart',
    lovesent_hug: 'You hugged {n}', lovesent_kiss: 'You sent {n} a kiss', lovesent_heart: 'You sent {n} a heart', lovemsg_hug: '{n} hugged you', lovemsg_kiss: '{n} sent you a kiss', lovemsg_heart: '{n} sent you a heart',
    e_reopen: 'Could not check your account. Close BIRGA and open it again from the bot.', e_net: 'Connection error. Check your internet and try again.', e_not_found: 'No such code', e_own_code: 'That’s your own code', e_full: 'This pair is already full', e_already_paired: 'You are already in a pair', e_rate_limit: 'Too many tries. Please try again a little later.',
    act_feed: '{n} fed the pet: {f}', act_wash: '{n} gave the pet a bath', act_sleep: '{n} put the pet to bed', act_wake: '{n} woke the pet up', act_other: '{n} played with the pet', sharedPet: 'Your pet now belongs to both of you!', inviteHint: 'You’ve been invited to BIRGA! Type your name and tap “Join”.',
  },
};

// Pet speech lines (several variations per situation)
export const LINES = {
  hello: { uz: ['Salom! Seni sog‘indim!', 'Kelganingdan xursandman!', 'Bugun birga nima qilamiz?'], ru: ['Привет! Я скучал!', 'Рад тебя видеть!', 'Что будем делать сегодня?'], en: ['Hi! I missed you!', 'So happy you’re here!', 'What shall we do today?'] },
  hungry: { uz: ['Qornim ochib ketdi!', 'Bir narsa yesak bo‘ladimi?', 'Oshxonaga boraylikmi?'], ru: ['Я проголодался!', 'Может, перекусим?', 'Пойдём на кухню?'], en: ['I’m so hungry!', 'Can we eat something?', 'Kitchen time?'] },
  dirty: { uz: ['Cho‘milsam bo‘ladimi?', 'Qichishyapti…'], ru: ['Можно искупаться?', 'Чешется…'], en: ['Bath time?', 'I feel itchy…'] },
  sleepy: { uz: ['Yana ozgina uxlaylik...', 'Ko‘zlarim yumilyapti…'], ru: ['Давай ещё поспим...', 'Глаза закрываются…'], en: ['Let’s sleep a little more…', 'My eyes are closing…'] },
  bored: { uz: ['Yana birga o‘ynaymizmi?', 'Zerikdim…'], ru: ['Поиграем ещё?', 'Мне скучно…'], en: ['Play with me again?', 'I’m bored…'] },
  yum: { uz: ['Voy, juda mazali ekan!', 'Mmm, yana bering!', 'Zo‘r!'], ru: ['Ого, как вкусно!', 'Ммм, ещё!', 'Супер!'], en: ['Wow, so tasty!', 'Mmm, more please!', 'Yummy!'] },
  sour: { uz: ['Voy, nordon!', 'Uff, achchiq-nordon!'], ru: ['Ой, кисло!', 'Уф, кислятина!'], en: ['Whoa, sour!', 'So sour!'] },
  spicy: { uz: ['Achchiq! Suv bering!', 'Og‘zim yonyapti!'], ru: ['Остро! Воды!', 'Рот горит!'], en: ['Spicy! Water!', 'My mouth is on fire!'] },
  cold: { uz: ['Brrr, muzdek!', 'Voy, sovuq!'], ru: ['Бррр, холодно!', 'Ой, ледяное!'], en: ['Brrr, cold!', 'Brain freeze!'] },
  full: { uz: ['To‘ydim!', 'Qornim to‘ydi, rahmat!'], ru: ['Я наелся!', 'Сыт, спасибо!'], en: ['I’m full!', 'So full, thanks!'] },
  tickle: { uz: ['Qitig‘im keldi!', 'Voy, u yerga tegma!', 'Yana! Yana!'], ru: ['Ой, щекотно!', 'Только не там!', 'Ещё! Ещё!'], en: ['That tickles!', 'Not there!', 'Again! Again!'] },
  tickleEnd: { uz: ['Bo‘ldi, bo‘ldi! Qornim og‘rib ketdi 😂'], ru: ['Всё, всё! Живот болит от смеха 😂'], en: ['Stop, stop! My tummy hurts from laughing 😂'] },
  hug: { uz: ['Meni quchoqlaysanmi?', 'Seni yaxshi ko‘raman!'], ru: ['Обнимешь меня?', 'Я тебя люблю!'], en: ['Hug me?', 'I love you!'] },
  annoyed: { uz: ['Bas qil!', 'Hmph!'], ru: ['Хватит!', 'Хмф!'], en: ['Stop it!', 'Hmph!'] },
  water: { uz: ['Voy, suv juda sovuq ekan!', 'Hi-hi, qitiq!'], ru: ['Ой, вода холодная!', 'Хи-хи, щекотно!'], en: ['Ooh, the water’s cold!', 'Hee, that tickles!'] },
  light: { uz: ['Chiroqni o‘chirib qo‘y.', 'Hoy, yorug‘!'], ru: ['Выключи свет.', 'Эй, светло!'], en: ['Turn off the light.', 'Hey, too bright!'] },
  flower: { uz: ['Gulimiz ochilibdi!'], ru: ['Наш цветок распустился!'], en: ['Our flower bloomed!'] },
  happy: { uz: ['Bugun juda xursandman!', 'Hayot go‘zal!'], ru: ['Я сегодня так счастлив!', 'Жизнь прекрасна!'], en: ['I’m so happy today!', 'Life is great!'] },
  fav: { uz: ['Voy, bu mening sevimli taomim!', 'Eng mazalisi shu!', 'Rahmat, aynan shuni xohlagandim!'], ru: ['Ура, моя любимая еда!', 'Самое вкусное!', 'Спасибо, как раз это хотел!'], en: ['My favourite!', 'The best thing ever!', 'Thank you, I wanted exactly this!'] },
  morning: { uz: ['Xayrli tong! Yaxshi uxladingmi?', 'Tong muborak! Bugun nima qilamiz?'], ru: ['Доброе утро! Как спалось?', 'Утро! Чем займёмся?'], en: ['Good morning! Sleep well?', 'Morning! What shall we do?'] },
  night: { uz: ['Kech bo‘ldi, uxlashga boramizmi?', 'Yulduzlar chiqibdi…'], ru: ['Уже поздно, пойдём спать?', 'Звёзды вышли…'], en: ['It’s late — bedtime?', 'The stars are out…'] },
  missed: { uz: ['Seni {h} soat kutdim!', 'Qayerda eding? Sog‘indim!'], ru: ['Я ждал тебя {h} ч!', 'Где ты был? Я скучал!'], en: ['I waited {h} hours for you!', 'Where were you? I missed you!'] },
  tv: { uz: ['Voy, qara-qara!', 'Ha-ha, zo‘r ekan!', 'Yana ko‘raylik!'], ru: ['Смотри-смотри!', 'Ха-ха, класс!', 'Давай ещё!'], en: ['Look, look!', 'Ha-ha, so cool!', 'Let’s keep watching!'] },
  snowy: { uz: ['Qor yog‘yapti! Qor odam yasabmiz!', 'Brrr, hamma yoq oppoq!'], ru: ['Снег идёт! Мы слепили снеговика!', 'Бррр, всё белое!'], en: ['It’s snowing! We made a snowman!', 'Brrr, everything is white!'] },
  leafy: { uz: ['Qara, barglar tushyapti!', 'Kuz keldi, barglar oltin rang!'], ru: ['Смотри, листья падают!', 'Осень, листья золотые!'], en: ['Look, the leaves are falling!', 'It’s autumn, all golden!'] },
  rub: { uz: ['Mrr… yoqimli!', 'Yana silagin!'], ru: ['Мрр… приятно!', 'Ещё погладь!'], en: ['Purr… nice!', 'More pets please!'] },
};

