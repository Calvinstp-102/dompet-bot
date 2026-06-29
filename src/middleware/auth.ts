import type { NextFunction } from 'grammy';
import type { MyContext } from '../context';
import { config } from '../config';
import { getOrCreateUser } from '../db/supabase';

/**
 * Gerbang keamanan. Jalan PALING DEPAN sebelum handler apa pun.
 *
 * 1. Kalau pengirim gak ada di whitelist (ALLOWED_USER_IDS) -> tolak, stop.
 * 2. Kalau lolos -> pastikan dia ada di tabel `users`, tempel ke ctx.dbUser.
 *
 * Ini data keuangan, jadi default-nya nolak semua orang kecuali kalian berdua.
 */
export async function auth(ctx: MyContext, next: NextFunction): Promise<void> {
  const from = ctx.from;

  if (!from || !config.allowedUserIds.includes(from.id)) {
    // cuma balas di chat privat biar gak berisik di grup
    if (ctx.chat?.type === 'private') {
      await ctx.reply('⛔ Bot ini privat. Akses ditolak.').catch(() => {});
    }
    return; // gak panggil next() = proses berhenti di sini
  }

  const name = from.first_name || from.username || 'User';
  ctx.dbUser = await getOrCreateUser(from.id, name);

  await next();
}
