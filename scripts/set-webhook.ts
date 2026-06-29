import 'dotenv/config';

/**
 * Daftarin URL webhook ke Telegram. Jalanin sekali setelah deploy:
 *   npm run set-webhook
 *
 * Butuh di .env: TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET, WEBHOOK_URL
 * WEBHOOK_URL = URL Vercel lo + /api/bot
 *   contoh: https://dompet-bot.vercel.app/api/bot
 */

async function main(): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const url = process.env.WEBHOOK_URL;

  if (!token || !secret || !url) {
    throw new Error('Butuh TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET, dan WEBHOOK_URL di .env');
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url,
      secret_token: secret,
      allowed_updates: ['message', 'callback_query'],
    }),
  });

  console.log(await res.json());
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
