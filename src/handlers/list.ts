import { InlineKeyboard } from 'grammy';
import type { MyContext } from '../context';
import { formatRupiah } from '../lib/money';
import { listRecentTransactions, deleteTransaction } from '../db/transactions';

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    timeZone: 'Asia/Jakarta',
  });
}

/** /list -> 10 transaksi terakhir */
export async function handleList(ctx: MyContext): Promise<void> {
  const txns = await listRecentTransactions(10);
  if (txns.length === 0) {
    await ctx.reply('Belum ada transaksi. Coba /out 50rb makan siang.');
    return;
  }

  const lines = txns.map((t) => {
    const sign = t.type === 'income' ? '+' : '-';
    const cat = t.categories
      ? `${t.categories.emoji ?? ''} ${t.categories.name}`.trim()
      : '—';
    const desc = t.description ? ` (${t.description})` : '';
    return `#${t.id} · ${fmtDate(t.occurred_at)} · ${sign}${formatRupiah(t.amount)} · ${cat}${desc}`;
  });

  await ctx.reply(
    `📋 10 transaksi terakhir:\n\n${lines.join('\n')}\n\n` +
      `Hapus salah satu: /hapus <nomor>`,
  );
}

/** /hapus <id> -> tanya konfirmasi dulu */
export async function handleDelete(ctx: MyContext): Promise<void> {
  const arg = (ctx.match?.toString() ?? '').trim().replace('#', '');
  const id = Number(arg);
  if (!id) {
    await ctx.reply('Format: /hapus <nomor>. Lihat nomornya di /list.');
    return;
  }
  const kb = new InlineKeyboard()
    .text('🗑️ Ya, hapus', `del:${id}`)
    .text('Batal', 'delno');
  await ctx.reply(`Yakin hapus transaksi #${id}?`, { reply_markup: kb });
}

/** Callback konfirmasi hapus */
export async function handleDeleteConfirm(ctx: MyContext): Promise<void> {
  const data = ctx.callbackQuery?.data ?? '';

  if (data === 'delno') {
    await ctx.answerCallbackQuery('Dibatalkan');
    await ctx.editMessageText('Dibatalin 👍', { reply_markup: new InlineKeyboard() });
    return;
  }

  const id = Number(data.split(':')[1]);
  const ok = await deleteTransaction(id);
  await ctx.answerCallbackQuery(ok ? 'Terhapus ✅' : 'Gak ketemu');
  await ctx.editMessageText(
    ok ? `🗑️ Transaksi #${id} dihapus.` : `Transaksi #${id} gak ketemu.`,
    { reply_markup: new InlineKeyboard() },
  );
}
