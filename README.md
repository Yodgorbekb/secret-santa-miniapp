# 🎅 Secret Santa — Telegram Bot + Mini App

FastAPI + Aiogram asosidagi Secret Santa MVP. Telegram Mini App ichida guruh yaratish, taklif orqali qo‘shilish, maxfiy raqam tanlash, sovg‘a oluvchini ko‘rish va Gemini yordamida sovg‘a g‘oyalarini olish mumkin.

## Yangilangan funksiyalar

- Guruh ichidagi 👤 profil tugmasi foydalanuvchining Telegram `first_name` va `@username` ma’lumotini ko‘rsatadi.
- **Guruhdan chiqish** avval tasdiqlash oynasini ko‘rsatadi. “Qolaman” tugmasi bosilsa a’zolik o‘zgarmaydi; “Chiqaman” bosilsa server chiqishni amalga oshiradi.
- Leader chiqsa, leaderlik qolgan faol ishtirokchilardan birinchisiga beriladi. Oxirgi a’zo chiqsa, bo‘sh guruh o‘chiriladi.
- Raqam tanlash jarayoni boshlanganidan so‘ng chiqish bloklanadi; bu taqsimot matematik jihatdan buzilmasligi uchun. Yakunlangan o‘yindan chiqish mumkin, avvalgi maxfiy natijalar qolgan a’zolarda saqlanadi.
- Tanlov boshlanmasdan chiqqan foydalanuvchi yana taklif orqali qayta qo‘shilishi mumkin.
- Interfeys uch tilda: **o‘zbek (UZ), ingliz (EN), rus (RU)**. Tanlangan til brauzerda saqlanadi.
- Bepul hostingning `PORT` o‘zgaruvchisi qo‘llab-quvvatlanadi; Telegram bot uchun `polling` va `webhook` rejimlari bor.

## Texnologiyalar

- Python 3.12+
- FastAPI + Uvicorn
- Aiogram 3
- SQLAlchemy 2 + SQLite (lokal) / PostgreSQL (hosting)
- Vanilla HTML, CSS, JavaScript
- Google Gen AI SDK (`google-genai`)

## 1. Lokal o‘rnatish

Linux (Zorin OS / Ubuntu) terminalida:

```bash
unzip secret_santa_miniapp_updated.zip
cd secret_santa_miniapp
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

`.env` faylida lokal test uchun `DEV_AUTH_ENABLED=true` va `BOT_MODE=polling` qoldirish mumkin. BotFather va Gemini tokenlarini faqat o‘zingizning `.env` faylingizga kiriting:

```env
BOT_TOKEN=
BOT_USERNAME=
BOT_MODE=polling
BOT_WEBHOOK_SECRET=
WEBAPP_URL=http://127.0.0.1:8000
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.8-flash
DATABASE_URL=sqlite:///./data/secretsanta.db
DEV_AUTH_ENABLED=true
INIT_DATA_MAX_AGE_SECONDS=86400
```

Ishga tushirish:

```bash
python run.py
```

- Mini App: `http://127.0.0.1:8000`
- Swagger: `http://127.0.0.1:8000/docs`
- Health check: `http://127.0.0.1:8000/api/health`

Local test mode orqali test ID'ni almashtirib bir nechta foydalanuvchi sifatida sinash mumkin. Bu rejimni public hostingga chiqishdan oldin **`DEV_AUTH_ENABLED=false`** qilib o‘zgartiring.

## 2. Telegram botni ulash

1. Telegram'da BotFather orqali bot yarating.
2. `BOT_TOKEN` va `BOT_USERNAME` qiymatlarini `.env` ichiga kiriting (`BOT_USERNAME` oldida `@` bo‘lmasin).
3. Hostingdagi yoki tunneldagi public HTTPS manzilni `WEBAPP_URL` ga yozing.
4. Lokal ishga tushirishda `BOT_MODE=polling` bo‘lishi mumkin.
5. Botga `/start` yuboring. Bot Mini App tugmasini ko‘rsatadi.

