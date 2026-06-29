import type { MyContext } from '../context';

export async function handleStart(ctx: MyContext): Promise<void> {
  await ctx.reply(
    `Halo ${ctx.dbUser.name}! 👋\n\n` +
      `Gua bot pencatat keuangan kalian berdua. Nanti gua bisa:\n` +
      `• 💸 Catat pemasukan & pengeluaran\n` +
      `• 🧾 Baca struk dari foto\n` +
      `• 📊 Kasih rekap, grafik, & export Excel\n` +
      `• 🤖 Analisa pengeluaran tiap bulan\n\n` +
      `Sekarang masih tahap fondasi. Coba /ping buat cek gua hidup.`,
  );
}
