import 'dotenv/config';

/**
 * Daftarin daftar command ke Telegram biar muncul sebagai menu (tombol "/")
 * di aplikasi. Jalanin sekali (atau tiap nambah command):
 *   npm run set-commands
 */

const COMMANDS = [
  { command: 'out', description: 'Catat pengeluaran (mis. /out 50rb makan)' },
  { command: 'in', description: 'Catat pemasukan (mis. /in 5jt gaji)' },
  { command: 'list', description: '10 transaksi terakhir' },
  { command: 'hapus', description: 'Hapus transaksi (mis. /hapus 12)' },
  { command: 'help', description: 'Bantuan' },
];

async function main(): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error('Butuh TELEGRAM_BOT_TOKEN di .env');

  const res = await fetch(`https://api.telegram.org/bot${token}/setMyCommands`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ commands: COMMANDS }),
  });

  console.log(await res.json());
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
