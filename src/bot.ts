import { Bot } from 'grammy';
import type { MyContext } from './context';
import { config } from './config';
import { auth } from './middleware/auth';
import { handleStart } from './handlers/start';

/**
 * Instance bot utama. Di-import oleh api/bot.ts (webhook handler).
 */
export const bot = new Bot<MyContext>(config.botToken);

// 1) Gerbang whitelist + tempel dbUser (WAJIB paling depan)
bot.use(auth);

// 2) Handlers
bot.command('start', handleStart);
bot.command('ping', (ctx) => ctx.reply('pong ✅'));

// 3) Fallback: pesan yang belum ada handler-nya
bot.on('message', (ctx) =>
  ctx.reply('Belum ngerti perintah itu 😅. Coba /start.'),
);

// 4) Error handler global biar 1 error gak matiin bot
bot.catch((err) => {
  console.error('Bot error:', err.error);
});
