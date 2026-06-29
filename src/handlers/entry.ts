import { InlineKeyboard } from 'grammy';
import type { MyContext } from '../context';
import { parseAmount, formatRupiah } from '../lib/money';
import { createTransaction, setTransactionCategory } from '../db/transactions';
import {
  getCategories,
  getCategoryById,
  findCategoryByKeyword,
  type Category,
} from '../db/categories';

/** Bikin keyboard kategori (2 per baris), callback: cat:<txnId>:<catId> */
async function buildCategoryKeyboard(
  type: 'income' | 'expense',
  txnId: number,
): Promise<InlineKeyboard> {
  const cats = await getCategories(type);
  const kb = new InlineKeyboard();
  cats.forEach((c, i) => {
    kb.text(`${c.emoji ?? ''} ${c.name}`.trim(), `cat:${txnId}:${c.id}`);
    if (i % 2 === 1) kb.row();
  });
  return kb;
}

/** Logika bersama buat /in dan /out */
export async function handleEntry(
  ctx: MyContext,
  type: 'income' | 'expense',
): Promise<void> {
  const cmd = type === 'income' ? 'in' : 'out';
  const raw = (ctx.match?.toString() ?? '').trim();

  if (!raw) {
    await ctx.reply(
      `Format: /${cmd} <jumlah> <keterangan>\n` +
        `Contoh: /${cmd} 50rb makan siang\n` +
        `Jumlah bisa: 50000 / 50.000 / 50k / 50rb / 1,5jt`,
    );
    return;
  }

  // pisahin: [jumlah(+suffix)] [keterangan]
  const m = raw.match(/^([\d.,]+\s*(?:jt|juta|rb|ribu|k|m)?)\s*(.*)$/i);
  const amount = m ? parseAmount(m[1]) : null;
  if (amount === null) {
    await ctx.reply(`Jumlahnya gak kebaca 😅. Contoh: /${cmd} 50rb makan siang`);
    return;
  }

  let description = (m![2] ?? '').trim();

  // kategori dari hashtag (opsional), mis. "#makan"
  let tagged: Category | null = null;
  const tag = description.match(/#(\S+)/);
  if (tag) {
    tagged = await findCategoryByKeyword(type, tag[1]);
    description = description.replace(/#\S+/, '').trim();
  }

  const txn = await createTransaction({
    userId: ctx.dbUser.id,
    type,
    amount,
    description: description || null,
    categoryId: tagged?.id ?? null,
    source: 'manual',
  });

  const sign = type === 'income' ? '+' : '-';
  const icon = type === 'income' ? '💰' : '💸';
  const head =
    `${icon} Tercatat: ${sign}${formatRupiah(amount)}` +
    (description ? ` — ${description}` : '') +
    `\n👤 ${ctx.dbUser.name}`;

  if (tagged) {
    await ctx.reply(`${head}\n🏷️ ${tagged.emoji ?? ''} ${tagged.name}`.trim());
  } else {
    const kb = await buildCategoryKeyboard(type, txn.id);
    await ctx.reply(`${head}\n\nPilih kategori:`, { reply_markup: kb });
  }
}

/** Callback pas user tap tombol kategori */
export async function handleCategoryCallback(ctx: MyContext): Promise<void> {
  const data = ctx.callbackQuery?.data ?? '';
  const [, txnIdStr, catIdStr] = data.split(':');
  const txnId = Number(txnIdStr);
  const catId = Number(catIdStr);

  if (!txnId || !catId) {
    await ctx.answerCallbackQuery();
    return;
  }

  await setTransactionCategory(txnId, catId);
  const cat = await getCategoryById(catId);
  await ctx.answerCallbackQuery('Kategori diset ✅');

  // edit pesan: buang bagian "Pilih kategori:" + tampilin kategorinya, hilangin tombol
  const base = ctx.callbackQuery?.message?.text ?? '';
  const head = base.split('\n\nPilih kategori:')[0];
  const catLabel = cat ? `${cat.emoji ?? ''} ${cat.name}`.trim() : 'kategori';
  await ctx.editMessageText(`${head}\n🏷️ ${catLabel}`, {
    reply_markup: new InlineKeyboard(),
  });
}
