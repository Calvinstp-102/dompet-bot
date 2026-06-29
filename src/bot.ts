import { Bot } from 'grammy';
import type { MyContext } from './context';
import { config } from './config';
import { auth } from './middleware/auth';
import { handleStart, handleHelp } from './handlers/start';
import { handleEntry, handleCategoryCallback } from './handlers/entry';
import { handleList, handleDelete, handleDeleteConfirm } from './handlers/list';

/**
 * Instance bot utama. Di-import oleh api/bot.ts (webhook handler).
 */
export const bot = new Bot<MyContext>(config.botToken);

// 1) Gerbang whitelist + tempel dbUser (WAJIB paling depan)
bot.use(auth);

// 2) Commands
bot.command('start', handleStart);
bot.command('help', handleHelp);
bot.command('ping', (ctx) => ctx.reply('pong ✅'));
bot.command('in', (ctx) => handleEntry(ctx, 'income'));
bot.command('out', (ctx) => handleEntry(ctx, 'expense'));
bot.command('list', handleList);
bot.command('hapus', handleDelete);

// 3) Callback tombol
bot.callbackQuery(/^cat:/, handleCategoryCallback);
bot.callbackQuery(/^del:/, handleDeleteConfirm);
bot.callbackQuery('delno', handleDeleteConfirm);

// 4) Fallback: pesan yang belum ada handler-nya
bot.on('message', (ctx) =>
  ctx.reply('Belum ngerti 😅. Ketik /help buat lihat perintahnya.'),
);

// 5) Error handler global biar 1 error gak matiin bot
bot.catch((err) => {
  console.error('Bot error:', err.error);
});
