import type { VercelRequest, VercelResponse } from '@vercel/node';
import { bot } from '../src/bot';
import { config } from '../src/config';

/**
 * Webhook endpoint. Telegram POST ke sini tiap ada update.
 *
 * Catatan desain:
 * - Pakai bot.handleUpdate(req.body) langsung (Vercel udah parse JSON-nya),
 *   jadi gak ada konflik baca-stream.
 * - Verifikasi header secret: cuma Telegram yang tau token ini (di-set waktu
 *   setWebhook), jadi orang asing gak bisa nembak update palsu ke endpoint.
 * - Selalu balas 200 biar Telegram gak retry beruntun walau ada error internal.
 */

let initialized = false;

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  // GET = healthcheck (buka URL-nya di browser buat cek hidup)
  if (req.method !== 'POST') {
    res.status(200).send('Bot is running.');
    return;
  }

  // Verifikasi rahasia webhook
  const secret = req.headers['x-telegram-bot-api-secret-token'];
  if (secret !== config.webhookSecret) {
    res.status(401).send('unauthorized');
    return;
  }

  try {
    // grammY butuh info bot (getMe) sekali per instance
    if (!initialized) {
      await bot.init();
      initialized = true;
    }
    await bot.handleUpdate(req.body);
  } catch (err) {
    console.error('handleUpdate error:', err);
  }

  res.status(200).send('ok');
}
