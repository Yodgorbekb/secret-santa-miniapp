# 🎅 Secret Santa — Telegram Bot + Mini App

FastAPI + Aiogram asosidagi Telegram Secret Santa Mini App. Guruhlar va a'zolik serverdagi database'da saqlanadi; Mini App qayta ochilganda faol guruh(lar) qayta tiklanadi.

## Asosiy ishlash tartibi

1. Leader Mini App'da guruh yaratadi va avtomatik ravishda guruh a'zosi bo'ladi.
2. Taklif havolasini do'stlariga yuboradi. Ular botdagi **Guruhga qo'shilish** tugmasi orqali Mini App'ga kirib, a'zo bo'ladi.
3. Mini App yopilib qayta ochilsa, `/api/my/events` orqali faol a'zoliklar olinadi. Oxirgi ochilgan guruh avtomatik ochiladi; Telegram botning eski `?join=CODE` taklif havolasi qayta ochilsa ham, a'zo bo'lgan foydalanuvchi taklif formasiga emas, bevosita guruh ichiga kiradi.
4. Kamida 2 kishi qo'shilgach, faqat leader **🎲 Raqam tanlashni boshlash** tugmasini bosadi. Vaqt/countdown yo'q.
5. Shundan keyin har bir ishtirokchi bitta bo'sh raqamni tanlaydi. Hamma tanlagach, server hech kim o'ziga tushmaydigan maxfiy taqsimotni yaratadi.
6. Har bir ishtirokchi faqat o'ziga tushgan odamni ko'radi. Gemini sovg'a fikrlarini taklif qiladi; API kaliti bo'lmasa zaxira tavsiyalar ishlaydi.

## Muhim saqlash qoidasi

- A'zolik `Participant.is_active` orqali server database'da saqlanadi. Mini App'ni yopish yoki guruh ichidagi **Guruhga qaytish** tugmasini bosish guruhdan chiqarmaydi. Guruhdan chiqish faqat profil ichidagi tasdiqlash orqali amalga oshadi.
- `Participant.last_seen_at` oxirgi faol guruhni aniqlash uchun ishlatiladi; eski database'larda ustun avtomatik migration bilan qo'shiladi.
- Guruhdan chiqish faqat profil ichidagi tasdiqlangan **Guruhdan chiqish** amalidan keyin bajariladi.
- Railway'da SQLite ishlatish uchun **persistent Volume** mount qilish shart. Ushbu loyiha uchun mount path: `/app/data`.
- `DATABASE_URL=sqlite:////app/data/secretsanta.db` qiymati Dockerfile'dagi `/app` ishchi papkasiga nisbatan ishlaydi. Volume bo'lmasa Railway redeploy/restart vaqtida SQLite fayli yo'qolishi mumkin.

## Texnologiyalar

- Python 3.12+
- FastAPI + Uvicorn
- Aiogram 3 (webhook/polling)
- SQLAlchemy 2 + SQLite
- HTML, CSS, Vanilla JavaScript
- Google Gen AI SDK (`google-genai`)

## 1. Lokal o'rnatish

```bash
unzip secret-santa-miniapp-v3-final.zip
cd secret_santa_miniapp
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

`.env` ni lokal test uchun sozlang:

```env
BOT_TOKEN=
BOT_USERNAME=
BOT_MODE=polling
BOT_WEBHOOK_SECRET=
WEBAPP_URL=http://127.0.0.1:8000
GEMINI_API_KEY=
GEMINI_MODEL=gemini-4-hydrogen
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

Public deploy'da `DEV_AUTH_ENABLED=false` bo'lishi shart. `.env` faylini GitHub'ga push qilmang; `.gitignore` uni chiqarib tashlaydi.

## 2. Railway deploy

### GitHub bilan bog'lash

1. GitHub repository'da `main` branch'ga push qiling.
2. Railway project ichida ushbu repository bilan ulangan service'ni tanlang.
3. Service → Settings → Source/Deploy bo'limida GitHub repository va `main` branch tanlanganini tekshiring.
4. Auto Deploy yoqilgan bo'lsa, har bir yangi `git push` avtomatik yangi deployment boshlaydi. Aks holda Deployments ichidan Redeploy qiling.

### Persistent Volume

1. Railway project canvas'ida service'ni tanlang.
2. Add Volume / New Volume yarating.
3. Volume'ni shu service'ga ulang va **Mount Path** ni `/app/data` qiling.
4. Volume birinchi marta qo'shilganda eski ephemeral SQLite fayl mount ostida ko'rinmay qolishi mumkin. Agar avvaldan real foydalanuvchi ma'lumotlari bo'lsa, volume ulashdan oldin database backup qiling yoki volume'ga ko'chiring.

### Environment Variables

Railway → Service → Variables:

```env
BOT_TOKEN=BotFather_token
BOT_USERNAME=bot_username_without_at
BOT_MODE=webhook
BOT_WEBHOOK_SECRET=random_urlsafe_secret
WEBAPP_URL=https://your-service-domain.up.railway.app
GEMINI_API_KEY=optional_gemini_key
GEMINI_MODEL=gemini-4-hydrogen
DATABASE_URL=sqlite:////app/data/secretsanta.db
DEV_AUTH_ENABLED=false
INIT_DATA_MAX_AGE_SECONDS=86400
```