Telegram `initData` imzosi har bir himoyalangan API so‘rovida backend tomonidan tekshiriladi. `initDataUnsafe` autentifikatsiya uchun ishlatilmaydi.

## 3. Testlar

```bash
pip install -r requirements-dev.txt
pytest -q
```

Testlar quyidagilarni tekshiradi: Telegram `initData` autentifikatsiyasi, maxfiy taqsimot (hech kim o‘ziga tushmasligi va har bir oluvchi bir martadan ishlatilishi), profil ma’lumotlari, chiqish va leaderlik o‘tishi, taqsimot paytida chiqishni bloklash hamda qayta qo‘shilish.

Frontend sintaksisini alohida tekshirish:

```bash
node --check frontend/app.js
node --check frontend/i18n.js
```

## 4. Gemini API

`.env` ichidagi `GEMINI_API_KEY` ga Google AI Studio'dan olingan kalitni kiriting. Kalit bo‘lmasa yoki Gemini vaqtincha javob bermasa, sovg‘a yordamchisi zaxira tavsiyalarni ko‘rsatadi. Sovg‘a tavsiyasi faqat umumiy yordam; yakuniy xarid qarorini foydalanuvchi o‘zi qiladi.

## 5. Bepul hosting tavsiyasi

**MVP uchun tavsiya: Render Free (FastAPI) + Neon Free (PostgreSQL).** Render web ilovani HTTPS bilan host qiladi, Neon esa SQLite o‘rniga doimiy PostgreSQL beradi. Ikkalasi ham bepul tarifda cheklovlarga ega; bu kichik demo va sinov uchun, 24/7 kafolatlangan production emas.

