import 'dotenv/config';

/**
 * Hapus webhook (berguna buat reset/debug):
 *   npm run delete-webhook
 */

async function main(): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error('Butuh TELEGRAM_BOT_TOKEN di .env');

  const res = await fetch(`https://api.telegram.org/bot${token}/deleteWebhook`, {
    method: 'POST',
  });

  console.log(await res.json());
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