- `WEBAPP_URL` — Railway bergan public HTTPS domain. Oxirida `/` bo'lmasin.
- `BOT_WEBHOOK_SECRET` — tasodifiy, 1–256 ta `A-Z a-z 0-9 _ -` belgidan iborat qiymat.
- `GEMINI_API_KEY` ixtiyoriy. `GEMINI_MODEL=gemini-4-hydrogen` tavsiya qilinadi. Kod avval Railway Variables'dagi modelni, keyin `gemini-4-hydrogen` va `gemini-3.8-flash` modellarini sinaydi. Gemini kaliti yoki model ishlamasa, sovg'a tavsiyalari uchun ichki fallback ishlaydi; bu raqam tanlash va maxfiy taqsimotga ta'sir qilmaydi.
- `PORT` ni qo'lda bermang; Railway beradi va `run.py` o'zi o'qiydi.
- `DATABASE_URL` ni Railway Volume mount qilinganida aynan shu SQLite yo'lida qoldiring.

### Deploy tekshiruvi

Deploy logda `Telegram bot webhook rejimida ishga tushdi.` yozuvi ko'rinishi kerak.

`https://YOUR-DOMAIN/api/health` quyidagiga o'xshash javob beradi. `version` qiymati yangi deployda `1.3.0`, `draw_mode` esa `leader_manual` bo'lishi kerak:

```json
{"status":"ok","service":"secret-santa-miniapp","version":"1.3.0","draw_mode":"leader_manual","storage":{"dialect":"sqlite","database_file_exists":true,"database_path_in_railway_volume":true,"railway_volume_path_exists":true,"railway_volume_mount_detected":true}}
```

Botga `/start` yuboring va **Mini App'ni ochish** tugmasini bosing.

## 3. GitHub'ga yangilanish push qilish

Repository ildizida:

```bash
git status
git add .
git commit -m "Restore active groups, force manual draw and harden Gemini fallback"
git push origin main
```

Railway service shu repository/branch'ga ulangan va Auto Deploy yoqilgan bo'lsa, push yangi build/deploy boshlaydi. Deploy tugagach Mini App'ni Telegram'da qayta oching. Cache sabab eski frontend ko'rinsa, Telegram Mini App'ni to'liq yoping va qayta oching; static assetlar `?v=8` cache-buster bilan chiqariladi.

## 4. Testlar

```bash
pip install -r requirements-dev.txt
pytest -q
node --check frontend/app.js
node --check frontend/i18n.js
```

Testlar: Telegram initData autentifikatsiyasi, guruhga qo'shilish va qayta ochish, faol guruhlarni tiklash, leaderning manual start huquqi, kamida 2 ishtirokchi talabi, tanlovdan keyin join/leave cheklovlari, maxfiy derangement, eski database migration, Gemini fallback/model retry va webhook secret tekshiruvi.

## 5. Database migration

Ilk ishga tushishda `init_db()` oldingi MVP database'lariga `started_at` ustunini xavfsiz qo'shadi. Oldingi eventda kamida bitta raqam tanlangan bo'lsa, migration uni boshlangan deb belgilaydi; hech kim tanlamagan eski eventlar leaderning yangi **Boshlash** tugmasini kutadi. Mavjud `santa_events` va `participants` ma'lumotlari o'chirilmaydi.

## 6. Xavfsizlik

- Haqiqiy tokenlarni `.env` yoki Railway Variables'da saqlang; GitHub repository'ga yubormang.
- Public deploy'da `DEV_AUTH_ENABLED=false` bo'lishi shart.
- Telegram `initData` imzosi backend'da tekshiriladi.
- Telegram bot guruhdagi member list'ni o'qimaydi. Secret Santa guruhlari Mini App ichidagi alohida guruhlar; leader taklif havolasini Telegram guruh chatida ulashadi.
- Raqam tanlash boshlanganidan keyin ishtirokchi qo'shish/chiqish bloklanadi, chunki participant soni va taqsimot o'zgarmasligi kerak.
- Bir worker ishlating; Aiogram dispatcher va FastAPI bitta jarayonda.


### Guruh qayta ochilishini tekshirish

- Mini App ishga tushganda `/api/my/events` barcha faol a'zoliklarni qaytaradi; eng oxirgi ochilgan guruh avtomatik tiklanadi.
- Server yoki tarmoq xatosi bo'lsa, ilova endi yangi guruh yaratish ekranini ko'rsatmaydi; alohida qayta ulanish oynasi chiqadi.
- Mini App'ni yopish, Telegram Back, ilova logotipi yoki eventdagi qaytish tugmasi a'zolikni bekor qilmaydi. Chiqish faqat Profil → Guruhdan chiqish → tasdiqlash orqali amalga oshadi.
- SQLite relative URL'lari loyiha ildiziga nisbatan absolute yo'lga aylantiriladi. Railway Volume `/app/data` ga ulangan bo'lsa, `sqlite:///./data/secretsanta.db` ham shu Volume ichiga yoziladi. Railway Variables'da `DATABASE_URL=sqlite:////app/data/secretsanta.db` ishlatish tavsiya qilinadi.
- `/api/health` javobidagi `storage.database_path_in_railway_volume` `true` bo'lishi kerak. Agar `false` bo'lsa, Volume mount path yoki `DATABASE_URL` mos emas.
