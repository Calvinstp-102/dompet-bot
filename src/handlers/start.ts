import type { MyContext } from '../context';

const HELP_TEXT =
  `Yang bisa gua lakuin sekarang:\n\n` +
  `💸 /out <jumlah> <ket> — catat pengeluaran\n` +
  `💰 /in <jumlah> <ket> — catat pemasukan\n` +
  `📋 /list — 10 transaksi terakhir\n` +
  `🗑️ /hapus <nomor> — hapus transaksi\n` +
  `❓ /help — bantuan\n\n` +
  `Contoh:\n` +
  `• /out 50rb makan siang\n` +
  `• /out 1,5jt sewa kos #rumah\n` +
  `• /in 5jt gaji\n\n` +
  `Jumlah bebas format: 50000 / 50.000 / 50k / 50rb / 1,5jt.\n` +
  `Habis nyatet pengeluaran, tinggal tap kategorinya.`;

export async function handleStart(ctx: MyContext): Promise<void> {
  await ctx.reply(`Halo ${ctx.dbUser.name}! 👋\n\n${HELP_TEXT}`);
}

export async function handleHelp(ctx: MyContext): Promise<void> {
  await ctx.reply(HELP_TEXT);
}
