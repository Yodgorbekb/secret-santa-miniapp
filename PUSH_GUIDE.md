# GitHub'ga yangilanishni push qilish

1. ZIP arxivni oching. Ichidagi `secret_santa_miniapp` papkasi — loyiha manbalari.
2. Fayllarni avval klon qilingan GitHub repository papkasiga ko'chiring va mavjud fayllarning ustidan yozishga ruxsat bering. **`.git/` papkasini, o'zingizning `.env` faylingizni va `data/*.db` bazangizni almashtirmang.** ZIP'ning o'zida `.git`, `.env` va SQLite database yo'q.
3. Terminalda repository papkasiga kiring va quyidagilarni bajaring:

```bash
git remote -v
git status --short
git add -A
git status --short
git commit -m "Restore active groups, force manual draw and harden Gemini fallback"
git push origin main
```

4. Ikkinchi `git status --short` natijasida `.env` yoki `data/*.db` ko'rinmasligi kerak. Agar ko'rinsa, commit qilmang — `.gitignore` ni tekshiring.
5. Railway → Deployments ichida yangi commit paydo bo'lishini va `SUCCESS` bo'lishini kuting.
6. Yangi deploydan keyin `https://YOUR-RAILWAY-DOMAIN/api/health` ni oching. `version` `1.3.0`, `draw_mode` `leader_manual`, `storage.database_path_in_railway_volume` esa `true` bo'lishi kerak; `railway_volume_mount_detected` ham imkon qadar `true` bo'lsin.

## Railway Variables

SQLite Volume `/app/data` ga mount qilingan bo'lsa, bu qiymatni ishlating:

```env
DATABASE_URL=sqlite:////app/data/secretsanta.db
GEMINI_MODEL=gemini-4-hydrogen
```

Boshqa secret qiymatlar (`BOT_TOKEN`, `BOT_WEBHOOK_SECRET`, `GEMINI_API_KEY`) Railway Variables ichida qoladi; ularni GitHub'ga yozmang.
