# Alifdan Qur'ongacha

Oilaviy arab tili ilovasi: noldan alifbo, harakatlar va Qur'on o'qish sari. Telegram ichida ochiladi: [@alifoila_bot](https://t.me/alifoila_bot).

## Tuzilishi

| Joy | Nima |
|---|---|
| `index.html` | Kirish sahifasi, fayllarni tartib bilan yuklaydi |
| `css/style.css` | Ko'rinish |
| `js/core.js` | Xotira, ovoz, xatolar jurnali, yordamchilar |
| `js/data/` | Harflar, so'zlar, iboralar, rasmlar va belgilar |
| `js/memory.js` | Takrorlash tizimi va bugungi darsni tuzish |
| `js/sync.js` | Server bilan aloqa |
| `js/ui.js` | Umumiy ko'rinish: manzara, mehrob shakli, tugmalar, pastki menyu |
| `js/quiz.js` | Hamma mashq uchun bitta tizim |
| `js/pages/` | Sahifalar: bosh sahifa, darslar va bolajon, kirish va tanishuv, bugungi dars, harflar, harakatlar, iboralar, guruh, profil |
| `js/app.js` | Sahifalar orasida yurish va ishga tushirish |
| `audio/` | Ovozlar, har biri alohida MP3 |
| `server/migrations/` | Baza (Supabase Postgres), raqam tartibida qo'llanadi |
| `server/functions/oila/` | Edge funksiya: Telegram imzosini tekshiradi va bazadagi `api()` ni chaqiradi |
| `test/` | Server va ilova sinovlari |

Yig'ish bosqichi yo'q: `main` dagi fayllar GitHub Pages orqali shundayligicha ochiladi.

## Yangi so'z qo'shish

1. `js/data/content.js` dagi ro'yxatga qator qo'shing.
2. Ovozini `audio/{id}.mp3` qilib saqlang.

## Yangilash

1. Sinovlarni o'tkazing.
2. `index.html` dagi hamma `?v=` ni va `js/core.js` dagi `V` ni bittaga oshiring, shunda telefonlar yangi faylni oladi.
3. Baza o'zgarsa, avval yangi migratsiya, keyin Edge funksiya, oxirida `main`.

## Sinov

Postgres 16, Node 22 va Playwright kerak. Sinov faqat o'zining alohida bazasini yaratadi (`DB`, odatda `alif_sinov`).

```
npm install
PGHOST=... PGUSER=postgres npm run test:server
PGHOST=... PGUSER=postgres npm run test:app
```

## Xavfsizlik

- Kodda token yoki maxfiy kalit saqlanmaydi. Bot tokeni ilovaga kerak emas.
- Foydalanuvchi raqami faqat Telegram imzolagan ma'lumotdan olinadi.
- Jadvallar tashqaridan yopiq, ularga faqat Edge funksiya kiradi.

Ovoz va rasmlar litsenziyasi: [ATTRIBUTION.md](ATTRIBUTION.md).