| Xizmat | Bepul tarifning muhim chegarasi | Qanday ishlatish |
|---|---|---|
| [Render](https://render.com/) | Free web service 15 daqiqa inbound trafik bo‘lmasa uxlaydi; keyingi so‘rovda taxminan 1 daqiqada uyg‘onishi mumkin. Fayl tizimi vaqtinchalik. Free Render PostgreSQL bazasi 30 kundan so‘ng tugaydi. Rasmiy birinchi deploy qo‘llanmasi free resurslarni ishlatish uchun to‘lov shart emasligini aytadi. | FastAPI web service; SQLite ishlatmang. |
| [Neon](https://neon.com/) | Free PostgreSQL: har bir loyiha uchun 1 GB saqlash va oyiga 100 CU-soat compute (2026-yil oktabr yangilanishi). Compute bo‘sh turganda scale-to-zero bo‘ladi. | Render ilovasiga `DATABASE_URL` sifatida ulang. |
| [Supabase](https://supabase.com/) | Free PostgreSQL: loyiha uchun 500 MB; yetarli DB faolligi bo‘lmasa taxminan 7 kundan keyin pauza qilinishi mumkin. | Neon o‘rniga muqobil PostgreSQL. |
| [Koyeb](https://www.koyeb.com/) | Free web instance: 512 MB RAM, 0.1 vCPU, 2 GB SSD; 1 soat trafik bo‘lmasa scale-to-zero. Kredit karta tekshiruvi uchun $29 vaqtinchalik pre-authorization qo‘yadi; bankka qarab 7–21 kun ichida yo‘qolishi mumkin. | Kredit karta kiritishni istamasangiz, tanlamang. |

Rasmiy ma’lumotlar: [Render Free](https://render.com/docs/free), [Render first deploy](https://render.com/docs/your-first-deploy), [Neon 2026 Free plan update](https://neon.com/blog/neon-free-plan-1-gb-per-project), [Supabase pausing](https://supabase.com/docs/guides/platform/free-project-pausing), [Koyeb card verification](https://www.koyeb.com/docs/faqs/pricing). Tariflar va cheklovlar o‘zgarishi mumkin; deploy qilishdan avval provider sahifasini yana tekshiring.

### Render + Neon deploy

1. Loyihani GitHub repository'ga joylang. `.env` faylini commit qilmang — `.gitignore` uni chetlab o‘tadi.
2. Neon'da Free project oching. Dashboard'dan PostgreSQL connection string oling.
3. Render'da **New → Web Service** orqali repository'ni ulang.
4. Build command: `pip install -r requirements.txt`
5. Start command: `python run.py`
6. Render Environment bo‘limida quyidagilarni kiriting:

```env
BOT_TOKEN=BotFather_token
BOT_USERNAME=bot_username
BOT_MODE=webhook
BOT_WEBHOOK_SECRET=uzun_va_taxmin_qilish_qiyin_secret_123
WEBAPP_URL=https://your-service.onrender.com
GEMINI_API_KEY=your_gemini_key
GEMINI_MODEL=gemini-3.8-flash
DATABASE_URL=postgresql://...neon_connection_string...
DEV_AUTH_ENABLED=false
INIT_DATA_MAX_AGE_SECONDS=86400
```

`BOT_WEBHOOK_SECRET` faqat lotin harflari, raqam, `_` va `-` belgilaridan iborat bo‘lishi kerak. `DATABASE_URL` oddiy `postgresql://` ko‘rinishida bo‘lsa, loyiha uni psycopg 3 driveriga avtomatik moslaydi. `PORT` Render tomonidan beriladi va `run.py` uni o‘zi o‘qiydi.

7. Deploy tugagach `https://your-service.onrender.com/api/health` ni oching. `{"status":"ok"...}` chiqsa API javob beryapti.
8. Telegram'da botga `/start` yuborib, Mini App ochilishini tekshiring.

### Nima uchun webhook rejimi?

Render va Koyeb bepul servislarini uxlatishi mumkin. Long polling bot doimiy ishlayotgan jarayonni kutadi; shu sababli free scale-to-zero hostingda polling tavsiya etilmaydi. `BOT_MODE=webhook` bo‘lsa, Telegram `/telegram/webhook` HTTPS endpoint'iga yangilanish yuboradi. Endpoint `X-Telegram-Bot-Api-Secret-Token` sarlavhasini tekshiradi. Telegram'da webhook va long polling bir vaqtda ishlamaydi; lokalda `polling`, hostingda `webhook` tanlang. Rasmiy qoida: [Telegram Bots FAQ](https://core.telegram.org/bots/faq).

Render uxlab qolganda kelgan webhook birinchi urinishda uyg‘onish kutishiga duch kelishi mumkin; 24/7 tezkor javobga kafolat yo‘q. Neon compute ham bo‘sh turganda scale-to-zero qilinadi. Free DB tariflarida backup/restore cheklovlari bo‘lishi mumkin, shuning uchun muhim foydalanuvchi ma’lumotlari uchun muntazam export va backup rejasini tuzing.

## 6. Xavfsizlik va muhim cheklovlar

- Haqiqiy tokenlarni chatga yubormang, GitHub'ga commit qilmang. Faqat hosting environment variables yoki lokal `.env` dan foydalaning.
- Public hostingda `DEV_AUTH_ENABLED=false` bo‘lishi shart.
- Telegram bot Telegram supergroup ichidagi a’zolar ro‘yxatini avtomatik o‘qimaydi. Secret Santa guruhi ilova ichidagi event; leader taklif havolasini o‘z Telegram guruhida ulashadi.
- Birinchi raqam tanlanganidan keyin yangi a’zo qo‘shilmaydi. Shu bosqichda chiqish ham bloklanadi, chunki taqsimotni o‘zgartirish kerak bo‘lib qoladi.
- Bir nechta Uvicorn worker yoqmang: MVP bitta FastAPI jarayonida Aiogram dispatcher'ni ham ishlatadi.
- Free hostingda SQLite ishlatmang: fayl tizimi vaqtinchalik bo‘lishi mumkin. PostgreSQL URL kiriting.
