# DompetBot — Bot Keuangan Telegram

Bot Telegram pencatat keuangan berdua. Stack: **Vercel (webhook) + grammY + Supabase + Gemini OCR**.

## Struktur

```
api/
  bot.ts            ← webhook endpoint (Vercel serverless function)
src/
  config.ts         ← baca & validasi env
  context.ts        ← tipe context custom (+ dbUser)
  bot.ts            ← instance bot + wiring
  middleware/
    auth.ts         ← whitelist (cuma 2 user yang boleh)
  db/
    supabase.ts     ← client + getOrCreateUser
  handlers/
    start.ts        ← /start
scripts/
  set-webhook.ts    ← daftarin webhook ke Telegram
  delete-webhook.ts ← hapus webhook (debug)
```

## Setup (urut)

### 1. Install
```bash
npm install
```

### 2. Isi env
```bash
cp .env.example .env
```
Isi semua nilainya:
- `TELEGRAM_BOT_TOKEN` — dari @BotFather
- `TELEGRAM_WEBHOOK_SECRET` — bikin sendiri, string acak panjang (`openssl rand -hex 32`)
- `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` — dari Supabase (Settings > API)
- `ALLOWED_USER_IDS` — Telegram ID lo & cewe lo, pisah koma (dari @userinfobot)

### 3. Cek tipe (opsional)
```bash
npm run typecheck
```

### 4. Deploy ke Vercel
- Push repo ini ke GitHub.
- Di Vercel: **Add New > Project > Import** repo-nya.
- Di **Settings > Environment Variables**, masukin semua var dari `.env`
  (KECUALI `WEBHOOK_URL`) — yaitu `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`,
  `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ALLOWED_USER_IDS`.
- Deploy. Catat URL hasil deploy (mis. `https://dompet-bot.vercel.app`).

### 5. Daftarin webhook
- Di `.env` lokal, isi `WEBHOOK_URL` = URL Vercel + `/api/bot`
  (mis. `https://dompet-bot.vercel.app/api/bot`).
- Jalankan:
```bash
npm run set-webhook
```
Harusnya balas `{ ok: true, result: true, ... }`.

### 6. Tes
Chat ke bot lo: `/start` lalu `/ping`. Pastikan akun yang BUKAN di whitelist
ke-tolak.

## Catatan
- Bot pakai **service_role key** Supabase (server-side, bypass RLS). Jangan pernah
  taruh key ini di sisi client.
- Webhook diverifikasi pakai `secret_token`, jadi cuma Telegram yang bisa POST
  update valid ke endpoint.
- Belum ada fitur pencatatan — ini baru fondasi (Fase 2). Berikutnya: input
  manual pemasukan/pengeluaran (Fase 3).
